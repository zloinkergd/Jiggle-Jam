export const ROUND_MAPS=['sugar','mint','cosmic'];
export const QUALIFY=[5,3,1];
export const BOT_NAMES=['Fizz','Pip','Mochi','Sprout','Wobble','Biscuit'];
export const RACE_LIMIT=180;
export const format=t=>{if(!Number.isFinite(t))return '—';const n=Math.max(0,Math.floor(t*100));return `${String(Math.floor(n/6000)).padStart(2,'0')}:${String(Math.floor(n/100)%60).padStart(2,'0')}.${String(n%100).padStart(2,'0')}`;};
export function standings(racers){return [...racers].sort((a,b)=>{if(a.finished!=null||b.finished!=null)return (a.finished??Infinity)-(b.finished??Infinity);return (b.cp-a.cp)||(a.blob.position.z-b.blob.position.z);});}
export function checkCourse(r,level){const p=r.blob.position, cp=level.checkpoints[r.cp];if(cp&&Math.abs(p.z-cp.z)<=3.3&&Math.abs(p.x)<=cp.w&&p.y>-.1&&p.y<5){r.cp++;r.blob.spawn.set(...cp.spawn);return 'checkpoint';}const f=level.finish;if(r.cp===level.checkpoints.length&&p.z<=f.z&&p.z>=f.z-4&&Math.abs(p.x)<=f.w&&p.y>=f.y-.1&&p.y<=f.y+5)return 'finish';return '';}

export function survivalStandings(racers){return [...racers].sort((a,b)=>(b.out??Infinity)-(a.out??Infinity)||((b.score??0)-(a.score??0))||a.name.localeCompare(b.name));}
export function cupMaps(maps,random=Math.random){const race=maps.filter(m=>m.kind!=='survival'&&!m.objective),middle=maps.filter(m=>m.kind==='survival'),finals=middle.filter(m=>!m.objective);const pick=a=>a[Math.floor(random()*a.length)].id;const first=pick(race),second=pick(middle);return [first,second,pick(finals.filter(m=>m.id!==second).length?finals.filter(m=>m.id!==second):race.filter(m=>m.id!==first))];}

export const ONLINE_RACES=['sugar','mint','cosmic','factory','frost','jungle','neon','sky','volcano','aquarium','castle','orchard','arcade','desert','garden','storm','disco','harbor','canyon','toy'];
// Online arenas with clock-driven hazards; player-triggered tiles and free physics balls remain local.
export const ONLINE_SURVIVAL=['spinner','shrink','blocks','memory'];
export function friendMaps(random=Math.random){const races=[...ONLINE_RACES],survival=[...ONLINE_SURVIVAL];const pick=a=>a.splice(Math.floor(random()*a.length),1)[0];return [pick(races),pick(survival),pick(races),pick(survival)];}
export function friendRanking(members,survival){return [...members].sort((a,b)=>survival?((b.out??Infinity)-(a.out??Infinity)||(b.score??0)-(a.score??0)||a.id.localeCompare(b.id)):((a.finished??Infinity)-(b.finished??Infinity)||(b.pose?.cp??0)-(a.pose?.cp??0)||(a.pose?.z??9)-(b.pose?.z??9)||a.id.localeCompare(b.id)));}
export function onlineSpawn(index,survival){return survival?[Math.cos(index*Math.PI/4)*4,.65,Math.sin(index*Math.PI/4)*4]:[(index%4-1.5)*2.1,.65,9+Math.floor(index/4)*2.1];}

export function raceGeometry(id){return {checkpoints:id==='sugar'?[-39,-78,-125.5]:[-41,-77,-120],finish:{z:-160,w:7,y:({sugar:3.2,mint:2.5,cosmic:3.5})[id]||0}};}
export function roomOptions(value={}){return {pace:value.pace==='short'?'short':'standard',requireReady:value.requireReady===true};}
export function roomCanStart(members,options){return members.length>=2&&(!options.requireReady||members.every(m=>m.ready));}
