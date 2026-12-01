// Visual-only damped oscillation. The collision sphere never changes size.
export function landingWobble(age, strength) {
  return -strength * Math.exp(-4.3 * age) * Math.cos(17.5 * age);
}
export function slimeHeight(kind, sandbox = false) {
  // Match existing multiplayer elimination threshold (-4.5), and race (-8).
  return sandbox ? -13.5 : kind === 'survival' ? -4 : -7.5;
}
export function touchedSlime(centerY, height) { return centerY < height - .5; }

export function risingSlimeHeight(id,t,base=-4){return id==='shrink'?Math.min(1.4,base+Math.max(0,t-30)*.23):base;}
export function canBreakDoor(p,door,state){return state==='dive'&&Math.abs(p.x-door.x)<door.w/2+.5&&Math.abs(p.y-door.y)<1.7&&Math.abs(p.z-door.z)<1.2;}
