# Four paper puzzles, plain grey. A = the flower tune as it is in the game (its own pictures), B little house, C shadow, D what they heard.
from PIL import Image,ImageDraw,ImageFont
S='/private/tmp/claude-504/s/379512724594/scratchpad/paper/';P='/Users/tasnimkhaled/Projects/tas-games-studio/games/Bait-Al-dumiah/studio/play/2026-12-28-13-30-p2/'
F=lambda n:ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',n)
INK=(60,56,60);G=(150,146,150);PAPER=(244,240,234)
# A
a=[Image.open(P+f'{n:03d}.png').convert('RGB') for n in (53,58,48)];w=Image.new('RGB',(3*400,860),PAPER)
for i,x in enumerate(a): w.paste(x,(i*400,4))
w.save(S+'A.png')
# B: two houses, twelve things. (room, height): name
ROOMS=[('Sewing room',0,0),('Bedroom',1,0),('Kitchen',0,1),('Sitting room',1,1)]
def thing(d,kind,x,y,s,turn=False):
    # each thing is a simple drawn shape; `turn` = upside down
    k=-1 if turn else 1
    def pt(px,py): return (x+px*s,y+py*s*k)
    if kind=='jar': d.polygon([pt(-.5,.6),pt(.5,.6),pt(.4,-.4),pt(-.4,-.4)],outline=INK,width=4); d.rectangle([min(pt(-.25,-.4)[0],pt(.25,-.7)[0]),min(pt(0,-.4)[1],pt(0,-.7)[1]),pt(.25,0)[0],max(pt(0,-.4)[1],pt(0,-.7)[1])],outline=INK,width=4)
    if kind=='kettle': d.ellipse([x-.55*s,y-.4*s,x+.55*s,y+.5*s],outline=INK,width=4); d.line([pt(.5,0),pt(.85,-.4)],fill=INK,width=5); d.arc([x-.35*s,y-.8*s,x+.35*s,y+.0*s] if k>0 else [x-.35*s,y+.1*s,x+.35*s,y+.9*s],180 if k>0 else 0,360 if k>0 else 180,fill=INK,width=4)
    if kind=='basket': d.polygon([pt(-.7,-.2),pt(.7,-.2),pt(.45,.5),pt(-.45,.5)],outline=INK,width=4); d.line([pt(-.6,.05),pt(.6,.05)],fill=INK,width=3)
    if kind=='picture': d.rectangle([x-.5*s,y-.6*s,x+.5*s,y+.6*s],outline=INK,width=4); d.ellipse([x-.18*s,y-k*.3*s-.18*s,x+.18*s,y-k*.3*s+.18*s],outline=INK,width=3); d.polygon([pt(-.3,.45),pt(.3,.45),pt(0,-.05)],outline=INK,width=3)
    if kind=='lamp': d.polygon([pt(-.5,-.1),pt(.5,-.1),pt(.25,-.7),pt(-.25,-.7)],outline=INK,width=4); d.line([pt(0,-.1),pt(0,.6)],fill=INK,width=5); d.line([pt(-.3,.6),pt(.3,.6)],fill=INK,width=5)
    if kind=='books': 
        for i,h in enumerate((.9,.7,1.0)): d.rectangle([x-.5*s+i*.33*s,y+.5*s-h*s if k>0 else y-.5*s,x-.2*s+i*.33*s,y+.5*s if k>0 else y-.5*s+h*s],outline=INK,width=4)
    if kind=='boot': d.polygon([pt(-.35,-.6),pt(.1,-.6),pt(.1,.15),pt(.6,.3),pt(.6,.6),pt(-.35,.6)],outline=INK,width=4)
    if kind=='bell': d.pieslice([x-.5*s,y-.6*s,x+.5*s,y+.6*s],180 if k>0 else 0,360 if k>0 else 180,outline=INK,width=4); d.ellipse([x-.12*s,y+k*.12*s-.12*s,x+.12*s,y+k*.12*s+.12*s],outline=INK,width=4)
LAY={(0,0):('picture','books','basket'),(1,0):('bell','lamp','boot'),(0,1):('jar','kettle','basket'),(1,1):('picture','lamp','boot')}
def house(d,x0,y0,w,h,changed,labels):
    d.polygon([(x0-w*.05,y0),(x0+w/2,y0-h*.28),(x0+w*1.05,y0)],outline=INK,width=5)
    for name,cx,cy in ROOMS:
        X,Y,W,H=x0+cx*w/2,y0+cy*h/2,w/2,h/2;d.rectangle([X,Y,X+W,Y+H],outline=INK,width=5)
        for i,k in enumerate(LAY[(cx,cy)]):
            px,py=X+W*(.22+.28*i),Y+H*(.24+.27*i);s=H*.17
            d.line([(px-s*1.0,py+s*.85),(px+s*1.0,py+s*.85)],fill=G,width=3)
            thing(d,k,px,py,s,(cx,cy,i) in changed)
        if labels: d.text((X+W-10,Y+10),name,font=F(22),fill=INK,anchor='ra')
im=Image.new('RGB',(1300,900),PAPER);d=ImageDraw.Draw(im)
house(d,60,260,720,560,set(),True);d.text((420,850),'THE HOUSE, tonight',font=F(26),fill=INK,anchor='ma')
house(d,880,420,360,280,{(0,0,0),(1,0,2),(0,1,1),(1,1,2)},False);d.text((1060,720),'the little toy house on Noor\'s shelf',font=F(22),fill=INK,anchor='ma')
d.rectangle([980,60,1140,220],outline=INK,width=5)
for i,y in enumerate((95,140,185)): d.line([(1010,y),(1110,y)],fill=INK,width=4)
d.text((1060,140),'*',font=F(64),fill=(170,60,60),anchor='mt');d.text((1060,232),'chalk slate beside the empty peg',font=F(20),fill=INK,anchor='ma');im.save(S+'B.png')
# C: shadows. three things, four turns each, the wall wants one stacked outline
def blk(d,pts,x,y,s,f=INK): d.polygon([(x+a*s,y+b*s) for a,b in pts],fill=f)
JUG=[[(-.5,1),(-.5,0),(.5,0),(.5,1)],[(-.5,1),(-.5,0),(.5,0),(.5,.2),(.85,.3),(.85,.7),(.5,.8),(.5,1)],[(-.5,1),(-.5,.8),(-.85,.7),(-.85,.3),(-.5,.2),(-.5,0),(.5,0),(.5,1)],[(-.5,1),(-.5,.3),(-.8,0),(.5,0),(.5,1)]]
DOLL=[[(-.35,1),(-.35,0),(.35,0),(.35,1)],[(-.35,1),(-.35,.5),(-.9,.1),(-.75,0),(-.35,.25),(-.35,0),(.35,0),(.35,1)],[(-.35,1),(-.35,0),(.35,0),(.35,.25),(.75,0),(.9,.1),(.35,.5),(.35,1)],[(-.35,1),(-.35,.5),(-.9,.1),(-.75,0),(-.35,.25),(-.35,0),(.35,0),(.35,.25),(.75,0),(.9,.1),(.35,.5),(.35,1)]]
HAT=[[(-.5,1),(-.5,.8),(-.25,.8),(-.25,.2),(.25,.2),(.25,.8),(.5,.8),(.5,1)],[(-.5,1),(-.3,.0),(-.1,.7),(.1,.7),(.3,.0),(.5,1)],[(-.5,1),(-.35,.0),(-.1,.7),(.5,1)],[(-.5,1),(.1,.7),(.35,.0),(.5,1)]]
im=Image.new('RGB',(1300,900),PAPER);d=ImageDraw.Draw(im)
for r,(nm,sh) in enumerate((('jug',JUG),('doll',DOLL),('paper hat',HAT))):
    for t in range(4):
        x,y=105+t*205,90+r*260;blk(d,sh[t],x,y,95);d.text((x,y+125),f'{nm}, turn {t+1}',font=F(20),fill=INK,anchor='ma')
d.text((420,850),'the shadow each thing throws, at each turn',font=F(24),fill=INK,anchor='ma')
def tornbox(x,y,w,h,t): d.rectangle([x,y,x+w,y+h],outline=G,width=4);d.text((x+w/2,y+h+10),t,font=F(20),fill=INK,anchor='ma')
tornbox(850,40,400,340,'upper half of a torn drawing, in the bedroom');blk(d,HAT[3],1050,60,140);blk(d,[(a,min(b,.55)) for a,b in DOLL[1]],1050,200,300 if False else 140*1.0) if False else None
blk(d,[(-.35,.9),(-.35,.5),(-.9,.1),(-.75,0),(-.35,.25),(-.35,0),(.35,0),(.35,.9)],1050,200,170)
tornbox(850,450,400,330,'lower half, in the kitchen, hung upside down')
low=Image.new('RGB',(392,322),PAPER);ld=ImageDraw.Draw(low);blk(ld,[(-.35,0),(.35,0),(.35,.35),(-.35,.35)],196,10,170);blk(ld,JUG[2],196,69,170);im.paste(low.rotate(180),(854,454))
im.save(S+'C.png')
# D: the house plan with the three who heard, no answer drawn
im=Image.new('RGB',(1300,900),PAPER);d=ImageDraw.Draw(im);x0,y0,w,h=60,240,1180,600
d.polygon([(20,240),(650,40),(1280,240)],outline=INK,width=5)
WHO={'Sewing room':('Sami','"I heard it come up. It stood by my bed.','Then it went, and I heard nothing more."'),'Bedroom':('Noor','"The floor under me creaked twice. The second','time it did not stop. Only Lina came in to me."'),'Kitchen':('Lina','"My kitchen was quiet until the first creak.','Then I went up to Noor and slept there."'),'Sitting room':('nobody','','')}
for name,cx,cy in ROOMS:
    X,Y=x0+cx*w/2,y0+cy*h/2;d.rectangle([X,Y,X+w/2,Y+h/2],outline=INK,width=5);d.text((X+16,Y+12),name,font=F(24),fill=INK)
    a,b,c=WHO[name];d.text((X+16,Y+60),a,font=F(24),fill=(150,60,60));d.text((X+16,Y+100),b,font=F(22),fill=INK);d.text((X+16,Y+130),c,font=F(22),fill=INK)
    for i,n in enumerate(('high','middle','low')): d.text((X+w/2-16,Y+190+i*30),{'Sewing room':('spools','books','yarn'),'Bedroom':('curtain','quilt','hat box'),'Kitchen':('jars','kettle','oven'),'Sitting room':('picture','lamp','hearth')}[name][i]+f' ({n})',font=F(20),fill=INK,anchor='ra')
d.rectangle([1120,60,1230,170],outline=INK,width=5)
for y in (85,115,145): d.line([(1140,y),(1210,y)],fill=INK,width=4)
d.text((1175,134),'*',font=F(54),fill=(170,60,60),anchor='mt');d.text((1175,178),'slate',font=F(20),fill=INK,anchor='ma')
d.text((650,860),'The stairs go up from the sitting room to the sewing room. It hides the thing in the last room it enters.',font=F(23),fill=INK,anchor='ma');im.save(S+'D.png')
