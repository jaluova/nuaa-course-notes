import numpy as np, subprocess as sp,re,json
from pathlib import Path
home=Path(__file__).resolve().parent
def wav(f,rate=48000):
    return np.frombuffer(sp.check_output(['ffmpeg','-nostdin','-loglevel','error','-i',str(f),'-ar',str(rate),'-ac','1','-f','f32le','-']),dtype=np.float32)
script=[re.sub('<#.*?#>','',l[3:]).split('|') for l in (home/'script.txt').read_text().splitlines()]
def timing(i,v,printout=True):
    seg=json.loads((home/'voice'/('%02d.json'%i)).read_text())
    words=script[i]
    assert ''.join(words).replace(' ','')==''.join(row['text'] for row in seg).replace(' ','')
    rms=10*np.log10(np.mean((v[:len(v)//480*480].reshape(-1,480))**2,axis=1)+1e-12)
    change=np.diff(np.r_[0,(rms<-42).astype(int),0])
    gaps=[(a/100,b/100) for a,b in zip(np.where(change==1)[0],np.where(change==-1)[0]) if b-a>=9]
    cues=[0.]
    for k in range(1,len(words)):
        L=len(''.join(words[:k]).replace(' ',''))
        for row in seg:
            raw=row['text'].replace(' ','')
            if L>=len(raw):
                L-=len(raw);continue
            t0=row['time_begin']/1000
            t1=row['time_end']/1000
            def w(s):return sum(.13 if c in '？。！' else (.09 if c=='，' else .21) for c in s)
            tgt=t0+(t1-t0)*w(raw[:L])/w(raw)
            # Punctuation pauses have priority over short gaps inside a word.
            cand=[(abs((a+b)/2-tgt)-min(.25,b-a)*.85, b-.09) for a,b in gaps if abs((a+b)/2-tgt)<.49 and a>cues[-1]+.5]
            cues.append(min(cand)[1] if cand else round(tgt,2))
            break
    if printout: 
        print(i,round(len(v)/48000,2), ' '.join('%4.2f%s'%(t,w[:5]) for t,w in zip(cues,words)))
        print('   ',' '.join('%4.2f-%4.2f'%(a,b) for a,b in gaps if b-a>.125))
    return cues
if __name__=='__main__':
    for i in range(len(script)): timing(i,wav(home/'voice'/('%02d.mp3'%i)))
