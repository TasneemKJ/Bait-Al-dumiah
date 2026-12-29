import {objectMarkup} from './object-ui.js';
import {activityMarkup} from './activities-ui.js';
import {storyMemoriesMarkup} from './story-ui.js';
import {DOLLS,ROOMS,CATALOG,SECRETS,ACTIONS,MILESTONES,DOOR_STEPS,GIFT_COST,VISITOR_GIFTS,
 BOND_LEVELS} from './content.js';
import {isNight,coziness,wishFor,wishReward,bondLevel,isContent,contentThreshold,
  delighted,inFavoriteRoom,currentStreak,secretCozyNeeded,doorOpen,nextDoorStep,doorReady,
  canAfford,wishGranted,hasBasket,secretsLeft,giftReady,isNewestGift,slotTaken,restingNote,
  keepsakeWish} from './simulation.js';
import {giftArt} from './gift-art.js';
import {icon} from './icons.js';
import {needWord} from './readouts.js';
import {buttonsWord} from './i18n.js';
import {inNativeApp} from './native-app.js';
import {appStore} from './app-store.js';
import {fifthRoomLocked,doorCost,accessOrOpen} from './access.js';
import {storeMarkup} from './store-ui.js';
import {appInfoMarkup} from './app-info.js';
export const actionIcon={tea:'tea',play:'play',rest:'rest',soothe:'heart'};
export const wishKey=(id,action)=>DOLLS.find(d=>d.id===id).wish===action?id+'Wish':id+'Wish_'+action;

// In the app without The Fifth Room the door is shown, closed, with what opens it (asked now, never saved).
function lockedDoorMarkup(s,{t,button}){
 return `<h3 class="section-heading">${t('door')}</h3><p class="sheet-intro">${t('doorLockedIntro')}</p>${button(
   'panel-store',t('doorLockedSee'),'spark','class="wide door-store"')}`;
}
function doorNeedCue(s,step,{t,n}){
 const sami=bondLevel(s.dolls.find(d=>d.id==='sami').bond);
 const progress=step.needs==='sami-dear'?`${n(sami)}/${n(3)}`:`${n(s.journal.length)}/${n(SECRETS.length)}`;
 return `${t('needs_'+step.needs)} (${progress})`;
}
export function doorMarkup(s,{t,n,button,access=appStore.access()}){
 if(fifthRoomLocked(s,access))return lockedDoorMarkup(s,{t,button});
 const step=nextDoorStep(s),ready=step&&doorReady(s,step),cost=step?doorCost(step,access):0;
 const bought=accessOrOpen(access).bought;
 const done=DOOR_STEPS.slice(0,s.door).map((d,
   i)=>`<article><span
     class="entry-number">${icon('check')}</span><div><h3>${t('door_'+d.id+'Title')}</h3
       ><p>${t('door_'+d.id+'Text')}</p></div></article>`).join('');
 const next=step?`<div class="door-next"><div><strong>${t('door_'+step.id+'Title')}</strong><small>${ready?
   '':doorNeedCue(s,step,{t,n})}</small></div>${button('mend-door',
     cost?t('mend')+' ('+n(cost)+')':t('mend'),'button',`class="primary" ${ready&&canAfford(s,cost)?
   '':'disabled'}`)}</div><p class="door-progress" aria-hidden="true">${DOOR_STEPS.map((d,
     i)=>`<span class="${i<s.door?'done':''}"></span>`).join('')}</p>`:'';
 // The buyer's threshold gift shows at once; leaving gifts waits for the open door.
 const gifts=doorOpen(s)||s.gifts.length?
   `<h3 class="section-heading">${t('gifts')} <small>${n(s.gifts.length)}/${n(VISITOR_GIFTS.length)}</small></h3><p
   class="sheet-intro">${t('giftsIntro')}</p>${doorOpen(s)?button('gift',
     t('leaveGift')+' ('+n(GIFT_COST)+')','ghost',`class="primary wide" ${isNight(s)&&
     giftReady(s)?'':'disabled'}`):''}<div class="gift-grid">${VISITOR_GIFTS.map(g=>s.gifts.includes(g)?
   `<div class="gift${isNewestGift(s,g)?
   ' newest':''}"><span
     class="gift-picture">${giftArt(g)}</span><strong>${t('gift-'+g+'Title')}</strong><small
     >${t('gift-'+g+'Text')}</small></div
   >`:`<div class="gift locked"><span class="gift-picture"
     aria-hidden="true">✦</span><small>${t('giftUnknown')}</small></div>`).join('')}</div>`:'';
 return `<h3 class="section-heading">${t('door')} <small
   >${n(s.door)}/${n(DOOR_STEPS.length)}</small></h3><p class="sheet-intro">${t(doorOpen(s)?
   'doorOpenedNote':bought?'doorOwnedIntro':'doorIntro')}</p><div
   class="journal-entries door-entries">${done}</div>${next}${gifts}`;
}

// What each heart can't say, written beside the memory it belongs to (free; the canary only sings it).
const unsaidLine=(s,t,id,i)=>{const [o,c]=s.settings.locale==='ar'?['«','»']:['“','”'];
 return `<p class="unsaid"><em>${t('unsaid-'+id)}</em> ${o}${t(`canaryMemory-${id}-${i}`)}${c}</p>`};
export function householdMarkup(s,{t,n,button,avatar,selected}){
  const d=s.dolls.find(x=>x.id===selected),def=DOLLS.find(x=>x.id===selected);
  const level=bondLevel(d.bond),wished=wishFor(s,d.id),
    threshold=contentThreshold(s,d),fav=CATALOG.find(c=>c.id===def.favItem);
  return `<h2 id="sheet-title">${t('household')}</h2><p class="sheet-intro">${t('noPunishment')}</p><div
    class="basket-row">${icon('button')}<span><strong>${t('basket')}</strong><small
      >${n(s.basket)} ${t('basketCount')}</small></span
    >${button('collect-basket',t('collect')+(hasBasket(s)?' +'+n(s.basket):''),null,s.basket?
    '':'disabled')}</div><div class="resident-tabs" role="group"
      aria-label="${t('household')}">${DOLLS.map(x=>`<button type="button" data-action="select"
    data-id="${x.id}" class="${x.id===selected?
    'selected':''}" aria-pressed="${x.id===selected}">${avatar(x.id)}<span>${t(x.id)}</span><small
    class="bond-tab">${t('bond'+bondLevel(s.dolls.find(v=>v.id===x.id).bond))}</small
      >${wishGranted(s,x.id)?icon('check'):''}</button>`).join('')}</div>
   <div class="resident-heading">${avatar(d.id)}<div><h3>${t(d.id)}</h3><p
     >${t(d.id+'Bio')}</p></div>${button('focus-doll',t('lookCloser'),'plus',
     `class="doll-inspect" data-id="${d.id}" aria-label="${t('lookCloser')} · ${t(d.id)}"`)}</div>
   <div class="bond-row"><div><span>${t('closeness')}</span><strong
     >${t('bond'+level)}</strong></div><span class="bond-beads" aria-hidden="true">${BOND_LEVELS.slice(1).map((_,i)=>
     icon('heart').replace('<svg','<svg data-on="'+(level>i)+'"')).join('')}</span></div>
   <div class="need-words">${['hunger','energy','comfort'].map(key=>`<p><span>${t(key)}</span><strong
     data-need="${key}">${needWord(t,key,d[key])}</strong></p>`).join('')}</div>
   <div class="wish-note">${icon(wishGranted(s,d.id)?
     'check':'spark')}<span>${t(wishGranted(s,d.id)?'wishDone':wishKey(d.id,
     wished))}</span>${!wishGranted(s,d.id)?`<strong>+${n(wishReward(d))} ${icon('button')}</strong>`:''}</div>
   <div class="care-grid">${Object.entries(ACTIONS).map(([key,
     action])=>`<button type="button" data-action="care" data-care="${key}" data-id="${d.id}"
       class="care-button ${key===wished&&!wishGranted(s,d.id)?
     'wish-action':''}">${icon(actionIcon[key])}<span><strong>${t(key)}</strong><small
       >${t(key+'Effect')}</small></span><em>${action.cost?
     n(action.cost)+' '+buttonsWord(s.settings.locale,action.cost):t('free')}</em></button>`).join('')}</div>
   <label class="room-select">${t('move')}<select data-field="doll-room"
     data-id="${d.id}">${ROOMS.map(r=>`<option value="${r.id}" ${r.id===d.room?
     'selected':''}>${t(r.id)}${r.id===def.favRoom?' ♡':''}</option>`).join('')}</select></label>
   <p class="mood-note ${isContent(s,d)?'content':''}">${icon(isContent(s,d)?
     'heart':'spark')}<span>${isContent(s,d)?t(restingNote(s))
     :t('notContentNote').replace('{x}',n(threshold))}</span></p>
   <div class="favorites"><p class="${delighted(s,d)?
     'met':''}">${icon(fav.icon)}<span>${t('loves')}<strong>${t(fav.id)}</strong></span>${delighted(s,
     d)?icon('check'):''}</p><p class="${inFavoriteRoom(d)?
       'met':''}">${icon('home')}<span>${t('favRoomLabel')}<strong
         >${t(def.favRoom)}</strong></span>${inFavoriteRoom(d)?icon('check'):''}</p></div>
   <p class="sheet-intro">${delighted(s,d)?t('delightedNote'):''} ${inFavoriteRoom(d)?t('favRoomNote'):''}</p>
   <h3 class="section-heading">${t('memories')}</h3><div class="memories">${[1,2,3].map(i=>level>=i?
     `<p>${t(d.id+'Memory'+i)}</p>${unsaidLine(s,t,d.id,i-1)}`:`<p
       class="locked">${icon('moon')}<span>${t('memoryLocked')} · ${t('bond'+i)}</span></p>`).join('')}</div>`;
}

// Today's keepsake wish, named where keepsakes are chosen.
function keepsakeWishNote(s,t){const w=keepsakeWish(s);
 return w?`<p class="keepsake-wish">${icon('heart')}<span>${t('keepsakeWish').replace('{doll}',
   t(w.doll))} <strong>${t(w.item)} · ${t(w.room)}</strong></span></p>`:''}
export function decorateMarkup(s,{t,n,button}){
  return `<h2 id="sheet-title">${t('decorate')}</h2><p
    class="sheet-intro">${t('catalogNote')}</p>${keepsakeWishNote(s,t)}<div class="catalog">${CATALOG.map(c=>`<button
    type="button" data-action="choose-item" data-id="${c.id}" class="catalog-item" ${!canAfford(s,c.price)?
    'disabled':''}><span class="item-art ${c.id}">${icon(c.icon)}</span><strong>${t(c.id)}</strong><span
    class="item-description">${t(c.id+'Desc')}</span><span
    class="item-price">${icon('button')}${n(c.price)}<small
      >+${n(c.cozy)} ${t('cozy')}</small></span></button>`).join('')}</div><h3
    class="section-heading">${t('yourKeepsakes')}</h3><p
      class="sheet-intro">${t('refundNote')}</p><div class="inventory">${s.decor.length?
    s.decor.map(d=>{const c=CATALOG.find(x=>x.id===d.item);
  return `<div class="inventory-row">${icon(c.icon)}<div><strong>${t(d.item)}</strong
    ><small>${t(d.room)}</small></div><button type="button"
    data-action="remove"
      data-id="${d.id}">${t('refund')}<small>+${n(c.price)}</small></button></div
        >`}).join(''):`<p class="empty-note">${t('emptyDecor')}</p>`}</div>`;
}

// Noor's ribbon from the first week's arc: a free keepsake, never one of the visitor's gifts.
// In the app it carries the house's picture, so Noor's night can be shared (src/share-card.js).
const arcKeepsakeMarkup=(s,t,button)=>s.arc?.keepsake?`<h3 class="section-heading">${t('arcKeepsakes')}</h3><div
 class="gift-grid"><div class="gift"><span class="gift-picture">${giftArt('jasmine-ribbon')}</span><strong
 >${t('arcKeepsakeTitle')}</strong><small>${t('arcKeepsakeText')}</small></div></div>${appStore.inApp?
 button('share-house',t('arcShare'),'heart','class="wide"'):''}`:'';
// What the midnight visitor borrowed, newest first: the only place the mischief is listed.
const mischiefMarkup=(s,t)=>s.mischief?.log?.length?`<h3 class="section-heading">${t('mischiefJournal')}</h3><p
 class="sheet-intro">${t('mischiefJournalIntro')}</p><div class="journal-entries mischief-entries">${[...s.mischief.log]
 .reverse().map(e=>`<article class="${e.found?'came-home':'elegy'}"><span class="entry-number" aria-hidden="true"
 >${e.found?'✓':'✦'}</span><div><h4>${t('mischief-item-'+e.item)} <small>· ${t(e.found?'mischiefCameHome':
 'mischiefLost')}</small></h4><p>${t(e.found?'mischief-found-'+e.item:`elegy-${e.item}-${e.elegy}`)}</p></div>
 </article>`)
 .join('')}</div>`:'';
// What the whispers are for, in the owner's words: under the first, then at the head of the page until all are heard.
const goalLine=(s,t)=>secretsLeft(s)?`<p class="whispers-goal">${t('whispersGoal')}</p>`:'';
export function journalMarkup(s,{t,n,button}){
  return `<h2 id="sheet-title">${t('journal')} <small>${n(s.journal.length)}/${n(SECRETS.length)}</small></h2><p
    class="sheet-intro">${t('whispersIntro')}</p>${button('panel-household',t('household'),'heart',
    'class="album-page"')}${button('panel-activities',t('ritualsPage'),'play','class="album-page"')}<div
      class="journal-illustration">${icon('ghost')}<span>✦</span>${icon('moon')}</div>${
    s.journal.length>1?goalLine(s,t):''}${!s.journal.length?
    `<p class="empty-note">${t('noSecrets')}</p>`:''}<div class="journal-entries">${s.journal.map((id,
    i)=>`<article><span class="entry-number">${n(i+1).padStart(2,
    n(0))}</span><div><h3>${t(id+'Title')}</h3><p>${t(id+'Text')}</p></div></article>`).join('')}</div
      >${s.journal.length===1?goalLine(s,t):''}${
      secretsLeft(s)?(isNight(s)&&s.lastSecretDay===s.day?button('light',t('dawn'),'sun','class="wide"'):
    button(isNight(s)?'discover':'light',t(isNight(s)?'investigate':'night'),isNight(s)?'ghost':'moon',
    'class="primary wide"')):`<p class="ending-note">${t('complete')}</p>`}${isNight(s)&&
      secretsLeft(s)&&coziness(s)<secretCozyNeeded(s)?
    `<p class="shy-note">${t('shyNeed')} ${n(secretCozyNeeded(s))}% · ${t('cozy')} ${n(coziness(s))}%</p>`:''}
   ${storyMemoriesMarkup(s,t)}${mischiefMarkup(s,t)}${arcKeepsakeMarkup(s,t,button)}${doorMarkup(s,{t,n,button})}
   <h3 class="section-heading">${t('milestones')} <small
     >${n(s.milestones.length)}/${n(MILESTONES.length)}</small></h3><p
     class="sheet-intro">${t('milestonesIntro')} ${t('streakLabel')}: <strong>${n(currentStreak(s))}</strong></p><div
     class="milestones">${MILESTONES.map(m=>{const got=s.milestones.includes(m.id),
       ready=s.achieved.includes(m.id)&&!got;
   return `<div class="milestone ${got?'claimed':ready?'ready':''}">${icon(got?'check':ready?
     'spark':'button')}<div><strong>${t('ms-'+m.id+'Title')}</strong><small
       >${t('ms-'+m.id+'Text')}</small></div>${ready?button('claim',
     t('collect')+' +'+n(m.reward),null,`data-id="${m.id}" class="primary"`):`<em>${got?
       t('collected'):'+'+n(m.reward)}</em>`}</div>`}).join('')}</div>`;
}

// How fast the pictures come on this device: a picture of this line says what a slow phone is busy with.
function speedMarkup(speed,{t,n}){
 if(!speed)return '';
 const put=(key,v)=>t(key).replace(/\{(\w+)\}/g,(_,k)=>n(v[k]));
 return `<div class="setting-row speed-now"><span>${t('speed')}</span><strong>${speed.fps?put('speedNow',speed):
  '…'}</strong></div><p>${speed.fps?put('speedMore',{...speed,
  sharp:Math.round(speed.sharp*100)}):t('speedWait')}</p>`;
}
export function settingsMarkup(s,{t,n,button,resetConfirm,speed}){
  return `<h2 id="sheet-title">${t('settings')}</h2><div
    class="settings-list"><label><span>${t('language')}</span><select data-field="locale"><option
    value="en" ${s.settings.locale==='en'?'selected':''}>English</option><option value="ar" ${s.settings.locale==='ar'?
    'selected':''}>${t('languageArabic')}</option></select></label><div
      class="setting-row"><span>${t('sound')}</span>${button('sound',t(s.settings.muted?
    'soundOff':'soundOn'),s.settings.muted?'muted':'volume',
    `aria-pressed="${!s.settings.muted}"`)}</div><p>${t('soundHelp')}</p><div class="setting-row"><span
    >${t('pause')}</span>${button('pause',t(s.paused?'resume':'pause'),s.paused?'resume':'pause',
    `aria-pressed="${s.paused}"`)}</div><label><span
      >${t('motion')}</span><input data-field="motion" type="checkbox"
    ${s.settings.reducedMotion?
    'checked':''}></label><p>${t('motionHelp')}</p><label><span>${t('largeText')}</span
      ><input data-field="largeText" type="checkbox"
    ${s.settings.largeText?
      'checked':''}></label><p>${t('largeTextHelp')}</p><label><span>${t('quality')}</span
        ><select data-field="quality">${['auto',
    'low','high'].map(q=>`<option value="${q}" ${s.settings.quality===q?
    'selected':''}>${t(q)}</option>`).join('')}</select></label><p>${t('qualityHelp')}</p
      >${speedMarkup(speed?.(),{t,n})}<div
      class="setting-row"><span>${t('introSetting')}</span>${button('watch-intro',t('watchIntro'),
    'play')}</div><p>${t('introSettingHelp')}</p><div class="setting-row"><span>${t('filmLabel')}</span>
    ${button('watch-film',t('filmWatch'),'play')}</div>${appStore.inApp?`<div
    class="setting-row"><span>${t('storeSettings')}</span>${button('panel-store',t('storeSettingsOpen'),
    'spark')}</div>`:''}${appInfoMarkup({t,button},
    {inApp:appStore.inApp})}</div><details><summary>${t('helpTitle')}</summary><p
    >${t('help')}</p><p>${t('controlsHelp')}</p></details><p
      class="privacy-note">${t('privacyNote')}${inNativeApp()?'':` <a href="./credits.txt"
    target="_blank" rel="noopener">${t('creditsLink')}</a>`}</p><div
      class="save-file"><h3>${t('saveFile')}</h3><p>${t('saveFileHelp')}</p><div
    class="row">${inNativeApp()?'':button('save-export',t('saveExport'),
    'book')}<label class="file-button"><input type="file" accept="application/json,.json"
    data-field="save-import"><span>${t('saveImport')}</span></label></div></div><div
      class="reset-section">${resetConfirm?
    `<p>${t('resetConfirm')}</p><div class="row">${button('reset-yes',t('resetYes'),null,
      'class="danger"')}${button('reset-no',
    t('resetNo'))}</div>`:button('reset-prompt',t('reset'),null,'class="text-button"')}</div>`;
}

// The placement bar: which keepsake, where it goes and the confirm button.
// One handler per sheet: the markup for each panel name.
const SHEETS={
  object:(s,c)=>objectMarkup(s,c.selectedObject,c.t,c.n,c.button),
  activities:(s,c)=>activityMarkup(s,c.t,c.n,c.button,c.activityResult),
  household:(s,c)=>householdMarkup(s,c),
  decorate:(s,c)=>decorateMarkup(s,c),
  journal:(s,c)=>journalMarkup(s,c),
  settings:(s,c)=>settingsMarkup(s,c),
  store:(s,c)=>storeMarkup(appStore,c),
};
export const sheetMarkup=(panel,s,ctx)=>SHEETS[panel](s,ctx);

export function placementMarkup(s,{t,n,button,placement,moveId,room,slot,hint='placeHint'}){
 const entry=CATALOG.find(c=>c.id===placement);
 return `<div class="placement-head">${icon(entry.icon)}<div><strong>${t(placement)} (${moveId!==null?
   t('moveObject'):n(entry.price)+' '+
     buttonsWord(s.settings.locale,entry.price)})</strong><p role="status">${t(hint)}</p></div
     >${button('placement-cancel',t('cancel'),'close',
   'class="icon-button"')}</div><div class="placement-fields"><label class="sr-only"
     for="place-room">${t('room')}</label><select id="place-room"
   data-field="place-room">${ROOMS.map(r=>`<option value="${r.id}" ${r.id===room?
   'selected':''}>${t(r.id)}</option>`).join('')}</select><label class="sr-only"
     for="place-slot">${t('placeTitle')}</label><select id="place-slot"
   data-field="place-slot">${['leftSpot','middleSpot','rightSpot'].map((v,i)=>`<option value="${i}" ${slot===i?
   'selected':''} ${slotTaken(s,room,i,moveId)?
   'disabled':''}>${t(v)}</option>`).join('')}</select>${button('place-confirm',
     t('placeConfirm'),'plus','class="primary"')}</div>`;
}
