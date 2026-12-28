# Design

Living summary; details in `README.md` and `docs/superpowers/specs/`.

## Loop

### Reliable visits and reversible decoration

The first calm stretch and first night deliver their existing one-time lines through the same queue as other house notices. A welcome camera gesture yields immediately to touch, keyboard or zoom on the miniature or its controls; it never resets the view after the player takes over.

Save warnings persist on the existing notice surface until a successful save, including after leaving a ritual or changing language. Ordinary notices keep their usual timing, then return to the unresolved warning; recovery preserves any unrelated message already showing. Open sheets mirror the warning. Successful visits keep their quiet interface. Import and reset replace the visible house only after the replacement saves successfully. When overlapping file reads finish out of order, the latest import or reset remains authoritative.

Decoration benefits are ongoing: placed keepsakes raise house coziness, ease comfort decay and help a resident feel content near a favorite item. Placing or packing an object does not directly change care-earned comfort. Packing still returns its full price, including for older saves; moving residents or furniture cannot turn a reversible purchase into free comfort or a comfort penalty.
Look into the four-room house, care for three dolls (tea, play, rest, reassure), fulfil daily wishes for buttons, decorate with six keepsakes, deepen closeness, perform three physical rituals (tea, sewing, moon chimes), follow three object stories, restore rooms, and greet the visitor after dark to collect six whispers and open the closed door. A four-minute day/night cycle drives atmosphere.

## Visual language
Soft porcelain and cream paper, rose, mint and gold accents, terracotta roof, warm interior light by day, cool moonlight with practical lamps at night. Serif display type for titles and story text, folded cream paper with a red-thread edge, restrained brass hairlines and a warm presentation plinth. Procedural meshes and canvas textures; the three dolls are modelled in Blender by the project's own script.

## UI/UX principles
- One focal point: the house. A folded thread-paper clue and quiet material-led navigation edge support the miniature; expanded paper is optional.
- The top-left clue starts folded with one contextual action. Arrival names the actual object. A separate accessible fold control reveals the full clue; counters never wrap (`.wish-count` is nowrap).
- Bottom: named room tabs and a single quiet tools edge (discovery, House tools, sound, pause and home); thumb-reachable, at least 44px. Selection/carrying earns only the extra space it actually occupies.
- HUD cards keep one gutter (8-12px) between them; nothing touches edge to edge.
- Phone portrait frames the whole house, roof, stair and garden edge included (`src/render/house-framing.js`); rooms keep their close framing.
- Directional icons follow reading direction (the objective arrow mirrors in Arabic).
- Returning players get one short welcome line naming the most useful waiting thing (basket, journal reward, wishes), never a wall of text.
- Ritual overlays hide the HUD they do not need and keep Exit, sound and pause visible.
- Room cameras fit measured visible controls. Tall width-bound phones place room detail lower; shorter phones regain scale. Whole-house reset and work cameras stay independent.
- Night changes palette, not layout. Reduced motion keeps pieces still.
- Phone landscape collapses room tabs into an icon grid; verify at 844x390.
- Check every change at 360x640, 390x844, 412x915, 844x390 in English and Arabic before shipping.

## The first five minutes, 2026-12-28
Twenty rounds of a stranger's play and a repair (`studio/design/2026-12-28-first-five-rounds.md`). What the player sees now:
- At Sami's machine the four beads are red until Noor's string has been read, then they are its flowers, each on a stem that stands
  behind it. The stems' answer stays on the cloth: two clues, combined by the player.
- Asked who took the thread, Lina says nothing and looks round at her tin; its lid stands a little open.
- The title line and the thanks for the tea are facts of this house: the empty fourth chair, and the sum she gave.
- **Tea:** cups seen from nearer on a phone, one gold ring on each, a short, a good and a full cup told apart by eye, each pour answered. The tray goes to Lina and she is seen drinking.
- **A question at a time:** the first question shows Noor's bear; a sign asks the next question where the player stands; the folded paper follows it, and goes to a place when it names one.
- **The bear:** its seam is seen from near, ends by itself, the mended bear is looked at, then sleeps on Noor's bed, tucked in. Its paper offers the music cabinet by name.
- **The tune:** first where to go, then the riddle; the player's own tune is played bead by bead and judged after its last note; until both are seen the card names the string and the cloth and says they are in other rooms.
- **The house answers:** wool basket, spools, fountain and Sami's hoop say they are not what is sought; a touch on the dimmed room beside goes there; the resting key says «More» and the bell carries the name of who calls; the house's news waits while the story turns.

## First-launch intro, 2026-10-10
A first launch opens with 12 s of the real house, not a video: the camera rises out of a cream paper veil low and far (approach), sweeps up across the rooms (reveal), then settles into the kitchen exactly where play begins. One short line per beat, in English and Arabic (RTL): "A little house, waiting with its lamps lit." / "Three little souls live behind these walls." / "Start in the kitchen. Lina has the kettle on." The HUD waits behind the intro and the simulation holds still; nothing is saved but the claim that the intro was seen.

Motion follows springs, not keyframes: beats one and two are one continuous path that eases out of rest and never stops between beats; the settle beat is the play camera's own critically damped spring, started from the path's live pose and velocity, so play begins inside that glide. One tap, any key or the 44px Skip control in the thumb zone (bottom right, bottom left in Arabic, safe-area aware) skips from the first frame: the camera glides to the kitchen from where it is, carrying its velocity. Dragging the scene instead catches the camera where it is and turns it under the finger. The layer, its vignette and the returning HUD cross-fade over about half a second; a room's lamp eases its focus brightness, so nothing jumps.

Reduced motion shows three still shots, each changed under a soft rise of the paper veil; the fades are driven per frame so they stay fades. Sound, when on, is a quiet synthesized room-tone bed and music box with one or two house sounds per beat and a soft D-major roll into play; Skip fades it over 200 ms. It starts only from the Play or Watch intro tap and plays at or below the lullaby's levels; reduced motion does not mute it. The intro plays once (`introSeen` in the save; older saves never see it) and Settings has Watch intro. Each beat has a slot for an optional narration clip; none ships yet.

## Material sound, 2026-10-05
The existing mint-tin touch uses a short, quiet synthesized metal resonance; returning or replaying Noor's earned bear uses a soft filtered cloth rustle. These are successful-object responses, not a new reward or story loop. They remain silent until the player's sound gesture and respect pause, mute and disposal. The kitchen mint tin and lid carry a glazed mint enamel finish (`glaze(P.mint)`), and Noor's mended bear carries a woven honey-wool fabric finish (`craftMaterial(0xc19778, 'fabric')`) with a brief, bounded plush nod and squeeze on replay (`prop:moon-bed`), within the existing story-art call and triangle budgets. Dolls carry a velvety bisque sheen (`sheen: .26`, ceramic micro-bump) on porcelain faces/hands/knees and deeper thread/weave/hair relief (`doll-couture.js`, `doll-wardrobe.js`, `doll-hair-grain.js`), while brass fixtures, ceramic glazes, and keepsake furniture (`bear`, `musicbox`, `mobile`) use enriched surface finishes (`primitives.js`, `textiles.js`, `house.js`).

## Stable selection, 2026-10-05
Direct scene selection keeps the camera and prop where the player touched. Measured HUD changes are cached during selection or a pointer gesture; explicit navigation and resize still use safe-area framing. On portrait phones, the selection ribbon uses the clearer measured edge and stays there throughout a carry, leaving the active scene target reachable. Discovery controls retain their explicit room-focus behavior. See the stable-scene-selection spec for native acceptance.

Short landscape uses the same target-aware paper placement. Upper side controls reserve space only where they overlap the ribbon horizontally; the top-center gap can keep whole-house props reachable. The paper is checked again against the final fitted projection after resize. Desktop placement is unchanged.


## Safe Home entry, 2026-10-05
Cold launch now has its own inactive native-house composition: localized title, Play/Continue and Preferences. Flat Preferences has Sound, Language and Back. The canvas is inert, gameplay HUD hidden, canonical time stopped and game save untouched until one genuine entry activation. New profiles enter Lina's kitchen; returning profiles preserve their existing canonical state. Audio remains gesture-gated while saved intent, motion and quality remain respected. Home preferences use a separate validated record; they cannot override newer canonical settings.

This is the first bounded slice of the approved world-led design, not simplicity completion. Current main play, tools, care, catalog, journal, rituals, placement and settings remain dense and unchanged. Motion/quality keep their existing play settings route. Native screenshot/interaction acceptance is pending; ImageGen is a composition reference only, and all existing native house art stays intact.

## Wish glow
Days 1-3: a soft gold floor ring breathes under an idle resident whose wish is unspoken. It is wider and fainter than the selection halo, steady with reduced motion, and retires after day 3 or once the wish is granted.

Later days (4+): the wish ring is half as strong, daylight only, and appears only after 75 s without any care; granting a wish or caring for anyone puts it out. It stays a whisper, not a nag.

## Golden hour and four-room atmosphere
Clock 96-126 (the last half minute before night): a warm peach-apricot band and horizon glow at the sky's edge, an amber key light and warm window glow, peaking near clock 112 and handing over to the night look at 120. Zero for the rest of the day, so noon and night are unchanged.
- **Four-room floor lamp pools** (`roomPoolLook`, `src/render/visual-policy.js`, `src/render/house.js`): all four rooms (`kitchen`, `parlor`, `studio`, `bedroom`) carry a static floor pool tinted to that room's practical-light profile (`0xffc27d` amber, `0xffa88f` rose-gold, `0xf2c48f` task-warm, `0xffd9a8` bedside cream). Pools warm during golden hour, brighten at night, and lift gently when their room is focused, using the shared radial mask with zero added lights.
- **Slanted window sunbeams and golden-hour floor lattice** (`sunbeamLook`, `src/render/room-effects.js`): the three arched windows (`kitchen`, `studio`, `bedroom`) cast soft slanted sunbeam ribbons into the rooms (`window-sunbeam`, shared gradient mask, additive, non-picking) alongside the arched-lattice floor patches. Both warm into apricot-amber during golden hour, soften into silver-blue moonbeams at night, and dim on rain nights.
- **Two-depth dust motes and studio stage backdrop** (`src/render/atmosphere.js`): a near-field dust layer (`atmosphere-dust-near`, 28 motes, hidden under reduced motion or low quality) counter-drifts in front of the 56 room-depth motes, while the backdrop shader adds a subtle warm stage falloff behind the miniature plinth.
- **Night vignette, plum-and-brass key tags and gilt toast** (`src/visual-upgrade.css`, `src/hud.css`, `src/styles.css`): the CSS paper-grain vignette tightens gently at night (`.night #app::after`), the front-door key ring tags and porter's bell switch to dark plum paper with brass borders after dark, and the house notice pill (`#toast`) carries a brass hairline border and inner paper highlight.
- **Five-wave masterpiece polish** (`src/render/`, `src/audio.js`, `src/lullaby-score.js`, `src/sim-queries.js`, `src/simulation.js`, `src/visual-upgrade.css`):
  - **Wave 1 (Visuals):** Porcelain irises carry a subtle clearcoat glaze (`MeshPhysicalMaterial`, `roughness: .62, clearcoat: .32`); idle dolls breathe visibly on a 12 fps stop-motion cadence (`stopMotionTime`, 1.4% chest expansion) and orient gently toward roommates when sharing a room (`roommateChemistry`); earned room restorations sit on an 8-pointed Levantine star crocheted doily (`levantine-star-doily`).
  - **Wave 2 (UI/UX):** Milestone cards display wax-embossed terracotta and brass seals (`#ui .milestone.claimed`, `#ui .milestone.ready`), and expanded clue/sheet paper surfaces carry a folded paper-crease inner highlight.
  - **Wave 3 (Sounds):** Synthesized porcelain clink (`playPorcelainClink`), paper rustle (`playPaperRustle`) and linen stitch pull (`playStitchPull`) wired to sheet opening, tea cup emptying and stitch unpicking; room-aware acoustic filter warmth (`roomCutoff`, `setRoom`); and a deterministic Maqam Hijaz golden-hour phrase (`duskPhraseBeat`).
  - **Wave 4 (Atmosphere):** Arched window floor patches shimmer with a slow caustic wave on rain nights (`rainCausticPulse`), and room pools/lamps hush gently (`visitorHush`, up to 8%) in the early night window when a whisper awaits and the house is cozy enough (`coziness >= secretCozyNeeded`).
  - **Wave 5 (Gameplay & Rituals):** Caring for a doll in a shared room returns `company` (`sharedRoomMates`) so her roommate waves in shared warmth; ready tea cups glow with warm amber lustre, finished embroidery lifts its silk sheen, and completed moon chimes reveal and pulse the bedroom's earned constellation stars alongside the crown moon.

## Bounded play and recovery corrections, 2026-10-08

Moving focus from the tea canvas to another control puts the pot down. Returning focus does not resume the interrupted pour; a fresh deliberate grab does. The physical pot, cup tolerance, rewards, art and existing bilingual work instructions remain the same.

In house play, one deliberate Space press toggles pause once; holding the key keeps that pause state. Browser/system shortcuts using Alt, Control or Command stay with the browser. Physical rituals retain their existing held-Space controls.

The brief returning-player camera glance yields to input on the house itself as well as the HUD. A touch or key action before the glance suppresses it; an action during the glance suppresses its automatic return. An untouched house retains the existing welcome.

During save recovery, the latest chosen file or confirmed reset owns the outcome. A slower earlier file cannot replace that choice or display a stale failure afterward. This request identity is transient and changes no save fields.

Import and reset commit their candidate through the existing protected save boundary before replacing the visible house. If storage refuses the write or another tab has changed the save, the current house, pause state and recovery controls remain available with the existing saving-failed message. Import success is announced only after that commit.

A held story item starts carrying only from the primary pointer. A second finger resting or moving elsewhere cannot begin an accidental handoff; rejecting it leaves the next deliberate primary drag available. The existing targets, wrong-drop recovery and keyboard alternative remain intact.

## Existing first-session notices, 2026-10-08 audit
The first-night pointer and the quiet day-one line reach the existing paced notice queue in both languages when their simulation events occur. While tea, sewing or moon chimes hide the house toast, notices stay queued until the player leaves the ritual; their order, eight-notice cap and 2.4-second display interval stay the same. Their one-time flags, timing, copy and rewards remain owned by the existing simulation. Checked against `DESIGN_RULES.md`; no design-rule violations found.

## First-night invitation delivery, 2026-10-08
The existing once-only first-night event reaches the localized notice queue, pointing to Greet the visitor without opening a sheet, acting on the visitor, or changing rewards.

## Quiet first day, 2026-10-08
After the already-authored first care and ninety-second day-one threshold, the existing calm sentence reaches the queued notice. This repairs presentation of the existing paced beat; time, needs, income and later days keep their current rules. Since 2026-12-27 it waits until the first mystery is solved.

## Player-owned welcome camera, 2026-10-08
A scene pointer or keyboard action cancels the pending automatic welcome glance, just as HUD input does. The doll wave and welcome line remain, with no additional controls.

## Interrupted welcome, 2026-10-08
Both halves of the welcome camera sequence yield while hidden, paused, in a sheet or ritual, after fatal graphics failure, after motion preference changes, or after the current house is replaced. No delayed camera reset interrupts these states.

## Saving recovery feedback, 2026-10-08
After a failed write, the next successful owned write restores the existing saved note and retires the persistent warning without a separate saved toast (main's save-warning boundary). A later failure can warn again. Unknown or changed save identities still require Reload; recovery is never claimed without a successful write.

## Import ownership, 2026-10-08
The latest file selection or confirmed reset owns the current house. Older pending file reads are silently retired and cannot replace the newer choice or show stale import feedback. The token belongs to the page lifecycle, never to save v1.

## The size of memory — cinematic visit, 2026-10-12
The existing first-launch opening now holds each of its three real-house beats for four seconds (12 s total). Its once-only `introSeen` claim and old-save behavior remain authoritative. Settings also offers a 60-second live film: separate read-only house geometry and resident state, perspective object portraits, original bilingual captions and a quiet music-box score. The player pauses simulation and game audio, traps focus in a native dialog, offers immediate close, and returns focus to Settings. Reduced motion uses stable shot poses. Standalone H.264/AAC films are production exports outside the shipped distribution budget.

Live screening performance: the three porcelain residents hold their portrait poses; private opaque geometry is batched by vertex colour. The camera, light and steam remain animated at a deliberate 12-pose cadence. Mobile composition matches the displayed canvas; standalone movie typography is composed at 1080×1920. In short landscape, the same story line occupies the free side margin at readable text size.

The cinema adapts to costly software/mobile renderers: when a frame exceeds 180 ms, that visit holds a composed 3D pose for each shot while its one-minute story and score continue. Reduced motion selects the same held-pose presentation directly. This avoids continuous GPU work and keeps controls responsive; deterministic offline exports retain the moving camera. The YouTube edition uses a real 16:9 camera and its own lower third, not a crop or padded portrait.

The optional film's private tableau gives the kettle a centered burner and flat ceramic foot, seats flower vases on small glazed bases, and places residents' actual sole bounds on their room floors with soft contact shadows. Steam begins at the kettle lid. Gameplay furnishings and rigs keep their authored positions; selection/wish rings do not appear in the film.
The portrait film's final card places the game title and welcome line in the existing plum sky above the roof, while its final narrative line stays below the house. This separates the closing identity from the story caption without shrinking the miniature. Widescreen retains its dedicated lower third.

### Desktop navigation readability — 2026-10-13
The room strip and collapsed House tools should remain compact but readable over a furnished room closeup. On desktop viewports wider than 680px and taller than 560px, their labels use 12px type and an opaque miniature-paper backing (cream by day, plum at night), retaining the existing room underline and control targets. The phone edge treatment and film composition are unchanged. Native paired EN/AR day/night and 681×600 boundary review accepted this refinement; full accessible room names remain available.
At 681–1000px desktop widths, use the existing localized short room labels so the strip stays one line beneath its icons; full room names remain in each button's accessible label and title. This retains 12px type and 44px targets instead of letting long labels create a three-line navigation block.

## iPhone app: The Fifth Room and the canary — owner override (2026-11-13)
The owner asked for Souq's earning model in the iPhone app. The web game is unchanged and stays fully open.

- **The Fifth Room** (`Tas.BaitAlDumiah.fifthRoom`, non-consumable, $4.99): the closed door between the four rooms, its five mendings, the fifth room behind it and the visitor's eight nightly gifts (with the *A room for everyone* and *all gifts* milestones). The mendings are still paid in earned buttons. The free app is a whole arc: three dolls, the rituals, all three stories (*Tea for someone shy* still ends at the doorstep with the guest), six whispers, decoration and restoration of every room.
- **The canary** (`Tas.BaitAlDumiah.canary.monthly` $1.99 / `.yearly` $14.99, one group "The Canary"): a canary in a brass cage hangs by the liwan window. It sings by day, more at dusk, softly in the first half of the night, then sleeps under a cloth; and before the midnight visitor comes it falls silent (*The canary's silence*, below). It is never picked, saved or counted and touches no buttons, comfort, coziness or whispers. When the plan ends the canary simply leaves.
- **Asked at the moment of use, never saved** (`src/access.js`, `src/app-store.js`): the door section and the mend/gift commands ask the App Store each time. A door already begun in a save (a web copy opened in the app) stays the player's. The next-step clue never points at a door this copy has not opened; the door section shows what opens it and leads to the card, which is also reachable from Settings.
- **The card** (`src/store-ui.js`) says what each one opens before paying, prints the App Store's price inside `<bdi dir="ltr">`, and carries Restore, Manage subscription, Terms (Apple's standard EULA) and Privacy, in plain fusha and English.

## First touch and the found secrets — owner council (2026-11-13)
- A first touch on a doll greets: she waves and a soft chime sounds, with nothing to read; touching her again opens her sheet (the same "once to select, again to act" rule as objects).
- A found whisper is announced with the count (`A whisper for the journal · 2/6`); the journal keeps the full sticker-book list.
- The closed door between the ground-floor rooms carries a brass keyhole plate: in the app it is the visible place The Fifth Room opens.
- Arabic calls the dolls warm little hearts (تلات قلوب صغار), never spirits (أرواح), in the intro and the film.

## Touch and sound — studio gate (2026-11-13)
Every press on a control gives a soft wooden tap (quieter than any reward) and one 8 ms buzz, which the app turns into the Taptic Engine (`src/app-touch.js`). An audio context left interrupted by a call or Siri resumes on the next touch, unless sound is off or the house is paused. The canary's trill stays inside the synth's range so it is a little melody.

## First reward in seconds — studio gate (2026-11-13)
Cold-play bot (before): the first reward came 93 s (ar) and 114 s (en) after Play, behind the whole first story chapter, because the clue always led with the story. Now a new house's first clue is the wish the intro has just named, Lina's tea: one tap on the clue, +8 buttons; after that first kindness the story leads as before.

## Settings and controls — studio bar (2026-11-13)
- Settings in the app gains Haptics (on by default, kept as `bait-al-dumiah.v1.haptics` beside the save), Support and Privacy (opened by the app), and a signature line: the game, version 1.0, Tas Games, and the three.js credit.
- Selects keep a 44 pt target and the house's paper with a thread chevron; the settings switches are a rose-thread pill with a cream bead (WebKit on iPhone drew selects 19 px tall and checkboxes as blank white squares). On touch, the close button a sheet focuses for VoiceOver is not ringed.

## Age rating — owner override (2026-11-13)
The night has gentle unease (knocks inside the wall, footprints that do not lead back, the shy visitor under a sheet); there is no gore, death or jump scare. Horror/Fear is answered Infrequent/Mild (9+), so the store text may honestly say "cute and creepy" and "ghost". Everything else is None. `ios/store/listing.json` → `age`.

## First minute polish — hand-play notes (2026-11-13)
- A first launch speaks the device's language (Arabic device → Arabic; any other → English); Preferences and a saved choice still win.
- Home: both names (the current language's large, the other beneath) and one line of promise; the canvas fills the page so the house's painted backdrop is the whole background (no seam bands).
- Home, 1.4 (2026-11-24): the miniature stands on a rosewood table against a papered wall (cream with rose stripes and small gold eight-point stars; plum and lamplit at the saved night hour), drawn by the backdrop shader (`src/render/home-backdrop.js`) and eased out on Play. A returning player reads their own day and hour under the names instead of the promise. Wide screens stand the house on the reading-start side and give the words the other side; the iPad has its own type and button sizes. A feathered scrim of the wall colour sits only behind the words. `scripts/home_check.py` holds every line to 4.5:1 on real pixels.
- A selected room is the subject: the neighbouring rooms recede behind a soft paper veil (plum at night), so they peek rather than share the screen. The whole-house view is never veiled.

## Keepsake wishes and an honest ending — owner override (2026-11-13)
The simulated week showed nothing new after the sixth whisper and no use for buttons. Using only what the house has:
- **One keepsake wish a day.** Once the three stories are told, one doll a day (in turn) wishes for one keepsake in one room that still has a free corner ("Noor's wish today: Music box · The jasmine liwan"). The clue and the Decorate sheet name it. Placing it spends buttons as any keepsake does and pays in closeness and comfort, never buttons. One a day (`keepsakeWishDay` in the save, clamped like the other day fields).
- **Bounded by the house:** twelve corners. When every corner is furnished and every whisper heard, the clue says so: "This house's story is complete; come by any day for tea." Packing a keepsake frees a corner and wishes resume.
- Simulated week after (two 4-minute sessions a day): a wish in every session through real day 6, the completion line on day 7. Buttons still outpace their uses late (641 by day 7): accepted, nothing is sold for them.

## Readable sheets and a named bottom bar (2026-11-13)
Sheets on a phone floor every text run at 15 px (17 px with Large text); the audit at 375 px went from 234 smaller runs to 0 in both languages. The phone's bottom bar is five equal columns with a short name under each icon.

## A picture of your house — studio bar (2026-11-13)
Settings in the app offers **A picture of your house → Share**: the renderer draws the player's own whole house at night once, the page crops it 4:5 and adds both names, the day and the dolls' names on a plum band, and TasKit's existing share sheet takes the PNG (no account, no network; `NSPhotoLibraryAddUsageDescription` set for Save Image). Not offered on the web.

## 1.1: a first week with a destination, and a house that breathes (2026-11-13)
Free days 5–7 had nothing new and the reason to return was thin. Craft borrowed, nothing copied: the paced daily drip of a cozy ghost-town life sim (but counted in our own visit days, not a real-time lock), the unsaid memories of a cozy farewell-management game (spoken
here by our canary), the "the room tells the story" idea of a wordless object-placement puzzle (strands of jasmine thread, a ribbon on the jasmine).
- **Visit days, not dawns** (`src/sim-arc.js`): a visit day is a new, later calendar date the house was opened (or
  left open past midnight). Hurried dawns never count; a clock set back counts nothing. Saved as `arc`
  (whitelisted, clamped; older saves start at 0, so every player gets the whole arc). The date is passed in; the
  simulation reads no clock.
- **Visit 5, the rain night:** at nightfall the palette cools toward slate (`rainLook`, `visual-policy.js`; lamps
  stay warm), beads of water run down the three window panes (one instanced mesh), rain falls past the house, a
  local noise loop patters on the shutters, and the three little hearts keep together in the liwan. They are only
  drawn there; each doll's room, wishes and favourite-room bonus are unchanged. The returning line foretells it.
- **Night by night:** strands of jasmine thread (brass thread, cream buds, the house's own primitives) appear in the
  liwan on visits 5, 6 and 7. Visit 6's returning line: someone hung them; Lina won't say why.
- **Visit 7, Noor's night:** at nightfall Lina and Sami tie a cream jasmine ribbon round the jasmine by the window;
  the journal gains a free *Keepsakes* card (gift-art style). Never one of the visitor's gifts (The Fifth Room).
- **Share moment:** the share card names *The rain night* / *Noor's night*; in the app the keepsake card carries
  *Share Noor's night* (the existing renderer picture, no network). Nothing opens by itself.
- **Idle life** (`src/idle-life.js`): after 25 quiet seconds one heart (in turn) sits 16 s in her favourite room
  (else the liwan) and a window's curtains lift and settle; 40 s rest between. Cosmetic only; ends for any sheet,
  ritual, placement, intro, film or pause; none under reduced motion. Canary subscribers, by day: the canary sings
  and a line gives that heart's unsaid memory (three each). Others see nothing, not a teaser.
- **Paywall check** (`tests/paywall-decline.test.mjs`): declining The Fifth Room and the canary (cancelled, failed,
  never answered, no products) closes to an unpaused house, care works, two days pass with no sheet reopening, and
  the locked door still shows what opens it. It passed without changes.
- **Release build:** one minified `game.js` + `game.css` (esbuild, pinned), no `src/` tree, no sourcemaps; the
  `?debug=1` seam (`src/debug-seam.js`) is replaced by an empty function in production. `npm run build:debug`
  keeps it for the python browser checks.


## Backlog from random stimulus (2026-11-14)
- **(Built in 1.2, see below.) The midnight visitor takes something.** Each night the little visitor takes one small thing (a button, a ribbon, the teaspoon) and hides it somewhere in the house. Tapping rooms and objects searches (this also gives scene taps a purpose: in a WebKit play test most scene taps did nothing). Found by the next night: the doll who owned it brightens. Missed: she is quiet for a day. Each loss gets a short dry elegy in fusha with gentle dark humour, e.g. «رحلت الملعقة الصغيرة في ظروف غامضة، ولم يحضر جنازتها أحد». Makes the "creepy" half visible, gives stakes and a reason to return daily. Comparables: a hidden-object search game (tap-to-search), a dollhouse play game (touch exploration), a cozy island-life sim (mischief, never cruel).
- Also from the play test: the decor placement card stays open across other actions; offer a clear cancel/close.

## 1.2: The canary's silence (صمت الكناري) (2026-11-14)
A design review found nobody renews a subscription that changes nothing they can see. The canary now has a role
in the world, read only by looking at it, and holds nothing back from free players.
- **The warning:** from dusk (clock 96, when the golden hour begins) on a night the midnight visitor will come, the
  canary stops singing, sleeks its feathers, slides along its perch and turns to face the room the visitor comes to
  first: the borrowed thing's own room (the kitchen lies left, the studio up and left, the bedroom overhead). It
  keeps that still watch, uncovered, while the thing is out, and relaxes when it is found. `forecast()` in
  `src/sim-mischief.js` reads the very choice nightfall will make, without changing anything; it never knows the
  hiding place, so the search is the same for everyone. Free players get the visitor exactly as before, and see the
  same room seconds later from the empty place, its glow and its owner.
- **Ordinary evenings:** it sings more often at dusk (little gold notes drift out through the bars), softly in the
  first half of the night, and now and then ruffles or tilts its head up at the ghost. Silence is the signal.
- **The morning after:** a visitor night gives one dry line on the paper slip beside the cage (ten, EN and plain
  fusha), e.g. "The canary has decided it saw nothing. It is lying." / «قرّر الكناري أنه لم يرَ شيئاً. إنه يكذب.»
- **Comparables, craft not content:** the canary in the coal mine (silence, not noise, is the alarm); *Alien:
  Isolation*'s motion tracker (a diegetic device that gives a direction, never an answer, and must be looked at);
  the dog in *Fable II* (an animal's body points at what you cannot see yet). Ours is a tiny bird in a brass cage
  who would rather not be involved.
- **Tests:** `tests/canary-silence.test.mjs` (forecast equals nightfall over sixteen nights, never the spot, never at
  night or on an unlived day; silent while watching and asleep; only the keeper gets the morning line; the house
  state is identical with and without the canary).

## 1.2: The Midnight Visitor (الزائر عند منتصف الليل) (2026-11-14)
Players found the house easy and the creepy half nearly invisible; nothing could be lost and most taps on the 3D
house did nothing. Now the little visitor has a face the player acts against, every night.
- **One thing a night** (`src/sim-mischief.js`): a few seconds after nightfall (2026-12-08: no longer after a lived
  day, so a hurried night 2 is not night 1 again; the light control still never loses anything), the visitor borrows one of the dolls' things (Lina's teaspoon or tea strainer,
  Sami's thimble, blue button or spool, Noor's ribbon, hairpin or little bell) and hides it in one of twelve places
  (eleven nooks: behind the kettle, among the jars, in the oven, the hearth, the floor lamp, behind the portrait, the
  yarn basket, between the books, the thread rack, the curtain, the hatbox; and under Noor's quilt). Its owner's turn
  rotates; the same thing is never taken twice running; choices use the game's own integer scramble, never a
  random source.
- **The sign, in the world** (`src/render/mischief.js`): each thing lives at a keeping place (Lina's brass hook rail by
  the stove, Sami's wooden tray, brass pegs on Noor's headboard). Missing, its place holds the thing's ghost in the
  visitor's own pale porcelain, a lavender glow (never the gold of wishes and story clues), and small lavender
  footprints walking away; its owner stays home from idle visits, walks over and keeps glancing at the place.
  A short paper slip beside the place says what is missing and where to look, then fades. No sheet, list or button.
- **Searching is touching the house:** a touch on a room of the whole house opens it; in a room, each nook answers. A
  wrong one breathes out dust, or a cold breath and a high glassy note when the thing is in this room. The right one
  lifts the thing out, carries it home in an arc and its owner waves: +10 comfort and +4 closeness, never buttons.
- **Pacing:** the visitor's own night count, so an old save starts gently. Night 1 is taught: the teaspoon, behind the
  kettle, with a glint and "Touch the kitchen". Nights 2-3: the owner's room. 4-5: the owner's floor. Then anywhere.
- **Home by dawn** (2026-12-09, studio kit/PRESSURE.md): a new house opens at mid-morning, and its light stands
  there until the first mystery is solved (2026-12-27); the first night comes about 80 s after that, or at the lamp's touch. A thing taken on a lived night (60 s or more of it) must be home by dawn; 25 s before dawn its
  owner says so on the scene, once. Careless searching is heard: a wrong nook past the night's allowance (first night
  1, room 2, floor 3, house 5, each enough for a player reading the clues) and the visitor carries it off; the last
  allowed one warns. A hurried dawn after a short night keeps the old deadline (the next nightfall), so the light
  control loses nothing. A loss names its cause first ("Dawn came before it was home."), costs the owner 25 comfort,
  and a dawn loss leaves the next night its visitor.
- **Missed** (at dawn, by stirring, or by the next nightfall after a hurried dawn): a dry, kind elegy on a plum slip
  by the doll ("The little spoon departed under mysterious circumstances. No one attended its funeral."), the ghost
  drifts up and fades, and the owner is quiet for a day: head bowed, care lands at three quarters and closeness at
  half. Never refused, never blocking, and the thing is back on its hook the dawn after. No mischief the night after a
  nightfall loss.
- **Memory:** the journal's *Borrowed by the visitor* keeps the last twelve, safely home or with its elegy.
- **Save:** `mischief` (nights, what and where, deadline, quiet days, log), whitelisted and clamped in `restore()`;
  everything shown is drawn from it, so a reload mid-night shows the same house. Never sold, nothing to buy.
- **Comparables, learned not copied:** *A hidden-object search game* answers every tap with a little sound or rustle and keeps the
  search inside the picture; ours does too, but hunts one thing with an owner and a deadline, and wrong touches
  say warmer or colder by room. *A dollhouse play game* makes every object touchable with no failure; ours keeps that
  generosity (every nook answers) but adds a small, kind stake. *A cozy island-life sim*'s lost items return to a neighbour
  for friendship; ours is hidden on purpose by a creature you can see, on a clock, and its loss gets a funeral. The
  dry elegies, the thing's ghost and the footprints are this house's own.
- **Budgets:** the whole house at night with a thing missing (390x844) draws 374 calls (ceiling 388; 361 before)
  and 397k triangles (ceiling 400k; 387k before). Each thing, and all keeping places together, bake into one
  vertex-painted mesh; the footprints into one; none cast shadows.

## Backlog from random stimulus (2026-11-14, round 2)

## Stimulus #11 (2026-11-14 06:25): broken clock · radio static · a seed
**Comparables:** A wordless object-placement puzzle (a story told by objects), a wordless grief story (sadness without words), a family-memory story game (each room is one life).
- **Broken clock → «الساعة الواقفة».** Every room has a clock stopped at the moment its occupant left. Tea poured at exactly that minute moves the clock forward one minute, and a short memory appears on the wall. Each correct pour restores something in the house, which gives the tea a meaning beyond a recipe.
- **Radio static → «الإذاعة».** A radio in the sitting room picks up a single phrase each night between the static. Tuning it is a gentle drag gesture, and the phrase is a clue for the next night. For subscribers, a weekly broadcast with a new story. Dark humour: «نشرة الأحوال الجوية: غيوم فوق المقبرة، وصفاء في غرفة الجلوس».
- **Seed → a plant on the windowsill** that grows only when the dolls are cared for. It needs no extra screens.
**Best:** الساعة الواقفة (every pour moves the story forward). Second: الإذاعة (a recurring reason to subscribe).

## #12 (random-stimulus, creepiness) the dollhouse mirror
The hallway mirror shows one doll more than the room holds, standing where a doll stood last night. Pour well and it fades; a missed pour and it is a step closer in the next night's mirror. It never moves when watched. The ghost, amused: «ليست مني. أنا أطرق قبل الدخول».

## Backlog from random stimulus (2026-11-14, round 3)
## #19 (random-stimulus) «خيال الظل»
Some nights Noor's lamp throws the dolls' shadows on the bedroom wall. The ghost casts a shape (a bird, a cat, a camel); you drag a doll's arms to answer it with the same shadow before the lamp gutters. Get the sequence right and the shadows play a short scene of how the house came to be (the girl who owned it, the first tea, the night the ghost arrived), one scene per success, in warm silhouette on the plaster. A miss: the ghost's shadow laughs silently and the lamp goes out. Subscription (the canary): a new shadow story each month. Dry line: «الأشباح لا تملك ظلًّا. هذا ظلّ مستعار».
Comparables: a memory-sequence game (memory), a wordless shadow platformer (silhouette mood), the Levantine shadow theatre (Karagöz / Haci Ivat tradition). Ours: the dolls' own hands make the story.

## #19b «رسائل صاحبة البيت»
Letters from the grown girl who once owned the dollhouse, now far away, asking after each doll by name. Your care that week is what the reply says.
- **The ghost's cobwebs (بيت العنكبوت), random stimulus #25:** rooms left untouched for a few days gather dust and fine cobwebs in their corners (drawn as pale silver threads that catch the lamplight). Wiping them (a sweep of the finger across the corner) pleases the dolls; Lina hums. But the ghost has been collecting them: each wiped web makes it sulk for a night (it hides, no visit, no gift), and each web left alone becomes a tiny lace curtain it hangs in the attic. A house too clean is a lonely ghost; too dusty and the dolls cough. Dry line from the ghost: «هذا ليس غبارًا. هذا ديكور».
- **The music box (صندوق الموسيقى), #25b:** wind it with a circular drag; while it plays the dolls dance and the visitor stays away. Overwind and the spring snaps; mend it with the needle.
- Comparables: a wordless object-placement puzzle (care through objects), a cozy island-life sim (a house that reacts), a haunted-mansion game (a ghost with tastes). Ours: two kinds of tenants who want opposite houses.
- **The ghost's tea party (حفلة شاي الشبح), random stimulus #31:** once a week the ghost leaves an invitation on the parlour table, in wobbly handwriting. Lina pours for every guest with the existing teapot pour, but each guest takes it differently and says so only once: Sami half a cup with the steam still rising, Noor a quarter (she "does not drink, only holds"), the visiting neighbour doll strong and to the brim, and the ghost "cold and empty, poured with respect" (tilt the pot over its cup without letting a drop fall). Get every cup right and the ghost gives a gift from the attic; spill and the guests make polite faces and leave early. Uses the pour players already know, but rewards memory and a steady hand. Ghost: «الشاي البارد الفارغ هو الأصيل. الباقي تقليد».
- **The snow globe night (ليلة كرة الثلج), #31b:** a crack in the attic lets snow into the house; drag to shake the house gently and settle it, or everything inside stirs and the dolls tumble, to the ghost's delight.
- Comparables: Cooking Mama (precise motions), a co-op kitchen-chaos game (orders to remember), a cozy island-life sim (guests with tastes). Ours: hospitality as a skill, with a guest who wants nothing at all.
- **Noor's lullaby (تهويدة نور), random stimulus #37:** some nights Noor will not sleep. Rock her bed with a slow side-to-side drag; the canary hums a lullaby in time with your hand. Too fast and she sits up again, too slow and the song falters; a steady rhythm and her eyes close one at a time. The ghost tries to help by singing along, a beat behind and a little flat; let it (tap the ghost) and Noor giggles herself awake, or ask it to hush and it sulks in the attic until morning. A well-slept Noor wakes with more comfort and tells a dream at breakfast (one dry line each morning). Ghost: «صوتي ليس نشازًا. أنا أغنّي لآذانٍ من القرن القادم».
- **The moth at the lamp (فراشة المصباح), #37b:** a moth circles Noor's lamp every night; shoo it out of the window, or let it stay and find the ghost has named it.
- Comparables: a wordless relationship story in app form (gesture as feeling), a cat-visiting collector game (small daily rituals), a cozy farewell-management game (care at bedtime). Ours: the canary's song played by your own hand.

## #43 (random-stimulus) «لوح التصوير الطويل» — stimuli: a Victorian photographer · a pawn shop · "everything upside down"
- **The long-exposure portrait (best).** Once a week, an old box camera sets up in the hall and the house sits for a portrait. The exposure lasts ten seconds, and the player must touch nothing: a doll that moves comes out blurred. While the player holds still, the ghost walks around the rooms. It never shows in the room, only on the plate. The plates collect in a family album on the hall wall, and over the weeks the ghost gets a little closer to the dolls. The challenge is holding still while something moves. The value: the album is a record of the house that cannot be faked, and only the subscription adds a second, night plate («لوح الليل»). Album line: «في اللوح الثالث يقف أحدٌ خلف لينا. لا أحد يذكر أنه كان هناك.» / "In the third plate, someone is standing behind Lina. No one remembers being there." Comparables: Fatal Frame (the camera shows the ghost), a family-memory story game (a house of memories), a wordless object-placement puzzle (a story told through objects). Take the craft, not the content.
- **Pawn for the Midnight Visitor.** A doll's keepsake can be pledged to the Visitor to get a lost doll back. The keepsake leaves the room for good.

## #49 (random-stimulus) «مفتاح الصندوق الموسيقي» — stimuli: a music box running down · "the house shrinks in winter" · a seamstress's tape measure
- **The music box key (best).** Each doll has a small music box in her room. It runs down slowly over the night. There is only one brass key in the house, and the player carries it by dragging it from room to room and turns it with a circular finger motion. A box wound before midnight plays to its end, and its doll dances quietly in the dark. A box left to run down stops halfway through the tune, its doll sits still until morning, and she says nothing. The challenge is one key, three rooms and not enough time, so which room first? It gives the night a gentle rhythm of care instead of a timer. Line (understated): «توقّف صندوق نور عند منتصف اللحن. بقيت نور تنتظر بقيّته.» / "Noor's box stopped halfway through the tune. Noor stayed waiting for the rest of it." Comparables: a cozy farewell-management game (caring as play), a cat-visiting collector game (the reason to come back), a cozy island-life sim (a daily ritual). Take the craft, not the content.
- **The door-frame marks.** Pencil lines on the door frame record each doll's height across the seasons. A line that stays where it is says something without a word.

## #55 (random-stimulus) «مرآة الممرّ» — stimuli: a dusty hall mirror · a shadow-puppet theatre · "by candlelight only"
Comparables: an impossible-geometry puzzle game (a view that changes what is true), a wordless object-placement puzzle (objects tell the story of a home), a creepy-platformer horror game (unease you can see). Ours stays ours: a dollhouse that remembers how it used to be.
- **Idea (best): the hall mirror.** An old mirror hangs in the hall, dusty, showing nothing. Wipe it (drag) and it shows the same room as it was years ago: the same furniture, but things stand in different places (the clock on the other wall, the cradle-less corner with a rocking chair, a photo that is now missing). Each evening one object in the real house is "wrong" against the mirror; putting it back where the mirror shows calms the house for the night (the ghost whispers less, and the canary sings at dusk). Ignoring it costs a little: the object moves again at night and the mirror clouds over. It teaches without words and rewards looking closely, which is exactly what the 3D dollhouse is good at.
- The mirror also carries the slow mystery (STUDIO-BAR rule): each restored evening the mirror shows the past room a little more clearly, and a figure in it, never the face, until the last evening.
- **The canary (subscription):** on a mirror evening it hops to the sill of the room where the wrong object stands, a gentle hint for subscribers only. Free players find it by looking.
- First line, when the mirror is first wiped: «المرآة تتذكّر البيت كما كان.»
- Second idea (backlog): «مسرح الظلّ». By candlelight, moving the lamp throws the furniture's shadows on the walls, and one shadow shows the borrowed thing hidden behind something.

## #61 (random-stimulus) «ليلة الشمعة الواحدة»: stimuli: a power cut · a weather vane · "only one of anything"
Comparables: a dark-night survival sim (light as a resource that runs out), a side-view kingdom-building game (the night presses in), a wordless object-placement puzzle (rooms tell the story). Ours stays ours: one candle, and the house decides who you sit with tonight.
- **Idea (best): the night of one candle.**
  - Once a week the electricity goes out at dusk. The house goes dark except for one candle, which the player carries (drag) from room to room.
  - The candle burns down over the night. Each room needs a little light to settle: a doll who can't sleep, the canary's cage, the tea kettle that must not boil dry.
  - There is not enough wax for every room, so the player chooses, and the house remembers.
  - A doll left in the dark is found in the morning sitting in a different place, holding something she wasn't holding before. It is not punishment; it is a small mystery to read.
  - This gives Bait a real weekly challenge (choice under a running clock) without fail screens, and gives the rooms depth: each one has its own night need.
  - First line, when the lights go out: «انقطعت الكهرباء. للبيت شمعة واحدة، ولكلّ غرفة رأي.»
  - The subscription is untouched: no extra wax for sale, ever. Running out is the point.
- **Second idea (backlog): the weather vane.** A vane on the roof turns with the evening wind. Whichever way it points, that room's window rattles later that night. A player who reads the vane closes the right shutter in time, and the room keeps its warmth for the morning tea.

## #67 (random-stimulus) «حلقة المفاتيح»: stimuli: a hotel night porter · a pocket watch on a chain · "not a single button"
Comparables: a quiet house-exploration story game (the house is the interface), a ship-mystery deduction game (one object holds every tool), a wordless object-placement puzzle (a home read through its things). Ours stays ours: a dollhouse whose doors open as the family trusts you.
- **Idea (best): the key ring by the door.** This serves D7 (fold the bar into the house, pillar 1).
  - The bottom bar goes. A brass key ring hangs on a hook inside the front door. Each tool is a key to a real place:
    - the hall dresser drawer holds the keepsakes;
    - the frame on the stair holds the album;
    - the fuse box under the stairs holds the settings;
    - the locked fifth room holds Full House, with its tag hanging from the lock.
  - Night one has only two keys on the ring. A key is added when the house needs it (the first keepsake brings the drawer key), so a new player never meets nine choices on a first evening.
  - Drag a key to its door, or tap the door itself once it is known. The ring is also the "back": hang the key up and the room closes.
  - The challenge stays in the house: a key left in a door overnight is a door the Midnight Visitor can use.
  - Subscription untouched: the night porter (below) is a voice, not power.
  - First line, when the ring is first seen: «لكلّ باب مفتاح، ولكلّ مفتاح ليلة يُعطى فيها.»
- **Second idea (backlog): the night porter's bell.** A small bell on the hall table rings when a doll has something to say. Tap it and the house turns to that room. This replaces the badge dots. For subscribers, the porter adds one quiet line about tomorrow's evening; it is never a hint about the Visitor.
- **Pocket watch:** rejected as a mechanic, since it means a timer that nags (anti-pillar). It is kept only as a keepsake that stops at the hour the last guest left.

## #74 (random-stimulus) «ليلة المطر»: stimuli: a rain gutter · a tin of sewing buttons · "what if the house kept a diary of you?"
- **Best idea: the night of rain.** On some autumn nights rain finds the old roof. Drips fall in three rooms at once, and the house has only two bowls and one towel. Drag a bowl under a drip; the towel only slows one.
  - When the wind turns, a drip moves to the next beam, so the bowls must follow it. A drip left alone darkens the floor, and then the thing beneath it: Noor's drawing, the tea tin, the grandmother's letters.
  - A wet thing is not lost. It dries by morning with a mark that stays (a stain on the drawing, a curled letter), so the house remembers the night you couldn't cover.
  - The house says it plainly: «المطر يعرف طريقه إلى السقف. عندك وعاءان فقط.» At dawn, the count of dry rooms.
  - Act in the house (pillar 1), a ritual with a small cost (pillar 2), and a real choice of which thing to save. Challenge comes from triage under a moving threat, with no timer bar: the drip sound is the clock.
  - Comparables, learned from but not copied: a minimal metro-line puzzle game (demand that moves), a tidy-the-shelves puzzle game (household objects as the puzzle), a wordless object-placement puzzle (a life told through things). Ours is one roof, two bowls, and things that keep their marks.
- **Second idea (subscription value, not power): the canary's songbook.** Each night the canary learns a short tune from what happened in the house (the kettle, the rain on the bowls, the music box, the visitor's steps), made in code from that night's events. On the seventh night it sings the week back, and the songbook keeps every week. Something new every night for a subscriber; it never changes a search, a forecast or a score.
- Test: the rain night must be losable without being cruel. A bot that moves bowls after the wind should keep at least 2 of 3 rooms dry; a bot that never moves them should keep 1. If both keep 3, add a drip.

## #80 (random-stimulus) «ثقب الباب»: stimuli: a moth at a lamp · an echo in a stairwell · "you may only see the house through a keyhole"
Comparables, learned from but not copied:
- Five Nights at Freddy's: limited looks at rooms you cannot enter freely. Ours inverts it: you look in to care, not to survive.
- A ship-mystery deduction game: deduce from small signs.
- A quiet house-exploration story game: a house read through its details.

Ours stays ours: a gentle bedtime round where opening a door has a cost.
- **Idea (best): the bedtime round (جولة ما قبل النوم).** This is an everyday night challenge, not a weekly event, so Bait's evening always asks for a decision (owner: "easy, boring").
  - **The round.** At bedtime every door in the house is shut. Some dolls sleep; some need something: a kettle left on, a nightmare, a window open to the cold.
  - **Peeking.** Tap a keyhole to peek. The house dims to a small round view of the room. Each peek costs a little of the candle (the #61 candle, if that night has one), so you cannot peek everywhere.
  - **Opening.** Opening a door fixes that room's need, but it wakes whoever sleeps inside. A woken doll starts the morning tired: tea takes longer and her line is shorter. It is a small cost, never a fail screen.
  - **Signs outside a door.** These tell you where to look before you peek:
    - light under the door: a lamp left burning;
    - moths gathered at the frame: the lamp is guttering;
    - a shadow that moves across the gap;
    - a sound from that room. Phones often play muted, so every sound has a visual twin: a faint ripple of dust under that door.
  - **The skill.** Read the signs, peek where they are unclear, and open only the doors that truly need you. At dawn the house says how the night went, plainly: how many slept through, and how many needs were met.
  - **Rules it keeps:**
    - It is played in the house (pillar 1).
    - Each choice has a small cost (pillar 2).
    - The answer is found by noticing (pillar 3).
    - There is no timer bar: the candle is the clock.
  - **First line:** «البيت نائم. انظر من ثقب الباب قبل أن تفتحه، فكلّ بابٍ يُفتح يوقظ من خلفه.»
  - **Instruction:** «انقر ثقب الباب لتنظر.»
  - **The subscription is untouched.** No extra peeks or candle are for sale. The canary's watch and the songbook (#74) remain the D9 stream.
- **Second idea (backlog): the moths as the house's memory.** A room you never open over a week gathers moths. On the seventh night they lift together and settle on one thing in that room (a dress, a letter, a toy). That thing becomes the next keepsake to find. Neglect becomes a mystery, not a penalty.
- **Test.** A bot that reads the signs should meet ≥ 80% of needs and wake at most 1 doll. A bot that opens every door should meet 100% of needs but wake ≥ 3. A bot that opens none should meet ≤ 30%. If the sign-reader cannot beat open-all on the total of needs met minus dolls woken, the signs are too faint.

## #100 (random-stimulus, 2026-11-15) «السنّ تحت الوسادة»: stimuli: a milk tooth wrapped in a handkerchief · floorboards that creak at night · "the kindest act must not be seen"
**Kernel:** Noor loses a milk tooth at dinner. At night the player is the house's quiet hand: carry a coin from the kitchen to her pillow without waking her. The way runs through the dim house, and its creaking boards are the ones you noticed by day.
- **Play (pillar 1, in the house):**
  - Drag the coin room to room along the floor. A highlighted board means a creak, and a creak brings a sigh, a turn in bed, an eye half open.
  - Three creaks wake her, and the coin waits for the next night.
  - The music box (#49) can cover one creak if it is wound before you set off.
- **Secrets found by noticing (pillar 3):** the boards that creak are the ones the dolls stepped on by day with a faint sound. Whoever watched the house during the day knows the way at night. The board map changes every week, so it cannot be memorised once and for all.
- **A ritual with a small cost (pillar 2):** the coin comes from the day's buttons (3). In the morning Noor tells the family about «زائر الليل الذي لا يُرى»; the tooth enters the album (#43) in its handkerchief, and Noor's bond grows.
- **Gentle dark humour:** «لم يستيقظ أحد. باستثناء القطّ، وهو لن يقول شيئاً… هذه المرّة».
- **Comparables (learn, not copy):**
  - Untitled Goose Game sneaks for mischief;
  - A wordless object-placement puzzle tells a life through things;
  - A tidy-the-shelves puzzle game orders the house.
  - None makes stealth an act of kindness inside a dollhouse, with a creak map learned by daylight.
- **D9:** free for everyone. The canary's subscription gets no creak warning and no extra cover. The canary's song (#74) may mark the night, as atmosphere only.
- **Art:** the coin is a gold dot carried on the fingertip, and a creaking board flashes a faint ring of moonlight. Noor's room is lit only by the window light. No new panel; one line in the morning.
- **Second idea (backlog):** "the house must be smaller at the end of the day", where the rooms are packed into boxes for a move. It is too large for now and is kept for review.

## #107 (random-stimulus, 2026-11-15) «جرّة الأزرار»: stimuli: a glass jar of buttons on the shelf · a clock that ticks backwards for one hour · "a currency that remembers where it came from"
**Kernel:** the house's buttons (its currency) become things in a glass jar on the kitchen shelf, not a number. Every button remembers what earned it in shape and colour:
- a green wooden one from the garden;
- a red one from the tea;
- a brass one from a visitor;
- a mother-of-pearl one only from a secret.
The jar fills before your eyes. To spend, you take buttons out of it with your hand.
- **Play (pillar 1, in the house):**
  - A long press on the jar opens its mouth.
  - Drag the buttons to the thing wanted (a curtain, a repair).
  - The number stays in the corner as now, but the jar is the truth.
- **The decision (pillar 2, rituals with a small cost):** some purchases ask for a particular colour (the red curtain wants three red buttons), so the evening's ritual is chosen for what it brings, not for its count. A mother-of-pearl button can buy anything, but whoever spends it loses the memory of a secret from the jar. Hold it or spend it?
- **Secrets found by noticing (pillar 3):** when the jar is full of a single colour, a doll stops at it and says something about the past of the house.
- **Gentle dark humour:** «الجرّة لا تنسى من أين جاء كلّ زرّ، حتى حين تنسى الدمى».
- **Comparables (learn, not copy):**
  - The bells of a cozy island-life sim are a number;
  - A wordless object-placement puzzle tells a life through things;
  - A tidy-the-shelves puzzle game sorts by colour.
  - None makes the currency things you sort and hold, with a memory you can keep or spend.
- **D9:** free for everyone. The canary's subscription gives no extra button and no rare colour.
- **Art:** the glass jar is drawn in 3D with refraction from the existing material; buttons are small discs with two or four holes, in the colours of their sources. Their sound on the glass is a soft tap. No new panel.
- **Second idea (backlog):** a clock that runs backwards for one hour a week, where what was undone that day returns. It is close to the rewind of a game like Braid, so it stays for review only.

## #115 (random-stimulus, 2026-11-15) «مظلّة الغريب»: stimuli: a stranger's umbrella left by the door · a seed in a flowerpot · "it has to happen in the rain"
**Kernel:** on rainy nights a black umbrella stands dripping in the hall that no doll owns. Its owner is another shy guest, hiding somewhere in the house until dawn, and the drips are the only trail.
- **Play (no menu):** follow the drops: on tiles they shine, on the rug they darken, on the stairs they stop where the owner hesitated. Tap the room where you think the guest hides; open its cupboard, lift its sheet.
- **Challenge, a gentle deduction:** two trails cross on the second rainy night (the visitor's own and the stranger's), and only one leads to a room with a cold draught. A right guess before dawn: the guest leaves a seed in the window pot, and it grows a little each rainy night after. A wrong guess: the umbrella is gone at dawn, and the next rainy night has no guest.
- **Comparables (learn, not copy):** A cozy island-life sim has visitors who simply arrive; a wordless object-placement puzzle tells a story through objects; a tidy-the-shelves puzzle game has tidy puzzles. None hides a guest you find by reading rain on the floor.
- **Subscription rule (owner, 2026-11-15):** free for everyone; the canary brings nothing extra here and promises nothing.
- **Art:** the drops as small lit points that dry over 2 minutes (a real clock for the hunt); the umbrella's black cloth beaded with light; the pot's sprout drawn leaf by leaf.
- **Second idea (backlog):** the seed alone: a pot that grows only from what the dolls tell it at night.

**next to build: #100 «السنّ تحت الوسادة»** because players asked for challenge and tension (they liked Souq's thief), and #100 brings the first real way to fail in the house (three creaks wake Noor, and the coin waits a night). It also gives the day a purpose (you watch which boards creak) and gives a hidden act of kindness emotional weight. It reuses the music boxes and the buttons already in the game, so no new panel is needed. #115 (the rain trail) comes second.
