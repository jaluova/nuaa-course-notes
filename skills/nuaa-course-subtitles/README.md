# nuaa-course-subtitles

南航飞天云课堂（`ft.nuaa.edu.cn`）轻量 AI 字幕批量提取工具，同时封装为标准 Agent Skill（支持 Claude Code / Codex / Antigravity 等直接安装调用）。

- **单脚本、极简依赖**：只需要 `websockets` 一个第三方包（无需 Playwright、geckodriver、FFmpeg 或 PyCryptodome）。
- **多浏览器支持**：支持 Chromium 内核（Chrome / Edge / Brave / Arc / Vivaldi / Chromium，走 CDP）以及 **Zen Browser / Firefox**（走 W3C WebDriver BiDi）。
- **免密码扫码**：调起隔离浏览器窗口完成统一身份认证扫码，取到点播 `jwt-token` 后立即关闭浏览器、直连官方 JSON 接口。
- **增量同步**：自动跳过已下载讲次、重试之前未生成的 AI 字幕，支持导出标准 `.srt`（UTF-8 BOM）与紧凑 `.txt`，并维护 `manifest.json`。

## 作为 Agent Skill 安装

```bash
npx skills add https://github.com/jaluova/nuaa-course-notes --skill nuaa-course-subtitles --yes --global
```

安装后在对应 Skill 目录安装唯一依赖：

```bash
python3 -m pip install -r requirements.txt
```

## 命令行直接使用

```bash
cd skills/nuaa-course-subtitles
python3 -m pip install -r requirements.txt

# 一步完成：扫码登录 -> 拉取本学期全部课程 SRT 字幕 -> 自动清理临时 token
python3 scripts/nuaa_subtitles.py fetch --all -o ./subtitles --login --clean-state
```

### 常用子命令

```bash
# 1. 单独扫码登录（默认自动探测本机浏览器；可用 --browser 切换）
python3 scripts/nuaa_subtitles.py login
python3 scripts/nuaa_subtitles.py login --browser zen       # Zen Browser
python3 scripts/nuaa_subtitles.py login --browser firefox   # Firefox
python3 scripts/nuaa_subtitles.py login --browser edge      # Microsoft Edge
python3 scripts/nuaa_subtitles.py login --headless          # 无 GUI 环境，二维码存为 /tmp/nuaa-qr.png

# 2. 查看本学期课程列表 / 某门课的全部录像
python3 scripts/nuaa_subtitles.py courses [关键词]
python3 scripts/nuaa_subtitles.py list <teclId>

# 3. 批量或按课拉取字幕（支持 --format srt | txt | both）
python3 scripts/nuaa_subtitles.py fetch --course 操作系统 --course 计算机网络 -o ./subtitles
python3 scripts/nuaa_subtitles.py fetch --tecl-id <teclId> -o ./subtitles --format both
python3 scripts/nuaa_subtitles.py fetch --lesson <courseId> -o ./subtitles

# 4. 清理登录态
python3 scripts/nuaa_subtitles.py logout        # 删除临时 JWT 文件
python3 scripts/nuaa_subtitles.py logout --all  # 同时删除 --remember 保存的浏览器配置
```

也可以通过环境变量 `NUAA_BROWSER=zen`（或浏览器可执行文件路径）指定默认浏览器。

## 登录态记忆与安全说明

- **默认模式（最安全）**：每次登录使用全新临时浏览器配置，退出即删；只保存短期 `ft.nuaa.edu.cn` 点播 `jwt-token`（POSIX 权限 `0600`，几小时后服务端自动过期，且无法访问教务/邮箱/一卡通）。有效期内重复运行 `fetch --login` 会自动探活复用、不再弹窗。
- **可选持久化（`--remember`）**：个人电脑可加 `--remember` 将独立浏览器配置存至 `~/.cache/nuaa-subtitles/profiles/<chromium|gecko>`（权限 `0700`），CAS 会话有效期内可免扫码自动续签。
  - 注意：持久化的浏览器配置中可能包含统一身份认证的 `CASTGC` Cookie；**切勿在公共电脑使用、切勿同步至网盘或提交进 Git、帮同学拉课时勿开启**，不需要时运行 `logout --all` 一键清空。

## 使用须知

- 本工具仅供本校学生**个人学习复习**使用，请勿将下载的课程字幕或资料公开传播。
- 字幕为平台 AI 自动转写，人名、公式与专业术语可能存在同音错字，复习或核对作业/考试信息时请注意回看确认。
