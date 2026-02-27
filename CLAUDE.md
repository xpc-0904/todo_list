# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

这是一个使用原生 HTML、CSS 和 JavaScript 构建的纯前端 Todo List 应用。无需构建工具或框架。

## 运行应用

直接在浏览器中打开 `index.html` 即可运行。

## 架构

应用采用基于类的架构，核心是 `script.js` 中的 `TodoApp` 类：

- **TodoApp**: 管理状态、DOM 操作和用户交互的主应用类
- **数据持久化**: 使用 `localStorage`，key 为 `'todos'`，存储任务数据
- **任务结构**: 每个任务包含 `id`、`text`、`completed`、`priority` (低/中/高)、`category` (工作/个人/学习/健康/其他)、`dueDate` 和 `createdAt`

## 文件结构

- `index.html` - HTML 结构，包含任务输入、筛选控件和任务列表
- `script.js` - `TodoApp` 类，处理所有应用逻辑
- `style.css` - 样式文件，包含 CSS 动画和响应式设计（移动端断点 480px）

## 主要功能

- CRUD 操作（创建、读取、更新、删除）
- 筛选：全部、进行中、已完成、已过期、今天
- 排序：按创建时间、优先级、截止日期、名称
- 任务优先级和分类
- 截止日期追踪及视觉提示（已过期、即将到期）
- 进度追踪和统计
- 任务编辑模态框
