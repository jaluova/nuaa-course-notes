from timings import *
import math, wave
SR=48000
fps=30
spf=SR//fps
out=home.parents[1]/'out'
qc=home.parents[1]/'qc/ep03b'
vc=home/'voice'
def filterv(x,filters):
    return np.frombuffer(sp.check_output(['ffmpeg','-loglevel','error','-f','f32le','-ar','48000','-ac','1','-i','-','-af',filters,'-f','f32le','-'],input=x.astype('f').tobytes()),dtype=np.float32)
def stamp(s):
    t=round(s*1000)
    return '%02d:%02d:%02d,%03d'%(t//3600000,t//60000%60,t//1000%60,t%1000)
def clean(x):
    x=x.rstrip('。，').replace('换成且呢','换成「且」呢').replace('遇到并非','遇到「并非」').replace('最外面加个非','最外面加个「非」').replace('两段用且','两段用「且」').replace('配且','配「且」').replace('题目说，全总个体域','题目说「全总个体域」')
    return x
def make():
    timeline=[]
    srt=[]
    voices=[]
    offset=0
    for i,words in enumerate(script):
        v=wav(vc/f'{i:02d}.mp3')
        c=timing(i,v,False)
        changes={2:{4:10.47,5:12.01,6:14.75},6:{1:2.89},7:{6:13.39},9:{5:11.94},10:{2:4.24,3:6.07}}
        for index,sec in changes.get(i,{}).items(): c[index]=sec
        tempo={0:1.027,1:1.035,7:.945,11:1.035}.get(i,1)
        if tempo!=1:v=filterv(v,'atempo=%f'%tempo)
        lead=6 if i in [0,1,4,6,8,11] else 3
        dur=lead+int(math.ceil(len(v)/spf))+(175 if i==11 else 4)
        cues=[round(t*30/tempo)+lead for t in c]
        end=lead+round(len(v)/spf)-1
        subs=[clean(s) for s in words]
        for k,t in enumerate(cues):
            se=(cues+[end])[k+1]
            srt.append(str(len(srt)+1)+'\n'+stamp((offset+t)/30)+' --> '+stamp((offset+se)/30)+'\n'+subs[k]+'\n')
        timeline.append(dict(scene=i,frame=offset,length=dur,cues=cues,text=subs,end=end,speed=tempo))
        # Mild per-take level matching over speech only
        block=np.mean(v[:len(v)//4800*4800].reshape(-1,4800)**2,axis=1)
        gain=10**(-19.8/20)/np.sqrt(np.mean(block[block>block.max()*.018]))
        voices.append(((offset+lead)*spf,v*gain))
        offset+=dur
    n=offset*spf
    print(offset,offset/30)
    (home/'timeline.json').write_text(json.dumps(timeline,ensure_ascii=False,indent=2))
    (out/'EP03B.srt').write_text('\n'.join(srt))
    a=np.zeros(n,'f')
    for s,v in voices:a[s:s+len(v)]+=v
    # Minimal tuned felt-piano cues in the pauses. No continuously looping beat.
    b=np.zeros(n,'f')
    def note(start,midi,loud=.027,length=1.65):
        f=440*2**((midi-69)/12)
        st=int(start*SR)
        t=np.arange(min(len(b)-st,int(length*SR)))/SR
        x=2*math.pi*f*t
        env=(1-np.exp(-t*158))*np.exp(-4.4*t/length)*np.minimum(1,(length-t)/.1)
        y=np.sin(x)+.36*np.sin(x*1.0013)+.20*np.sin(2.002*x)*np.exp(-4*t)+.08*np.sin(3.006*x)*np.exp(-6*t)
        b[st:st+len(t)]+=y*env*loud
    for j,i in enumerate([0,1,4,6,8,11]):
        start=timeline[i]['frame']/30
        for k,midi in enumerate([[50,57,64,66],[55,62,69],[52,59,66,71],[54,61,69],[55,62,71,74],[50,57,64,66]][j]):
            note(start+.07*k,midi,.019 if i else .026,2.65)
    def at(i,k):return (timeline[i]['frame']+timeline[i]['cues'][k])/30
    for i,k,p in [(0,3,64),(2,7,69),(3,7,66),(6,4,64),(7,6,61),(9,2,62),(10,5,69)]:
        note(at(i,k),p,.019,.85)
    for d,midi in enumerate([69,71,74]):
        note(at(4,3)+d*.53,midi,.021,.75)
        note(at(5,2)+[0,1.74,3.62][d],midi,.021,.75)
    for j,x in enumerate([62,69,76,78,74]):
        note(at(11,4)+2.61+j*.19,x,.021,2.7)
    for i,k in [(0,0),(4,2),(6,0),(8,1),(10,0)]:
        s=round(SR*at(i,k))
        z=wav(home.parents[1]/'public/audio/sfx'/('paper_turn.wav' if i in [6,10] else 'mech_tick.wav'))
        b[s:s+len(z)]+=z*.036/max(abs(z))
    mix=a+b
    with wave.open(str(qc/'dry.wav'),'wb') as w:
        w.setparams((1,2,SR,n,'NONE','')); w.writeframes((np.clip(mix,-1,1)*32767).astype('<i2').tobytes())
    flt='highpass=f=65,acompressor=threshold=0.17:ratio=1.7:attack=6:release=135,loudnorm=I=-15:TP=-2:LRA=7'
    cm=['ffmpeg','-y','-hide_banner','-nostdin','-i',str(qc/'dry.wav'),'-af']
    r=sp.run(cm+[flt+':print_format=json','-f','null','-'],capture_output=True,check=True)
    j=json.loads(r.stderr.decode().split('[Parsed_loudnorm')[-1].split(']',1)[1].strip().split('}')[0]+'}')
    flt+=':measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:measured_thresh={input_thresh}:offset={target_offset}:linear=true'.format(**j)
    sp.run(cm+[flt,'-ar','48000','-c:a','pcm_s16le',str(home/'mix.wav')],check=True,stderr=sp.DEVNULL)
if __name__=='__main__':make()
