// The sharpness this phone could carry, for the next start (owner, 28 December 2026: "Remember the sharpness that
// worked"). It belongs to the device and not to the house, so it is not under the save's prefix: a house moved to
// another phone brings no sharpness along. Each look (visual-policy.js `detail`) has its own.
export const SHARPNESS_KEY='bait-al-dumiah.sharpness';
export function createSharpness(storage){
 let kept={};
 try{const v=JSON.parse(storage.getItem(SHARPNESS_KEY));
  for(const look of ['light','full'])if(Number.isFinite(v?.[look])&&v[look]>=1&&v[look]<=3)kept[look]=v[look];
 }catch{kept={}}
 return {recall:look=>kept[look]??null,remember(look,value){
  kept={...kept,[look]:value};
  try{storage.setItem(SHARPNESS_KEY,JSON.stringify(kept))}catch{/* next start begins sharp */}}};
}
