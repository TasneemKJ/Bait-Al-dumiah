# Bait Al-dumiah sound bible
Status: draft v1 · 2026-11-29 · written from the code as of commit 37e869a; describes the game as it is
Locked: v1 · 2026-12-04 · changes need the owner

What the house sounds like and how every sound is made. Every concrete value names the file and the constant or
function it comes from. Hidden `check:` tags hold exact text in that file. Haptics under the finger are in
[MOTION.md](MOTION.md) §3; the moments that sounds sit on are in [ANIMATION.md](ANIMATION.md); the night mood in
[ATMOSPHERE.md](ATMOSPHERE.md).

## 1. The rule: all sound is made in code
"Original synthesized music and room sounds. No samples, network requests or claim of reproducing an acoustic
instrument. Audio remains gesture-gated." (`src/audio.js` header). Every voice is an oscillator with an overtone and
a low-pass, or a seeded noise buffer; no `Math.random` in the noise (`noiseVoice`).
<!-- check: src/audio.js :: // Original synthesized music and room sounds. No samples, network requests or -->

## 2. Gate, buses and mix
- Nothing sounds until a Play or Sound gesture enables the `AudioContext` (`enable`); a first launch starts with
  sound on so the intro can play, but still waits for the Play tap (`src/home-session.js`).
<!-- check: src/home-session.js ::  // A first launch starts with sound on, so the intro's score can play; audio still waits for the Play tap, -->
- One master gain at 0.38; the intro has its own bus under it so a skip fades in 200 ms instead of cutting
  (`introFade`). Pause and mute stop every voice and suspend the context. A call or Siri leaves the context
  interrupted; the next press wakes it (`wake`).
<!-- check: src/audio.js ::    this.master.gain.value=.38;this.master.connect(this.context.destination)} -->
- Each room has its own low-pass warmth: kitchen 1950 Hz, parlor 1420, studio 1760, bedroom 1280 (`ROOM_CUTOFFS`).
- On iPhone the web view uses the ambient audio session: "the silent switch silences the music box"
  (`ambientAudio: true`, `ios/BaitAlDumiah/BaitConfig.swift`).
<!-- check: ios/BaitAlDumiah/BaitConfig.swift ::         ambientAudio: true, // the silent switch silences the music box -->
- There is no volume slider; sound is on or off (Settings and Home Preferences).

## 3. The music box (the house bed)
- A 16-note toy phrase on triangle plucks, by day on G3 (196 Hz) every 0.82 s, at night on D3 (146.8 Hz) every
  1.15 s with two rests; a low drone every eighth beat (`lullabyBeat`, `src/lullaby-score.js`).
<!-- check: src/lullaby-score.js :: const phrase=Object.freeze([0,1,4,5,7,5,4,1,0,-5,0,1,4,5,1,0]); -->
- At the golden hour (clock 96 to 120) it plays a Maqam Hijaz phrase on D4 (`duskPhraseBeat`).
- When day turns to night while listening, a soft D minor chord swells once (`DUSK_SWELL`: D3, A3, D4).
- At night two soft wood knocks come every 47 s (first after 18 s); when the visitor hush begins, two quieter taps
  once.
- Only one beat is due at a time: "an idle tab or resumed context never replays backlog".

## 4. The cue set
- **Care**: tea is a 640 Hz tone and a tin touch; play two wood taps; rest a cloth rustle; soothe a cloth rustle and
  a tap (`effect('care:…')`).
- **Material foley**: tin touch 880 Hz, porcelain clink 1480 Hz, stitch pull 1180 Hz, cloth and paper as filtered
  noise; each paper turn differs a little in grain, brightness and length (`paperRustleShape`).
<!-- check: src/audio.js :: export function playPorcelainClink(context,destination,start){ -->
- **Events** (short note runs, 0.16 s apart): secret, place, music box, mobile, found, elegy; the locked door is
  two wood taps; a cold search is one high faint tone.
- **Moon chimes**: four charms on D4, F4, G4, A4 (293.7, 349.2, 392, 440 Hz) (`chime`).
<!-- check: src/audio.js ::   const frequency=[293.665,349.228,392,440][index]; -->
- **Control press**: a soft wood tap at 0.012, quieter than any reward (`press`).
- **The canary** (subscription): a six-note high trill at 0.007, softer, slower and a step lower at night
  (`canary`); it sings now and then from a timer in `src/cmd-store.js` and on idle visits.

## 5. The rain night
- A 2.5 s seeded noise loop, band-passed at 1500 Hz with sparse patter, fading in and out over 3 s to 0.045
  (`createRainSound`, `src/rain-sound.js`).
<!-- check: src/rain-sound.js :: // noise loop (no fetched samples), with sparse patter baked in. It fades in and out with the rain. -->

## 6. The intro and the film
- **Intro score** (`INTRO_CUES`, `src/intro-score.js`): D2 and D3 room-tone drones, a waking music-box line, a wood
  knock at the reveal, a kettle-lid tin touch at the settle, then a rolled D4-A4-D5 resolve as play begins; the
  lullaby waits 2.6 s after it. Peaks stay below the lullaby's.
<!-- check: src/intro-score.js :: export const INTRO_RESOLVE=Object.freeze([293.665,440,587.33].map((frequency,index)=> -->
- **Film** (`src/film-sound.js`): its own context and gain 0.52; an eight-note sine-bell line every 1.5 s, a D2 drone
  every fourth beat, a high glint every sixth.

## 7. Not decided in code
- A loudness target and a ceiling for many cues at once (each voice is clamped to 0.10, `voice`, but there is no bus
  limiter).
- Volume levels or separate music and effects sliders.

## Recipes

### Recipe: Add a one-shot sound
1. Make it from an existing voice (`playPluck`, `playWoodTap`, `playTinTouch`, `playClothTouch`, `noiseVoice`) in
   `src/audio.js`; no files, no fetch, no `Math.random`.
2. Name it after the material handled, not the reward ("Short local foley belongs to the material being handled, not
   a reward cue").
3. Wire it as a `kind` in `effect()` and return early when the audio is not enabled or is paused (as `chime` does).
4. Keep it below a reward's level (0.035) and above a press (0.012).
Gate: `npm test` (`tests/audio-lifecycle.test.mjs`, `tests/story-foley.test.mjs`), then hear it with sound on, after
pause, and after mute.

### Recipe: Change the house music
1. Edit the phrase or timing in `src/lullaby-score.js` (`phrase`, `hijazPhrase`, the day and night bases).
2. Keep night sparser than day and keep the rests (they leave room for the knocks).
3. Keep the intro score's peaks under the lullaby's (`src/intro-score.js` header).
Gate: `npm test` (`tests/lullaby-score.test.mjs`), then listen through a whole day and night (4 minutes).

## Contradictions found
- The store review notes say "every control and story beat answers with the Taptic Engine" and "sound follows the
  silent switch" (`ios/store/listing.json`). Controls answer with haptics only while the Settings switch is on
  (`hapticsOn`, `src/app-info.js`), which is on by default; story beats were not found to call haptics in `src/`.
<!-- check: src/app-info.js :: export const HAPTICS_KEY='bait-al-dumiah.v1.haptics'; -->
- `README.md` says sound "starts only after a Play or Sound gesture" and that saved sound is respected; on a first
  launch the code turns sound on by default (`firstLaunch`, `src/home-session.js`). Both are true, but a player who
  never chose sound hears the intro.
- `DESIGN_RULES.md` rule 4 asks for "visible cues that work without sound"; the visitor's hush taps and the night
  knocks have visual twins (lamp dip, door glow). The canary's written line shows either way, but its drawn notes
  over the cage appear only when the trill actually plays (`if(app.audio?.canary?.())`, `src/idle-life.js`), so with
  sound off the bird never visibly sings.

## Changelog
- draft v1 · 2026-11-29: first write, from the code at 37e869a.
