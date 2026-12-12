// Enemy bestiary, relics and potions. Intents are rolled one turn ahead so the
// player always sees exactly what is coming — the heart of the genre.
import { pick, randInt } from './random.js';

export const ENEMIES = {
  ash_husk: { name: 'Ash Husk', kind: 'husk', hp: [24, 30], hue: 28, scale: 1,
    moves: [['attack', 7], ['attack', 7], ['buff', 2], ['attack', 10]] },
  candle_acolyte: { name: 'Candle Acolyte', kind: 'acolyte', hp: [20, 26], hue: 44, scale: 0.95,
    moves: [['debuff', 1], ['attack', 6], ['defend', 8], ['attack', 8]] },
  flooded_hound: { name: 'Flooded Hound', kind: 'hound', hp: [26, 32], hue: 195, scale: 0.9,
    moves: [['multi', 4, 2], ['attack', 9], ['multi', 3, 3]] },
  bell_wraith: { name: 'Bell Wraith', kind: 'wraith', hp: [30, 38], hue: 265, scale: 1.05,
    moves: [['attack', 11], ['debuff', 1], ['multi', 5, 2], ['defend', 10]] },
  rust_knight: { name: 'Rust Knight', kind: 'knight', hp: [38, 46], hue: 18, scale: 1.1,
    moves: [['defend', 12], ['attack', 13], ['buff', 2], ['attack', 13]] },
  choir_mother: { name: 'Choir Mother', kind: 'mother', hp: [34, 42], hue: 320, scale: 1.05,
    moves: [['buff', 3], ['multi', 4, 3], ['attack', 12], ['debuff', 2]] },
  // elites
  gravedigger_king: { name: 'The Gravedigger King', kind: 'king', hp: [72, 82], hue: 90, scale: 1.3, elite: true,
    moves: [['attack', 15], ['defend', 14], ['multi', 6, 3], ['buff', 3]] },
  twin_bell_sisters: { name: 'Twin Bell Sisters', kind: 'sisters', hp: [64, 74], hue: 46, scale: 1.25, elite: true,
    moves: [['multi', 5, 3], ['debuff', 2], ['attack', 17], ['defend', 12]] },
  // boss
  drowned_saint: { name: 'THE DROWNED SAINT', kind: 'saint', hp: [150, 150], hue: 200, scale: 1.75, boss: true,
    moves: [['attack', 16], ['multi', 6, 3], ['debuff', 2], ['defend', 18], ['attack', 20]] },
};

export function spawnEnemy(id, floor) {
  const def = ENEMIES[id];
  const bonus = def.boss ? 0 : Math.floor(floor * 0.8);
  const hp = randInt(def.hp[0], def.hp[1]) + bonus;
  return {
    id, name: def.name, kind: def.kind, hue: def.hue, scale: def.scale,
    elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, strength: 0,
    vuln: 0, weak: 0, burn: 0,
    intent: null, moveIndex: 0, phase: 1, alive: true,
  };
}

// Roll the next intent. Boss enrages below half HP (phase 2: +strength, heavier hits).
export function rollIntent(enemy) {
  const def = ENEMIES[enemy.id];
  if (enemy.boss && enemy.hp <= enemy.maxHp / 2 && enemy.phase === 1) {
    enemy.phase = 2;
    enemy.strength += 3;
    enemy.intent = { kind: 'buff', amount: 3, label: 'ENRAGE +3 STR' };
    return enemy.intent;
  }
  const move = def.moves[enemy.moveIndex % def.moves.length];
  enemy.moveIndex += 1;
  const [kind, amount, hits] = move;
  const labels = {
    attack: `⚔ ${amount + enemy.strength}`,
    multi: `⚔ ${amount + enemy.strength}×${hits}`,
    defend: `🛡 ${amount}`,
    buff: `▲ +${amount} STR`,
    debuff: `▼ Hex ${amount}`,
  };
  enemy.intent = { kind, amount, hits: hits || 1, label: labels[kind] };
  return enemy.intent;
}

export function encounterFor(floor, kind) {
  if (kind === 'boss') return ['drowned_saint'];
  if (kind === 'elite') return [pick(['gravedigger_king', 'twin_bell_sisters'])];
  if (floor <= 2) return [pick(['ash_husk', 'candle_acolyte', 'flooded_hound'])];
  if (floor <= 5) return pick([
    ['ash_husk', 'candle_acolyte'], ['flooded_hound', 'flooded_hound'],
    ['bell_wraith'], ['rust_knight'],
  ]);
  if (floor <= 9) return pick([
    ['bell_wraith', 'candle_acolyte'], ['rust_knight', 'ash_husk'],
    ['choir_mother', 'flooded_hound'], ['bell_wraith', 'bell_wraith'],
  ]);
  return pick([
    ['rust_knight', 'choir_mother'], ['bell_wraith', 'rust_knight', 'candle_acolyte'],
    ['choir_mother', 'bell_wraith'], ['rust_knight', 'rust_knight'],
  ]);
}

export const RELICS = {
  cracked_halo: { name: 'Cracked Halo', icon: '◎', text: 'Start each combat with 6 Block.' },
  ember_heart: { name: 'Ember Heart', icon: '♥', text: 'Heal 3 HP after every combat.' },
  tide_lantern: { name: 'Tide Lantern', icon: '✦', text: 'Draw 1 extra card on turn 1.' },
  iron_censer: { name: 'Iron Censer', icon: '♨', text: 'Your first attack each combat deals +4.' },
  drowned_coin: { name: 'Drowned Coin', icon: '◈', text: 'Gain 25% more gold.' },
  saint_knuckle: { name: "Saint's Knuckle", icon: '✊', text: 'Start each combat with 1 Strength.' },
  wax_wings: { name: 'Wax Wings', icon: '🪽', text: '+1 Energy on turn 1 of each combat.' },
  grave_bell: { name: 'Grave Bell', icon: '🔔', text: 'Enemies start combat with 1 Vulnerable.' },
  flood_pearl: { name: 'Flood Pearl', icon: '●', text: 'Potions are twice as strong. +10 max HP.' },
};

export const POTIONS = {
  crimson_vial: { name: 'Crimson Vial', icon: '🧪', text: 'Heal 18 HP.' },
  giant_draught: { name: 'Giant Draught', icon: '⚗', text: 'Gain 2 Strength (combat).' },
  stone_skin: { name: 'Stone Skin', icon: '◆', text: 'Gain 14 Block.' },
  bottled_storm: { name: 'Bottled Storm', icon: '⚡', text: 'Gain 2 Energy (combat).' },
};
