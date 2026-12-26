# EP03B 一阶逻辑自然语言符号化

成片在同一工作区的 out 目录。配套资料包括独立字幕、封面、自测题图、解析 PDF 和可编辑 LaTeX。所有例子只使用摄影社场景。

## 修改与渲染

- 在本目录使用 Python 3.10、FFmpeg、TeX Live。Python 依赖列在 requirements.txt。字体来自本机用户字体目录，具体文件名见 draw.py。用现有的 mix.wav、timeline.json 及 math 目录即可离线重渲。
- 在 draw.py 修改矢量插画、分镜和逐段强调。修改 equations.txt 后用 python tex.py 重新生成公式图层。竖线标出颜色分段，全行由 LaTeX 一次排版。
- 用 python verify.py 验算公式，再用 python render.py 输出 MP4。用 python inspect_video.py 检查视频并在 qc/ep03b 生成实拍帧对照图。
- script.txt 是口播稿，竖线分开字幕，语音停顿单独标出。voice 目录保留合成片段。修改口播后可运行 python voice.py 重新合成有改动的段落，使用现有项目配置的 MiniMax 语音服务。之后运行 python mix.py 并复查字幕分段、音画节奏和片长。未改口播时不需要调用服务。
- 解析的源文件为 ../../out/EP03B_自测解析.tex。执行 sh pdf.sh 会在 ../../qc/ep03b 下生成待查的 PDF 与预览图，确认后复制 PDF 到 out。
