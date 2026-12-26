# 《离散数学》Vibe Motion 复习系列 · 统一制作规范（EP01–EP10）

本规范服务于 `./video_studio/` 下的离散数学复习视频系列（以已验收的 **EP01《主析取与主合取范式》** 与 **EP09《格与布尔代数》** 为黄金标杆），确保多个并行子 Agent 产出的每一集**画风统一、全片离线 KaTeX LaTeX 排版、零花哨元素、数学 100% 程序验算、零文件冲突**。

---

## 1. 系列内容边界（必须遵守）

- **定位**：面向容易看文字走神的普通本科生（期末急救 / 零基础跟学），按屈婉玲《离散数学》通用符号与口径讲解。
- **严禁内容**：不出现任何具体学校、老师姓名、特定班级考情（如“某老师说必考”“全卷 10 道大题”等），保持客观清爽的通用公开课程视角。
- **零门槛好懂 4 条铁律（防学霸笔记腔）**：
  1. **新符号必先说人话**：任何陌生记号（如 $S_{12}$、$\operatorname{lub}$、$M_3$）首次出现必须当场用一句话翻译成小学生听得懂的意思，绝不默认观众记得前几章。
  2. **少概念、少换图**：每集只打透 **2 个核心动作**，全片尽量复用 **1–3 张最简单的直观图/模型**，禁止在 4 分钟里连续抛出 10 个陌生名词或切换 6 张复杂新图。
  3. **先画面动作，再贴 LaTeX 标签**：先让观众在图/开关上亲眼看懂发生了什么，再贴上标准术语和严谨 KaTeX 公式，每步推导不跳步。
  4. **考场能直接照抄**：每道例题收束成机械可套的步骤；结尾 3 题紧扣片内刚教的动作，第 1 题 10 秒内能做对给成就感。
- **结构闭环**：每集约 `180–250 秒`（`5,400–7,500` 帧，`30 fps`），拆成 `6–7` 个强节奏镜头：
  1. 开场考场痛点钩子（10–20s）
  2. 30 秒底层直觉可视化（防走神核心）
  3. 必考题型 1：手把手分步解法（实时就地变形，不整页摊开）
  4. 高频扣分坑 / 反例避坑
  5. 必考题型 2：综合/情境应用大题
  6. 考场三步清单收束
  7. 竖屏安全区结尾 3 道阶梯练习题（第 1 题 10 秒心算 + 第 2 题期末标准计算 + 第 3 题应用/综合）+ 尾帧静止锁定方便截屏
- **配套交付**：每集必须同步输出 `out/ep0X_comment_answers.md`（含「置顶评论直接粘贴版」与「完整展开解析」；**其中第一部分「直接粘贴版」严禁出现任何 Markdown `$` 符号，全部使用小红书/B站可直接阅读的纯文本/Unicode 数学符号**）。

---

## 2. 视觉、LaTeX 与反花哨硬红线（对齐 EP01 `qc/ep01/contact-sheet.jpg`）

动手前必须先用 `read_file` 查看黄金标杆 `qc/ep01/contact-sheet.jpg` 及 `src/ep01/MathPrimitives.tsx`、`src/ep01/ScenesPart1.tsx`：

1. **全片强制使用离线 KaTeX LaTeX 排版**：
   - 直接导入 `../ep01/MathPrimitives` 中的 `<Tex math="..." size={...} color={...} />`（或新建本集专用 SVG 几何/图论组件配合 `<Tex />` 标签），**严禁**用普通中文字体裸打 `¬p ∧ q`、`(p→q)` 替代公式！
   - **JSX 转义铁律**：在 JSX 双引号属性 `math="..."` 里写**单反斜杠**（如 `math="\neg p \land q"`）；在 JS 字符串 `'...'` 里写**双反斜杠**（如 `'\\neg p \\land q'`）。
2. **双材质克制美学（3:4 竖屏 `1080×1440`，`30 fps`）**：
   - 暖纸面 `#F4F1EA`（背景纹理 `staticFile('textures/warm_paper_macro.png')`）↔ 炭黑实验室 `#0B0C0F`。
   - 全片唯一强强调色：朱红 `#D94429` / `#E54B30`（黑幕辅色仅限柔和金 `#D7B36C`）。**严禁霓虹绿、荧光青、发光边框、科技感粒子或渐变背景**。
3. **极简去杂乱铁律**：
   - 禁止顶部固定 PPT 页眉栏（左小标题 + 右红字角标 + 横线）。
   - 禁止卡片套娃、胶囊徽章泛滥、装饰性英文 UI 文案。
   - 单帧留白 ≥ 25%，正文不低于 `26px`，公式主体 `38–68px`，每帧只讲 1 个视觉主角，信息随口播逐句演进。
4. **3D 微距镜头调度与防裁切边界**：
   - 复用 `MacroCameraStage`（`src/vibe/Primitives.tsx`），全宽推导画面保持 `scale 1.01–1.08`、`rx 2°–4°`、`ry ±1.5°–2.5°`、`x` 在 `±12px` 以内，严禁过度推焦把左侧公式裁出画外；仅对居中孤立元素或转场使用 `scale > 1.15`。
   - 配合朱红手绘笔迹 `HandUnderline`、`HandOval`、`HandCross`、`HandStrike`、`HandCheck`、`HighlightSweep` 引导视线。
5. **结尾截屏安全区与尾帧锁定**：
   - 结尾练习页内容严格落在 `left: 76, right: 110, top: 138..1120` 安全区，避开小红书/B站右侧互动图标与底部标题栏。
   - 结尾最后 **≥ 40 帧**完全静止（`freezeFrame` 同时传给 `MacroCameraStage` 和 `EditorialSubtitle`，且最后一句字幕在 `freezeFrame` 之前结束），交付前校验两张尾帧 PNG 的 **SHA-256 完全一致**。
6. **Remotion 确定性约束**：禁止 CSS `transition` / `@keyframes`，禁止无种子 `Math.random()`。

---

## 3. 并行多 Agent 文件隔离规范（零冲突）

**严禁修改共享底座与已完成集数文件**：
`src/vibe/*`、`src/vendor/*`、`src/ep01/*`、`src/ep09/*`（以及其他任何已验收的 `src/ep0X/*`）、`public/textures/*`、`public/audio/sfx/*`、`package.json`、`tsconfig.json`。

每集 `ep0X`（`ep02` ~ `ep10`）**只读写自己的独立命名空间**：
- 数学验算脚本：`scripts/ep0X_verify.py`（必须先跑通 100% PASS，严禁手算出错）
- 音频与混音脚本：`scripts/ep0X_audio.py`、`scripts/ep0X_mix.py`（中间文件放 `/tmp/lisan_ep0X_audio/`，成品输出 `public/audio/ep0X_soundtrack.mp3`）
- 源码与独立入口：`src/ep0X/`（含 `Root.tsx`、`index.ts` 注册 `<Composition id="LisanEp0X" ... />`、`Ep0XComposition.tsx`、`ScenesPart1.tsx`、`ScenesPart2.tsx` 及本集专用图形组件）
- 数据文件：`src/data/ep0X_timeline.json`、`src/data/ep0X_choreography.json`
- QC 产物：`scripts/ep0X_qc.py`、`qc/ep0X/stills/*.png`、`qc/ep0X/contact-sheet.jpg`、`qc/ep0X/mp4_verify.jpg`
- 最终交付：`out/lisan_ep0X_<slug>.mp4`、`out/ep0X_comment_answers.md`

---

## 4. 音频、配音与混音规范（与 EP01 一致）

参考 `scripts/ep01_audio.py` 与 `scripts/ep01_mix.py`：
1. **配音 TTS**：读取 `./video_studio/.env` 中的 `MINIMAX_API_KEY`（严禁打印密钥），调用 MiniMax 国内版 `speech-2.8-hd`，音色 `Chinese (Mandarin)_Gentleman`，**`speed=1.00, pitch=0, subtitle_enable=True`**。
2. **数学口播防误读**：送给 TTS 的文本中禁止出现原始 Unicode 数学符号（如 `¬ ∧ ∨ → ∀ ∃`），一律写成自然中文读法（如“非 p”“且”“或”“推”“任意 x”“存在 y”），再在 `normalize_display_text()` 中清洗成精准简洁的字幕文本，**逐条核查无数字粘连错字**（如“7 四项”不能粘成“74项”）。
3. **母带混音**：使用 `~/miniconda3/envs/dl/bin/python` 运行 `scripts/ep0X_mix.py`，90 BPM 暖纸轻钢琴 ↔ 炭黑实验室律动双幕 BGM + 复用 `public/audio/sfx/*.wav` 真实 CC0 音效 + 两遍 `ffmpeg loudnorm` 输出 **`-14.0 LUFS`、`TP <= -1.5 dBTP`** 的 `public/audio/ep0X_soundtrack.mp3`。

---

## 5. 编译、视觉 QC 与最终成片验收命令模板

```bash
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
cd ./video_studio

# 1. 数学/算法程序化验算（必须 100% PASS）
python3 scripts/ep0X_verify.py

# 2. TypeScript 零报错检查
./node_modules/.bin/tsc --noEmit

# 3. 独立入口打包（零冲突）
./node_modules/.bin/remotion bundle src/ep0X/index.ts --out-dir /tmp/lisan_ep0X_bundle

# 4. 渲染 24 张关键帧 + 尾帧 SHA-256 校验 + 生成 qc/ep0X/contact-sheet.jpg
#    必须用 read_file 肉眼审查拼图与高密度单帧，发现任何压字/裁切/LaTeX 报错立刻返修！
~/miniconda3/envs/dl/bin/python scripts/ep0X_qc.py

# 5. 渲染高清成品 MP4（严禁使用 /Applications/Google Chrome.app，其 macOS 合成器会随机丢字幕帧！务必用本地 chrome-headless-shell）
./node_modules/.bin/remotion render /tmp/lisan_ep0X_bundle LisanEp0X out/lisan_ep0X_<slug>.mp4 \
  --browser-executable="./video_studio/node_modules/.remotion/chrome-headless-shell-local/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell" \
  --codec=h264 --crf=17 --audio-codec=aac --audio-bitrate=256k

# 6. ffprobe 核验 + 从成品 MP4 抽 8 帧拼 qc/ep0X/mp4_verify.jpg 并用 read_file 复核
```
