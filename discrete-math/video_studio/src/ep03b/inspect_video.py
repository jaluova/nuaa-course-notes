from draw import *
import subprocess as sp,hashlib, json,re
out=studio/'out/lisan_ep03b_quantifiers.mp4'
# Compare freshly decoded frames with the expected timeline. FFmpeg checks all packets.
info=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(out)]))
(qc/'streams.json').write_text(json.dumps(info,indent=2))
v,a=info['streams'][:2]
print(v['codec_name'],v['width'],v['height'],v['duration'],v['nb_frames'],v['r_frame_rate'],a['codec_name'],a['sample_rate'],a['duration'],flush=True)
assert v['width']==1080 and v['height']==1440 and int(v['nb_frames'])==total and v['r_frame_rate']=='30/1'
assert 180<float(v['duration'])<240 and abs(float(a['duration'])-float(v['duration']))<.04
targets=[(0,3.5),(1,16),(2,17),(3,10.56),(4,14.65),(5,17.65),(6,18.72),(7,24.3),(8,11.26),(9,16.6),(10,13.77),(11,16.09)]
indices=[starts[i]+timeline[i]['cues'][0]+round(sec*30/timeline[i]['speed']) for i,sec in targets]
select='+'.join('eq(n\\,%d)'%i for i in indices)
cmd=['ffmpeg','-nostdin','-hide_banner','-nostats','-xerror','-i',str(out),'-map','0:v','-vf','select='+select+',scale=354:472:flags=lanczos','-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-','-map','0:a','-af','ebur128=peak=true:framelog=verbose','-f','null','-']
proc=sp.run(cmd,capture_output=True)
(qc/'analysis.log').write_bytes(proc.stderr)
print(proc.stderr.decode()[-650:])
proc.check_returncode()
arr=np.frombuffer(proc.stdout,dtype=np.uint8).reshape(-1,472,354,3)
assert len(arr)==12
result=Image.new('RGB',(4*358,3*476),'#888888')
for j,im in enumerate(arr):
    result.paste(Image.fromarray(im),(j%4*358,j//4*476))
    ref=np.asarray(now(*targets[j]).resize((354,472),Image.Resampling.LANCZOS))
    err=abs(im.astype(float)-ref).mean()
    print(indices[j],round(err,3))
    assert err<6
result.save(qc/'final.jpg',quality=94)
