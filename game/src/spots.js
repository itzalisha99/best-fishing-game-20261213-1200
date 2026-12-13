// Rooms, hours, gear and the archivist's orders — the depth the player
// reads before every cast. A room changes the backdrop, the water colour
// and which species feed; the clock turns after every catch; gear changes
// the cast itself, not just a number.

export const ROOMS = [
  { id:0, name:'The Reading Room', short:'Reading Room', water:'#1d5e63', deep:'#0e3438', sky:['#f7c873','#e88a52'], note:'Warm shallows. Carp and roach cruise the sunlit desks.' },
  { id:1, name:'The Dark Stacks',  short:'Dark Stacks',  water:'#173f52', deep:'#0a2233', sky:['#3a4a7a','#1c2a4a'], note:'Deep aisles. Pike, zander and things that glow.' },
  { id:2, name:'The Clock Tower',  short:'Clock Tower',  water:'#2a6e6a', deep:'#143d3a', sky:['#a8d8c8','#5ea88e'], note:'Fast water under the bell. Trout rise to a fly.' },
  { id:3, name:'The Atrium',       short:'Atrium',       water:'#1e6e7e', deep:'#0e3d4a', sky:['#f2a65e','#c25e6e'], note:'The great glass pool. Everything passes through.' },
];

export const HOURS = [
  { id:0, name:'Dawn',     icon:'◐', tint:'rgba(247,200,115,0.16)', note:'First light — surface feeders rise.' },
  { id:1, name:'Midday',   icon:'●', tint:'rgba(255,255,240,0.05)', note:'Bright water — deep, patient fish.' },
  { id:2, name:'Dusk',     icon:'◑', tint:'rgba(194,94,110,0.18)',  note:'The evening rise. Cast long.' },
  { id:3, name:'Midnight', icon:'○', tint:'rgba(10,20,60,0.34)',    note:'Lantern hour — eels and legends.' },
];

export const WEATHERS = [
  { id:'clear', name:'Clear',  bite:1.0,  note:'Still water, shy fish.' },
  { id:'rain',  name:'Rain',   bite:1.45, note:'Rain rings the surface — fish feed boldly.' },
  { id:'mist',  name:'Mist',   bite:1.25, note:'Mist hides your line. Rare fish stray close.' },
];

// Rods change the fight: line strength (tension cap), reel speed, cast reach.
export const RODS = [
  { id:'twig',    name:'Desk-Leg Rod',   price:0,   line:62,  reel:1.0,  reach:0.78, color:'#8a6a42' },
  { id:'bamboo',  name:'Bamboo Cane',    price:60,  line:74,  reel:1.15, reach:0.86, color:'#c2a35e' },
  { id:'ash',     name:'Ashwood Rod',    price:150, line:86,  reel:1.3,  reach:0.93, color:'#a87848' },
  { id:'carbon',  name:'Carbon Quill',   price:320, line:98,  reel:1.5,  reach:1.0,  color:'#2e3238' },
  { id:'gilded',  name:'The Gilded Spine', price:650, line:112, reel:1.75, reach:1.08, color:'#f2c94c' },
];

// Lures are species keys: the right lure triples that family's odds.
export const LURES = [
  { id:'crumb',   name:'Bread Crumb',    price:0,   color:'#e8d9ae', note:'Carp, roach, koi.' },
  { id:'worm',    name:'Bookmark Worm',  price:25,  color:'#c2543a', note:'Tench, eel, catfish.' },
  { id:'spinner', name:'Brass Spinner',  price:70,  color:'#f2c94c', note:'Perch, pike, zander.' },
  { id:'fly',     name:'Paper Fly',      price:120, color:'#e8ecf2', note:'Trout, grayling, salmon.' },
];

// The archivist's daily orders: a named catch for a named reward. Filling
// one is the day's story; the journal and shop show what it was worth.
export const ORDERS = [
  { species:'carp',    count:1, reward:90,  text:'One Catalogue Carp for the spring exhibition.' },
  { species:'trout',   count:2, reward:130, text:'Two Inkwell Trout — the ink is running low.' },
  { species:'pike',    count:1, reward:120, text:'The Index Pike keeps eating the catalogue cards.' },
  { species:'koi',     count:1, reward:200, text:'A Gilt Koi for the atrium fountain, alive if possible.' },
  { species:'eel',     count:2, reward:150, text:'Ribbon Eels to bind the loose atlases.' },
  { species:'golden',  count:1, reward:500, text:'The Golden Sentence. Nobody has finished it.' },
];

export const DAY_CASTS = 18; // casts per day before the lamps go out
