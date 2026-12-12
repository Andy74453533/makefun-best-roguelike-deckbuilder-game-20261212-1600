// Ashen Reliquary — shared constants and the single mutable run state.
export const GAME_TITLE = 'ASHEN RELIQUARY';
export const GAME_SUBTITLE = 'Deck of the Drowned Saint';
export const STAGE_W = 1280;
export const STAGE_H = 720;
export const FLOORS = 15;
export const HAND_DRAW = 5;
export const BASE_ENERGY = 3;
export const MAX_HP = 72;
export const START_GOLD = 99;

export const NODE_META = {
  combat:   { icon: '⚔', label: 'Combat',   color: '#e8b34b' },
  elite:    { icon: '☠', label: 'Elite',    color: '#e4572e' },
  rest:     { icon: '✚', label: 'Rest',     color: '#7fd08c' },
  shop:     { icon: '◈', label: 'Shop',     color: '#ffd76a' },
  event:    { icon: '?', label: 'Event',    color: '#b388eb' },
  treasure: { icon: '✦', label: 'Treasure', color: '#5fd4d0' },
  boss:     { icon: '♛', label: 'THE BOSS', color: '#ff3b5c' },
};

export const state = {
  screen: 'title',          // title | map | combat | reward | shop | rest | event | treasure | victory | defeat
  seed: 1,
  rngState: 1,
  floor: 0,
  map: [],                  // floors of nodes {id,type,x,edges:[ids],done}
  currentNode: null,
  reachable: new Set(),
  visited: [],
  hp: MAX_HP, maxHp: MAX_HP, gold: START_GOLD,
  deck: [],                 // card instances {id, up}
  relics: [],               // relic ids
  potions: [],              // potion ids (max 3)
  combat: null,             // see combat.js startCombat
  reward: null,             // {cards:[ids], gold, relic}
  shop: null,
  event: null,
  message: '',
  stats: { kills: 0, cardsPlayed: 0, goldEarned: 0, damageDealt: 0, turns: 0 },
  muted: false,
  shotMode: false,
};

export function resetRun(seed) {
  state.seed = seed;
  state.rngState = seed >>> 0 || 1;
  state.floor = 0;
  state.map = [];
  state.currentNode = null;
  state.reachable = new Set();
  state.visited = [];
  state.hp = MAX_HP; state.maxHp = MAX_HP; state.gold = START_GOLD;
  state.deck = [];
  state.relics = [];
  state.potions = [];
  state.combat = null; state.reward = null; state.shop = null; state.event = null;
  state.message = '';
  state.stats = { kills: 0, cardsPlayed: 0, goldEarned: 0, damageDealt: 0, turns: 0 };
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const hasRelic = (id) => state.relics.includes(id);
