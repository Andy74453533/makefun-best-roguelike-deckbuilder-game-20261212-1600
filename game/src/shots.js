// Screenshot staging (?shot=cover|map|reward|boss&seed=N): builds a real,
// deterministic mid-run state and renders it through the normal game code.
import { state } from './config.js';
import { rollIntent, spawnEnemy } from './enemies.js';
import { grantRelic } from './combat.js';
import { renderAll } from './render.js';

function richRun(newRun, seed) {
  newRun(seed);
  state.floor = 8;
  state.hp = 54; state.maxHp = 72; state.gold = 187;
  state.deck = [
    'censer_swing', 'censer_swing', 'ward_of_ash', 'ward_of_ash', 'crack_the_seal',
    'pyre_offering', 'bell_ringer', 'drowned_prayer', 'confession', 'vigil_flame',
    'twin_toll', 'salt_circle', 'ember_lash', 'deep_breath',
  ].map((id, i) => ({ id, up: i === 5 || i === 1 }));
  ['cracked_halo', 'ember_heart', 'tide_lantern', 'iron_censer'].forEach(grantRelic);
  state.potions = ['crimson_vial', 'bottled_storm'];
}

function stageCombat(enemies, handIds, log) {
  state.screen = 'combat';
  state.combat = {
    kind: enemies.some((e) => e.boss) ? 'boss' : 'combat',
    enemies,
    drawPile: state.deck.slice(0, 6).map((c) => ({ ...c })),
    hand: handIds.map((id, i) => ({ id, up: i === 1 })),
    discardPile: state.deck.slice(6, 9).map((c) => ({ ...c })),
    exhaustPile: [{ id: 'candle_snuff', up: false }],
    energy: 3, maxEnergy: 3, block: 9, strength: 2, vuln: 0, weak: 0,
    powers: new Set(['vigil']), turn: 3, busy: false, selected: -1,
    firstAttackUsed: true, log,
  };
  renderAll();
}

export function applyShot(shot, seed, newRun) {
  richRun(newRun, seed);
  if (shot === 'map') {
    // Walk a believable path up the first seven floors, then show the map.
    let current = state.map[0][1] || state.map[0][0];
    for (let f = 0; f < 7 && current; f++) {
      current.done = true;
      state.visited.push(current.id);
      state.currentNode = current;
      state.floor = current.floor + 1;
      const nextId = current.edges[Math.min(1, current.edges.length - 1)];
      state.reachable = new Set(current.edges);
      current = state.map.flat().find((n) => n.id === nextId);
    }
    state.screen = 'map';
    state.floor = 7;
    state.message = 'Floor 8 — the water is rising. Elite ahead, or the dry alcove?';
    renderAll();
    return;
  }
  if (shot === 'reward') {
    state.screen = 'reward';
    state.reward = {
      cards: ['cathedral_collapse', 'halo_of_cinders', 'choir_of_knives'],
      gold: 58, relic: 'grave_bell', potion: 'giant_draught', elite: true,
    };
    renderAll();
    return;
  }
  if (shot === 'boss') {
    state.floor = 15;
    state.hp = 47;
    const boss = spawnEnemy('drowned_saint', 15);
    boss.hp = 82; boss.phase = 2; boss.strength = 3; boss.burn = 4; boss.vuln = 2;
    boss.intent = { kind: 'multi', amount: 6, hits: 3, label: '⚔ 9×3' };
    const acolyte = spawnEnemy('candle_acolyte', 15);
    acolyte.hp = 18; acolyte.intent = { kind: 'debuff', amount: 2, hits: 1, label: '▼ Hex 2' };
    stageCombat([acolyte, boss],
      ['judgement_bell', 'pyre_offering', 'reliquary_guard', 'drown_the_saint', 'deep_breath'],
      'THE DROWNED SAINT — phase 2: she rings herself now.');
    state.combat.energy = 3;
    renderAll();
    return;
  }
  // cover: mid-combat, three enemies with clear intents, fanned hand
  const wraith = spawnEnemy('bell_wraith', 8);
  wraith.hp = 27; wraith.burn = 3; wraith.vuln = 2;
  wraith.intent = { kind: 'attack', amount: 11, hits: 1, label: '⚔ 11' };
  const knight = spawnEnemy('rust_knight', 8);
  knight.hp = 39; knight.block = 12; knight.strength = 2;
  knight.intent = { kind: 'multi', amount: 6, hits: 2, label: '⚔ 8×2' };
  const acolyte = spawnEnemy('candle_acolyte', 8);
  acolyte.hp = 21; acolyte.weak = 1;
  acolyte.intent = { kind: 'debuff', amount: 1, hits: 1, label: '▼ Hex 1' };
  [wraith, knight, acolyte].forEach((e) => { if (!e.intent) rollIntent(e); });
  stageCombat([wraith, knight, acolyte],
    ['pyre_offering', 'bell_ringer', 'drowned_prayer', 'confession', 'ember_lash'],
    'Turn 3 — the Bell Wraith tolls for you. Block 9 · Burn ticking.');
}
