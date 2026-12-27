---
title: "第一章专题 · 全导数与局地导数"
description: "同样在‘变’，变的人却不一样：一个是跟着空气走，一个是守着观测站看。"
tags: [全导数, 局地导数, 平流, 拉格朗日, 欧拉]
date: 2026-12-24
updated: 2026-12-24
order: 1
---

> [!KEY] 本讲目标
> 分清拉格朗日与欧拉视角，说清公式每一项的物理意义，会判断冷平流与暖平流。

## 一、先有画面：温度在变，是哪里的温度在变

想象一只探空气球随空气微团一起飘，同时你站在地面观测站盯着温度计。它们都在记录“温度变化”，但问的是两个不同的问题。

### 拉格朗日视角：跟着空气走

拉格朗日视角着眼运动的流体质点或空气微团，研究同一团空气自始至终的运动与变化。微团的质量固定，但它的位置和体积可以随时间变化。记录的是**随体导数（全导数）**：$\mathrm{D}T/\mathrm{D}t$，也叫个别变化率。

### 欧拉视角：守着站点看

欧拉视角着眼流场中的固定空间点，研究物理量在各点的分布及随时间的变化。站点体积不变，流进流出的空气微团不断更换。记录的是**局地导数**：$\partial T/\partial t$，也叫局地变化率。

## 二、核心公式：全导数 = 局地变化 + 输送项

设温度是时空的连续可微函数 $T(x,y,z,t)$，空气微团的三维速度为 $(u,v,w)$：

$$\frac{\mathrm{D}T}{\mathrm{D}t}=\frac{\partial T}{\partial t}+u\frac{\partial T}{\partial x}+v\frac{\partial T}{\partial y}+w\frac{\partial T}{\partial z}=\frac{\partial T}{\partial t}+\vec{V}\cdot\nabla T.$$

把平流、对流项移到等号另一侧，就得到固定站点的变化：

$$\frac{\partial T}{\partial t}=\frac{\mathrm{D}T}{\mathrm{D}t}-u\frac{\partial T}{\partial x}-v\frac{\partial T}{\partial y}-w\frac{\partial T}{\partial z}.$$

| 项 | 物理意义 |
| --- | --- |
| $\mathrm{D}T/\mathrm{D}t$ | 跟随同一团空气时，它自身温度随时间的变化率 |
| $\partial T/\partial t$ | 固定站点上，温度计读数随时间的变化率 |
| $(u\partial_x+v\partial_y)T$ | 风把不同温度的空气水平搬来搬去造成的变化 |
| $w\partial_zT$ | 空气上升或下沉，把不同高度的温度带到固定点 |

> [!WARN] 符号不要混
> 写全导数时输送项带“加号”；求固定点的局地变化时，移项后才出现“负号”。做题第一步先认清题目问的是 $\mathrm{D}T/\mathrm{D}t$ 还是 $\partial T/\partial t$。

## 三、为什么成立：沿着微团轨迹展开

在短时间 $\Delta t$ 内，空气微团从 $(x,y,z)$ 移到 $(x+u\Delta t,y+v\Delta t,z+w\Delta t)$。沿这条轨迹对温度求导：

$$\frac{\mathrm{D}T}{\mathrm{D}t}=\lim_{\Delta t\to0}\frac{T(x+u\Delta t,y+v\Delta t,z+w\Delta t,t+\Delta t)-T(x,y,z,t)}{\Delta t}.$$

对终点温度作 Taylor 展开：

$$\begin{aligned}T(x+u\Delta t,y+v\Delta t,z+w\Delta t,t+\Delta t)=T&+\frac{\partial T}{\partial t}\Delta t+\frac{\partial T}{\partial x}u\Delta t\\&+\frac{\partial T}{\partial y}v\Delta t+\frac{\partial T}{\partial z}w\Delta t+o(\Delta t).\end{aligned}$$

两边减去起点的 $T$，同除以 $\Delta t$，再令 $\Delta t\to0$，余项消失，就得到全导数公式。这里用到了温度场连续可微的前提。

## 四、冷暖平流：风从哪边来

只考虑水平运动，并假设空气微团自身没有受热或冷却：

$$\frac{\partial T}{\partial t}=-u\frac{\partial T}{\partial x}-v\frac{\partial T}{\partial y}=-\vec V_h\cdot\nabla_hT.$$

沿风向温度升高，说明风从冷区吹向暖区，固定站点会变冷，这叫**冷平流**。反过来，风从暖区吹向冷区，局地温度升高，这叫**暖平流**。

> [!EXAMPLE] 一维例题
> 设 $T(x)=20-0.5x$，其中 $x$ 以 $100\,\mathrm{km}$ 为单位；风沿 $+x$ 方向吹，$u=10\,\mathrm{m\,s^{-1}}$，且 $\mathrm{D}T/\mathrm{D}t=0$。
>
> $u=10\,\mathrm{m\,s^{-1}}=8.64\,(100\,\mathrm{km})\,\mathrm{d^{-1}}$，而 $\partial T/\partial x=-0.5\,^{\circ}\mathrm{C}(100\,\mathrm{km})^{-1}$，所以
>
> $$\frac{\partial T}{\partial t}=-u\frac{\partial T}{\partial x}=-(8.64)\times(-0.5)=+4.32\,^{\circ}\mathrm{C\,d^{-1}}.$$
>
> 固定站点局地升温约 $4.3\,^{\circ}\mathrm{C\,d^{-1}}$，属于暖平流。

## 掌握清单

- [ ] 能区分拉格朗日视角和欧拉视角
- [ ] 能写出温度场的全导数公式
- [ ] 能解释局地变化、平流项与对流项
- [ ] 能根据风向与温度梯度判断冷平流和暖平流
- [ ] 能独立完成一维平流例题并检查单位

[返回第一章全部讲义](chapter-01.md) · [下一章：环流与涡度](chapter-02.md)
