// The sharpness this phone could carry, for the next start (owner, 28 December 2026: "Remember the sharpness that
// worked"). It belongs to the device and not to the house, so it is not under the save's prefix: a house moved to
// another phone brings no sharpness along. Each look (visual-policy.js `detail`) has its own.
export const SHARPNESS_KEY='bait-al-dumiah.sharpness.3';
// Kept by earlier builds, which went down to one dot on nine, and then stopped at four on nine: forgotten once
// (29 December).
const FORGOTTEN=['bait-al-dumiah.sharpness','bait-al-dumiah.sharpness.2'];
export function createSharpness(storage){
 let kept={};try{FORGOTTEN.forEach(k=>storage.removeItem(k))}catch{/* it is not read either way */}
 try{const v=JSON.parse(storage.getItem(SHARPNESS_KEY));
  for(const look of ['light','full'])if(Number.isFinite(v?.[look])&&v[look]>=1&&v[look]<=3)kept[look]=v[look];
 }catch{kept={}}
 return {recall:look=>kept[look]??null,remember(look,value){
  kept={...kept,[look]:value};
  try{storage.setItem(SHARPNESS_KEY,JSON.stringify(kept))}catch{/* next start begins sharp */}}};
}
