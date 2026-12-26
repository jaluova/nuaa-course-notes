"""Typeset complete lines, keeping TeX spacing and a separate ink mask for each animated phrase."""
from pathlib import Path
from tempfile import TemporaryDirectory
import numpy as np, pymupdf, subprocess as sp
from PIL import Image
home=Path(__file__).resolve().parent
bank=dict(l.split(' ',1) for l in (home/'equations.txt').read_text().splitlines() if l)
target=home/'math'
target.mkdir(exist_ok=True)
doc=r'''\documentclass[10pt]{article}
\usepackage{amsmath,amssymb,xcolor}
\usepackage[paperwidth=440pt,paperheight=90pt,margin=10pt]{geometry}
\pagestyle{empty}
\begin{document}
'''
for key,expr in bank.items():
    tex=''
    for i,p in enumerate(expr.split('|')):
        assert i<8
        tex+=r'\color[RGB]{'+','.join(str(255*((i>>k)&1)) for k in range(3))+'}'+p
    doc+=r'\noindent\hbox{$\displaystyle '+tex+r'$}\newpage'+'\n'
doc+=r'\end{document}'
(home/'equations.tex').write_text(doc)
with TemporaryDirectory() as tmp:
    p=sp.run(['pdflatex','-halt-on-error','-interaction=nonstopmode',str(home/'equations.tex')],cwd=tmp,capture_output=True)
    if p.returncode: print(p.stdout.decode()[-1200:]);p.check_returncode()
    pdf=pymupdf.open(str(Path(tmp)/'equations.pdf'))
    assert len(pdf)==len(bank)
    for (name,txt),page in zip(bank.items(),pdf):
        a=page.get_pixmap(matrix=pymupdf.Matrix(9.03,9.03),alpha=True)
        ar=np.frombuffer(a.samples,np.uint8).reshape(a.height,a.width,4)
        yy,xx=np.where(ar[:,:,3]>0)
        ar=ar[yy.min()-2:yy.max()+3,xx.min()-2:xx.max()+3,:]
        ids=np.sum((ar[:,:,:3]>ar[:,:,3:]/2)*[1,2,4],axis=2)
        alpha=ar[:,:,3]
        assert set(np.unique(ids[alpha>8]))==set(range(1+txt.count('|'))),(name,set(np.unique(ids[alpha>8])))
        Image.fromarray(np.stack([ids.astype(np.uint8),alpha],axis=-1)).save(target/(name+'.png'))
        print('%-10s %4d %3d   %4.1f'%(name,ar.shape[1],ar.shape[0],min(72,925*90/ar.shape[1])))
