# Six paper puzzles, plain grey: each whisper of the house asked instead of told. Draws the sheets and counts the answers.
import textwrap,math,itertools,random,sys,os
from PIL import Image,ImageDraw,ImageFont
O=os.path.dirname(os.path.abspath(__file__))+'/'
F=lambda s:ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',s)
def sheet(h,title,text):
    im=Image.new('RGB',(1200,h),'white');d=ImageDraw.Draw(im);d.text((40,28),title,font=F(34),fill='black')
    for i,l in enumerate(textwrap.wrap(' '.join(text),112)):d.text((40,76+i*28),l,font=F(22),fill=(50,50,50))
    return im,d
# 1. three discs before the lamp: 8 places, 3 rings; light passes where all three are pierced
def discs():
    N=8;rings=3;rnd=random.Random(5);cells=[(r,a) for r in range(rings) for a in range(N)]
    target={(2,1),(2,2),(1,3),(0,3),(2,6)}
    turn=lambda s,k:{(r,(a+k)%N) for r,a in s}
    while True:
        k=[0,rnd.randrange(1,8),rnd.randrange(1,8)];D=[]
        for i in range(3):D.append(set(target)|set(rnd.sample([c for c in cells if c not in target],6)))
        if D[0]&D[1]&D[2]!=target:continue
        S=[turn(D[i],-k[i]) for i in range(3)]
        good=[(b,c) for b in range(N) for c in range(N) if S[0]&turn(S[1],b)&turn(S[2],c)==target]
        near=[(b,c) for b in range(N) for c in range(N) if len(S[0]&turn(S[1],b)&turn(S[2],c))>=4]
        if len(good)==1 and k[1]!=k[2]:break
    im,d=sheet(760,'1. Three discs and a lamp',['Three pierced discs from three music boxes stand one behind the other before a lamp. Light reaches the wall only where',
     'all three have a hole. Disc A is fixed. B and C can each be turned clockwise, one mark at a time (8 marks).',
     'The wall should show the picture that hangs over the bed (right). How many marks do you turn B, and how many C?'])
    def draw(cx,name,s,wall=False):
        cy=440;R=125;d.ellipse((cx-R,cy-R,cx+R,cy+R),outline='black',width=3,fill=(70,70,70) if wall else (225,225,225))
        for a in range(N):
            t=math.radians(a*45-90);d.line((cx+R*math.cos(t),cy+R*math.sin(t),cx+(R+12)*math.cos(t),cy+(R+12)*math.sin(t)),fill='black',width=3)
        for r,a in s:
            t=math.radians(a*45-90);q=38+r*34;x,y=cx+q*math.cos(t),cy+q*math.sin(t);d.ellipse((x-12,y-12,x+12,y+12),fill='white' if not wall else (255,240,150),outline='black',width=2)
        d.text((cx-20,cy+R+30),name,font=F(28),fill='black')
    for i,n in enumerate('ABC'):draw(170+i*280,n,S[i])
    draw(1030,'over the bed',target,True);im.save(O+'1-discs.png');return f'B {k[1]}, C {k[2]}; right settings {len(good)} of 64, nearly right {len(near)-1}'
# 2. four walkers in the flour: who stepped on whose print
def sole(d,x,y,ang,kind,s=1.0,fill=(250,250,250)):
    L={'plain':(62,24),'bar':(62,24),'dots':(58,24),'small':(44,19)}[kind];pts=[];n=28
    for i in range(n):
        t=2*math.pi*i/n;w=L[1]*(1 if math.cos(t)>0 else .82);pts.append((L[0]*math.cos(t)*s,w*math.sin(t)*s))
    rot=lambda p:(x+p[0]*math.cos(ang)-p[1]*math.sin(ang),y+p[0]*math.sin(ang)+p[1]*math.cos(ang))
    d.polygon([rot(p) for p in pts],fill=fill,outline='black');d.line([rot(p) for p in pts+pts[:1]],fill='black',width=3)
    d.line([rot((-14*s,-22*s)),rot((-14*s,22*s))],fill='black',width=3)
    if kind=='bar':
        for q in (8,22,36):d.line([rot((q*s,-17*s)),rot((q*s,17*s))],fill='black',width=3)
    if kind=='dots':
        for q in (6,22,38):
            for w in (-9,9):a=rot((q*s,w*s));d.ellipse((a[0]-3,a[1]-3,a[0]+3,a[1]+3),fill='black')
def flour():
    im,d=sheet(900,'2. Flour on the kitchen floor',['Four people walked over the floured floor last night, one after another. A later step lies on top of an earlier one.',
     'The shoes of the three who live here are shown below. Who walked first, second, third, fourth? What does it tell you',
     'about the one who does not live here?'])
    d.rectangle((40,200,1160,690),fill=(214,214,214),outline='black',width=3)
    order=['small','dots','plain','bar'] # first to last
    path={'small':[(120+i*150,560-i*42+(18 if i%2 else -18)) for i in range(7)],'dots':[(130,628),(262,566),(400,552),(552,486),(700,520),(850,575)],
     'plain':[(140+i*150,430+(20 if i%2 else -20)) for i in range(7)],'bar':[(1085,392),(955,360),(828,384),(712,448),(585,560),(450,630)]}
    ang={'small':-.27,'dots':-.2,'plain':0,'bar':2.78}
    pairs=set();steps=[(k,p) for k in order for p in path[k]]
    for k,p in steps:sole(d,*p,ang[k],k)
    for (a,p),(b,q) in itertools.combinations(steps,2):
        if a!=b and math.hypot(p[0]-q[0],p[1]-q[1])<62:pairs.add((a,b))
    fits=[o for o in itertools.permutations(order) if all(o.index(a)<o.index(b) for a,b in pairs)]
    d.rectangle((1040,205,1155,300),fill=(150,150,150));d.text((1052,240),'closed door',font=F(18),fill='white')
    for i,(k,n) in enumerate([('plain','Lina'),('bar','Sami'),('dots','Noor')]):sole(d,170+i*330,780,0,k);d.text((250+i*330,765),n+"'s shoe",font=F(26),fill='black')
    im.save(O+'2-flour.png');return f'order {order}; overlaps seen {sorted(pairs)}; orders that fit {len(fits)}'
# 3. the draught: flames lean away from where the air comes in
def draught():
    im,d=sheet(960,'3. Jasmine in the dark',['It is night and every window is fastened from inside, yet the scent of jasmine comes in. A candle burns in each room; its flame',
     'leans the way the air goes, more where the air is stronger. The rooms are joined by open doorways and by the stair hole (dashed).',
     'Left: the house as it is. Right: the same with the doorway between kitchen and sitting room shut. Where does the air come in?'])
    def house(ox,lean,shut):
        W,H=250,270;names=[['Sewing room','Bedroom'],['Kitchen','Sitting room']]
        for r in range(2):
            for c in range(2):
                x,y=ox+c*W,220+r*H;d.rectangle((x,y,x+W,y+H),outline='black',width=4);d.text((x+12,y+10),names[r][c],font=F(22),fill='black')
                d.rectangle((x+90,y+48,x+160,y+108),outline='black',width=2);d.line((x+125,y+48,x+125,y+108),fill='black',width=2) # window
                k=lean[r][c];cx,cy=x+125,y+215;d.rectangle((cx-9,cy,cx+9,cy+45),fill=(190,190,190),outline='black',width=2)
                dx,dy=k;d.polygon([(cx-10,cy-2),(cx+10,cy-2),(cx+dx,cy-48+dy)],fill=(90,90,90))
        for r in range(2):
            y=220+r*H;gx=ox+W
            if not(shut and r==1):d.rectangle((gx-4,y+170,gx+4,y+H-3),fill='white')
            else:d.rectangle((gx-7,y+170,gx+7,y+H-3),fill='black')
        for hx in (ox+20,):
            for q in range(0,50,14):d.line((hx+q,220+H,hx+q+8,220+H),fill='white',width=6)
        for q in range(0,50,14):d.line((ox+2*W-70+q,220+H,ox+2*W-70+q+8,220+H),fill='white',width=6)
        d.rectangle((ox+2*W-8,220+H+130,ox+2*W+8,220+2*H-3),fill=(120,120,120)) # the closed door on the sitting room's far side
        d.text((ox+2*W-118,220+2*H+8),'closed door',font=F(20),fill='black')
    house(50,[[(14,0),(10,0)],[(-26,4),(-46,14)]],False);house(640,[[(-22,0),(-38,8)],[(0,0),(-14,0)]],True)
    im.save(O+'3-draught.png');return 'the closed door in the sitting room: strongest lean there, away from it, in both pictures'
# 4. a left hand
def hand():
    im,d=sheet(900,'4. Whose stitches?',['Somebody who does not live here has sewn one of these five cloths. Left: the floury hand it left on the kettle. A right hand pulls',
     'its stitches one way, a left hand the other. Sami sews with his right hand; one cloth is known to be his. The back of a cloth',
     'shows the knots. Which of 1 to 5 did the stranger sew?'])
    x,y=150,330
    d.ellipse((x-50,y-20,x+50,y+80),fill=(225,225,225),outline='black',width=3)
    for i,(fx,l) in enumerate([(-38,62),(-13,78),(12,74),(36,58)]):d.rounded_rectangle((x+fx-11,y-10-l,x+fx+11,y+14),11,fill=(225,225,225),outline='black',width=3)
    d.rounded_rectangle((x+40,y+18,x+100,y+42),12,fill=(225,225,225),outline='black',width=3) # thumb on the right: the print of a LEFT hand laid down
    d.text((x-90,y+110),'the hand on the kettle',font=F(22),fill='black')
    def cloth(cx,cy,sl,back,label):
        d.rectangle((cx-90,cy-90,cx+90,cy+90),fill=(240,240,240) if not back else (222,222,222),outline='black',width=3)
        for r in range(3):
            for c in range(6):
                a,b=cx-68+c*27,cy-50+r*50;d.line((a-8*sl,b+11,a+8*sl,b-11),fill='black',width=5)
        if back:
            for r in range(3):
                e=cx+76;b=cy-50+r*50;d.ellipse((e-6,b-6,e+6,b+6),fill='black');d.line((e,b,e+4,b+20),fill='black',width=2)
        d.text((cx-60,cy+102),label,font=F(24),fill='black')
    cloth(480,350,1,False,"Sami's, front")
    for i,(s,b) in enumerate([(1,False),(-1,True),(1,True),(1,False),(-1,True)]):cloth(140+i*230,660,s,b,f'{i+1}'+(', back' if b else ', front'))
    left=[i+1 for i,(s,b) in enumerate([(1,False),(-1,True),(1,True),(1,False),(-1,True)]) if (s if not b else -s)==-1]
    im.save(O+'4-stitches.png');return f'cloth {left}: seen from the back it leans like Sami\'s front, so its front leans the other way'
# 5. the picture painted from the mirror
def mirror():
    im,d=sheet(900,'5. The chair in the picture',['The old picture shows the sitting room as it was when the fourth chair was not empty. The painter sat before the big mirror and',
     'painted what the mirror showed. Below is the room today: the door and the window never moved. Put the five things back',
     'where they stood. Which thing goes on each place, A to E, as you stand in the room today?'])
    order=['clock','chair','lamp','vase','bird cage'] # in the picture, left to right
    def thing(n,x,y):
        if n=='clock':d.ellipse((x-28,y-56,x+28,y),outline='black',width=3,fill=(240,240,240));d.line((x,y-28,x,y-48),fill='black',width=3);d.line((x,y-28,x+13,y-28),fill='black',width=3)
        if n=='chair':d.rectangle((x-22,y-70,x-14,y),fill='black');d.rectangle((x-22,y-30,x+22,y-22),fill='black');d.rectangle((x+14,y-30,x+22,y),fill='black')
        if n=='lamp':d.polygon([(x-28,y-45),(x+28,y-45),(x+15,y-82),(x-15,y-82)],outline='black',fill=(200,200,200));d.line((x,y-45,x,y),fill='black',width=5)
        if n=='vase':d.polygon([(x-18,y),(x+18,y),(x+24,y-34),(x+8,y-50),(x-8,y-50),(x-24,y-34)],fill=(170,170,170),outline='black');d.line((x,y-50,x+10,y-80),fill='black',width=3)
        if n=='bird cage':
            d.arc((x-28,y-80,x+28,y-24),180,360,fill='black',width=3);d.rectangle((x-28,y-52,x+28,y),outline='black',width=3)
            for q in (-14,0,14):d.line((x+q,y-76,x+q,y),fill='black',width=2)
    def room(y,door_left,items,frame):
        d.rectangle((60,y,1140,y+260),outline='black',width=8 if frame else 4)
        dx=80 if door_left else 1040;wx=1020 if door_left else 90
        d.rectangle((dx,y+60,dx+80,y+256),outline='black',width=4);kx=dx+66 if door_left else dx+14;d.ellipse((kx-5,y+155,kx+5,y+165),fill='black')
        d.rectangle((wx,y+50,wx+95,y+160),outline='black',width=4);d.line((wx+47,y+50,wx+47,y+160),fill='black',width=3)
        for i in range(5):
            x=280+i*160;d.line((x-50,y+225,x+50,y+225),fill='black',width=4)
            if items:thing(items[i],x,y+223)
            else:d.text((x-9,y+230-60),'ABCDE'[i],font=F(30),fill='black')
    room(210,True,order,True);d.text((70,478),'the picture',font=F(22),fill='black');room(540,False,None,False);d.text((70,808),'the room today',font=F(22),fill='black')
    im.save(O+'5-mirror.png');return 'A to E: '+', '.join(reversed(order))
# 6. the window that stays lit
def windows():
    im,d=sheet(900,'6. Only four rooms',['A note says: your room is ready. The house has four rooms and you know them all. You put out one lamp at a time and go outside to',
     'look at the back of the house; a lit window is yellow. You may light or put out each room\'s lamp, and each look below is one',
     'such walk. Which window belongs to no room you know?'])
    own={0:'S',1:'B',2:'B',3:'K',4:'S',5:'P',6:'?',7:'K'} # window: room
    looks=[('all four lamps lit','SBKP'),('kitchen and sewing room lit','KS'),('bedroom and kitchen lit','BK'),('sewing room and sitting room lit','SP')]
    pos=[(0,0),(1,0),(2,0),(3,0),(0,1),(1,1),(2,1),(3,1)]
    for n,(t,on) in enumerate(looks):
        ox,oy=60+(n%2)*570,210+(n//2)*340;d.rectangle((ox,oy,ox+510,oy+250),outline='black',width=4);d.text((ox,oy+258),t,font=F(24),fill='black')
        for w,(c,r) in enumerate(pos):
            x,y=ox+30+c*120,oy+25+r*115;lit=own[w] in on or own[w]=='?';d.rectangle((x,y,x+85,y+85),fill=(250,215,90) if lit else (60,60,60),outline='black',width=3);d.text((x+4,y+2),str(w+1),font=F(20),fill='black' if lit else 'white')
    always=[w+1 for w in own if all((own[w] in on or own[w]=='?') for _,on in looks)]
    im.save(O+'6-windows.png');return f'window {always}'
for f in (discs,flour,draught,hand,mirror,windows):print(f.__name__,'::',f())
