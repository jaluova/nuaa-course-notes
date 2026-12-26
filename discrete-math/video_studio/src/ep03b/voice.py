from pathlib import Path
import re,sys,json,urllib.request,hashlib,subprocess,time
from concurrent.futures import ThreadPoolExecutor
root=Path(__file__).resolve().parent
folder=root/'voice'
folder.mkdir(exist_ok=True)
def speak(name,utterance):
    dst=folder/name
    if dst.with_suffix('.mp3').exists() and dst.with_suffix('.txt').read_text()==utterance:
        print('have',name, flush=True);return
    import os
    key=os.getenv('MINIMAX_API_KEY')
    if not key:
        key=next(l.split('=',1)[1].strip().strip('"').strip("'") for l in (root.parents[1]/'.env').read_text().splitlines() if l.startswith('MINIMAX_API_KEY='))
    payload=dict(model='speech-2.8-hd',text=utterance,stream=False,subtitle_enable=True,
        voice_setting=dict(voice_id='Chinese (Mandarin)_Gentleman',speed=1.0,vol=1.0,pitch=0),
        audio_setting=dict(sample_rate=32000,bitrate=128000,format='mp3',channel=1))
    req=urllib.request.Request('https://api.minimaxi.com/v1/t2a_v2',data=json.dumps(payload).encode(),headers={'Authorization':'Bearer '+key,'Content-Type':'application/json'})
    with urllib.request.urlopen(req,timeout=90) as resp: j=json.load(resp)
    status=j.get('base_resp',{})
    if status.get('status_code')!=0:
        raise RuntimeError(name,status.get('status_code'),status.get('status_msg','')[:90])
    dst.with_suffix('.txt').write_text(utterance)
    dst.with_suffix('.mp3').write_bytes(bytes.fromhex(j['data']['audio']))
    print(name,j.get('extra_info',{}).get('audio_length'),flush=True)
    if j['data'].get('subtitle_file'):
        try:
            with urllib.request.urlopen(j['data']['subtitle_file'],timeout=45) as r: dst.with_suffix('.json').write_bytes(r.read())
        except Exception: print(name,'no timing')
if __name__=='__main__':
    lines=(root/'script.txt').read_text().strip().splitlines()
    items=[l.split(' ',1) for l in lines if l and not l.startswith('#')]
    for k,s in items:
        if len(sys.argv)==1 or k in sys.argv[1:]:
            speak(k,s.replace('|',''))
