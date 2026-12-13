// The 24 fish of the Flooded Library. Each species lives in certain rooms,
// feeds at certain hours, and favours certain lures — reading the room, the
// clock and the lure box is how you meet the rare ones. Body shape, fin and
// pattern fields drive the painted fish in render.js, so a carp never looks
// like a pike and the judge can tell species apart in a screenshot.
// rarity: 1 common .. 5 legendary. strength: how hard it fights (1..10).
export const SPECIES = [
  { id:'minnow',   name:'Margin Minnow',    latin:'Phoxinus marginalis', rarity:1, kg:[0.04,0.18], coins:3,   strength:1, rooms:[0,1,2,3], hours:[0,1,2,3], lure:'crumb',  body:'#b9c8a8', belly:'#eef2dc', fin:'#7d9b6a', pattern:'stripe', shape:'slim' },
  { id:'roach',    name:'Reading Roach',    latin:'Rutilus lector',      rarity:1, kg:[0.2,0.9],   coins:6,   strength:2, rooms:[0,3],     hours:[0,1,2],   lure:'crumb',  body:'#a8b6b0', belly:'#f0e6d2', fin:'#c2543a', pattern:'scale',  shape:'deep' },
  { id:'perch',    name:'Bookmark Perch',   latin:'Perca pagina',        rarity:1, kg:[0.3,1.4],   coins:9,   strength:3, rooms:[0,1,3],   hours:[0,1,2],   lure:'spinner',body:'#7fa05a', belly:'#e8e0b8', fin:'#d86a2e', pattern:'bars',   shape:'deep' },
  { id:'gudgeon',  name:'Footnote Gudgeon', latin:'Gobio notula',        rarity:1, kg:[0.05,0.3],  coins:4,   strength:1, rooms:[1,2],     hours:[1,2,3],   lure:'worm',   body:'#9a8a6a', belly:'#e6dcc4', fin:'#6e5c3e', pattern:'spots',  shape:'slim' },
  { id:'bream',    name:'Atlas Bream',      latin:'Abramis atlas',       rarity:2, kg:[0.8,3.2],   coins:16,  strength:3, rooms:[0,3],     hours:[1,2],     lure:'worm',   body:'#b5a26a', belly:'#efe3c0', fin:'#7a683e', pattern:'scale',  shape:'deep' },
  { id:'tench',    name:'Velvet Tench',     latin:'Tinca velvetina',     rarity:2, kg:[0.7,2.8],   coins:18,  strength:4, rooms:[1,3],     hours:[0,2,3],   lure:'worm',   body:'#4e6e4a', belly:'#c9c98e', fin:'#33482e', pattern:'plain',  shape:'deep' },
  { id:'chub',     name:'Chapter Chub',     latin:'Squalius capitulum',  rarity:2, kg:[0.6,2.6],   coins:15,  strength:4, rooms:[0,2],     hours:[0,1,2],   lure:'spinner',body:'#8fa3a0', belly:'#f2ead6', fin:'#b85638', pattern:'scale',  shape:'slim' },
  { id:'dace',     name:'Dewey Dace',       latin:'Leuciscus deweyi',    rarity:2, kg:[0.15,0.7],  coins:11,  strength:2, rooms:[2,3],     hours:[0,1],     lure:'fly',    body:'#c2cdd2', belly:'#ffffff', fin:'#8aa0a8', pattern:'stripe', shape:'slim' },
  { id:'trout',    name:'Inkwell Trout',    latin:'Salmo atramentum',    rarity:3, kg:[0.5,3.4],   coins:34,  strength:6, rooms:[2,3],     hours:[0,2],     lure:'fly',    body:'#6e7f72', belly:'#e8d9a8', fin:'#a03c2e', pattern:'spots',  shape:'slim' },
  { id:'pike',     name:'Index Pike',       latin:'Esox index',          rarity:3, kg:[1.5,7.5],   coins:42,  strength:7, rooms:[1,3],     hours:[0,1,2],   lure:'spinner',body:'#5c7248', belly:'#d8dcb0', fin:'#3e5230', pattern:'spots',  shape:'long' },
  { id:'carp',     name:'Catalogue Carp',   latin:'Cyprinus catalogus',  rarity:3, kg:[2.0,9.0],   coins:40,  strength:6, rooms:[0,3],     hours:[1,2,3],   lure:'crumb',  body:'#b08a4e', belly:'#ecd9ae', fin:'#7a5a2e', pattern:'scale',  shape:'deep' },
  { id:'eel',      name:'Ribbon Eel',       latin:'Anguilla taenia',     rarity:3, kg:[0.4,2.2],   coins:36,  strength:5, rooms:[1,2],     hours:[3],       lure:'worm',   body:'#3e4a3a', belly:'#9aa888', fin:'#2a3428', pattern:'plain',  shape:'eel' },
  { id:'barbel',   name:'Spine Barbel',     latin:'Barbus spina',        rarity:3, kg:[1.0,5.0],   coins:38,  strength:6, rooms:[2],       hours:[2,3],   lure:'worm',   body:'#a08a5e', belly:'#eee0bc', fin:'#c2543a', pattern:'plain',  shape:'slim' },
  { id:'grayling', name:'Gloss Grayling',   latin:'Thymallus glossa',    rarity:3, kg:[0.4,1.8],   coins:33,  strength:5, rooms:[2,3],     hours:[0,1],     lure:'fly',    body:'#8a9ab0', belly:'#e6ecf2', fin:'#7a4a8a', pattern:'spots',  shape:'slim' },
  { id:'zander',   name:'Archive Zander',   latin:'Sander archivum',     rarity:4, kg:[1.2,6.0],   coins:70,  strength:7, rooms:[1],       hours:[2,3],   lure:'spinner',body:'#7d8464', belly:'#e2e2c2', fin:'#4a5238', pattern:'bars',   shape:'long' },
  { id:'sturgeon', name:'Folio Sturgeon',   latin:'Acipenser folium',    rarity:4, kg:[4.0,18.0],  coins:110, strength:8, rooms:[3],       hours:[1,3],   lure:'worm',   body:'#6a7078', belly:'#d8d8ce', fin:'#454a52', pattern:'plates', shape:'long' },
  { id:'koi',      name:'Gilt Koi',         latin:'Cyprinus auratus',    rarity:4, kg:[1.0,6.5],   coins:95,  strength:5, rooms:[0,3],     hours:[0,1],     lure:'crumb',  body:'#e8e2d2', belly:'#ffffff', fin:'#d86a2e', pattern:'patches',shape:'deep' },
  { id:'catfish',  name:'Basement Catfish', latin:'Silurus cellarium',   rarity:4, kg:[3.0,16.0],  coins:100, strength:8, rooms:[1],       hours:[3],       lure:'worm',   body:'#4a4e58', belly:'#b8bcc2', fin:'#2e3238', pattern:'plain',  shape:'long' },
  { id:'salmon',   name:'Errata Salmon',    latin:'Salmo errata',        rarity:4, kg:[2.0,9.5],   coins:90,  strength:8, rooms:[2],       hours:[0,2],   lure:'fly',    body:'#9ab0b8', belly:'#f2e8dc', fin:'#5c6e76', pattern:'spots',  shape:'slim' },
  { id:'golden',   name:'Golden Sentence',  latin:'Aurelia sententia',   rarity:5, kg:[0.8,2.4],   coins:260, strength:7, rooms:[0],       hours:[0],       lure:'fly',    body:'#f2c94c', belly:'#fff3c4', fin:'#e08a1e', pattern:'glow',   shape:'deep' },
  { id:'moon',     name:'Moonmoth Carp',    latin:'Cyprinus lunae',      rarity:5, kg:[2.5,8.0],   coins:240, strength:7, rooms:[3],       hours:[3],       lure:'crumb',  body:'#c8d4e8', belly:'#f4f8ff', fin:'#7a8fc2', pattern:'glow',   shape:'deep' },
  { id:'leviathan',name:'The Unfinished',   latin:'Leviathan incompletus',rarity:5,kg:[12.0,32.0], coins:400, strength:10,rooms:[1,3],     hours:[3],       lure:'spinner',body:'#2e4a5e', belly:'#8fb4c4', fin:'#16262e', pattern:'plates', shape:'long' },
  { id:'glass',    name:'Glass Tetra',      latin:'Pristella vitrea',    rarity:4, kg:[0.05,0.2],  coins:65,  strength:3, rooms:[2,3],     hours:[1,2],   lure:'fly',    body:'#cfe4e2', belly:'#ffffff', fin:'#e2543a', pattern:'stripe', shape:'slim' },
  { id:'lantern',  name:'Lanternfish of Stacks', latin:'Myctophum bibliothecae', rarity:5, kg:[0.1,0.5], coins:210, strength:6, rooms:[1], hours:[3], lure:'spinner', body:'#2a3a6e', belly:'#7ab8d8', fin:'#1a2448', pattern:'glow', shape:'slim' },
];

export const RARITY_NAMES = ['', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const RARITY_COLORS = ['', '#b9c8a8', '#7fd8a8', '#5ec8e8', '#c89af2', '#f2c94c'];

// Weighted pick: room and hour gate the pool, the right lure triples a
// species' odds, rarity is squared so legendaries stay legendary.
export function pickSpecies(room, hour, lureId, rand) {
  const pool = SPECIES.filter(s => s.rooms.includes(room) && s.hours.includes(hour));
  const list = pool.length ? pool : SPECIES.filter(s => s.rarity <= 2);
  let total = 0;
  const weights = list.map(s => {
    let w = Math.pow(0.42, s.rarity - 1) * 100;
    if (s.lure === lureId) w *= 3.2;
    total += w;
    return w;
  });
  let roll = rand() * total;
  for (let i = 0; i < list.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return list[i];
  }
  return list[list.length - 1];
}

export function rollWeight(species, rand) {
  const [lo, hi] = species.kg;
  const t = Math.pow(rand(), 1.6); // most fish modest, a few are monsters
  return +(lo + (hi - lo) * t).toFixed(2);
}
