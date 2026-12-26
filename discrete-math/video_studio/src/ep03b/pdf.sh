#!/bin/sh
set -eu
cd "$(dirname "$0")"
mkdir -p ../../qc/ep03b
lualatex -no-shell-escape -halt-on-error -interaction=nonstopmode -output-directory=../../qc/ep03b ../../out/EP03B_自测解析.tex > ../../qc/ep03b/pdf.txt || { tail -50 ../../qc/ep03b/pdf.txt; exit 1; }
cd ../../qc/ep03b
grep -E 'Warning|Overfull|Output written|Missing character' pdf.txt || true
pdftoppm -scale-to 1210 -png EP03B_自测解析.pdf answer
pdftotext -layout EP03B_自测解析.pdf - | head -48
pdffonts EP03B_自测解析.pdf
