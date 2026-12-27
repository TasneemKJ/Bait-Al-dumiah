// The build of the dolls, in house units above the soles. scripts/dolls/build_dolls.py cuts and sews them to the same
// numbers (tests/heirloom-dolls-2026-12-27.test.mjs holds the two together), so the game can move what Blender made.
export const SMALL=.90;                              // she stands two and a half heads tall (owner, 2026-12-27)
export const SHOULDER=[.104,.796],UPPER=.158,FORE=.152; // shoulder to elbow, elbow to wrist
export const ARM_REST=.56,ELBOW_REST=[-.34,-.10];    // how far a resting arm hangs out; its elbow, forward and inward
export const LEG_X=.098,HIP=.40,KNEE=.342,WAIST=.655,NECK=.895;
export const HEAD_AT=[0,1.119,.008];                 // the middle of the head; the face is measured from here
export const EYE=[.0755,-.0570],LIPS=-.157;
export const DOLL_SKIN=0xefbf9e;                     // the painted portrait in the house shows them in this one colour
