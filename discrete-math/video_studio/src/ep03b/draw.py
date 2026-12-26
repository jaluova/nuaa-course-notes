from pathlib import Path
import skia as sk, numpy as np, json, math, bisect, sys, os
from contextlib import contextmanager
from functools import lru_cache
from PIL import Image,ImageDraw
home=Path(__file__).resolve().parent
studio=home.parents[1]
qc=studio/'qc/ep03b'
W,H=1080,1440
timeline=json.loads((home/'timeline.json').read_text())
starts=[s['frame'] for s in timeline]
total=starts[-1]+timeline[-1]['length']
faces={k:sk.Typeface.MakeFromFile(str(Path.home()/'Library/Fonts'/v)) for k,v in dict(s='SourceHanSerifCN-Heavy.otf',h='SourceHanSansCN-Heavy.otf',m='OPPOSans-M.ttf',r='OPPOSans-R.ttf',n='FiraCode-Regular.ttf',d='Roboto-Medium.ttf').items()}
assert all(faces.values())
ivory='#FAF9F4'; navy='#13233E'; blue='#184FBF'; gray='#52617A'; pale='#DDEAFB'; red='#CB352A'; orange='#FF6D47'; light='#F7F9FF'; ice='#A2CAE6'; mint='#75E5CC'; ink2='#112541'; gold='#FFBE65'; linec='#D2D7DA'
issues=set()
pix=np.zeros((H,W,4),np.uint8)
surf=sk.Surface(pix,colorType=sk.ColorType.kRGBA_8888_ColorType)
C=surf.getCanvas()
sampling=sk.SamplingOptions(sk.FilterMode.kLinear,sk.MipmapMode.kLinear)
T=0
def clamp(a):return min(1.,max(0.,a))
def smooth(a):
    a=clamp(a);return a*a*(3-2*a)
def s(t,d=.42):return smooth((T-t)/d)
def pop(t,d=.48):return 1-(1-clamp((T-t)/d))**3
def lerp(a,b,u):return a+(b-a)*u
def rgb(a,b,p):
    return '#'+''.join('%02x'%int(lerp(int(a[i:i+2],16),int(b[i:i+2],16),p)) for i in [1,3,5])
@lru_cache(4096)
def p(c,l=0):
    pa=sk.Paint(Color=0xff000000|int(c[1:],16),AntiAlias=True)
    if l:pa.setStyle(sk.Paint.kStroke_Style);pa.setStrokeWidth(l);pa.setStrokeCap(sk.Paint.kRound_Cap);pa.setStrokeJoin(sk.Paint.kRound_Join)
    return pa
@contextmanager
def at(x=0,y=0,k=1,a=1,angle=0):
    C.save();C.translate(x,y);C.rotate(angle);C.scale(k,k)
    if a<1:C.saveLayerAlpha(None,round(clamp(a)*255))
    yield
    if a<1:C.restore()
    C.restore()
@contextmanager
def appear(t,d=.37,dist=18):
    u=pop(t,d)
    with at(0,dist*(1-u),1,u):yield
def box(x,y,w,h,c,r=0,l=0):C.drawRoundRect(sk.Rect.MakeXYWH(x,y,w,h),r,r,p(c,l))
def dot(x,y,r,c,l=0):C.drawCircle(x,y,r,p(c,l))
def oval(x,y,w,h,c,l=0):C.drawOval(sk.Rect.MakeXYWH(x-w/2,y-h/2,w,h),p(c,l))
def ln(x,y,x1,y1,c,l=3):C.drawLine(x,y,x1,y1,p(c,l))
def poly(pts,c,l=0,closed=True):
    path=sk.Path();path.moveTo(*pts[0])
    for pt in pts[1:]:path.lineTo(*pt)
    if closed:path.close()
    C.drawPath(path,p(c,l))
def path(a,c,l=0):
    q=sk.Path()
    for pt in a:
        if not pt:q.close()
        elif len(pt)==2:
            if q.isEmpty():q.moveTo(*pt)
            else:q.lineTo(*pt)
        elif len(pt)==4:q.quadTo(*pt)
        else:q.cubicTo(*pt)
    C.drawPath(q,p(c,l))
@lru_cache(256)
def font(f,size):
    fo=sk.Font(faces[f],size);fo.setSubpixel(True);fo.setHinting(sk.FontHinting.kNone);fo.setEdging(sk.Font.Edging.kAntiAlias);return fo
@lru_cache(2048)
def measure(t,size,f):
    fo=font(f,size)
    if not all(fo.unicharToGlyph(ord(c)) for c in t):issues.add(('glyph',t,f))
    return fo.measureText(t)
def txt(t,x,y,size,c=navy,f='m',align='c',width=940):
    size=round(size)
    w=measure(t,size,f)
    if w>width:
        size=math.floor(size*width/w);w=measure(t,size,f)
    x0=x-({'c':.5,'r':1,'l':0}[align])*w
    if x0<35 or x0+w>1045:issues.add(('margin',t,int(x0),int(x0+w)))
    C.drawString(t,x0,y+size*(.368 if f in 'shmr' else .34),font(f,size),p(c))
    return w
def group(words,y,size,f='h',x=540):
    width=sum(measure(t,size,f) for t,c in words)
    if width>944:return group(words,y,math.floor(940*size/width),f,x)
    left=x-width/2
    for t,c in words:left+=txt(t,left,y,size,c,f,'l')
@lru_cache(None)
def mask(key):return np.array(Image.open(home/'math'/(key+'.png')))
@lru_cache(300)
def formula(key,cols):
    ar=mask(key)
    colors=np.asarray([[int(col[j:j+2],16) for j in [1,3,5]]+[255] if col else [0]*4 for col in cols],np.uint8)
    a=colors[ar[:,:,0]]
    a[:,:,3]=np.minimum(a[:,:,3],ar[:,:,1])
    return sk.Image.fromarray(a,colorType=sk.ColorType.kRGBA_8888_ColorType,alphaType=sk.AlphaType.kUnpremul_AlphaType,copy=True)
def eq(key,x,y,em=68,c=navy,marks=None,mw=928,al='c',show=None):
    ar=mask(key)
    colors=[c]*8
    for i,v in (marks or {}).items():colors[i]=v
    if show!=None:colors[show:]=[None]*(8-show)
    pic=formula(key,tuple(colors))
    k=min(em/90.,mw/pic.width())
    w,h=pic.width()*k,pic.height()*k
    x0=x-w*{'c':.5,'l':0,'r':1}[al]
    if x0<38 or x0+w>1042: issues.add(('math',key,x0,x0+w))
    C.drawImageRect(pic,sk.Rect.MakeXYWH(x0,y-h/2,w,h),sampling)
    return x0,w
def heart(x,y,k,c,l=0):
    with at(x,y,k):path([(0,43),(-13,32,-50,8,-50,-17),(-50,-47,-18,-55,0,-30),(18,-55,50,-47,50,-17),(50,8,13,32,0,43),()],c,l)
def check(x,y,k=.9,c=blue):
    with at(x,y,k):poly([(-21,-2),(-5,14),(24,-19)],c,8,False)
def cross(x,y,k=.85,c=red):
    with at(x,y,k):ln(-17,-17,17,17,c,7);ln(17,-17,-17,17,c,7)
def table(x,y,k):
    with at(x,y,k):
        shadow='#D6DDE1'
        poly([(-171,79),(20,119),(178,52),(-40,27)],shadow)
        for xx,yy in [(-62,-26),(134,8),(-132,9),(58,38)]:
            poly([(xx-10,yy-35),(xx+12,yy-35),(xx+5,yy+73),(xx-10,yy+70)],'#8C4729')
            poly([(xx+1,yy-37),(xx+13,yy-37),(xx+9,yy+69),(xx,yy+74)],'#64321D')
        poly([(-161,-48),(39,-14),(161,-59),(161,-34),(41,20),(-161,-19)],'#AE5229')
        poly([(39,-14),(161,-59),(161,-34),(40,21)],'#703926')
        poly([(-161,-48),(-45,-99),(161,-59),(39,-7)],'#EEA260')
        for dx,dy,l in [(15,-48,64),(-74,-51,41),(-28,-76,32),(-129,-51,24),(-48,-35,66)]:
            ln(dx,dy,dx+l,dy+l*.19,'#D78749',3)
def portrait(x,y,k,num=0):
    with at(x,y,k):
        hair='#1A263E';skin='#FBC19A';shade='#E79068';shirt=[blue,'#C95034','#1B8078'][num]
        dot(0,0,103,['#BAD7FA','#FBDAA6','#BCEBDA'][num])
        C.save();clip=sk.Path();clip.addCircle(0,0,103);C.clipPath(clip,True)
        if num==1:
            dot(30,-70,26,hair)
            path([(-54,38),(-68,-58,-39,-71,0,-71),(59,-70,48,-38,61,42),()],hair)
        path([(-91,111),(-86,46,-31,39,-11,38),(56,27,89,69,90,111),()],shirt)
        box(-17,16,38,39,skin,8)
        path([(-17,23),(22,17),(20,37),(-17,45),()],shade)
        oval(1,-15,90,100,skin)
        dot(-43,1,10,skin);dot(43,1,10,skin)
        if num==1:
            path([(-49,0),(-53,-55,-42,-68,1,-68),(47,-68,53,-29,47,-1),(30,-11,25,-36),(4,-21,-42,-18),()],hair)
            dot(-47,12,4,gold);dot(47,12,4,gold)
            path([(-28,37),(-10,53,0,53),(25,36),(38,40),(17,67,1,58),(-23,69,-39,41),()],ivory)
        else:
            path([(-46,0),(-66,-63,-21,-73,26,-63),(43,-76),(41,-58),(63,-50,47,-1),(34,-9,32,-33),(2,-24,-3,-30),(-36,-20),(-41,0),()],hair)
            path([(-26,38),(-18,59,21,62,27,38)],ivory,8)
        for j in [-1,1]:
            oval(19*j,-7,5.8,10,hair)
            if num==0:dot(j*21,-7,16,hair,3)
            if num==1:oval(j*27,6,12,6,shade)
        if num==0:ln(-5,-7,5,-7,hair,3)
        path([(-8,13),(0,20,10,12)],hair,3.4)
        if num==2:
            path([(-54,-30),(-52,-78,45,-87,49,-30),()],'#E78C32')
            box(-48,-36,112,12,'#AB5D1E',6)
        C.restore()
def bird(x,y,k,color):
    with at(x,y,k):path([(-17,-6),(-10,-8,-2,-2,0,2),(4,-4,9,-7,17,-8)],color,3.3)
def mountain():
    box(0,0,400,280,'#72B7E6')
    dot(277,79,51,'#FFE39A')
    poly([(0,144),(43,123),(83,143),(151,99),(268,139),(333,92),(400,131),(400,280),(0,280)],'#4679BE')
    poly([(0,216),(60,156),(98,157),(175,62),(202,94),(217,98),(303,185),(400,214),(400,280),(0,280)],'#19458E')
    poly([(76,182),(176,61),(190,115),(173,121),(118,182)],'#A4D9F5')
    poly([(114,131),(175,60),(197,89),(214,97),(241,123),(206,112),(196,120),(173,97),(165,117),(153,112)],'#FFFCDF')
    poly([(0,206),(74,181),(163,208),(246,199),(332,159),(400,142),(400,280),(0,280)],'#16657F')
    poly([(0,220),(117,214),(400,205),(400,280),(0,280)],'#6CBEBF')
    for x,y,l in [(94,242,84),(220,257,48),(199,221,97),(175,228,41),(293,216,58)]:ln(x,y,x+l,y,'#DCF0DE',2)
    for i in range(19):
        x=(i*23)%415
        if 121<x<300:continue
        y=252+25*math.sin(x/140)
        h=(14+16*math.cos(i*5))+(x-196)**2/455
        poly([(x-16,y+22),(x,y-h),(x+17,y+22)],'#102F4F')
    poly([(0,222),(71,246),(185,280),(0,280)],'#102F4F')
    poly([(265,280),(400,227),(400,280)],'#102F4F')
    bird(67,62,.85,navy);bird(97,40,.56,navy)
def coast():
    box(0,0,400,280,'#F5C98E')
    dot(119,93,48,'#FC7143')
    poly([(0,159),(89,131),(140,154),(263,170),(400,125),(400,193),(0,193)],'#CA8370')
    box(0,163,400,117,'#177E8D')
    for i in range(15):
        x=(i*69)%382;y=172+(i*17)%104
        ln(x,y,x+35,y,'#72C4BC',3)
    poly([(222,209),(262,161),(328,150),(400,127),(400,220)],'#133B4A')
    poly([(269,164),(282,68),(307,68),(315,164)],ivory)
    poly([(275,123),(279,93),(309,93),(311,123)],'#EA472B')
    box(274,62,39,8,navy)
    box(280,45,28,18,navy);box(286,48,16,12,'#FFCB67')
    poly([(273,45),(293,28),(314,45)],'#C33627')
    poly([(85,226),(132,169),(132,226)],ivory);poly([(139,193),(162,226),(139,226)],'#F8C969')
    poly([(81,231),(164,231),(153,241),(91,241)],navy)
    bird(186,64,.9,navy);bird(221,86,.66,navy)
def city():
    box(0,0,400,280,'#97CCD3')
    for x,y,w in [(9,103,77),(83,85,67),(130,126,173),(242,50,111),(338,127,80)]:
        box(x,y,w,280-y,'#6095A8')
    for i,(x,y,w,col) in enumerate([(-20,56,107,'#E47341'),(81,142,108,'#F4C37D'),(204,95,89,'#FA9B62'),(280,25,133,'#DA543C')]):
        box(x,y,w,280-y,col);box(x+w*.71,y,w*.29,280-y,'#8F4339')
        box(x-2,y-3,w+4,7,navy)
        for j in range(3):
            for n in range(int((268-y)/37)):
                box(x+10+j*19,y+17+n*37,11,21,navy if (j*7+n+i)%6 else ivory)
    path([(-10,28),(200,174,410,51)],navy,4)
    path([(-10,35),(210,208,410,60)],navy,3)
    for x in [162,198,221]:
        oval(x,85,12,20,navy);dot(x+3,76,6,navy);ln(x-2,90,x-7,104,navy,3)
    poly([(0,269),(107,229),(229,267),(360,182),(405,194),(416,290),(0,290)],navy)
@lru_cache(3)
def printimage(i):
    global C
    old=C
    data=np.zeros((560,800,4),np.uint8)
    sf=sk.Surface(data,colorType=sk.ColorType.kRGBA_8888_ColorType)
    C=sf.getCanvas();C.scale(2,2)
    [mountain,coast,city][i]()
    C=old
    rnd=np.random.default_rng(713+i)
    data[:,:,:3]=np.clip(data[:,:,:3].astype(np.int16)+rnd.normal(0,6,(560,800,1)),0,255)
    return sk.Image.fromarray(data,colorType=sk.ColorType.kRGBA_8888_ColorType,copy=True)
def photo(i,x,y,w,angle=0,border=10):
    with at(x,y,1,1,angle):
        h=w*.7
        if border:
            box(-w/2-border-2,-h/2-border+5,w+border*2+5,h+border*2+1,'#D7DCE0' if not dark else '#071727',1)
            box(-w/2-border,-h/2-border,w+border*2,h+border*2,'#FFFFFF',1)
        C.drawImageRect(printimage(i),sk.Rect.MakeXYWH(-w/2,-h/2,w,h),sampling)
def link(a,b,start,d,c,w=5,pin=True):
    u=s(start,d)
    if u<=0:return
    x,y=a;X,Y=b
    ln(x,y,lerp(x,X,u),lerp(y,Y,u),c,w)
    if pin:
        dot(x,y,7,c);dot(lerp(x,X,u),lerp(y,Y,u),8,c)
def header():
    if I==0:
        txt('离散数学',80,97,32,blue,'h','l')
        txt('EP03B',1000,95,30,gray,'n','r')
    elif I!=11:
        chap=1 if I<=3 else 2 if I<=5 else 3 if I<=7 else 4
        txt(f'0{chap}',78,95,37,fg2,'n','l')
        ln(146,77,146,113,rule,2)
        txt(['','全总个体域','量词的顺序','否定的范围','恰有一个'][chap],171,95,32,fg2,'m','l')
        txt('一阶逻辑',1002,95,31,soft,'m','r')
def footer(i,loc):
    t=timeline[i]
    if t['cues'][0]<=loc<t['end']:
        n=bisect.bisect_right(t['cues'],loc)-1
        txt(t['text'][n],540,1295,46,fg,'m',width=944)
    if i!=11:
        a=starts[i]+loc
        for lo,hi in [(0,4),(4,6),(6,8),(8,11)]:
            left=80+lo//2
            x=80+920*starts[lo]/starts[11]
            x2=80+920*starts[hi]/starts[11]-10
            box(x,1375,x2-x,5,rule,2)
            u=clamp((a-starts[lo])/(starts[hi]-starts[lo]))
            if u:box(x,1375,u*(x2-x),5,fg2,2)
def frame(i,loc):
    global I,T,dark,fg,fg2,soft,bg,rule
    I=i;t=timeline[i];T=(loc-t['cues'][0])/30*t['speed']
    dark=i in (4,5)
    fg,fg2,soft,bg,rule=(light,mint,ice,ink2,'#34506B') if dark else (navy,blue,gray,ivory,linec)
    C.clear(0xff000000|int(bg[1:],16));header();scenes[i]();footer(i,loc)
    return pix
def now(i,seconds):
    t=timeline[i]
    return Image.fromarray(frame(i,round(seconds*30/t['speed']+t['cues'][0]))[:,:,:3])
def intro():
    txt('一阶逻辑自然语言符号化',77,211,45,navy,'h','l')
    txt('全总个体域与量词翻译',78,280,34,gray,'m','l')
    txt('一张桌子，',68,432,111,navy,'s','l')
    txt('也能点赞？',68,565,112,blue,'s','l')
    with at(0,22*(1-pop(-.3,.85))):
        photo(0,623,878,564+16*s(0,4.8),5)
    with at(0,-22*s(4.6,.5)):
        table(309,975,1.34+.10*s(5.7,.8))
    u=pop(1.8,.48)
    if T<10.3:
        dot(833,697,73,'#FFFFFF');heart(833,699,.71+.13*u,red if u else gray,0 if u else 5)
    else:
        with appear(10.3):
            dot(833,697,76,red);eq('arr',833,695,101,ivory)
    if 6.2<T<9.95:
        with appear(6.2):txt('找到了？',237,702,47,red,'h')
def domain():
    txt('谁能当',76,248,81,navy,'s','l')
    eq('x',377,255,113,blue)
    txt('？',430,248,81,navy,'s','l')
    txt('全总个体域里，什么都可能取到。',80,375,41,gray,'m','l')
    # Three candidates share a single moving variable.
    centers=[218,540,862]
    pos=lerp(218,540,s(6.2,.54))+322*s(7.84,.55)
    for i,x in enumerate(centers):
        with appear(.0+i*.18):
            u=clamp(1-abs(pos-x)/320)*s(4.95)*(1-s(10.6))
            with at(x,665-15*u,1+.065*u):
                if i==0:portrait(0,0,1.06)
                if i==1:photo(0,0,0,222,-4,7)
                if i==2:table(0,0,.76)
        txt(['小林','照片','桌子'][i],x,848,44,navy,'h')
    if 2.2<=T<10.65:
        with at(0,0,1,pop(2.2)*(1-s(10.1))):
            eq('x',pos,471,93,blue);ln(pos,515,pos,537,blue,4)
    if T>10.2:
        with appear(10.2):
            txt('是社员吗？',540,467,55,blue,'h')
        for i,x in enumerate(centers):
            if T>12.33+.14*i:
                with appear(12.33+.14*i):
                    if i==0:check(x,955,1.04)
                    else:cross(x,955)
        with appear(13.78):
            eq('m',345,1103,68,blue);txt('特性谓词',640,1103,53,navy,'h')
def verdict(text,y,good=True):
    w=measure(text,41,'m')
    if good:check(540-w/2-16,y,.81,blue)
    else:cross(540-w/2-16,y,.81,red)
    txt(text,576,y,41,blue if good else red,'m')
def scene2():
    if T<7.55:
        txt('先认两个记号',79,254,79,navy,'s','l')
        portrait(270,560,1.37)
        photo(0,792,560,313,3)
        eq('a',796,740,76,blue)
        if T>4.35:
            link((435,560),(595,560),4.35,.54,blue,4)
            with appear(4.8):heart(510,501,.44,red)
        for j,x in enumerate([270,790]):
            with appear([1.38,4.25][j]):
                eq(['m','la'][j],x,918,86,blue)
                txt(['是社员','给这张照片点赞'][j],x,1052,44,navy,'h')
        return
    group([('每位',blue),('社员都点了赞',navy)],247,76,'s')
    if T<18.57:
        portrait(281,551,1.07);photo(0,807,550,268,-3,8)
        with appear(10.33):
            txt('如果是社员',282,755,44,navy,'h')
            txt('就点了赞',803,755,44,navy,'h')
            eq('arr',536,759,78,blue)
        if T>14.2:
            link((425,552),(623,552),14.2,.52,blue)
            with appear(14.6):heart(524,491,.52,red)
        with appear(11.65):
            eq('forall',540,969,88,navy,{0:blue,2:blue},show=1 if T<13 else 2 if T<14.42 else 5)
        with appear(16.21):verdict('限定范围时，全称配蕴含',1134)
    else:
        txt('正确',158,478,37,blue,'h')
        eq('forall',604,478,68,navy,{0:blue,2:blue},690)
        ln(85,604,995,604,rule,2)
        with appear(18.61):
            txt('误写',158,740,37,red,'h')
            eq('wrong1',604,740,68,navy,{1:red,2:red},690)
        with appear(19.7):
            table(258,1001,.84)
            txt('万物都得是社员',680,994,53,red,'h')
def scene3():
    group([('有',blue),('社员点了赞',navy)],241,80,'s')
    if T<12.7:
        table(292,520,1.02)
        photo(0,811,511,260,2,8)
        with appear(1.55):
            txt('误写',151,783,38,red,'h')
            eq('wrong2',608,780,70,navy,{2:red},720)
        with appear(3.22):txt('取一张桌子',289,687,34,gray)
        if T>4.56:
            with appear(4.56):
                eq('false',540,966,93,navy,{0:red,3:red},show=1 if T<5.66 else 3 if T<7.05 else 4)
                txt('不是社员',211,969,37,gray)
                if T>7:txt('条件句为真',882,969,37,red)
        with appear(9.02):
            heart(716,660,.35,gray,7);txt('0 个赞',824,657,38,gray)
            verdict('没人点赞，错式也成立',1140,False)
    else:
        with appear(12.65):
            eq('exists',540,508,88,navy,{0:blue,2:blue,1:blue if 15<T<17.7 else navy,3:blue if T>17.7 else navy})
            verdict('限定范围时，存在配合取',682)
        with appear(14.94):
            portrait(296,927,1.02)
            txt('是社员',296,1116,46,blue,'h')
        with appear(17.05):
            photo(0,783,920,263,2,8)
            txt('点过赞',783,1116,46,blue,'h')
            link((432,926),(609,926),17.3,.39,blue)
            heart(521,866,.48,red)
def network():
    fixed=I==4
    if fixed:group([('有位社员',mint),('给每张精选照点赞',fg)],236,64,'s')
    else:group([('每张精选照',mint),('都有社员点赞',fg)],236,65,'s')
    xx=[220,540,860];yy=775
    for j,x in enumerate(xx):
        with appear(-.24+j*.17 if fixed else -.65):
            photo(j,x,yy,217,0,6)
    for j,x in enumerate([345,735]):
        with appear(1.15+j*.15 if fixed else -.65):
            portrait(x,487,.81,j)
            txt(['小林','小满'][j],x,354,40,mint if j==0 and fixed and T>4.3 else fg,'h')
    if fixed and T>=4.29:dot(345,487,97,mint,6*pop(4.28))
    steps=[6.18,6.71,7.24] if fixed else [4.27,6.02,7.9]
    for j,b in enumerate(steps):
        who=0 if fixed or j<2 else 1
        color=mint if not who else gold
        x=[345,735][who];a=(x+(j-1)*46,587 if j==1 else 579)
        z=(xx[j],678)
        if not fixed and T<1.55:
            a=(345+(j-1)*46,587 if j==1 else 579)
            with at(a=1-s(.27,.87)): link(a,z,-1,.4,mint,5)
        if fixed:link(a,z,b,.44,color)
        else:link(z,a,b,.56,color)
        if T>b+.32:
            with appear(b+.32,.27,9):heart(xx[j]+95,yy-64,.385,color)
    start=9.15 if fixed else 12.71
    if T<start:
        if fixed:
            with appear(1.45):
                eq('f',253,1037,65,mint)
                txt('是精选照',253,1141,38,fg)
                eq('l',796,1037,65,mint)
                txt('给它点赞',796,1141,38,fg)
        else:
            if T<10.19:
                with appear(1.45):
                    txt('一张一张找人',540,1052,62,mint,'h')
            else:
                with appear(10.19):
                    txt('三张都有赞，没人点全。',540,1055,53,gold,'h')
    else:
        second=12.25 if fixed else 15.4
        with appear(start):
            eq('order1' if fixed else 'order2',219,982,71,mint,show=2 if T>second else 1)
            txt('先定人，再看每张照片' if fixed else '先定照片，再给它找人',668,982,42,fg,'h')
        key='one' if fixed else 'each'
        with appear(start+.25):
            eq(key,540,1131,64,fg,{0:mint,2:mint,4:gold if T>second+1.06 else fg},show=2 if T<second else 6)
scenes=[intro,domain,scene2,scene3,network,network]
def sheet(items,file,cols=4,sw=308):
    sh=sw*4//3
    result=Image.new('RGB',(cols*(sw+4),((len(items)+cols-1)//cols)*(sh+22)),'#637184')
    d=ImageDraw.Draw(result)
    for j,(i,t) in enumerate(items):
        x=j%cols*(sw+4);y=j//cols*(sh+22)
        result.paste(now(i,t).resize((sw,sh),Image.Resampling.LANCZOS),(x,y))
        d.text((x+4,y+sh+2),f'{i} @ {t}',fill='white')
    result.save(qc/file,quality=93)
    print(issues)
def partially_negative():
    t=1-s(1.04,.65)+s(10.35,.61)
    color=rgb(ivory,red,t)
    group([('并非',color),('每位社员都拍过精选照',navy)],249,71,'s')
    if t<.98:box(112,210,142,81,rgb(ivory,'#E0E5E8',1-t),5)
    if T<14.88:
        portrait(264,529,1.0)
        photo(0,792,530,244,2,8)
        eq('x',264,707,67,blue);txt('社员',264,795,37,gray)
        eq('y',792,707,67,blue);txt('精选照',792,795,37,gray)
        link((402,531),(634,531),4.88,.75,blue)
        with appear(5.18):
            txt('拍了',520,448,39,blue,'h')
            eq('t',520,632,56,blue)
        with appear(4.82):
            eq('allshot',540,962,63,navy,{0:red if T>=10.67 else None,1:blue,3:blue,5:blue if T>=8.49 else navy},show=3 if T<6.58 else 7)
        if T<10.25:
            with appear(5.1):txt('先写肯定句',540,1114,43,gray)
        else:
            with appear(10.28):txt('否定的是一整句',540,1114,46,red,'h')
    else:
        txt('从外面否定',80,437,38,gray,'h','l')
        eq('allshot',540,562,63,navy,{0:red,1:blue})
        ln(79,688,1001,688,rule,2)
        with appear(14.92):
            txt('等价写法',80,787,38,blue,'h','l')
            eq('exception',540,926,64,navy,{0:blue,2:red},show=2 if T<16.91 else 6)
        with appear(16.85):
            group([('至少一位社员，',navy),('一张也没拍过。',red)],1110,47,'h')
def no_self():
    txt('没有社员给自己拍的照片点赞',540,230,62,navy,'s')
    flip=s(16.5,.55)
    if T<17.2:
        with at(0,-36*flip,1,1-flip):
            portrait(229,534,.92)
            photo(1,853,530,238,-3,8)
            for j,(t,y,color,key,label) in enumerate([(5.74,473,blue,'t','拍照'),(6.8,609,red,'l','点赞')]):
                if T<t:continue
                with appear(t,.32,10):
                    link((359,y),(711,y),t,.51,color,4)
                    box(405,y-36,282,72,ivory)
                    txt(label,458,y,32,color,'h')
                    eq(key,595,y,49,color)
            with appear(4.16):
                eq('m',229,719,56,navy)
                eq('p',853,719,56,navy)
                txt('社员',229,810,34,gray)
                txt('照片',853,810,34,gray)
            if 8.38<T<13.52:
                with appear(8.38):txt('同一个人，同一张照片',540,841,39,blue,'h')
    y=lerp(984,479,flip)
    if T>=2.32:
        with appear(2.32):
            ytip=1132 if flip<.5 else 358
            with at(a=abs(1-2*flip)):txt('找一个违规的例子' if T<13.42 else '排除所有这样的组合',540,ytip,43,gray if T<13.42 else red,'h')
    if T>=4.2:
        with appear(4.2):
            eq('self',540,y,55,navy,{0:red if T>13.43 else None,1:navy,4:blue if T<13.4 else navy,5:red if T<13.4 else navy},show=4 if T<5.93 else 5 if T<7 else 7)
    if T>16.89:
        with appear(16.95):
            ln(84,591,996,591,rule,2)
            txt('等价写法',540,688,39,gray,'h')
            eq('self2',540,837,50,navy,{0:blue,2:blue,3:red},show=1 if T<19.73 else 3 if T<22.77 else 5)
        if T<20.48:
            with appear(17.27):
                txt('否定跨过量词，存在变全称。',540,1067,44,blue,'h')
        else:
            with appear(20.37):
                txt('只要是社员自己拍的照片',540,1016,44,navy,'m')
                if T>22.8:txt('他就没给它点赞。',540,1120,50,red,'h')
def exactly():
    txt('每张照片',540,226,64,navy,'s')
    group([('都',navy),('恰好由一位',blue),('社员拍摄',navy)],327,70,'s')
    shift=s(3.64,.71)
    for j in [0,2]:
        if shift<1:
            with at(0,75*shift,1,1-shift):
                photo(j,[215,0,865][j],612,231,[-6,0,6][j])
    photo(1,540,611,lerp(245,359,shift))
    if T>3.62:
        with appear(3.62):
            eq('y',799,615,77,blue)
    if T<12.22:
        move=s(9.48,.64)
        if T>5.12:
            with appear(5.1):
                x=540-196*move
                link((x,908),(540-101*move,762),5.14,.58,blue,5)
                portrait(x,1018,.86)
                txt('小林',x,1168,37,navy,'h')
        if T>9.65:
            with appear(9.65):
                link((736,908),(641,762),9.74,.63,red,5)
                portrait(736,1018,.86,1)
                txt('小满',736,1168,37,navy,'h')
        if T>7.04 and T<9.32:
            with appear(7.04):txt('只有他吗？',784,982,45,red,'h')
    else:
        with appear(12.18):
            txt('至少一个',301,965,64,blue,'s')
            eq('and',540,965,75,navy)
            txt('至多一个',780,965,64,blue,'s')
            txt('确实有人拍',301,1089,39,gray)
            txt('找不出第二位社员',780,1089,39,gray)
def atmost():
    txt('固定一张照片',81,237,69,navy,'s','l')
    eq('y',566,239,82,blue)
    photo(1,874,235,180,3,7)
    txt('至少一个',81,425,48,blue,'h','l')
    with appear(1.32):
        eq('local',540,554,73,navy,{0:blue,1:blue if T<3.32 else navy,2:blue if 3.32<=T<5.01 else navy})
    ln(81,686,999,686,rule,2)
    with appear(5.04):
        txt('至多一个',81,794,48,blue,'h','l')
        txt('沿用刚找到的',677,794,35,gray)
        eq('x',833,794,58,blue)
    if T>6.79:
        with appear(6.79):
            eq('max',540,928,68,navy,{0:blue,1:red if T>=14.15 else blue,5:blue},show=1 if T<8.42 else 4 if T<11.82 else 7)
        if T<14.09:
            with appear(11.69):txt('符合条件的，只能是同一个人。',540,1107,44,blue,'h')
        elif T<17.61:
            with appear(14.08):
                eq('ma',273,1110,62,red)
                txt('别漏掉新变元的身份！',662,1110,43,red,'h')
        else:
            with appear(17.58):
                portrait(211,1117,.62,2)
                txt('社外合拍者',468,1073,40,red,'h')
                txt('不计入社员人数',531,1159,41,navy,'m')
def complete():
    if T<14.82:
        txt('每张照片恰有一位社员拍摄',540,234,65,navy,'s')
        closed=s(10.64,.5)
        dy=110*(closed-1)
        good=blue if T<10.66 else navy
        # The last bracket closes the same existential that binds the witness on the right.
        if T>10.61:
            with appear(10.65):
                eq('onea',109,443,72,blue,al='l')
        eq('oneb',176,590+dy,72,navy,{0:good,1:good},al='l')
        eq('onec',251,733+dy,72,navy,{0:blue,2:red},al='l')
        eq('oned',461,875+dy,72,navy,{2:good,4:good,5:blue if T>10.65 else None},al='l')
        if T>=1.75 and T<10.58:
            u=s(1.75,2.47)
            x=133
            poly([(156,435),(x,435),(x,lerp(435,810,u))],blue,5,False)
            if u>.98:ln(x,810,156,810,blue,5)
            with appear(1.84):txt('两段都在同一个括号里',540,1014,50,blue,'h')
            with appear(5.89):
                txt('等号右边，仍是刚才找到的',491,1127,39,gray)
                eq('x',780,1127,57,blue)
        elif T>10.63:
            with appear(10.63):
                eq('p',253,1093,60,blue)
                txt('只对照片提出要求',647,1093,43,navy,'h')
    else:
        txt('如果要求至少两位呢？',540,244,76,navy,'s')
        for j,x in enumerate([343,736]):
            portrait(x,487,.89,j)
            eq(['x','z'][j],x,646,63,blue)
        with appear(15.95):
            eq('min2',172,785,70,navy,{1:red if T>=18.2 else navy},al='l')
            eq('min22',299,918,70,navy,al='l')
            eq('min23',299,1048,70,navy,al='l')
        with appear(18.16):txt('同一张照片，两位不同的社员。',540,1173,43,red,'h')
def quiz():
    txt('暂停自测',78,143,78,navy,'s','l')
    txt('全总个体域',974,154,34,blue,'m','r')
    for j,(key,label) in enumerate([('m','社员'),('f','精选照'),('l','点赞')]):
        x=[80,364,688][j]
        pos,w=eq(key,x,281,45,blue,al='l')
        txt(label,pos+w+19,281,35,navy,'m','l')
    for j,(y,title) in enumerate([(429,'改正两处连接词'),(791,'哪句成立？写出量词顺序'),(1049,'用等词写出公式')]):
        ln(80,y-76,985,y-76,rule,2)
        txt('0'+str(j+1),80,y,39,blue,'n','l')
        txt(title,169,y,47,navy,'h','l')
    for j,(key,label) in enumerate([('qua','每位社员都赞了'),('que','有位社员赞了')]):
        y=540+104*j
        txt(label,80,y,36,gray,'m','l')
        eq('a',365 if not j else 324,y,52,gray)
        eq(key,732,y,53,navy,{1:red},507)
    txt('仅有三位社员。三张精选照，每人只赞一张，互不重复。',86,872,36,navy,'m','l',900)
    txt('甲  有人全赞了。       乙  每张都有人赞。',86,935,37,navy,'m','l',906)
    txt('每张精选照都恰好有一位社员点赞。',86,1141,43,navy,'m','l',897)
scenes.extend([partially_negative,no_self,exactly,atmost,complete,quiz])
