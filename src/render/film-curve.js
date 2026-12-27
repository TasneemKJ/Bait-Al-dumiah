// The room behind the house is painted in finished colours. Through the lens (miniature-lens.js) the film curve is laid
// over the whole picture, so its paint is first taken back through that curve (three.js's ACES, run the other way) and
// comes out as it was painted. `film` is the exposure while the lens draws, and 0 when the picture is drawn plainly.
export const UNFILM=`
uniform float film;
vec3 unfilm(vec3 c,float exposure){
 const mat3 toFit=inverse(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602));
 const mat3 toLight=inverse(mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777));
 vec3 y=clamp(toFit*clamp(c,0.,1.),0.,1.);
 vec3 a=1.-.983729*y,b=.0245786-.4329510*y,d=-.000090537-.238081*y;
 return max(vec3(0.),toLight*((-b+sqrt(max(vec3(0.),b*b-4.*a*d)))/(2.*a)))*.6/exposure;
}`;
