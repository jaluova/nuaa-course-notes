#!/usr/bin/env python3
"""Compile all 22 video quiz Section-2 LaTeX answers into a clean XeLaTeX PDF."""
import re
import subprocess
from pathlib import Path

OUT_DIR = Path("./video_studio/out")
DEST_DIR = Path("./latex/视频自测答案")
TEX_PATH = DEST_DIR / "离散数学-全部22集视频自测题答案汇编.tex"

EPS = [
    ("ep01", "EP01 · 主析取与主合取范式"),
    ("ep02", "EP02 · 命题逻辑推理证明（CP 规则）"),
    ("ep03", "EP03 · 一阶符号化与前束范式"),
    ("ep04", "EP04 · 三大闭包与偏序哈斯图"),
    ("ep05", "EP05 · 握手定理、邻接矩阵与 Dijkstra"),
    ("ep06", "EP06 · 树叶方程、Kruskal 与 Huffman"),
    ("ep07", "EP07 · 欧拉图、哈密顿图与平面图"),
    ("ep08", "EP08 · 常系数线性递推方程"),
    ("ep09", "EP09 · 格与布尔代数"),
    ("ep09b", "EP09 番外 · 哈斯图秒判是不是「格」"),
    ("ep10", "EP10 · 代数系统与群"),
    ("ep11", "EP11 · 格的代数证明与有限布尔代数同构"),
    ("ep12", "EP12 · 二部图匹配与 Hall 条件"),
    ("ep13", "EP13 · 环域零因子与非阿贝尔群"),
    ("ep14", "EP14 · 等价商集与关系矩阵计数"),
    ("ep15", "EP15 · 嵌套容斥、函数左复合与集合证明"),
    ("ep16", "EP16 · 一阶造反例与归谬法推理"),
    ("ep17", "EP17 · 关系左复合与复合闭包"),
    ("ep18", "EP18 · 集合等势与可数集基数"),
    ("ep19", "EP19 · 表达式树、对偶图与点着色"),
    ("ep20", "EP20 · 隔板法、铺砖建模与非线性换元"),
    ("ep21", "EP21 · 有限群子群、元素阶与代数同态"),
]

PREAMBLE = r"""% 使用 XeLaTeX 编译
\documentclass[UTF8,10.5pt,fontset=none]{ctexart}
\usepackage[a4paper,left=19mm,right=19mm,top=19mm,bottom=18mm,headheight=14pt,headsep=5mm,footskip=10mm]{geometry}
\usepackage{fontspec}
\setmainfont{lmroman10-regular.otf}[BoldFont=lmroman10-bold.otf,ItalicFont=lmroman10-italic.otf]
\setCJKmainfont{FandolSong-Regular.otf}[BoldFont=FandolHei-Regular.otf]
\setCJKsansfont{FandolHei-Regular.otf}[BoldFont=FandolHei-Bold.otf]
\setCJKmonofont{FandolFang-Regular.otf}
\usepackage{amsmath,unicode-math}
\setmathfont{latinmodern-math.otf}
\usepackage{array,booktabs,enumitem,fancyhdr,lastpage,needspace,tabularx,xcolor}
\usepackage[unicode,colorlinks=true,linkcolor=black,urlcolor=black]{hyperref}

\definecolor{accent}{HTML}{B8321E}
\definecolor{rulegray}{HTML}{D6D1C7}
\definecolor{softbg}{HTML}{F8F6F1}

\newcommand{\examfoot}{\fontsize{9}{12}\selectfont 第 \thepage{} 页\enspace / \enspace 共 \pageref*{LastPage} 页}
\fancypagestyle{plain}{\fancyhf{}\fancyfoot[C]{\examfoot}\renewcommand{\headrulewidth}{0pt}}
\pagestyle{fancy}
\fancyhf{}
\fancyhead[L]{\fontsize{9}{12}\selectfont 《离散数学》配套视频 · 全部 22 集自测题详解汇编}
\fancyhead[R]{\fontsize{9}{12}\selectfont LaTeX 完整解析版}
\fancyfoot[C]{\examfoot}
\renewcommand{\headrulewidth}{0.35pt}
\setlength{\parindent}{0pt}
\setlength{\parskip}{3pt}
\linespread{1.18}
\raggedbottom
\setlist[itemize]{leftmargin=1.8em,itemsep=2pt,topsep=2pt,parsep=0pt}
\setlist[enumerate]{leftmargin=2.0em,itemsep=2pt,topsep=2pt,parsep=0pt}

\newcommand{\epsection}[1]{%
  \par\Needspace{7\baselineskip}\addvspace{12pt}%
  \refstepcounter{section}\addcontentsline{toc}{section}{#1}%
  {\color{accent}\rule{\linewidth}{1.1pt}}\par\nobreak\vspace{3pt}%
  {\fontsize{12.5}{16}\selectfont\bfseries #1}\par\nobreak\vspace{3pt}%
}
\newcommand{\qhead}[1]{%
  \par\Needspace{4\baselineskip}\addvspace{6pt}%
  {\fontsize{10.8}{14}\selectfont\bfseries\color{accent} #1}\par\nobreak\vspace{2pt}%
}

\hypersetup{pdftitle={《离散数学》配套视频——全部22集自测题答案汇编}}

\begin{document}
\thispagestyle{plain}
\begin{center}
  {\fontsize{16}{22}\selectfont\bfseries 《离散数学》配套视频 · 全部 22 集自测题答案汇编}\\[5pt]
  {\small 基础核心 10 集（EP01–EP10）\quad$\vert$\quad 番外答疑（EP09 番外）\quad$\vert$\quad 难题攻坚与考纲补齐（EP11–EP21）}\\[4pt]
  {\footnotesize 说明：每集对应视频结尾 3 道阶梯自测题的完整考场规范解析，点击下方目录可直接跳转对应集数。}
\end{center}
\vspace{2pt}
{\small\tableofcontents}
\clearpage
"""

UNICODE_TEXT_MAP = {
    "✓": r"$\checkmark$",
    "✗": r"$\times$",
    "✅": r"$\checkmark$",
    "❌": r"$\times$",
    "⇒": r"$\Rightarrow$",
    "⇔": r"$\Leftrightarrow$",
    "→": r"$\to$",
    "↔": r"$\leftrightarrow$",
    "≤": r"$\le$",
    "≥": r"$\ge$",
    "≠": r"$\ne$",
    "≈": r"$\approx$",
    "≅": r"$\cong$",
    "∈": r"$\in$",
    "∉": r"$\notin$",
    "⊆": r"$\subseteq$",
    "⊂": r"$\subset$",
    "∪": r"$\cup$",
    "∩": r"$\cap$",
    "∅": r"$\varnothing$",
    "∧": r"$\land$",
    "∨": r"$\lor$",
    "¬": r"$\neg$",
    "∀": r"$\forall$",
    "∃": r"$\exists$",
    "⊕": r"$\oplus$",
    "⊙": r"$\odot$",
    "⊗": r"$\otimes$",
    "∘": r"$\circ$",
    "×": r"$\times$",
    "÷": r"$\div$",
    "·": "·",
    "≡": r"$\equiv$",
    "≼": r"$\preccurlyeq$",
    "≽": r"$\succcurlyeq$",
    "⟨": r"$\langle$",
    "⟩": r"$\rangle$",
    "ℕ": r"$\mathbb{N}$",
    "ℤ": r"$\mathbb{Z}$",
    "ℚ": r"$\mathbb{Q}$",
    "ℝ": r"$\mathbb{R}$",
    "ℵ": r"$\aleph$",
    "₀": r"$_0$",
    "₁": r"$_1$",
    "₂": r"$_2$",
    "₃": r"$_3$",
    "₄": r"$_4$",
    "₅": r"$_5$",
    "₆": r"$_6$",
    "₇": r"$_7$",
    "₈": r"$_8$",
    "₉": r"$_9$",
    "²": r"$^2$",
    "³": r"$^3$",
    "ⁿ": r"$^n$",
    "⁻¹": r"$^{-1}$",
    "−": r"$-$",
    "■": r"（证毕）",
    "□": r"（证毕）",
    "①": "(1)",
    "②": "(2)",
    "③": "(3)",
    "④": "(4)",
    "⑤": "(5)",
    "⑥": "(6)",
    "👇": "",
}

def clean_math(m: str) -> str:
    # Ensure valid XeLaTeX/unicode-math commands
    m = m.replace(r"\blacksquare", r"\text{（证毕）}")
    m = m.replace(r"\square", r"\text{（证毕）}")
    m = m.replace(r"\not\Longleftrightarrow", r"\not\iff")
    m = m.replace(r"\not\iff", r"\mathrel{\ooalign{$\Longleftrightarrow$\cr\hidewidth$/$\hidewidth}}")
    m = m.replace("✓", r"\checkmark")
    m = m.replace("✗", r"\times")
    m = m.replace("（", r"\text{（}").replace("）", r"\text{）}")
    return m

def escape_plain(text: str) -> str:
    # Escape LaTeX specials outside math mode
    out = []
    i = 0
    while i < len(text):
        ch = text[i]
        if text[i:i+2] == "⁻¹":
            out.append(r"$^{-1}$")
            i += 2
            continue
        if ch in UNICODE_TEXT_MAP:
            out.append(UNICODE_TEXT_MAP[ch])
        elif ch == "\\":
            out.append(r"\textbackslash{}")
        elif ch == "%":
            out.append(r"\%")
        elif ch == "&":
            out.append(r"\&")
        elif ch == "#":
            out.append(r"\#")
        elif ch == "_":
            out.append(r"\_")
        elif ch == "^":
            out.append(r"\^{}")
        elif ch == "~":
            out.append(r"$\sim$")
        elif ch == "{":
            out.append(r"\{")
        elif ch == "}":
            out.append(r"\}")
        else:
            out.append(ch)
        i += 1
    return "".join(out)

def convert_math_code(s: str) -> str:
    tokens = re.split(r"(\$\$[^$]+\$\$|\$[^$\n]+\$|`[^`\n]+`)", s)
    out = []
    for tok in tokens:
        if not tok:
            continue
        if tok.startswith("$$") and tok.endswith("$$"):
            out.append(r"\[" + clean_math(tok[2:-2].strip()) + r"\]")
        elif tok.startswith("$") and tok.endswith("$"):
            out.append("$" + clean_math(tok[1:-1]) + "$")
        elif tok.startswith("`") and tok.endswith("`"):
            out.append(r"\texttt{" + escape_plain(tok[1:-1]) + "}")
        else:
            out.append(escape_plain(tok))
    return "".join(out)

def convert_inline(s: str) -> str:
    # Handle italic note *(...)* wrapping entire paragraph
    if s.startswith("*(") and s.endswith(")*"):
        return r"{\small\color{black!75} （" + convert_inline(s[2:-2]) + r"）}"
    # Handle **...** bold spans EVEN when they contain $...$ math
    parts = re.split(r"(\*\*[^\n]+?\*\*)", s)
    out = []
    for part in parts:
        if not part:
            continue
        if part.startswith("**") and part.endswith("**") and len(part) > 4:
            out.append(r"\textbf{" + convert_math_code(part[2:-2]) + "}")
        else:
            out.append(convert_math_code(part))
    return "".join(out)

def extract_section2(md_path: Path) -> str:
    lines = md_path.read_text(encoding="utf-8").splitlines()
    h2_idxs = [i for i, ln in enumerate(lines) if re.match(r"^##\s+", ln)]
    if len(h2_idxs) >= 2:
        sec_lines = lines[h2_idxs[1] + 1:]
    else:
        sec_lines = lines
    return "\n".join(sec_lines)

def md_to_latex(md: str) -> str:
    lines = md.splitlines()
    out = []
    i = 0
    in_ul = False
    in_ol = False

    def close_lists():
        nonlocal in_ul, in_ol
        if in_ul:
            out.append(r"\end{itemize}")
            in_ul = False
        if in_ol:
            out.append(r"\end{enumerate}")
            in_ol = False

    while i < len(lines):
        raw = lines[i]
        s = raw.strip()

        # Skip horizontal rules and empty lines
        if not s or s == "---":
            close_lists()
            i += 1
            continue

        # Multi-line display math $$ ... $$
        if s.startswith("$$"):
            close_lists()
            if s.endswith("$$") and len(s) > 4:
                body = s[2:-2].strip()
                out.append(r"\[" + "\n" + clean_math(body) + "\n" + r"\]")
                i += 1
                continue
            buf = [s[2:]]
            i += 1
            while i < len(lines) and not lines[i].strip().endswith("$$"):
                buf.append(lines[i])
                i += 1
            if i < len(lines):
                last = lines[i].strip()
                buf.append(last[:-2])
                i += 1
            body = "\n".join(buf).strip()
            out.append(r"\[" + "\n" + clean_math(body) + "\n" + r"\]")
            continue

        # Code block ``` ... ```
        if s.startswith("```"):
            close_lists()
            buf = []
            i += 1
            while i < len(lines) and not lines[i].strip().startswith("```"):
                buf.append(lines[i])
                i += 1
            i += 1
            out.append(r"\begin{quote}\small\ttfamily")
            for bl in buf:
                out.append(escape_plain(bl) + r"\\")
            out.append(r"\end{quote}")
            continue

        # Markdown table
        if s.startswith("|") and s.endswith("|"):
            close_lists()
            tbl = []
            while i < len(lines) and lines[i].strip().startswith("|") and lines[i].strip().endswith("|"):
                tbl.append(lines[i].strip())
                i += 1
            rows = []
            for r in tbl:
                cells = [c.strip() for c in r.strip("|").split("|")]
                if all(re.match(r"^:?-{2,}:?$", c) for c in cells):
                    continue
                rows.append(cells)
            if rows:
                ncols = max(len(r) for r in rows)
                colspec = "l" * ncols
                out.append(r"\par\vspace{3pt}\begin{center}\small\begin{tabular}{" + colspec + r"}\toprule")
                for r_idx, r in enumerate(rows):
                    padded = r + [""] * (ncols - len(r))
                    tex_cells = [convert_inline(c) for c in padded]
                    if r_idx == 0:
                        tex_cells = [r"\textbf{" + c + "}" for c in tex_cells]
                    out.append(" & ".join(tex_cells) + r" \\")
                    if r_idx == 0:
                        out.append(r"\midrule")
                out.append(r"\bottomrule\end{tabular}\end{center}\vspace{3pt}")
            continue

        # Heading ### / ####
        m_h = re.match(r"^#{3,4}\s+(.+)$", s)
        if m_h:
            close_lists()
            out.append(r"\qhead{" + convert_inline(m_h.group(1).strip()) + "}")
            i += 1
            continue

        # Blockquote >
        if s.startswith(">"):
            close_lists()
            qbuf = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                qbuf.append(lines[i].strip().lstrip(">").strip())
                i += 1
            out.append(r"\begin{quote}\small " + " ".join(convert_inline(q) for q in qbuf) + r"\end{quote}")
            continue

        # Bullet list - or *
        m_ul = re.match(r"^[-*•]\s+(.+)$", s)
        if m_ul:
            if in_ol:
                out.append(r"\end{enumerate}")
                in_ol = False
            if not in_ul:
                out.append(r"\begin{itemize}")
                in_ul = True
            out.append(r"\item " + convert_inline(m_ul.group(1).strip()))
            i += 1
            continue

        # Numbered list 1. (preserve exact number across nested bullet blocks)
        m_ol = re.match(r"^(\d+)\.\s+(.+)$", s)
        if m_ol:
            close_lists()
            num = m_ol.group(1)
            out.append(r"\par\vspace{2.5pt}\textbf{" + num + r".}\enspace " + convert_inline(m_ol.group(2).strip()) + "\n")
            i += 1
            continue

        # Regular paragraph
        close_lists()
        out.append(convert_inline(s) + "\n")
        i += 1

    close_lists()
    return "\n".join(out)

def main():
    parts = [PREAMBLE]
    for code, title in EPS:
        md_path = OUT_DIR / f"{code}_comment_answers.md"
        sec2 = extract_section2(md_path)
        parts.append(r"\epsection{" + escape_plain(title) + "}")
        parts.append(md_to_latex(sec2))
    parts.append(r"\end{document}")
    TEX_PATH.write_text("\n".join(parts), encoding="utf-8")
    print(f"Wrote {TEX_PATH} ({TEX_PATH.stat().st_size} bytes)")

    for pass_i in range(2):
        res = subprocess.run(
            ["xelatex", "-interaction=nonstopmode", "-halt-on-error", TEX_PATH.name],
            cwd=str(DEST_DIR),
            capture_output=True,
            text=True,
        )
        if res.returncode != 0:
            print(f"XELATEX PASS {pass_i+1} FAILED!")
            print("\n".join(res.stdout.splitlines()[-40:]))
            raise SystemExit(1)
        print(f"XeLaTeX pass {pass_i+1} OK!")

    pdf_path = TEX_PATH.with_suffix(".pdf")
    print(f"Compiled PDF: {pdf_path} ({pdf_path.stat().st_size / 1024:.1f} KB)")
    # Render 4 sample pages (TOC, early, mid, late) to /tmp for visual QC
    subprocess.run(["pdftoppm", "-png", "-r", "140", "-f", "1", "-l", "3", str(pdf_path), "/tmp/quiz_pdf_p"], check=True)
    subprocess.run(["pdftoppm", "-png", "-r", "140", "-f", "14", "-l", "15", str(pdf_path), "/tmp/quiz_pdf_mid"], check=True)
    print("Rendered sample preview PNGs to /tmp/quiz_pdf_*.png")

if __name__ == "__main__":
    main()
