# Gwent Academy · 昆特牌学院

> 面向零基础玩家的《巫师3：狂猎》经典昆特牌完整自学、战术训练、组牌构筑与本地五档 AI 对战 PWA 平台。

## 1. 核心特性总览

- **纯正《巫师3：狂猎》经典昆特牌规则**（含《石之心》《血与酒》经典扩展），绝不混入独立竞技版昆特牌规则。
- **27 节零基础到进阶互动课程**（第一阶段基础 6 课 + 第二阶段 15 种特殊卡牌独立实操 + 第三阶段 6 节核心策略正反案例），每课均配有真实规则引擎驱动的动手沙盒与随堂测验。
- **新手引导对战模式（核心亮点）**：内置本地实时教练，提供推荐出牌理由、分数变化预测、灼烧/天气误伤风险预警、过牌建议与对手操作解读（如对手下间谍为何加分、如何用诱饵回收反打），且 6 项辅助开关可逐一独立关闭。
- **五档本地电脑 AI**（教学电脑 / 简单 / 普通 / 困难 / 大师）：100% 本地运行、零外部 API、严格遵守与玩家相同规则，模拟前自动屏蔽玩家隐藏手牌，绝不作弊。
- **18 关残局与战术训练场**：专项训练间谍、诱饵、医生、天气、晴天、号角、灼烧、连携、集结、英雄免疫、过牌时机、第 1~3 轮资源分配、防灼烧与极端分差取舍。
- **完整卡牌图鉴与五大经典阵营**：收录 106 张经核对的经典卡牌（北方领域、尼弗迦德帝国、怪兽、松鼠党、史凯利格群岛 + 中立英雄/特殊卡），支持多维筛选、收藏与详细新手百科。
- **牌组构筑与实时体检**：支持新建、复制、重命名、删除、设默认牌组，严格校验经典组牌规则（≥ 22 单位、≤ 10 特殊卡、同名上限与阵营合法性），并附带新手三轮打法指南。
- **对局复盘系统与进度中心**：每场对战结束自动基于本地规则与日志生成复盘报告，记录每小局比分与手牌效率、指出失误并给出改进建议。
- **Mobile-First & iPhone 适配 + 离线 PWA**：支持刘海屏/灵动岛安全区域、横竖屏自适应、点击与拖拽双操作、Service Worker 离线缓存、LocalStorage + IndexedDB 本地保存及中途刷新断点续玩。

## 2. 本地启动说明（Windows）

```powershell
cd C:\Users\1\.gemini\antigravity\scratch\gwent-academy
npm install
npm run dev
```

打开浏览器访问终端输出的本地地址（默认 `http://localhost:5173`）。

## 3. 自动化测试与构建验证

```powershell
# 类型检查
npm run typecheck

# 运行引擎、AI、教练、训练与冒烟测试
npm test

# 生产构建（支持 GitHub Pages 相对路径 / 子路径）
npm run build
```

或使用统一质检脚本（Git Bash）：

```bash
bash scripts/check.sh
```

## 4. PWA 安装说明（iPhone / Android / 电脑）

- **iPhone (Safari)**：在 Safari 中打开站点 → 点击底部「分享」按钮 → 选择「添加到主屏幕」→ 点击「添加」即可获得全屏离线应用体验（自动适配刘海屏与底部安全区）。
- **Android (Chrome) / 电脑 (Chrome / Edge)**：点击顶部导航栏出现的「安装应用」按钮或浏览器地址栏右侧安装图标即可安装到桌面，断网后依然可正常学习课程、刷训练场、看图鉴、组牌和与本地 AI 对战。

## 5. GitHub Pages 部署说明

项目已通过 `vite.config.ts` 默认配置 `base: process.env.VITE_BASE || './'`，所有 PWA 清单、图标和资源均采用相对路径。

部署到 GitHub Pages 方式：
1. 将本仓库推送到 GitHub（如仓库名为 `gwent-academy`）。
2. 本地执行 `VITE_BASE=/gwent-academy/ npm run build`（或直接 `npm run build` 使用 `./` 相对路径），将 `dist/` 目录发布至 `gh-pages` 分支，或在 GitHub 仓库 Settings → Pages 中启用 GitHub Actions 部署工作流。

## 6. 文档索引

- 经典规则与战力计算核对说明：[docs/RULES_AND_DATA.md](docs/RULES_AND_DATA.md)
- 本地五档 AI 策略与反作弊设计：[docs/AI_STRATEGY.md](docs/AI_STRATEGY.md)
