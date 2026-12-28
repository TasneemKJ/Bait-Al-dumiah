// The build of the dolls, in house units above the soles. scripts/dolls/build_dolls.py cuts and sews them to the same
// numbers (tests/heirloom-dolls-2026-12-27.test.mjs holds the two together), so the game can move what Blender made.
export const SMALL=.90;                              // she stands two and a half heads tall (owner, 2026-12-27)
export const SHOULDER=[.135,.815,-.022],UPPER=.158,FORE=.152; // shoulder to elbow, elbow to wrist
export const FORES={sami:.190}; // on his sheet the hand hangs below the hip
export const ARM_REST=.54,ELBOW_REST=[-.24,-.32];    // how far a resting arm hangs out; its elbow, forward and inward
export const HAND_REST=1.30;                         // a resting hand is turned with its thumb to the front
export const LEG_X=.098,HIP=.40,KNEE=.342,WAIST=.655,NECK=.895;
export const HEAD_AT=[0,1.119,.028];                 // the middle of the head; the face is measured from here
export const EYE=[.0755,-.0570],LIPS=-.157;
export const LIFT={lina:.022,noor:.017,sami:.0065};    // how much higher each face sits under the hair
export const DOLL_SKIN=0xefbf9e;                     // the painted portrait in the house shows them in this one colour
