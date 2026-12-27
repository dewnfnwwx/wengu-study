#!/usr/bin/env node
/**
 * 扫描 content/ 下的学科与 Markdown 笔记，生成浏览器可直接加载的资料索引。
 * 无第三方依赖，Node.js 18+ 即可运行。
 */
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT_DIR = path.join(ROOT, 'content');
const DIST_DIR = path.join(ROOT, 'dist');
const CONFIG_FILE = path.join(ROOT, 'site.config.json');

const DEFAULT_CONFIG = {
  title: '温故',
  subtitle: '我的复习资料库',
  tagline: '把学过的，变成记住的。',
  description: '个人复习资料站',
  author: '',
  repo: '',
  branch: 'main',
  dailyGoal: 3
};

const problems = [];

function normalizeNewlines(text) {
  return text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
}

function unquote(raw) {
  const value = raw.trim();
  if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) {
    return value
      .slice(1, -1)
      .replace(/\\n/g, '\n')
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\');
  }
  if (value.length >= 2 && value.startsWith("'") && value.endsWith("'")) {
    return value.slice(1, -1).replace(/''/g, "'");
  }
  return value;
}

function parseScalar(raw) {
  const value = raw.trim();
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value === 'null' || value === '~') return null;
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  return unquote(value);
}

/**
 * 解析轻量 YAML front matter：支持字符串、数字、布尔值、行内数组和
 * 多行列表（- item），足够用于笔记元数据。
 */
function parseFrontMatter(source, label) {
  const text = normalizeNewlines(source);
  if (!text.startsWith('---\n')) {
    throw new Error('缺少开头的 --- front matter 区块');
  }
  const end = text.indexOf('\n---', 4);
  if (end === -1) {
    throw new Error('front matter 缺少结尾的 ---');
  }
  const header = text.slice(4, end);
  const after = text.slice(end + 4).replace(/^[ \t]*\n?/, '');
  const data = {};
  let listKey = null;

  for (const [index, rawLine] of header.split('\n').entries()) {
    const line = rawLine.replace(/\s+$/, '');
    if (!line.trim() || line.trim().startsWith('#')) continue;

    if (/^[ \t]+-\s+/.test(line)) {
      if (!listKey) {
        throw new Error(`第 ${index + 1} 行的列表项没有对应的键`);
      }
      data[listKey].push(parseScalar(line.replace(/^[ \t]+-\s+/, '')));
      continue;
    }

    const pair = line.match(/^([A-Za-z_][\w-]*):(?:\s+(.*))?$/);
    if (!pair) {
      throw new Error(`第 ${index + 1} 行不是有效的「键: 值」格式`);
    }
    const [, key, rawValue = ''] = pair;
    listKey = null;
    const value = rawValue.trim();

    if (value === '') {
      data[key] = [];
      listKey = key;
    } else if (value.startsWith('[') && value.endsWith(']')) {
      const inner = value.slice(1, -1).trim();
      data[key] = inner
        ? inner.split(',').map((item) => parseScalar(item)).filter((item) => item !== '')
        : [];
    } else {
      data[key] = parseScalar(value);
    }
  }

  // 「key:」后没有内容的空列表，在解析结束时仍保留为 []。
  void label;
  return { data, body: after };
}

function asString(value, fallback = '') {
  if (value === undefined || value === null) return fallback;
  return String(value).trim();
}

function asStringArray(value) {
  if (Array.isArray(value)) {
    return value.map((item) => asString(item)).filter(Boolean);
  }
  if (typeof value === 'string' && value.trim()) {
    return value.split(/[,，]/).map((item) => item.trim()).filter(Boolean);
  }
  return [];
}

function asDateString(value, fallback = '') {
  if (value === undefined || value === null || value === '') return fallback;
  const raw = String(value).trim();
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return '__INVALID__';
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  if (
    date.getUTCFullYear() !== Number(match[1]) ||
    date.getUTCMonth() !== Number(match[2]) - 1 ||
    date.getUTCDate() !== Number(match[3])
  ) {
    return '__INVALID__';
  }
  return `${match[1]}-${match[2]}-${match[3]}`;
}

function validColor(value, fallback = '#2F6F5E') {
  return /^#[0-9a-fA-F]{6}$/.test(String(value || '')) ? String(value) : fallback;
}

function stripCodeFences(body) {
  return body.replace(/^([ \t]*)(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1\2[ \t]*$/gm, '\n');
}

function plainText(body) {
  return body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/`[^`\n]*`/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s{0,3}>\s?/gm, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[*_~|]/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n+/g, ' ')
    .trim();
}

function readingMinutes(body) {
  const text = plainText(body);
  const cjk = (text.match(/[\u3400-\u9fff]/g) || []).length;
  const latin = (text.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []).length;
  return Math.max(1, Math.ceil(cjk / 320 + latin / 180));
}

function extractChecklist(body) {
  const withoutCode = stripCodeFences(body);
  const items = [];
  for (const match of withoutCode.matchAll(/^[ \t]*[-*+]\s+\[([ xX])\]\s+/gm)) {
    items.push(match[1].toLowerCase() === 'x');
  }
  return { items };
}

async function listFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, 'en'));
}

async function readDirectorySafe(dir) {
  try {
    return await readdir(dir, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

async function loadSubject(subjectDir, folderName) {
  const metaFile = path.join(subjectDir, '_subject.json');
  let meta;
  try {
    meta = JSON.parse(normalizeNewlines(await readFile(metaFile, 'utf8')));
  } catch (error) {
    problems.push(`content/${folderName}/_subject.json：${error.message}`);
    return null;
  }

  const id = asString(meta.id);
  const name = asString(meta.name);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) {
    problems.push(`content/${folderName}/_subject.json：id 只能使用小写字母、数字和连字符`);
    return null;
  }
  if (!name) {
    problems.push(`content/${folderName}/_subject.json：缺少 name`);
    return null;
  }

  const subject = {
    id,
    name,
    shortName: asString(meta.shortName, name),
    symbol: asString(meta.symbol, name.slice(0, 1)),
    color: validColor(meta.color),
    description: asString(meta.description, ''),
    order: Number.isFinite(Number(meta.order)) ? Number(meta.order) : 9999,
    folder: folderName,
    notes: []
  };

  const files = await listFiles(subjectDir);
  for (const fileName of files) {
    if (!fileName.toLowerCase().endsWith('.md') || fileName.startsWith('_')) continue;
    const filePath = path.join(subjectDir, fileName);
    const relativeFile = `${folderName}/${fileName}`;
    try {
      const source = await readFile(filePath, 'utf8');
      const { data, body } = parseFrontMatter(source, relativeFile);
      if (data.draft === true) continue;

      const title = asString(data.title);
      if (!title) {
        problems.push(`content/${relativeFile}：缺少 title`);
        continue;
      }
      const fallbackDate = new Date((await stat(filePath)).mtimeMs).toISOString().slice(0, 10);
      const date = asDateString(data.date, fallbackDate);
      const updated = asDateString(data.updated, date);
      if (date === '__INVALID__') {
        problems.push(`content/${relativeFile}：date 应为 YYYY-MM-DD`);
        continue;
      }
      if (updated === '__INVALID__') {
        problems.push(`content/${relativeFile}：updated 应为 YYYY-MM-DD`);
        continue;
      }

      const baseId = fileName.replace(/\.md$/i, '');
      const idSuffix = baseId.replace(/[^A-Za-z0-9_-]/g, '-');
      if (idSuffix !== baseId) {
        problems.push(`content/${relativeFile}：文件名只能使用英文字母、数字、连字符和下划线`);
        continue;
      }
      subject.notes.push({
        id: `${id}/${idSuffix}`,
        title,
        description: asString(data.description, ''),
        tags: asStringArray(data.tags),
        date,
        updated,
        order: Number.isFinite(Number(data.order)) ? Number(data.order) : 9999,
        readingMinutes: readingMinutes(body),
        checklist: extractChecklist(body),
        file: relativeFile,
        searchText: plainText(body)
      });
    } catch (error) {
      problems.push(`content/${relativeFile}：${error.message}`);
    }
  }

  subject.notes.sort(
    (a, b) =>
      a.order - b.order ||
      b.date.localeCompare(a.date) ||
      a.title.localeCompare(b.title, 'zh-CN')
  );
  return subject;
}

async function loadLibrary(config) {
  const entries = await readDirectorySafe(CONTENT_DIR);
  const subjectDirs = entries.filter((entry) => entry.isDirectory());
  const subjects = [];
  const seenIds = new Set();

  for (const entry of subjectDirs) {
    const dir = path.join(CONTENT_DIR, entry.name);
    const hasMeta = await stat(path.join(dir, '_subject.json')).then(() => true).catch(() => false);
    if (!hasMeta) continue;
    const subject = await loadSubject(dir, entry.name);
    if (!subject) continue;
    if (seenIds.has(subject.id)) {
      problems.push(`学科 id 重复：${subject.id}`);
      continue;
    }
    seenIds.add(subject.id);
    if (subject.notes.length) subjects.push(subject);
  }

  subjects.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'zh-CN'));
  return {
    generatedAt: new Date().toISOString(),
    config,
    subjects
  };
}

async function build() {
  let config;
  try {
    config = {
      ...DEFAULT_CONFIG,
      ...JSON.parse(normalizeNewlines(await readFile(CONFIG_FILE, 'utf8')))
    };
  } catch (error) {
    throw new Error(`site.config.json 读取失败：${error.message}`);
  }
  config.title = asString(config.title, DEFAULT_CONFIG.title);
  config.dailyGoal = Math.min(10, Math.max(1, Math.round(Number(config.dailyGoal) || 3)));
  config.repo = asString(config.repo).replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '');
  config.branch = asString(config.branch, 'main');

  const library = await loadLibrary(config);

  if (problems.length) {
    console.error('\n发现需要修正的问题：');
    for (const problem of problems) console.error(`  ✗ ${problem}`);
    process.exitCode = 1;
    return;
  }

  await mkdir(path.join(ROOT, 'data'), { recursive: true });
  const payload = `/* 由 scripts/build.mjs 自动生成，请勿手动修改。 */\nwindow.__REVIEW_LIBRARY__ = ${JSON.stringify(library, null, 2)};\n`;
  await writeFile(path.join(ROOT, 'data', 'library.js'), payload, 'utf8');

  const noteCount = library.subjects.reduce((sum, subject) => sum + subject.notes.length, 0);
  console.log(`✓ 构建完成：${library.subjects.length} 个学科，${noteCount} 份资料`);
  for (const subject of library.subjects) {
    console.log(`  · ${subject.name}（${subject.notes.length} 份）`);
  }
  console.log('公开资料索引已更新');
}

build().catch((error) => {
  console.error(`构建失败：${error.message}`);
  process.exitCode = 1;
});
