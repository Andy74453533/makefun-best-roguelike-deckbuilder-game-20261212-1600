// Card catalogue: 30 original cards. Numbers live on the definition; an upgraded
// instance adds the `up` deltas. Effects are interpreted by combat.js.
export const CARDS = {
  // ---- starter ----
  censer_swing: { name: 'Censer Swing', cost: 1, type: 'attack', rarity: 'starter', art: 'censer', hue: 36,
    dmg: 6, up: { dmg: 3 }, text: (c) => `Deal ${c.dmg} damage.` },
  ward_of_ash: { name: 'Ward of Ash', cost: 1, type: 'skill', rarity: 'starter', art: 'shield', hue: 210,
    block: 5, up: { block: 3 }, text: (c) => `Gain ${c.block} Block.` },
  // ---- common ----
  ember_lash: { name: 'Ember Lash', cost: 0, type: 'attack', rarity: 'common', art: 'flame', hue: 18,
    dmg: 4, burn: 1, up: { dmg: 2, burn: 1 }, text: (c) => `Deal ${c.dmg} damage. Apply ${c.burn} Burn.` },
  twin_toll: { name: 'Twin Toll', cost: 1, type: 'attack', rarity: 'common', art: 'bell', hue: 44,
    dmg: 4, hits: 2, up: { dmg: 2 }, text: (c) => `Deal ${c.dmg} damage twice.` },
  grave_dirt: { name: 'Grave Dirt', cost: 1, type: 'skill', rarity: 'common', art: 'eye', hue: 280,
    weak: 2, up: { weak: 1 }, text: (c) => `Apply ${c.weak} Weak.` },
  crack_the_seal: { name: 'Crack the Seal', cost: 1, type: 'attack', rarity: 'common', art: 'seal', hue: 350,
    dmg: 7, vuln: 1, up: { dmg: 3, vuln: 1 }, text: (c) => `Deal ${c.dmg} damage. Apply ${c.vuln} Vulnerable.` },
  drowned_prayer: { name: 'Drowned Prayer', cost: 1, type: 'skill', rarity: 'common', art: 'wave', hue: 195,
    block: 7, draw: 1, up: { block: 3 }, text: (c) => `Gain ${c.block} Block. Draw ${c.draw} card.` },
  candle_snuff: { name: 'Candle Snuff', cost: 0, type: 'skill', rarity: 'common', art: 'candle', hue: 48,
    energy: 1, exhaust: true, up: { draw: 1 }, text: (c) => `Gain ${c.energy} Energy.${c.draw ? ` Draw ${c.draw}.` : ''} Exhaust.` },
  pilgrim_step: { name: 'Pilgrim Step', cost: 1, type: 'skill', rarity: 'common', art: 'boot', hue: 150,
    block: 4, draw: 2, up: { block: 2 }, text: (c) => `Gain ${c.block} Block. Draw ${c.draw} cards.` },
  rusty_hook: { name: 'Rusty Hook', cost: 1, type: 'attack', rarity: 'common', art: 'hook', hue: 25,
    dmg: 9, up: { dmg: 4 }, text: (c) => `Deal ${c.dmg} damage.` },
  salt_circle: { name: 'Salt Circle', cost: 2, type: 'skill', rarity: 'common', art: 'circle', hue: 170,
    block: 12, up: { block: 4 }, text: (c) => `Gain ${c.block} Block.` },
  hymn_of_thorns: { name: 'Hymn of Thorns', cost: 1, type: 'attack', rarity: 'common', art: 'thorn', hue: 120,
    dmg: 5, all: true, up: { dmg: 3 }, text: (c) => `Deal ${c.dmg} damage to ALL enemies.` },
  // ---- uncommon ----
  pyre_offering: { name: 'Pyre Offering', cost: 2, type: 'attack', rarity: 'uncommon', art: 'pyre', hue: 12,
    dmg: 11, burn: 3, up: { dmg: 4, burn: 1 }, text: (c) => `Deal ${c.dmg} damage. Apply ${c.burn} Burn.` },
  bell_ringer: { name: 'Bell Ringer', cost: 2, type: 'attack', rarity: 'uncommon', art: 'bell', hue: 44,
    dmg: 6, hits: 3, up: { dmg: 2 }, text: (c) => `Deal ${c.dmg} damage 3 times.` },
  confession: { name: 'Confession', cost: 1, type: 'skill', rarity: 'uncommon', art: 'eye', hue: 265,
    vuln: 2, weak: 1, up: { vuln: 1, weak: 1 }, text: (c) => `Apply ${c.vuln} Vulnerable and ${c.weak} Weak.` },
  reliquary_guard: { name: 'Reliquary Guard', cost: 2, type: 'skill', rarity: 'uncommon', art: 'shield', hue: 210,
    block: 9, strength: 1, up: { block: 3 }, text: (c) => `Gain ${c.block} Block and ${c.strength} Strength.` },
  saint_blood: { name: "Saint's Blood", cost: 1, type: 'skill', rarity: 'uncommon', art: 'drop', hue: 0,
    heal: 6, exhaust: true, up: { heal: 4 }, text: (c) => `Heal ${c.heal} HP. Exhaust.` },
  floodgate: { name: 'Floodgate', cost: 2, type: 'attack', rarity: 'uncommon', art: 'wave', hue: 200,
    dmg: 8, all: true, weak: 1, up: { dmg: 3 }, text: (c) => `Deal ${c.dmg} damage to ALL enemies. Apply ${c.weak} Weak to all.` },
  vigil_flame: { name: 'Vigil Flame', cost: 1, type: 'power', rarity: 'uncommon', art: 'candle', hue: 40,
    power: 'vigil', up: { cost: 0 }, text: () => 'Power: at the start of your turn, apply 1 Burn to ALL enemies.' },
  iron_rosary: { name: 'Iron Rosary', cost: 1, type: 'power', rarity: 'uncommon', art: 'circle', hue: 220,
    power: 'rosary', up: { cost: 0 }, text: () => 'Power: gain 3 Block at the start of your turn.' },
  tithe_of_teeth: { name: 'Tithe of Teeth', cost: 0, type: 'skill', rarity: 'uncommon', art: 'tooth', hue: 55,
    energy: 2, selfDmg: 3, exhaust: true, up: { selfDmg: -1 }, text: (c) => `Lose ${c.selfDmg} HP. Gain ${c.energy} Energy. Exhaust.` },
  deep_breath: { name: 'Deep Breath', cost: 0, type: 'skill', rarity: 'uncommon', art: 'wave', hue: 185,
    draw: 2, exhaust: true, up: { draw: 1 }, text: (c) => `Draw ${c.draw} cards. Exhaust.` },
  // ---- rare ----
  judgement_bell: { name: 'Judgement Bell', cost: 3, type: 'attack', rarity: 'rare', art: 'bell', hue: 46,
    dmg: 24, up: { dmg: 8 }, text: (c) => `Deal ${c.dmg} damage.` },
  drown_the_saint: { name: 'Drown the Saint', cost: 'X', type: 'attack', rarity: 'rare', art: 'wave', hue: 205,
    dmg: 5, xcost: true, up: { dmg: 2 }, text: (c) => `Deal ${c.dmg} damage X times. (X = Energy spent)` },
  cathedral_collapse: { name: 'Cathedral Collapse', cost: 3, type: 'attack', rarity: 'rare', art: 'arch', hue: 30,
    dmg: 16, all: true, burn: 2, up: { dmg: 5 }, text: (c) => `Deal ${c.dmg} damage to ALL enemies. Apply ${c.burn} Burn to all.` },
  halo_of_cinders: { name: 'Halo of Cinders', cost: 2, type: 'power', rarity: 'rare', art: 'halo', hue: 32,
    power: 'halo', up: { cost: 1 }, text: () => 'Power: your attacks apply 1 Burn. Gain 1 Strength.' },
  second_burial: { name: 'Second Burial', cost: 2, type: 'skill', rarity: 'rare', art: 'coffin', hue: 250,
    block: 14, draw: 2, up: { block: 5 }, text: (c) => `Gain ${c.block} Block. Draw ${c.draw} cards.` },
  martyr_engine: { name: 'Martyr Engine', cost: 2, type: 'power', rarity: 'rare', art: 'gear', hue: 8,
    power: 'martyr', up: { cost: 1 }, text: () => 'Power: whenever you lose HP, gain 1 Energy and draw 1 card.' },
  final_absolution: { name: 'Final Absolution', cost: 2, type: 'attack', rarity: 'rare', art: 'halo', hue: 50,
    dmg: 13, heal: 4, up: { dmg: 5, heal: 2 }, text: (c) => `Deal ${c.dmg} damage. Heal ${c.heal} HP.` },
  choir_of_knives: { name: 'Choir of Knives', cost: 1, type: 'attack', rarity: 'rare', art: 'knife', hue: 190,
    dmg: 3, hits: 4, up: { dmg: 1 }, text: (c) => `Deal ${c.dmg} damage 4 times.` },
};

export const STARTER_DECK = [
  'censer_swing', 'censer_swing', 'censer_swing', 'censer_swing', 'censer_swing',
  'ward_of_ash', 'ward_of_ash', 'ward_of_ash', 'ward_of_ash',
  'crack_the_seal',
];

export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

// Resolve an instance {id, up} into concrete numbers for display and play.
export function resolveCard(inst) {
  const def = CARDS[inst.id];
  const c = { ...def, id: inst.id, up: !!inst.up, hits: def.hits || 1 };
  if (inst.up && def.up) {
    for (const [k, v] of Object.entries(def.up)) {
      if (k === 'cost') c.cost = v;
      else c[k] = (c[k] || 0) + v;
    }
  }
  c.displayName = def.name + (inst.up ? '+' : '');
  c.description = def.text(c);
  c.needsTarget = (def.type === 'attack' && !def.all) || !!def.vuln || !!def.weak || !!def.burn;
  if (def.all) c.needsTarget = false;
  if (def.type === 'skill' && !def.vuln && !def.weak) c.needsTarget = false;
  if (def.type === 'power') c.needsTarget = false;
  return c;
}

export const RARITY_COLORS = {
  starter: '#9aa3ad', common: '#cfd6dd', uncommon: '#57b6e8', rare: '#ffc53d',
};
