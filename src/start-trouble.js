// The 3D house failed to start. Seen on 28 December 2026 at the first open of two of three buyers, and one reload
// repaired it: so the first failure reloads once by itself. The reason is kept past that reload and is written
// small on the error page, because it cannot be read from a phone in any other way.
export const TRIED='bait-al-dumiah.v1.start-tried',WHY='bait-al-dumiah.v1.start-why';
const reasonOf=error=>`${error?.name??'Error'}: ${error?.message??error}`.slice(0,160);
const read=(box,key)=>{try{return box?.getItem(key)??null}catch{return null}};
// True only when it was really written: without a memory of the first try there is no second one.
const write=(box,key,value)=>{try{box.setItem(key,value);return box.getItem(key)===value}catch{return false}};
export function startFailed(error,{tries,store,reload,show}){
 const why=reasonOf(error);write(store,WHY,why);
 if(read(tries,TRIED)!=='1'&&write(tries,TRIED,'1'))return reload();
 show(why);
}
// The house stands: a later failure gets its own one more try.
export function started(tries){try{tries?.removeItem(TRIED)}catch{}}
