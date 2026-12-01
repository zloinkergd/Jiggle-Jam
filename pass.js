
// A permanent, free reward track; no timers, purchases or random rewards.
export const EFFECT_OPTIONS={"trail": ["Classic", "Mint", "Gold", "Galaxy", "Snow", "Sugar Sparks", "Electric Streak", "Rainbow Ribbon", "Aurora Stream", "Celestial Wake"], "splash": ["Classic", "Bubblegum", "Hot Pink", "Pearl", "Blue Lagoon", "Toxic Lime", "Rainbow Splash", "Golden Fountain", "Supernova Splash"], "jump": ["Classic", "Bubble Pop", "Confetti Burst", "Stardust Lift", "Thunder Leap", "Galaxy Launch"], "land": ["Classic", "Dust Rings", "Frost Shockwave", "Jellyquake", "Solar Shockwave"], "dive": ["Classic", "Comet Dash", "Flame Dash", "Void Dash", "Prismatic Rush"], "emote": ["Dance", "Wave", "Jelly bounce", "Twirl", "Victory Wave", "Jelly Spin"]};
export const EFFECT_LABELS={trail:"TRAIL",splash:"SPLASH",jump:"JUMP EFFECT",land:"LANDING EFFECT",dive:"DIVE EFFECT",emote:"EMOTE"};
export const EFFECT_ICONS={trail:"≋",splash:"✳",jump:"↑",land:"◎",dive:"➤",emote:"☺"};
export const PASS_REWARDS=[
 {tier:3,cat:'jump',index:1,name:'Bubble Pop',color:0x72dfff},
 {tier:8,cat:'trail',index:5,name:'Sugar Sparks',color:0xff8bc4},
 {tier:13,cat:'splash',index:4,name:'Blue Lagoon',color:0x42c8ff},
 {tier:16,cat:'land',index:1,name:'Dust Rings',color:0xffe6ba},
 {tier:23,cat:'dive',index:1,name:'Comet Dash',color:0x80eaff},
 {tier:28,cat:'jump',index:2,name:'Confetti Burst',color:0xffce52},
 {tier:30,cat:'trail',index:6,name:'Electric Streak',color:0x58aaff},
 {tier:33,cat:'splash',index:5,name:'Toxic Lime',color:0x9dfa6d},
 {tier:38,cat:'land',index:2,name:'Frost Shockwave',color:0xb7eaff},
 {tier:43,cat:'dive',index:2,name:'Flame Dash',color:0xff8c41},
 {tier:45,cat:'emote',index:4,name:'Victory Wave',color:0xffdb65},
 {tier:48,cat:'jump',index:3,name:'Stardust Lift',color:0xc6a0ff,rarity:'Rare'},
 {tier:53,cat:'trail',index:7,name:'Rainbow Ribbon',color:0xff76c8,rarity:'Rare'},
 {tier:55,cat:'splash',index:6,name:'Rainbow Splash',color:0xa98bff,rarity:'Rare'},
 {tier:58,cat:'land',index:3,name:'Jellyquake',color:0xff72bd,rarity:'Rare'},
 {tier:63,cat:'dive',index:3,name:'Void Dash',color:0x9775ff,rarity:'Rare'},
 {tier:65,cat:'jump',index:4,name:'Thunder Leap',color:0x8bc4ff,rarity:'Rare'},
 {tier:68,cat:'trail',index:8,name:'Aurora Stream',color:0x6dffd9,rarity:'Rare'},
 {tier:73,cat:'splash',index:7,name:'Golden Fountain',color:0xffce58,rarity:'Rare'},
 {tier:78,cat:'land',index:4,name:'Solar Shockwave',color:0xffc64a,rarity:'Epic'},
 {tier:80,cat:'emote',index:5,name:'Jelly Spin',color:0x79eaff,rarity:'Epic'},
 {tier:83,cat:'dive',index:4,name:'Prismatic Rush',color:0xe8a0ff,rarity:'Epic'},
 {tier:88,cat:'jump',index:5,name:'Galaxy Launch',color:0xc2a4ff,rarity:'Epic'},
 {tier:90,cat:'trail',index:9,name:'Celestial Wake',color:0x9e8aff,rarity:'Legendary'},
 {tier:98,cat:'splash',index:8,name:'Supernova Splash',color:0xffd66b,rarity:'Legendary'},

 {tier:5,legacyTier:1,cat:'color',index:32,name:'Strawberry Fizz',color:0xff447e},
 {tier:10,legacyTier:2,cat:'hat',index:36,name:'Fizz Crown',color:0xff91bd},
 {tier:20,legacyTier:3,cat:'color',index:33,name:'Blue Raspberry',color:0x36c8ff},
 {tier:25,legacyTier:4,cat:'hat',index:37,name:'Comet Antenna',color:0x78edff},
 {tier:35,legacyTier:5,cat:'color',index:34,name:'Melon Pop',color:0x8bef72},
 {tier:40,legacyTier:6,cat:'hat',index:38,name:'Jelly Star',color:0xffe26b},
 {tier:50,legacyTier:7,cat:'color',index:35,name:'Grape Galaxy',color:0x8850e8},
 {tier:60,legacyTier:8,cat:'hat',index:39,name:'Aurora Halo',color:0x92ffd9},
 {tier:70,legacyTier:9,cat:'color',index:36,name:'Golden Jelly',color:0xffb52e},
 {tier:75,legacyTier:10,cat:'hat',index:40,name:'Royal Jelly Crown',color:0xffd75a},
 {tier:85,cat:'hat',index:41,name:'Aurora Wings',color:0x74ffec,rarity:'Epic'},
 {tier:95,cat:'hat',index:42,name:'Cosmic Sovereign',color:0xa788ff,rarity:'Legendary'},
 {tier:100,cat:'hat',index:43,name:'Solar Ascendant',color:0xffc64a,rarity:'Mythic'}
];
export const PASS_STEP=100;
export const PASS_TIERS=100;
export const PASS_MAX=PASS_STEP*PASS_TIERS;
export const PASS_TRACK=Array.from({length:PASS_TIERS},(_,i)=>PASS_REWARDS.find(r=>r.tier===i+1)||{tier:i+1});
export function passTier(xp){return Math.min(PASS_TIERS,Math.floor(Math.max(0,Number(xp)||0)/PASS_STEP));}
// The six starter colors are free. The next 26 unlock one per career level.
export const STARTER_COLORS=6;
export const CAREER_COLORS=32;
export function unlockRequirement(cat,index){
 const r=PASS_REWARDS.find(r=>r.cat===cat&&r.index===index);
 if(r)return {type:'pass',tier:r.tier,xp:r.tier*PASS_STEP,legacyTier:r.legacyTier,rarity:r.rarity,label:'PASS TIER '+r.tier};
 if(cat==='color'&&index>=STARTER_COLORS&&index<CAREER_COLORS){const level=index-STARTER_COLORS+2;return {type:'career',level,xp:(level-1)*100,label:'LEVEL '+level};}
 return null;
}
export function passAllowed(cat,index,passXP,careerXP=0,legacyPassXP=0){const r=unlockRequirement(cat,index);return !r||!!(r.type==='pass'?(passTier(passXP)>=r.tier||(r.legacyTier&&legacyPassXP>=r.legacyTier*100)):(Number(careerXP)||0)>=r.xp);}
export function roundXP(amount,win){return win?100:amount>=20?45:20;}
export const OUTFIT_LIMITS={color:36,hat:43,bottom:19,face:3,accent:5,celebration:2,plate:4,emote:5,trail:9,splash:8,jump:5,land:4,dive:4,podium:3};
function n(v,max=100000000){return typeof v==='number'&&Number.isFinite(v)?Math.min(max,Math.max(0,Math.floor(v))):0;}
function outfit(p,xp,careerXP,legacyPassXP){const o={};for(const [k,max] of Object.entries(OUTFIT_LIMITS)){const i=n(p?.[k],max);o[k]=passAllowed(k,i,xp,careerXP,legacyPassXP)?i:0;}return o;}
export const REDEEM_CODES=Object.freeze({JIGGLE250:250,SKYBOUND500:500,"JJ-9A6JFJJ":150,"JJ-27MQBAM":200,"JJ-UQ3VMYN":250,"JJ-3KNU4BX":150,"JJ-FMGWWEC":300,"JJ-EW5D9DB":200,"JJ-4ECBMSJ":250,"JJ-AH9K99D":350,"JJ-2KB2XJR":150,"JJ-7PGURAD":100});
export function cleanRedeemed(list){return Array.isArray(list)?Object.keys(REDEEM_CODES).filter(c=>list.includes(c)):[];}
export function redeemProfile(profile,raw){
 const p=cleanProfile(profile),code=String(raw??'').trim().toUpperCase();
 if(!Object.hasOwn(REDEEM_CODES,code))throw new Error('Invalid code. Check the spelling and try again.');
 if(p.redeemedCodes.includes(code))throw new Error('You already redeemed this code.');
 const xp=Math.min(REDEEM_CODES[code],PASS_MAX-p.passXP);
 if(xp<=0)throw new Error('Your Jelly Pass is already complete.');
 p.passXP+=xp;p.redeemedCodes.push(code);return {profile:p,xp,code};
}
export function cleanProfile(p){p=p&&typeof p==='object'?p:{};const passXP=n(p.passXP,PASS_MAX),careerXP=n(p.xp),legacyPassXP=p.passVersion===2?n(p.legacyPassXP,1000):n(p.passXP,1000),best={};for(const [k,v] of Object.entries(p.best||{}).slice(0,100)){if(/^v25:[a-z0-9_-]{1,40}$/.test(k)&&typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=3600)best[k]=v;}return {...outfit(p,passXP,careerXP,legacyPassXP),passVersion:2,legacyPassXP,passXP,redeemedCodes:cleanRedeemed(p.redeemedCodes),xp:careerXP,stars:n(p.stars),wins:n(p.wins),races:n(p.races),falls:n(p.falls),clean:n(p.clean),best,presets:Array.isArray(p.presets)?p.presets.slice(0,3).map(a=>a&&typeof a==='object'?outfit(a,passXP,careerXP,legacyPassXP):null):[]};}
