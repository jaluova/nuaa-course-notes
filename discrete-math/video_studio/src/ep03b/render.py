from draw import *
import subprocess as sp,time,hashlib
def render():
    out=studio/'out/lisan_ep03b_quantifiers.mp4'
    vpath=qc/'render.mp4'
    cmd=['ffmpeg','-hide_banner','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','1080x1440','-r','30','-i','-','-i',str(home/'mix.wav'),'-map','0:v:0','-map','1:a:0','-vf','scale=out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:v','libx264','-preset','veryfast','-threads','5','-crf','15','-g','90','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart','-metadata','title=一阶逻辑自然语言符号化（全总个体域与量词翻译）','-metadata','comment=离散数学 EP03B',str(vpath)]
    t0=time.monotonic()
    with sp.Popen(cmd,stdin=sp.PIPE) as proc:
        for i,sc in enumerate(timeline):
            print(i,starts[i],round(time.monotonic()-t0,2),issues,flush=True)
            for local in range(sc['length']):
                img=frame(i,local)
                if i==11 and local in [sc['length']-150,sc['length']-1]:
                    print('freeze',hashlib.sha256(img).hexdigest(),flush=True)
                proc.stdin.write(memoryview(img).cast('B'))
        proc.stdin.close()
        if proc.wait()!=0:raise RuntimeError('encode')
    assert not issues,issues
    vpath.replace(out)
    print('Rendered',total,round(time.monotonic()-t0,1),out)
if __name__=='__main__':render()
