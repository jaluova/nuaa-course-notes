#!/usr/bin/env python3
"""
Generate 11 minimalist Warm-Paper + Vermilion + Offline KaTeX covers (1080x1440 PNG)
for the 10-episode Discrete Mathematics series + main Collection cover.
Pre-renders KaTeX via Node.js (zero browser JS / zero file:// CORS issues).
"""
import html
import json
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

PROJECT_DIR = Path("./video_studio")
OUT_DIR = PROJECT_DIR / "out/covers"
TMP_DIR = Path("/tmp/lisan_covers")
PREVIEW_OUT = PROJECT_DIR / "qc/covers_preview.jpg"
SHELL_BIN = Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
KATEX_CSS = (PROJECT_DIR / "src/vendor/katex/katex.min.css").as_uri()
KATEX_MJS = str(PROJECT_DIR / "src/vendor/katex/katex.mjs")
PAPER_TEX = (PROJECT_DIR / "public/textures/warm_paper_macro.png").as_uri()

COVERS = [
    {
        "filename": "collection_lisan_cover.png",
        "kind": "collection",
        "eyebrow": "离散数学 · 零门槛期末复习",
        "tag": "全 10 集完结",
        "title_lines": ["离散数学", "期末急救合集"],
        "formula": r"\neg p \land q \;\;|\;\; \langle S_n, \mid \rangle \;\;|\;\; n-m+r=2",
        "formula_size": 44,
        "subtitle": "每集 4 分钟 · 讲透考点与考场模板 · 附 3 道自测题",
        "footer": "EP01 — EP10",
    },
    {
        "filename": "ep01_cover.png",
        "kind": "ep",
        "eyebrow": "离散数学 · 数理逻辑",
        "tag": "EP01",
        "title_lines": ["主析取与", "主合取范式"],
        "formula": r"m_i \;\longleftrightarrow\; M_i",
        "formula_size": 68,
        "subtitle": "8 坑位二进制轨 · 极小项极大项秒互转",
        "footer": "含 3 道阶梯自测题",
    },
    {
        "filename": "ep02_cover.png",
        "kind": "ep",
        "eyebrow": "离散数学 · 数理逻辑",
        "tag": "EP02",
        "title_lines": ["命题逻辑", "推理证明"],
        "formula": r"A \to B,\; \neg B \;\Longrightarrow\; \neg A",
        "formula_size": 52,
        "subtitle": "盯紧单文字多米诺 · CP 附加前提借壳法",
        "footer": "含 3 道阶梯自测题",
    },
    {
        "filename": "ep03_cover.png",
        "kind": "ep",
        "eyebrow": "离散数学 · 一阶逻辑",
        "tag": "EP03",
        "title_lines": ["一阶符号化", "与前束范式"],
        "formula": r"\neg\forall x\,A(x) \;\Longleftrightarrow\; \exists x\,\neg A(x)",
        "formula_size": 46,
        "subtitle": "全称配蕴含 · 存在配合取 · 换名翻转提量词",
        "footer": "含 3 道阶梯自测题",
    },
    {
        "filename": "ep04_cover.png",
        "kind": "ep",
        "eyebrow": "离散数学 · 二元关系",
        "tag": "EP04",
        "title_lines": ["三大闭包与", "偏序哈斯图"],
        "formula": r"r(R),\;\; s(R),\;\; t(R) \quad\cdot\quad \langle S_{12}, \mid \rangle",
        "formula_size": 46,
        "subtitle": "最小补边法 · 8 元素「框内四元、全图四界」",
        "footer": "含 3 道阶梯自测题",
    },
    {
        "filename": "ep05_cover.png",
        "kind": "ep",
        "eyebrow": "离散数学 · 图论计算",
        "tag": "EP05",
        "title_lines": ["握手定理", "矩阵与 Dijkstra"],
        "formula": r"\sum d(v) = 2m \quad\cdot\quad \operatorname{tr}(A^l)",
        "formula_size": 52,
        "subtitle": "自环算 2 度 · 邻接矩阵数通路 · 最短路松弛",
        "footer": "含 3 道阶梯自测题",
    },
    {
        "filename": "ep06_cover.png",
        "kind": "ep",
        "eyebrow": "离散数学 · 无向树",
        "tag": "EP06",
        "title_lines": ["树叶方程", "MST 与 Huffman"],
        "formula": r"2(n-1) = \sum d(v_i) \quad\cdot\quad W(T)",
        "formula_size": 50,
        "subtitle": "Kruskal 避圈法 · 哈夫曼双校验与节约率",
        "footer": "含 3 道阶梯自测题",
    },
    {
        "filename": "ep07_cover.png",
        "kind": "ep",
        "eyebrow": "离散数学 · 特殊图",
        "tag": "EP07",
        "title_lines": ["欧拉、哈密顿", "与平面图"],
        "formula": r"n - m + r = 2 \quad\cdot\quad m \le 3n - 6",
        "formula_size": 50,
        "subtitle": "数奇度点 · 删点裂块 · 反证 K₅ 与 K₃,₃ 非平面",
        "footer": "含 3 道阶梯自测题",
    },
    {
        "filename": "ep08_cover.png",
        "kind": "ep",
        "eyebrow": "离散数学 · 组合数学",
        "tag": "EP08",
        "title_lines": ["常系数线性", "递推方程"],
        "formula": r"H^*(n) = A n^e \beta^n",
        "formula_size": 60,
        "subtitle": "重根乘 n · 撞车升阶 · 合体最后代初值",
        "footer": "含 3 道阶梯自测题",
    },
    {
        "filename": "ep09_cover.png",
        "kind": "ep",
        "eyebrow": "离散数学 · 代数结构",
        "tag": "EP09",
        "title_lines": ["格与", "布尔代数"],
        "formula": r"a \land b = 0, \quad a \lor b = 1",
        "formula_size": 54,
        "subtitle": "找汇合点 · 认 M₃/N₅ 两张脸 · 拆质因数秒判",
        "footer": "含 3 道阶梯自测题",
    },
    {
        "filename": "ep10_cover.png",
        "kind": "ep",
        "eyebrow": "离散数学 · 代数系统",
        "tag": "EP10",
        "title_lines": ["代数系统", "与群环域"],
        "formula": r"\langle S, * \rangle \;\longrightarrow\; a*b+1=(a+1)(b+1)",
        "formula_size": 42,
        "subtitle": "4 级升级塔 · 自定义运算证群 5 步防漏分",
        "footer": "含 3 道阶梯自测题",
    },
]


def prerender_katex(formulas: list[str]) -> list[str]:
    env = os.environ.copy()
    env["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + env.get("PATH", "")
    script = f"""
import katex from {json.dumps(Path(KATEX_MJS).as_uri())};
const formulas = {json.dumps(formulas)};
const out = formulas.map(f => katex.renderToString(f, {{ displayMode: true, throwOnError: false }}));
process.stdout.write(JSON.stringify(out));
"""
    res = subprocess.check_output(
        ["node", "--input-type=module", "-e", script],
        env=env,
        text=True,
    )
    return json.loads(res)


def build_html(spec: dict, katex_html: str) -> str:
    is_col = spec["kind"] == "collection"
    title_html = "<br/>".join(html.escape(line) for line in spec["title_lines"])
    tag_escaped = html.escape(spec["tag"])
    eyebrow_escaped = html.escape(spec["eyebrow"])
    sub_escaped = html.escape(spec["subtitle"])
    footer_escaped = html.escape(spec["footer"])
    formula_size = spec["formula_size"]

    return f"""<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<link rel="stylesheet" href="{KATEX_CSS}" />
<style>
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  html, body {{
    width: 1080px;
    height: 1440px;
    overflow: hidden;
    background: #F4F1EA;
    font-family: "PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", sans-serif;
    color: #171717;
    -webkit-font-smoothing: antialiased;
  }}
  .stage {{
    position: relative;
    width: 1080px;
    height: 1440px;
    background: radial-gradient(ellipse 84% 68% at 50% 45%, #F9F7F1 0%, #F4F1EA 58%, #E6E0D3 100%);
    display: flex;
    align-items: center;
    justify-content: center;
  }}
  .grain {{
    position: absolute;
    inset: 0;
    background-image: radial-gradient(#171717 0.75px, transparent 0.75px);
    background-size: 18px 18px;
    opacity: 0.036;
  }}
  .paper-tex {{
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0.14;
    mix-blend-mode: multiply;
  }}
  .vignette {{
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 130px rgba(35, 28, 18, 0.14);
  }}
  /* Centered inside y=240..1200 (safe for both 3:4 portrait and 1:1 square crops) */
  .frame {{
    position: relative;
    z-index: 2;
    width: 904px;
    padding: 46px 0 38px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }}
  .top-meta {{
    width: 100%;
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    padding-bottom: 22px;
    border-bottom: 2px solid rgba(23, 23, 23, 0.14);
  }}
  .eyebrow {{
    font-size: 32px;
    font-weight: 600;
    letter-spacing: 0.06em;
    color: #5C5852;
  }}
  .tag {{
    font-family: "SF Mono", Menlo, Monaco, monospace;
    font-size: {"36px" if is_col else "54px"};
    font-weight: 800;
    letter-spacing: {"0.06em" if is_col else "0.02em"};
    color: #D94429;
    line-height: 1;
  }}
  .title {{
    margin-top: 46px;
    font-family: "Songti SC", "STSong", "Noto Serif CJK SC", serif;
    font-size: {"112px" if is_col else "118px"};
    font-weight: 900;
    line-height: 1.15;
    letter-spacing: -0.02em;
    color: #151412;
  }}
  .underline-wrap {{
    margin-top: 20px;
    width: {"540px" if is_col else "460px"};
    height: 22px;
  }}
  .formula-band {{
    margin-top: 48px;
    width: 100%;
    padding: 32px 36px;
    background: rgba(255, 255, 255, 0.64);
    border: 1.5px solid rgba(23, 23, 23, 0.12);
    border-left: 7px solid #D94429;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 134px;
  }}
  #formula {{
    font-size: {formula_size}px;
    color: #171717;
    line-height: 1.2;
  }}
  .katex {{ font-size: 1em !important; }}
  .katex-display {{ margin: 0 !important; }}
  .subtitle {{
    margin-top: 42px;
    font-size: 35px;
    font-weight: 600;
    line-height: 1.45;
    color: #3B3833;
    letter-spacing: 0.01em;
  }}
  .bottom-row {{
    margin-top: 42px;
    width: 100%;
    padding-top: 22px;
    border-top: 1.5px solid rgba(23, 23, 23, 0.12);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 28px;
    color: #777168;
    font-weight: 500;
  }}
  .accent-dot {{
    display: inline-block;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    background: #D94429;
    margin-right: 12px;
    vertical-align: middle;
  }}
  .footer-right {{
    font-family: "SF Mono", Menlo, monospace;
    color: #D94429;
    font-weight: 700;
    letter-spacing: 0.04em;
  }}
</style>
</head>
<body>
  <div class="stage">
    <div class="grain"></div>
    <img class="paper-tex" src="{PAPER_TEX}" />
    <div class="vignette"></div>
    <div class="frame">
      <div class="top-meta">
        <span class="eyebrow">{eyebrow_escaped}</span>
        <span class="tag">{tag_escaped}</span>
      </div>
      <div class="title">{title_html}</div>
      <div class="underline-wrap">
        <svg width="100%" height="22" viewBox="0 0 460 22" preserveAspectRatio="none">
          <path d="M 4 12 Q 150 5 300 11 T 456 9" fill="none" stroke="#D94429" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M 16 19 Q 220 15 435 17" fill="none" stroke="#D94429" stroke-width="3.2" stroke-linecap="round" opacity="0.55"/>
        </svg>
      </div>
      <div class="formula-band">
        <div id="formula">{katex_html}</div>
      </div>
      <div class="subtitle">{sub_escaped}</div>
      <div class="bottom-row">
        <span><span class="accent-dot"></span>4 分钟看懂直觉 · 考场直接照抄</span>
        <span class="footer-right">{footer_escaped}</span>
      </div>
    </div>
  </div>
</body>
</html>
"""


def render_one(args):
    spec, katex_html = args
    html_path = TMP_DIR / (Path(spec["filename"]).stem + ".html")
    out_path = OUT_DIR / spec["filename"]
    html_path.write_text(build_html(spec, katex_html), encoding="utf-8")
    cmd = [
        str(SHELL_BIN),
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        "--window-size=1080,1440",
        f"--screenshot={out_path}",
        html_path.as_uri(),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=30)
    return spec["filename"], out_path


def build_preview(rendered):
    from PIL import Image, ImageDraw
    tw, th = 360, 480
    cols, rows = 4, 3
    sheet = Image.new("RGB", (tw * cols, th * rows), (18, 18, 20))
    draw = ImageDraw.Draw(sheet)
    for i, (fn, path) in enumerate(rendered):
        im = Image.open(path).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        x = (i % cols) * tw
        y = (i // cols) * th
        sheet.paste(im, (x, y))
        draw.rectangle([x, y, x + tw, y + 26], fill=(18, 18, 20))
        draw.text((x + 10, y + 6), fn, fill=(245, 242, 235))
    PREVIEW_OUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(PREVIEW_OUT, quality=90)


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TMP_DIR.mkdir(parents=True, exist_ok=True)
    katex_htmls = prerender_katex([c["formula"] for c in COVERS])
    with ThreadPoolExecutor(max_workers=4) as ex:
        rendered = list(ex.map(render_one, zip(COVERS, katex_htmls)))
    build_preview(rendered)
    print(f"Generated {len(rendered)} covers -> {OUT_DIR}")
    print(f"Preview sheet -> {PREVIEW_OUT}")


if __name__ == "__main__":
    main()
