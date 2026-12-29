// Authored identifiers are stable save contracts. Display strings live in i18n.js.
export const ROOMS = [
 {id:'kitchen',x:-2.4,y:0,tint:0xbdd9ca},
 {id:'parlor',x:2.4,y:0,tint:0xe5b9bb},
 {id:'studio',x:-2.4,y:3.2,tint:0xcebddd},
 {id:'bedroom',x:2.4,y:3.2,tint:0xe6cfaa},
];
export const DOLLS = [
 {id:'lina',color:0xc16a83,hair:0x44313b,room:'kitchen',wish:'tea',wishes:['tea','soothe','play','tea'],
   favRoom:'parlor',favItem:'musicbox',hunger:40,energy:84,comfort:70},
 {id:'noor',color:0x789c95,hair:0x604535,room:'bedroom',wish:'rest',wishes:['rest','tea','soothe',
   'rest'],favRoom:'bedroom',favItem:'mobile',hunger:75,energy:35,comfort:60},
 {id:'sami',color:0xa08ab4,hair:0x3b3341,room:'studio',wish:'play',wishes:['play','rest','tea','soothe'],
   favRoom:'kitchen',favItem:'bear',hunger:80,energy:70,comfort:35},
];
export const CATALOG = [
 {id:'plant',price:8,cozy:4,icon:'leaf'},
 {id:'lamp',price:10,cozy:5,icon:'lamp'},
 {id:'rug',price:12,cozy:7,icon:'rug'},
 {id:'bear',price:14,cozy:6,icon:'bear'},
 {id:'mobile',price:16,cozy:8,icon:'moon'},
 {id:'musicbox',price:20,cozy:10,icon:'music'},
];
export const SLOTS = [{x:-1.82,z:1.18},{x:0,z:1.34},{x:1.82,z:1.18}];
export const SECRETS = ['music-box','small-footsteps','portrait','jasmine','tea-for-four','welcome-home'];
export const ACTIONS = {
 tea:{need:'hunger',amount:38,cost:2},
 play:{need:'comfort',amount:32,cost:0},
 rest:{need:'energy',amount:42,cost:0},
 soothe:{need:'comfort',amount:24,cost:0},
};
// Bond thresholds: each level after the first gives buttons and levels 1-3 unlock a memory.
export const BOND_LEVELS=[0,15,35,60,90];
// Later whispers wait for a cozier house; the index matches SECRETS.
export const SECRET_COZY=[0,0,45,52,60,68];
export const MILESTONES=[
 {id:'first-care',reward:5},{id:'first-keepsake',reward:5},{id:'full-house',reward:8},{id:'first-friend',reward:8},
 {id:'every-room',reward:10},{id:'room-complete',reward:10},{id:'three-whispers',reward:10},{id:'cozy-home',reward:12},
 {id:'streak-3',reward:15},{id:'family',reward:20},{id:'all-whispers',reward:25},
   {id:'door-open',reward:30},{id:'all-gifts',reward:40},
];
export const SEW_SECONDS=40,SEW_DAILY=9,BASKET_MAX=18,WISH_REFRESH_SECONDS=60;
// The closed door is mended in order; some steps wait for closeness or the whole story.
export const DOOR_STEPS=[
 {id:'hinge',cost:25},{id:'dust',cost:40},{id:'key',cost:55,needs:'sami-dear'},{id:'lamp',
   cost:70},{id:'open',cost:95,needs:'all-whispers'},
];
// After the door opens, one small gift a night is returned with a keepsake of the visitor's own.
export const GIFT_COST=12;
export const VISITOR_GIFTS=['pressed-jasmine','brass-thimble','paper-boat','sugar-cube',
  'blue-bead','tiny-key','folded-letter','fifth-cup'];
export const SAVE_KEY='bait-al-dumiah.v1';
export const ACTIVITIES=[
 {id:'tea',resident:'lina',room:'kitchen',icon:'tea',choices:['leaf','tea','heart','spark'],seed:1},
 {id:'stitch',resident:'sami',room:'studio',icon:'button',choices:['button','leaf','moon','heart'],seed:2},
 {id:'lullaby',resident:'noor',room:'bedroom',icon:'music',choices:['moon','music','spark','heart'],seed:3},
];
export const ACTIVITY_ROOM=Object.fromEntries(ACTIVITIES.map(a=>[a.id,a.room]));
export const ACTIVITY_THRESHOLDS=[0,2,5,9],ACTIVITY_DAILY_CAP=2,ACTIVITY_COOLDOWN=20;
// Shared table geometry; simulation alone judges stream landing and fill targets.
export const TEA_TABLE={room:'kitchen',x:-.53,y:.779,z:.10,aimSpan:.45,cupZ:.14,
  cupRadius:.112,cupOuterRadius:.14,cupHeight:.24};
// Physical sewing coordinates are normalized cloth x/z; rules own all acceptance.
export const STITCH_TABLE={room:'studio',x:-.35,y:.891,z:.05,clothScale:.46,
  hoopRadius:.46,gripHeight:.38,boardSize:[1.68,.06,1.15],
  boardEdgePadding:.015,spoolOffset:[.65,0,.03],finishOffset:[-.65,0,.15],
    gripDiameter:.35,spoolDiameter:.35,finishSize:[.35,.54]};
const stitchSections=(anchors,bend)=>anchors.slice(0,-1).map((p,i)=>[p,
  [(p[0]+anchors[i+1][0])/2*bend,(p[1]+anchors[i+1][1])/2*bend],anchors[i+1]]);
export const STITCH_PATTERNS=[
 {id:'bear-seam',sections:[[[-.58,-.05],[-.30,-.20],[0,-.05]],[[0,-.05],[.30,.15],[.58,-.05]]]},
 {id:'leaf',sections:[[[-.60,0],[-.30,-.40],[0,-.60]],[[0,-.60],[.30,-.30],[.60,0]],[[.60,0],[.20,.35],[-.60,0]]]},
 {id:'diamond',sections:stitchSections([[-.60,0],[0,-.60],[.60,0],[0,.60],[-.60,0]],1.20)},
 {id:'jasmine',sections:stitchSections([[0,-.68],[.65,-.21],[.40,.55],[-.40,.55],[-.65,-.21],[0,-.68]],.45)},
 {id:'heart',sections:stitchSections([[0,-.15],[.35,-.45],[.65,-.15],[.40,.35],[0,.65],
   [-.40,.35],[-.65,-.15],[-.35,-.45],[0,-.15]],1)},
];
// What each renovation sets down, in its order (drawn by render/restoration.js, named in the line that tells it).
export const RESTORED={kitchen:['plant','lamp','cup'],parlor:['plant','lamp','musicbox'],
 studio:['plant','lamp','bear'],bedroom:['plant','lamp','mobile']};
export const RESTORATION_COSTS=[45,85,140],RESTORATION_MASTERY=[1,3,6];
export const INTERACTIVE_PROPS=[
 {id:'tea-set',room:'kitchen',position:[-.53,.92,.1],size:[1.1,.55,.75],icon:'tea',
   activity:'tea',resident:'lina',care:'tea'},
 {id:'sewing-machine',room:'studio',position:[-.35,1.08,-.78],size:[.9,.60,.55],
   icon:'button',activity:'stitch',resident:'sami',care:'play'},
 {id:'noor-bear',room:'bedroom',position:[-.62,1.12,-.22],size:[.42,.56,.30],
   icon:'bear',story:true,sign:true,mends:true,inner:true},
 {id:'thread-board',room:'studio',position:[.40,1.70,-1.36],size:[1.30,.66,.14],icon:'button',
   story:true,sign:true,mends:true},
 {id:'moon-bed',room:'bedroom',position:[-.48,.75,-.42],size:[1.8,1.1,2.1],icon:'rest',
   activity:'lullaby',resident:'noor',care:'rest'},
 {id:'moon-mobile',room:'bedroom',position:[-1.70,2.36,-.60],size:[.90,1.00,.30],icon:'music',activity:'lullaby'},
 {id:'parlor-sofa',room:'parlor',position:[.42,.74,-.63],size:[2.5,1.1,1.0],icon:'heart',resident:'lina',care:'play'},
 {id:'mint-tin',room:'kitchen',position:[-.30,1.20,-1.04],size:[.50,.38,.44],icon:'leaf',story:true},
 {id:'music-cabinet',room:'parlor',position:[1.66,.75,.25],size:[.64,1.18,.60],icon:'music',story:true},
 {id:'wash-basin',room:'kitchen',position:[-1.27,1.08,-1.06],size:[.62,.28,.50],icon:'tea',story:true},
 {id:'flower-string',room:'bedroom',position:[-1.84,1.30,-1.40],size:[.52,1.12,.18],icon:'leaf',story:true,sign:true},
 {id:'flower-cloth',room:'parlor',position:[1.28,2.02,-1.42],size:[.82,1.00,.12],icon:'leaf',story:true,sign:true,
  inner:true},
 {id:'family-portrait',room:'parlor',position:[.35,2.08,-1.44],size:[.88,1.03,.12],icon:'heart',story:true,sign:true},
 {id:'jasmine-window',room:'parlor',position:[-.44,1.48,-1.43],size:[.54,.78,.32],icon:'leaf',story:true},
 // The visitor's slates: one by each owner's keeping place, looked at close like any sign.
 {id:'slate-kitchen',room:'kitchen',position:[-.02,1.72,-1.43],size:[.34,.44,.10],icon:'ghost',story:true,sign:true,
  slate:true},
 {id:'slate-studio',room:'studio',position:[.22,1.05,-.70],size:[.34,.44,.10],icon:'ghost',story:true,sign:true,
  slate:true},
 {id:'slate-bedroom',room:'bedroom',position:[-1.22,1.62,-1.37],size:[.34,.44,.10],icon:'ghost',story:true,sign:true,
  slate:true},
 {id:'doorstep',room:'parlor',position:[.2,.27,1.95],size:[.78,.40,.46],icon:'ghost',story:true},
];
// Things that belong to no story: a touch rocks them, with a sound of their own (src/render/house-things.js).
// `swing` is the first rock in radians, about the nail of a hung thing or the foot of a standing one;
// `hop` lifts a loose one.
export const HOUSE_THINGS=[
 {id:'yarn-basket',room:'studio',position:[-1.62,.36,-.37],size:[.56,.58,.46],sound:'moon-bed',swing:.30,hop:.15},
 {id:'thread-jars',room:'studio',position:[-.91,1.0,-.93],size:[.60,.34,.26],sound:'care:play',swing:.20,hop:.07},
 {id:'studio-flowers',room:'studio',position:[1.52,.86,-.62],size:[.66,1.1,.7],sound:'paper',swing:.12},
 {id:'embroidery-hoop',room:'studio',position:[1.48,1.83,-1.40],size:[.52,.60,.16],sound:'stitch',swing:.22},
 {id:'lavender',room:'parlor',position:[1.94,1.98,-.85],size:[.40,.72,.36],sound:'paper',swing:.12},
];
// Stable story steps define the only carried item; saved progress derives inventory.
export const STORY_ITEMS=[
 {id:'red-thread',icon:'spool-red'},{id:'blue-thread',icon:'spool-blue'},{id:'ochre-thread',icon:'spool-ochre'},
 {id:'mended-bear',icon:'bear'},
 {id:'brass-key',icon:'door-key'},{id:'bent-cylinder',icon:'music'},{id:'repaired-cylinder',icon:'music'},
 {id:'water-ewer',icon:'ewer'},{id:'jasmine-sprig',icon:'leaf'},{id:'guest-cup',icon:'tea'},
];
// The first story is worked out, not read off a card (three blind players and three buyers, 2026-12-22). The bear
// on the bed shows which thread, the board in the sewing room shows who took it, and the tin holds three.
export const STORY_THREADS=['red','blue','ochre'];
// Per step, how many times help can be asked; the last answer names the place, and only then do the guides point.
// 0 is a step with nothing to work out: it points as before.
export const STORY_QUESTIONS={'mended-friend':[3,1,1],'lost-song':[1,1,3,0],'guest-tea':[0,0,2,0]};
// The signs a question is worked out from, in the order of its helps: help n speaks of sign n, and the card keeps what
// was looked at (2026-12-24; before, it went on asking for a thing already done).
export const STORY_SIGNS={'mended-friend':{0:['noor-bear','thread-board']},
 'lost-song':{2:['flower-string','flower-cloth']},'guest-tea':{2:['doorstep','family-portrait']}};
// Where a question is worked on, looked at before the question is put: «set it at the machine», a flower riddle and two
// questions stood on one card, and three of four strangers wanted to stop there (blind play, 2026-12-28).
export const STORY_PLACE={'lost-song':{2:'sewing-machine'}};
// Where the answer is given once both signs are known. From there the signs can be looked at again, and they lead back:
// a beginner carried two pictures from two other rooms in their head (blind play, 2026-12-29). The tin is not here: it
// is itself the answer to its question.
export const STORY_WORKED={'lost-song':{2:'sewing-machine'},'guest-tea':{2:'tea-set'}};
// The lost tune: four notes, each a flower. The string by Noor's bed gives their order from the top down; the cloth on
// the sitting room wall gives the stem each one grows on (0 left, 1 middle, 2 right). Neither gives the tune alone.
export const TUNE_ORDER=['lavender','rose','gold','mint'];
export const FLOWER_STEM={mint:0,rose:1,gold:2,lavender:2};
export const TUNE=TUNE_ORDER.map(f=>FLOWER_STEM[f]),BENT_PINS=[1,0,1,2];
// The guest's cup, by leaving out: the portrait shows whose mark is whose, the doorstep holds two paper marks.
export const CUP_MARKS=['heart','moon','button','flower','star'];
export const CUP_OWNERS={lina:'heart',sami:'button',noor:'star'},DOORSTEP_MARKS=['star','moon'],GUEST_CUP='moon';
export const STORY_CHAPTERS=[
 {id:'mended-friend',icon:'bear',reward:12,steps:[
  {object:'mint-tin',gives:'red-thread',icon:'leaf'},
  {object:'sewing-machine',gives:'mended-bear',icon:'button'},
  {object:'moon-bed',gives:null,icon:'bear'},
 ]},
 {id:'lost-song',icon:'music',reward:16,steps:[
  {object:'parlor-sofa',gives:'brass-key',icon:'heart'},
  {object:'music-cabinet',gives:'bent-cylinder',icon:'spark'},
  {object:'sewing-machine',gives:'repaired-cylinder',icon:'button'},
  {object:'music-cabinet',gives:null,icon:'music'},
 ]},
 {id:'guest-tea',icon:'tea',reward:20,steps:[
  {object:'wash-basin',gives:'water-ewer',icon:'tea'},
  {object:'jasmine-window',gives:'jasmine-sprig',icon:'leaf'},
  {object:'tea-set',gives:'guest-cup',icon:'tea'},
  {object:'doorstep',gives:null,icon:'ghost'},
 ]},
];
// The first-launch intro: three camera beats over the real house, one short line each (copy in i18n.js).
// Seconds per beat; the last beat ends on the kitchen framing where play begins. `voice` is the slot for an
// optional narration clip per beat (none yet: the owner is still deciding on a narrator).
export const INTRO_BEATS=[
 {id:'approach',seconds:4,line:'introApproach',voice:null},
 {id:'reveal',seconds:4,line:'introReveal',voice:null},
 {id:'settle',seconds:4,line:'introSettle',voice:null},
];
// The midnight visitor (src/sim-mischief.js): each night it borrows one small thing from a doll and hides it.
// `home` is where the thing lives in its owner's room (room-local, src/render/mischief.js draws it there).
export const MISCHIEF_ITEMS=[
 {id:'teaspoon',doll:'lina',room:'kitchen',home:[.93,1.50,-1.40]},
 {id:'strainer',doll:'lina',room:'kitchen',home:[1.13,1.52,-1.40]},
 {id:'thimble',doll:'sami',room:'studio',home:[.52,.88,-.62]},
 {id:'blue-button',doll:'sami',room:'studio',home:[.64,.865,-.70]},
 {id:'spool',doll:'sami',room:'studio',home:[.70,.90,-.52]},
 {id:'ribbon',doll:'noor',room:'bedroom',home:[-.78,1.56,-1.32]},
 {id:'hairpin',doll:'noor',room:'bedroom',home:[-.48,1.58,-1.32]},
 {id:'bell',doll:'noor',room:'bedroom',home:[-.18,1.52,-1.32]},
];
// Where it can hide: a nook is a touchable place of its own (room-local centre and size); `prop` hides inside
// an existing story object instead. Nothing hides behind the closed door. `mark`: each room has one high, one
// middle and one low place, so the footprints (the room) and the slate (the mark) name a place only together.
// `behind`: the story object that covers the place, so a touch on that object is a touch on it.
// `hand`: where its floury handprint lies when the middle of the place is hidden or as pale as flour.
export const MISCHIEF_SPOTS=[
 {id:'kettle',mark:'middle',room:'kitchen',at:[1.02,1.255,-.91],size:[.44,.44,.40],opens:'tea-set'},
 {id:'jars',mark:'high',hand:[.12,2.27,-1.10],room:'kitchen',at:[.20,2.47,-1.32],size:[1.5,.38,.36]},
 {id:'oven',mark:'low',room:'kitchen',at:[1.25,.45,-.66],size:[.62,.50,.16]},
 {id:'hearth',mark:'low',hand:[-.92,.92,-.98],room:'parlor',at:[-1.32,.45,-1.12],size:[.62,.62,.22]},
 {id:'floor-lamp',mark:'middle',hand:[-1.60,1.50,-.30],room:'parlor',at:[-1.67,1.52,-.83],size:[.52,.44,.52]},
 {id:'portrait',mark:'high',room:'parlor',at:[.35,2.08,-1.44],size:[.90,1.05,.12],behind:'family-portrait'},
 {id:'yarn',mark:'low',room:'studio',at:[-1.62,.42,-.37],size:[.52,.42,.44],thing:'yarn-basket'},
 {id:'books',mark:'middle',room:'studio',at:[1.45,.62,-.63],size:[.70,.60,.78]},
 {id:'spools',mark:'high',room:'studio',at:[.50,2.08,-1.36],size:[1.3,.60,.16],
   opens:'thread-board',searchedFirst:true},
 {id:'curtain',mark:'high',hand:[1.00,1.52,-1.10],room:'bedroom',at:[1.03,1.95,-1.28],size:[.32,1.1,.22]},
 {id:'hatbox',mark:'low',room:'bedroom',at:[-1.72,.20,.40],size:[.42,.40,.42]},
 {id:'quilt',mark:'middle',hand:[-1.08,.62,.92],room:'bedroom',prop:'moon-bed'},
];
// One house-wide game day, in seconds of the night/day clock, must pass before a hidden thing is lost.
export const MISCHIEF_GRACE=150,MISCHIEF_LOG=12;
// The music box key (DESIGN.md #49, src/sim-musicbox.js): a small box in each doll's room (room-local x, y, z,
// on the floor by the side wall), one brass key, and midnight. `KEY_REST` is where the key waits by day.
export const MUSIC_BOXES=[
 {doll:'lina',room:'kitchen',at:[-1.55,.12,.45]},
 {doll:'sami',room:'studio',at:[1.35,.12,.40]},
 {doll:'noor',room:'bedroom',at:[-.75,.12,1.0]},
];
// It lies on the cream shelf of the open music cabinet (2026-12-29: on its top the little dancer stood before it, and a
// ring's edge was all that two of two players could have seen).
export const KEY_REST={room:'parlor',at:[1.385,.478,.385],lean:-1};
// Every third night is theirs alone, and the visitor takes nothing: after a search 12 to 15 s were left for three boxes
// (two of two players, 2026-12-29). Night is clock 120; midnight (hour 24) is clock 160.
// Two full turns wind a box; a half-wound box slips back.
export const MUSIC_MIDNIGHT=160,WIND_TURNS=2,WIND_SLIP=.03,MUSIC_EVERY=3;
