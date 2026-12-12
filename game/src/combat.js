// Turn-based combat: energy, hand, block, statuses (Burn/Vulnerable/Weak),
// telegraphed intents, powers, relics, potions, rewards.
import { BASE_ENERGY, HAND_DRAW, clamp, hasRelic, state } from './config.js';
import { CARDS, REWARD_POOL, resolveCard } from './cards.js';
import { POTIONS, RELICS, encounterFor, rollIntent, spawnEnemy } from './enemies.js';
import { pick, randInt, sample, shuffle, weighted } from './random.js';
import { sfx } from './audio.js';
import { enemyAnchor, floatText, playerAnchor, renderAll, shakeEnemy, shakePlayer } from './render.js';

export function startCombat(kind) {
  const ids = encounterFor(state.floor, kind);
  const enemies = ids.map((id) => spawnEnemy(id, state.floor));
  if (hasRelic('grave_bell')) enemies.forEach((e) => { e.vuln = 1; });
  enemies.forEach(rollIntent);
  state.combat = {
    kind, enemies,
    drawPile: shuffle(state.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 0, maxEnergy: BASE_ENERGY,
    block: hasRelic('cracked_halo') ? 6 : 0,
    strength: hasRelic('saint_knuckle') ? 1 : 0,
    vuln: 0, weak: 0, powers: new Set(),
    turn: 0, busy: false, selected: -1, firstAttackUsed: false,
    log: kind === 'boss' ? 'The Drowned Saint rises from the flood…' : 'The reliquary stirs…',
  };
  state.screen = 'combat';
  sfx.bell();
  startPlayerTurn(true);
}

function drawCards(n) {
  const c = state.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) return;
      c.drawPile = shuffle(c.discardPile);
      c.discardPile = [];
      c.log = 'Discard shuffled back into the deck.';
    }
    c.hand.push(c.drawPile.pop());
  }
}

function startPlayerTurn(first = false) {
  const c = state.combat;
  c.turn += 1;
  state.stats.turns += 1;
  if (!first) c.block = 0;                       // block resets each turn
  c.energy = c.maxEnergy + (first && hasRelic('wax_wings') ? 1 : 0);
  if (c.powers.has('rosary')) c.block += 3;
  if (c.powers.has('vigil')) {
    c.enemies.filter((e) => e.alive).forEach((e) => { e.burn += 1; });
  }
  if (c.vuln > 0) c.vuln -= 1;
  if (c.weak > 0) c.weak -= 1;
  drawCards(HAND_DRAW + (first && hasRelic('tide_lantern') ? 1 : 0));
  c.busy = false;
  c.selected = -1;
  renderAll();
}

function damageEnemy(enemy, raw, index) {
  const c = state.combat;
  let dmg = raw;
  if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  state.stats.damageDealt += dealt;
  const a = enemyAnchor(index, c.enemies.length);
  floatText(blocked && !dealt ? `🛡 ${blocked}` : `-${dealt}`, dealt >= 15 ? 'float-big' : 'float-dmg', a.x, a.y);
  shakeEnemy(index);
  sfx.hit();
  if (enemy.hp <= 0 && enemy.alive) {
    enemy.alive = false;
    enemy.hp = 0;
    state.stats.kills += 1;
    floatText('☠ SLAIN', 'float-kill', a.x, a.y - 40);
    sfx.death();
  }
  return dealt;
}

function hurtPlayer(raw) {
  const c = state.combat;
  let dmg = raw;
  if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  const dealt = dmg - blocked;
  if (dealt > 0) {
    state.hp -= dealt;
    const a = playerAnchor();
    floatText(`-${dealt}`, 'float-hurt', a.x, a.y);
    shakePlayer();
    sfx.hurt();
    if (c.powers.has('martyr') && state.hp > 0) {
      c.energy += 1;
      drawCards(1);
      c.log = 'Martyr Engine roars: +1 Energy, draw 1.';
    }
  } else if (blocked > 0) {
    const a = playerAnchor();
    floatText(`🛡 ${blocked}`, 'float-block', a.x, a.y);
    sfx.block();
  }
}

export function cardCost(card) {
  return card.xcost ? state.combat.energy : card.cost;
}

export function canPlay(inst) {
  const card = resolveCard(inst);
  return state.combat && !state.combat.busy && cardCost(card) <= state.combat.energy && !(card.xcost && state.combat.energy === 0);
}

// Returns 'need-target' when the UI must ask which enemy, else plays the card.
export function playCard(handIndex, targetIndex = null) {
  const c = state.combat;
  if (!c || c.busy) return false;
  const inst = c.hand[handIndex];
  if (!inst || !canPlay(inst)) return false;
  const card = resolveCard(inst);
  const alive = c.enemies.map((e, i) => (e.alive ? i : -1)).filter((i) => i >= 0);
  if (card.needsTarget && alive.length > 1 && targetIndex === null) {
    c.selected = handIndex;
    renderAll();
    return 'need-target';
  }
  const target = targetIndex !== null ? targetIndex : alive[0];
  const spent = card.xcost ? c.energy : card.cost;
  c.energy -= spent;
  c.hand.splice(handIndex, 1);
  c.selected = -1;
  state.stats.cardsPlayed += 1;
  sfx.card();
  c.log = `You play ${card.displayName}.`;

  const targets = card.all ? alive : (target !== undefined ? [target] : []);
  if (card.type === 'attack') {
    let bonus = c.strength;
    if (hasRelic('iron_censer') && !c.firstAttackUsed) { bonus += 4; c.firstAttackUsed = true; }
    const hits = card.xcost ? spent : card.hits;
    for (let h = 0; h < hits; h++) {
      for (const ti of targets) {
        if (c.enemies[ti].alive) damageEnemy(c.enemies[ti], card.dmg + bonus, ti);
      }
    }
    if (c.powers.has('halo')) targets.forEach((ti) => { if (c.enemies[ti].alive) c.enemies[ti].burn += 1; });
  }
  for (const ti of targets) {
    const e = c.enemies[ti];
    if (!e.alive) continue;
    if (card.vuln) e.vuln += card.vuln;
    if (card.weak) e.weak += card.weak;
    if (card.burn) { e.burn += card.burn; sfx.burn(); }
  }
  if (card.block) { c.block += card.block; const a = playerAnchor(); floatText(`🛡 +${card.block}`, 'float-block', a.x, a.y); sfx.block(); }
  if (card.strength) c.strength += card.strength;
  if (card.energy) c.energy += card.energy;
  if (card.heal) { state.hp = clamp(state.hp + card.heal, 0, state.maxHp); sfx.heal(); }
  if (card.selfDmg) hurtPlayer(card.selfDmg);
  if (card.power) {
    c.powers.add(card.power);
    if (card.power === 'halo') c.strength += 1;
    sfx.power();
  }
  if (card.draw) drawCards(card.draw);
  if (card.exhaust || card.type === 'power') c.exhaustPile.push(inst);
  else c.discardPile.push(inst);

  renderAll();
  checkCombatEnd();
  return true;
}

export function usePotion(index) {
  const c = state.combat;
  const id = state.potions[index];
  if (!id) return;
  const mult = hasRelic('flood_pearl') ? 2 : 1;
  if (id === 'crimson_vial') { state.hp = clamp(state.hp + 18 * mult, 0, state.maxHp); sfx.heal(); }
  if (id === 'giant_draught' && c) c.strength += 2 * mult;
  if (id === 'stone_skin' && c) c.block += 14 * mult;
  if (id === 'bottled_storm' && c) c.energy += 2 * mult;
  state.potions.splice(index, 1);
  if (c) c.log = `You drink ${POTIONS[id].name}.`;
  renderAll();
}

export function endTurn() {
  const c = state.combat;
  if (!c || c.busy) return;
  c.busy = true;
  c.selected = -1;
  c.discardPile.push(...c.hand);
  c.hand = [];
  c.log = 'The drowned take their turn…';
  renderAll();
  const queue = c.enemies.map((e, i) => i).filter((i) => c.enemies[i].alive);
  let step = 0;
  const actNext = () => {
    if (step >= queue.length) { finishEnemyTurn(); return; }
    const enemy = c.enemies[queue[step]];
    step += 1;
    if (enemy.alive) enemyAct(enemy, queue[step - 1]);
    renderAll();
    if (state.hp <= 0) { defeat(); return; }
    setTimeout(actNext, state.shotMode ? 0 : 520);
  };
  setTimeout(actNext, state.shotMode ? 0 : 420);
}

function enemyAct(enemy, index) {
  const c = state.combat;
  enemy.block = 0;
  if (enemy.burn > 0) {
    enemy.hp -= enemy.burn;
    const a = enemyAnchor(index, c.enemies.length);
    floatText(`🔥 -${enemy.burn}`, 'float-burn', a.x, a.y);
    sfx.burn();
    enemy.burn = Math.max(0, enemy.burn - 1);
    if (enemy.hp <= 0) {
      enemy.alive = false; enemy.hp = 0; state.stats.kills += 1;
      floatText('☠ BURNED', 'float-kill', a.x, a.y - 40);
      return;
    }
  }
  const intent = enemy.intent;
  if (!intent) return;
  if (intent.kind === 'attack' || intent.kind === 'multi') {
    let dmg = intent.amount + enemy.strength;
    if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
    for (let h = 0; h < intent.hits; h++) hurtPlayer(dmg);
    c.log = `${enemy.name} strikes for ${dmg}${intent.hits > 1 ? ` ×${intent.hits}` : ''}.`;
  } else if (intent.kind === 'defend') {
    enemy.block += intent.amount;
    c.log = `${enemy.name} raises a ward (+${intent.amount} Block).`;
  } else if (intent.kind === 'buff') {
    enemy.strength += intent.amount;
    c.log = `${enemy.name} swells with power (+${intent.amount} Strength).`;
  } else if (intent.kind === 'debuff') {
    c.vuln += intent.amount;
    c.weak += 1;
    c.log = `${enemy.name} hexes you: ${intent.amount} Vulnerable, 1 Weak.`;
  }
  if (enemy.vuln > 0) enemy.vuln -= 1;
  if (enemy.weak > 0) enemy.weak -= 1;
  rollIntent(enemy);
}

function finishEnemyTurn() {
  const c = state.combat;
  if (c.enemies.every((e) => !e.alive)) { victory(); return; }
  c.log = 'Your move, Keeper.';
  startPlayerTurn();
}

function checkCombatEnd() {
  const c = state.combat;
  if (state.hp <= 0) { defeat(); return; }
  if (c.enemies.every((e) => !e.alive)) {
    c.busy = true;
    setTimeout(victory, state.shotMode ? 0 : 650);
  }
}

function victory() {
  const c = state.combat;
  if (hasRelic('ember_heart')) state.hp = clamp(state.hp + 3, 0, state.maxHp);
  if (c.kind === 'boss') {
    state.screen = 'victory';
    sfx.victory();
    renderAll();
    return;
  }
  let gold = c.kind === 'elite' ? randInt(45, 70) : randInt(14, 30);
  if (hasRelic('drowned_coin')) gold = Math.round(gold * 1.25);
  state.gold += gold;
  state.stats.goldEarned += gold;
  const cards = [];
  const seen = new Set();
  while (cards.length < 3) {
    const rarity = weighted([['common', c.kind === 'elite' ? 40 : 62], ['uncommon', 30], ['rare', c.kind === 'elite' ? 30 : 8]]);
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !seen.has(id));
    if (!pool.length) break;
    const id = pick(pool);
    seen.add(id);
    cards.push(id);
  }
  let relic = null;
  if (c.kind === 'elite') {
    const unowned = Object.keys(RELICS).filter((id) => !hasRelic(id));
    if (unowned.length) relic = pick(unowned);
  }
  let potion = null;
  if (state.potions.length < 3 && Math.random() < 0.4) potion = pick(Object.keys(POTIONS));
  state.reward = { cards, gold, relic, potion, elite: c.kind === 'elite' };
  state.screen = 'reward';
  sfx.coin();
  renderAll();
}

function defeat() {
  state.hp = 0;
  state.screen = 'defeat';
  sfx.death();
  renderAll();
}

export function randomRelic() {
  const unowned = Object.keys(RELICS).filter((id) => !hasRelic(id));
  return unowned.length ? pick(unowned) : null;
}

export function grantRelic(id) {
  if (!id || hasRelic(id)) return;
  state.relics.push(id);
  if (id === 'flood_pearl') { state.maxHp += 10; state.hp += 10; }
}

export function randomCardChoices(n = 3) {
  return sample(REWARD_POOL, n);
}
