# The one redraw: four sheets, deeper, each leaning on something found earlier. Counts every answer.
import math,itertools,os,sys
sys.argv=['x'];src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'make.py')).read().split('# 1. three discs')[0]
exec(src);B='black'
def arrowflame(d,cx,cy,k):
    d.rectangle((cx-8,cy,cx+8,cy+38),fill=(190,190,190),outline=B,width=2);d.polygon([(cx-9,cy-2),(cx+9,cy-2),(cx+k,cy-46+abs(k)*.35)],fill=(80,80,80))
# A. the draught: one way in, one way out (the chimney), a chain of openings between; flow worked out, not drawn by feeling
CH={'kitchen-stair':(('K',60),('S',60)),'upstairs doorway':(('S',500),('B',0)),'sitting stair':(('B',440),('P',440))}
INLET={'A':('S',250),'B':('B',250),'C':('K',260),'D':('P',250),'E':('P',500),'F':('K',500),'G':('K',0)};HEARTH=('P',70)
CANDLE={'K1':('K',160),'K2':('K',380),'S':('S',330),'B':('B',330),'P1':('P',160),'P2':('P',340)}
def leans(inlet,shut=()):
    room,x=INLET[inlet];path=[];at=(room,x)
    order=['K','S','B','P'];links={('K','S'):'kitchen-stair',('S','B'):'upstairs doorway',('B','P'):'sitting stair'}
    i=order.index(room)
    while order[i]!='P':
        l=links[(order[i],order[i+1])]
        if l in shut:return {c:0 for c in CANDLE}
        a,b=CH[l];path.append((at,a));at=b;i+=1
    path.append((at,HEARTH));out={c:0 for c in CANDLE}
    for (r,a),(_,b) in path:
        for c,(rr,x) in CANDLE.items():
            if rr==r and min(a,b)<x<max(a,b):out[c]=1 if b>a else -1
    return out
def draught():
    im,d=sheet(1010,'A. Jasmine in the dark',['It is night, every window is fastened, and still the air smells of jasmine. The fire in the sitting room pulls air up its chimney, so air must be coming in somewhere.',
      'A candle flame leans the way the air goes past it; in still air it stands up. You may shut an opening and look again.',
      'At which letter does the night air come in? A to D are windows, E is the front step, F is a small door nobody opens, G is a crack in the wall.'])
    def house(oy,shut,label):
        W,H=500,185;ox=100;L=leans('F',shut);org={'S':(ox,oy),'B':(ox+W,oy),'K':(ox,oy+H),'P':(ox+W,oy+H)};nm={'S':'Sewing room','B':'Bedroom','K':'Kitchen','P':'Sitting room'}
        for r,(x,y) in org.items():d.rectangle((x,y,x+W,y+H),outline=B,width=4);d.text((x+14,y+8),nm[r],font=F(20),fill=B)
        for r in 'SBKP':
            x,y=org[r];wx=x+INLET[{'S':'A','B':'B','K':'C','P':'D'}[r]][1];d.rectangle((wx-28,y+34,wx+28,y+84),outline=B,width=2);d.line((wx,y+34,wx,y+84),fill=B,width=2);d.text((wx+36,y+44),{'S':'A','B':'B','K':'C','P':'D'}[r],font=F(26),fill=B)
        def gap(x,y,closed):
            d.rectangle((x-34,y-4,x+34,y+4),fill='white')
            if closed:d.rectangle((x-36,y-7,x+36,y+7),fill=B)
            else:
                for q in range(-30,30,12):d.line((x+q,y,x+q+5,y),fill=(120,120,120),width=2)
        gap(ox+60,oy+H,'kitchen-stair' in shut);gap(ox+W+440,oy+H,'sitting stair' in shut)
        c='upstairs doorway' in shut;d.rectangle((ox+W-4,oy+85,ox+W+4,oy+H-3),fill='white')
        if c:d.rectangle((ox+W-7,oy+85,ox+W+7,oy+H-3),fill=B)
        d.rectangle((ox+W-9,oy+H+95,ox+W+3,oy+2*H-3),fill=(130,130,130));d.text((ox+W-34,oy+H+100),'F',font=F(26),fill=B)
        d.rectangle((ox+2*W-4,oy+H+95,ox+2*W+8,oy+2*H-3),fill=(130,130,130));d.text((ox+2*W+16,oy+H+110),'E',font=F(26),fill=B)
        d.line((ox-3,oy+H+110,ox+3,oy+2*H-20),fill=(130,130,130),width=8);d.text((ox-34,oy+H+110),'G',font=F(26),fill=B)
        hx,hy=org['P'][0]+70,oy+2*H-4;d.rectangle((hx-34,hy-62,hx+34,hy),outline=B,width=4);d.polygon([(hx-16,hy-4),(hx+16,hy-4),(hx,hy-40)],fill=(80,80,80));d.text((hx-22,hy-88),'fire',font=F(20),fill=B)
        for c,(r,x) in CANDLE.items():arrowflame(d,org[r][0]+x,org[r][1]+H-44,40*L[c])
        d.text((ox,oy+2*H+8),label,font=F(22),fill=B)
    house(180,(),'as the house stands');house(595,('upstairs doorway',),'with the doorway upstairs shut')
    im.save(O+'A-jasmine.png');want=[leans('F'),leans('F',('upstairs doorway',))]
    return [i for i in INLET if [leans(i),leans(i,('upstairs doorway',))]==want]
# B. the picture painted from the mirror, and the table from above
def mirror():
    im,d=sheet(1000,'B. The chair that was not empty',['The old picture shows four at the table. The painter sat in the room with their back to the table, facing the big mirror, and painted what the mirror showed.',
      'Below is the same room from above, today. The chairs never moved; their marks have worn off. Heart is Lina, button is Sami, star is Noor.',
      'Which chair, 1 to 4, was each one\'s, and which belonged to the fourth?'])
    def mark(m,x,y,s=1):
        if m=='heart':d.polygon([(x,y+16*s),(x-16*s,y-2*s),(x-9*s,y-13*s),(x,y-5*s),(x+9*s,y-13*s),(x+16*s,y-2*s)],fill=B)
        if m=='button':d.ellipse((x-14*s,y-14*s,x+14*s,y+14*s),outline=B,width=3);[d.ellipse((x+a*5*s-2,y+b*5*s-2,x+a*5*s+2,y+b*5*s+2),fill=B) for a in(-1,1) for b in(-1,1)]
        if m=='star':d.polygon([(x+(16 if i%2==0 else 7)*s*math.sin(i*math.pi/5),y-(16 if i%2==0 else 7)*s*math.cos(i*math.pi/5)) for i in range(10)],fill=B)
        if m=='moon':d.ellipse((x-14*s,y-14*s,x+14*s,y+14*s),fill=B);d.ellipse((x-6*s,y-17*s,x+20*s,y+11*s),fill='white')
    # today: mirror on the south wall. West chair 1, north 2, east 3, south 4. Whose:
    own={'1':'star','2':'heart','3':'moon','4':'button'}
    # the picture: the nearest to the mirror looks nearest; west stays on the painter's right as they face south
    d.rectangle((250,180,950,560),outline=B,width=9);d.text((250,568),'the picture',font=F(22),fill=B)
    d.rectangle((800,230,890,330),outline=B,width=4);d.line((845,230,845,330),fill=B,width=3) # window: west wall, on the right
    d.rectangle((300,250,375,470),outline=B,width=4);d.ellipse((355,360,365,370),fill=B) # door: east wall, on the left
    def chair(x,y,s,m):d.rounded_rectangle((x-34*s,y-80*s,x+34*s,y),8,outline=B,width=4,fill='white');mark(m,x,y-42*s,s);d.line((x-30*s,y,x-30*s,y+34*s),fill=B,width=4);d.line((x+30*s,y,x+30*s,y+34*s),fill=B,width=4)
    chair(600,350,.8,own['2']);chair(465,425,1,own['3']);chair(735,425,1,own['1']);d.ellipse((490,375,710,455),fill=(205,205,205),outline=B,width=4);chair(600,500,1.25,own['4'])
    X,Y=300,620;d.rectangle((X,Y,X+600,Y+320),outline=B,width=5);d.text((X,Y+328),'the room from above, today',font=F(22),fill=B)
    d.rectangle((X-6,Y+90,X+6,Y+190),fill='white',outline=B,width=3);d.text((X-95,Y+125),'window',font=F(22),fill=B)
    d.rectangle((X+594,Y+100,X+606,Y+180),fill=(130,130,130));d.text((X+616,Y+125),'door',font=F(22),fill=B)
    d.rectangle((X+200,Y+311,X+400,Y+323),fill=(90,90,90));d.text((X+410,Y+288),'mirror',font=F(22),fill=B)
    cx,cy=X+300,Y+140;d.ellipse((cx-60,cy-50,cx+60,cy+50),fill=(205,205,205),outline=B,width=4)
    for n,(a,b) in {'1':(-105,0),'2':(0,-92),'3':(105,0),'4':(0,92)}.items():d.rounded_rectangle((cx+a-26,cy+b-24,cx+a+26,cy+b+24),8,outline=B,width=4,fill='white');d.text((cx+a-8,cy+b-14),n,font=F(26),fill=B)
    im.save(O+'B-mirror.png');return own
# C. the lamp that answers. The sixth evening, the kitchen alone, came after three solvers found a second rule that fitted five.
def windows():
    im,d=sheet(930,'C. Only four rooms',['A note says: your room is ready. The house has four rooms, each with one lamp, and you know them all. Each evening you light some lamps, go out and look at the back of the house.',
      'A lit window is yellow. A room may have more than one window. One window belongs to no room you know.',
      'Which one? And its lamp is not lit by chance: when is it lit?'])
    looks=['KS','KB','SP','B','P','K'];nm={'K':'kitchen','S':'sewing room','B':'bedroom','P':'sitting room'}
    own=['P','K','S','?','B','S','K','P'];lit=lambda w,on:(own[w] in on) if own[w]!='?' else 'B' not in on
    for n,on in enumerate(looks):
        ox,oy=40+(n%3)*385,190+(n//3)*360;d.rectangle((ox,oy,ox+350,oy+230),outline=B,width=4);d.text((ox,oy+238),'lit by you: '+' and '.join(nm[k] for k in on),font=F(20),fill=B)
        for w in range(8):
            x,y=ox+18+(w%4)*82,oy+22+(w//4)*102;l=lit(w,on);d.rectangle((x,y,x+64,y+80),fill=(250,215,90) if l else (60,60,60),outline=B,width=3);d.text((x+4,y+2),str(w+1),font=F(18),fill=B if l else 'white')
    im.save(O+'C-windows.png');rooms={tuple(k in on for on in looks):k for k in 'KSBP'}
    me=tuple(lit(3,on) for on in looks);rules=[]
    for size in (1,2,3):
        for g in itertools.combinations('KSBP',size):
            if tuple(any(k in on for k in g) for on in looks)==me:rules.append('any of '+''.join(g)+' lit')
            if tuple(not any(k in on for k in g) for on in looks)==me:rules.append('none of '+''.join(g)+' lit')
    return [w+1 for w in range(8) if tuple(lit(w,on) for on in looks) not in rooms],rules
# D. whose stitches, now with two traits
def stitches():
    im,d=sheet(960,'D. Whose stitches?',['You already know, from the flour, that the one who does not live here has small feet. These are three hands pressed on the kettle in flour, each made by pressing the palm flat on it.',
      'A right hand sews stitches that lean one way, a left hand the other; a small hand sews small stitches. Turn a cloth over and you see it from the back, where the knots are.',
      'Sami sewed the cloth on the right. Which of 1 to 6 did the stranger sew?'])
    def hand(x,y,left,s,label):
        k=1 if left else -1 # the mark a palm leaves, seen on the kettle: a left hand's thumb is on the right
        for fx,l in [(-38,62),(-13,78),(12,74),(36,58)]:d.rounded_rectangle((x+(k*fx-11)*s,y-(10+l)*s,x+(k*fx+11)*s,y+14*s),9,fill=(225,225,225),outline=B,width=3)
        a,b=sorted((x+k*36*s,x+k*98*s));d.rounded_rectangle((a,y+18*s,b,y+42*s),9,fill=(225,225,225),outline=B,width=3);d.ellipse((x-50*s,y-20*s,x+50*s,y+80*s),fill=(225,225,225),outline=B,width=3);d.text((x-60,y+100),label,font=F(22),fill=B)
    hand(140,330,False,1,"Sami's");hand(400,330,True,1,"Noor's");hand(640,350,True,.62,"the stranger's")
    def cloth(cx,cy,left,small,back,label):
        d.rectangle((cx-85,cy-85,cx+85,cy+85),fill=(222,222,222) if back else (242,242,242),outline=B,width=3);sl=(-1 if left else 1)*(-1 if back else 1)
        st,h=(16,7) if small else (27,12);rows=5 if small else 3;n=int(130/st)
        for r in range(rows):
            b=cy-62+r*(124/(rows-1))
            for c in range(n):a=cx-66+c*st;d.line((a-h*.7*sl,b+h,a+h*.7*sl,b-h),fill=B,width=4)
            if back:d.ellipse((cx+68,b-5,cx+78,b+5),fill=B)
        d.text((cx-50,cy+94),label,font=F(22),fill=B)
    cloth(980,350,False,False,False,"Sami's, front")
    C=[(False,True,False),(True,False,True),(False,False,True),(True,True,True),(True,False,False),(False,True,True)]
    for i,(l,s,b) in enumerate(C):cloth(115+i*193,720,l,s,b,f'{i+1}, '+('back' if b else 'front'))
    im.save(O+'D-stitches.png');return [i+1 for i,(l,s,b) in enumerate(C) if l and s]
for f in (draught,mirror,windows,stitches):print(f.__name__,'::',f())
