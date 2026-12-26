#!/usr/bin/env python3
"""
Generate minimalist Warm-Paper + Vermilion + Offline KaTeX cover (1080x1440 PNG)
for Discrete Math EP09 Bonus (ep09b_cover.png), matching scripts/build_covers.py layout.
"""
import html
import json
import os
import subprocess
from pathlib import Path

PROJECT_DIR = Path("./video_studio")
OUT_PATH = PROJECT_DIR / "out/covers/ep09b_cover.png"
TMP_DIR = Path("/tmp/lisan_ep09b_cover")
SHELL_BIN = Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
KATEX_CSS = (PROJECT_DIR / "src/vendor/katex/katex.min.css").as_uri()
KATEX_MJS = str(PROJECT_DIR / "src/vendor/katex/katex.mjs")
PAPER_TEX = (PROJECT_DIR / "public/textures/warm_paper_macro.png").as_uri()

SPEC = {
    "eyebrow": "离散数学 · 番外答疑",
    "tag": "EP09 番外",
    "title_lines": ["哈斯图秒判", "是不是「格」"],
    "formula": r"\operatorname{lub}\{b,c\} \;\;|\;\; \operatorname{glb}\{d,e\}",
    "formula_size": 52,
    "subtitle": "两步找界 · 拆透蝴蝶结反例 · 3 道看图小练",
    "footer": "含 3 道阶梯自测题",
}


def prerender_katex(formula: str) -> str:
    env = os.environ.copy()
    env["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + env.get("PATH", "")
    script = f"""
import katex from {json.dumps(Path(KATEX_MJS).as_uri())};
const out = katex.renderToString({json.dumps(formula)}, {{ displayMode: true, throwOnError: false }});
process.stdout.write(out);
"""
    return subprocess.check_output(
        ["node", "--input-type=module", "-e", script],
        env=env,
        text=True,
    )


def build_html(spec: dict, katex_html: str) -> str:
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
    font-family: "SF Mono", Menlo, Monaco, "PingFang SC", sans-serif;
    font-size: 46px;
    font-weight: 800;
    letter-spacing: 0.02em;
    color: #D94429;
    line-height: 1;
  }}
  .title {{
    margin-top: 46px;
    font-family: "Songti SC", "STSong", "Noto Serif CJK SC", serif;
    font-size: 118px;
    font-weight: 900;
    line-height: 1.15;
    letter-spacing: -0.02em;
    color: #151412;
  }}
  .underline-wrap {{
    margin-top: 20px;
    width: 460px;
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
        <span><span class="accent-dot"></span>3 分钟慢放看透 · 考场直接照抄</span>
        <span class="footer-right">{footer_escaped}</span>
      </div>
    </div>
  </div>
</body>
</html>
"""


def main():
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    TMP_DIR.mkdir(parents=True, exist_ok=True)
    katex_html = prerender_katex(SPEC["formula"])
    html_path = TMP_DIR / "ep09b_cover.html"
    html_path.write_text(build_html(SPEC, katex_html), encoding="utf-8")
    cmd = [
        str(SHELL_BIN),
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        "--window-size=1080,1440",
        f"--screenshot={OUT_PATH}",
        html_path.as_uri(),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=30)
    print(f"[COVER] Generated {OUT_PATH} ({OUT_PATH.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
