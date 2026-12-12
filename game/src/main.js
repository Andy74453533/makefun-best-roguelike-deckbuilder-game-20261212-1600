// Ashen Reliquary — run orchestration: title, map travel, shops, rests, events,
// treasure, rewards, and wiring every button to the combat engine.
import { STAGE_H, STAGE_W, clamp, resetRun, state } from './config.js';
import { STARTER_DECK } from './cards.js';
import { POTIONS, RELICS } from './enemies.js';
import { enterNode, generateMap, nodeById } from './map.js';
import { grantRelic, playCard, endTurn, randomCardChoices, randomRelic, startCombat, usePotion } from './combat.js';
import { renderAll, setHandlers } from './render.js';
import { installKeyboard } from './input.js';
import { applyShot } from './shots.js';
import { pick, randInt, seedFromString } from './random.js';
import { sfx } from './audio.js';

function fitStage() {
  const stage = document.getElementById('stage');
  const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  stage.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);

export function newRun(seed) {
  resetRun(seed);
  state.deck = STARTER_DECK.map((id) => ({ id, up: false }));
  generateMap();
  state.screen = 'map';
  state.message = 'The flood laps at the cathedral steps. Choose your first room.';
  renderAll();
}

function backToMap(message = '') {
  state.screen = 'map';
  state.message = message;
  state.combat = null;
  renderAll();
}

const EVENTS = [
  {
    title: 'The Weeping Confessional',
    text: 'Behind a rotted screen, something still whispers confessions in your own voice. It offers to take a memory — or a card — off your hands.',
    choices: [
      { label: 'Confess a card away', detail: 'Remove a random card from your deck', run() {
        if (state.deck.length > 5) state.deck.splice(randInt(0, state.deck.length - 1), 1);
        return 'The whispering stops. Your deck feels lighter.';
      } },
      { label: 'Listen closely', detail: 'Gain a random relic, lose 8 HP', run() {
        state.hp = clamp(state.hp - 8, 1, state.maxHp);
        const relic = randomRelic();
        grantRelic(relic);
        return relic ? `It presses the ${RELICS[relic].name} into your palm.` : 'It only laughs.';
      } },
      { label: 'Walk away', detail: 'Nothing happens', run: () => 'You leave it to its whispering.' },
    ],
  },
  {
    title: 'A Font of Black Water',
    text: 'The baptismal font is full of water black as ink. Things glint at the bottom: coins, bones, a stoppered vial.',
    choices: [
      { label: 'Reach in deep', detail: 'Gain 60 gold and a potion, lose 6 HP', run() {
        state.gold += 60;
        if (state.potions.length < 3) state.potions.push(pick(Object.keys(POTIONS)));
        state.hp = clamp(state.hp - 6, 1, state.maxHp);
        return 'Something bites, but your pockets are heavy.';
      } },
      { label: 'Drink', detail: 'Heal 14 HP', run() {
        state.hp = clamp(state.hp + 14, 0, state.maxHp);
        return 'It tastes of ash and honey. Strength returns.';
      } },
      { label: 'Bless it and go', detail: 'Upgrade a random card', run() {
        const plain = state.deck.filter((c) => !c.up);
        if (plain.length) pick(plain).up = true;
        return 'A card in your deck dries, brightens, sharpens.';
      } },
    ],
  },
  {
    title: 'The Drowned Choir',
    text: 'A dozen throats sing below the waterline, perfectly in tune. The hymn is beautiful. The hymn is also an offer.',
    choices: [
      { label: 'Sing along', detail: 'Add a rare card to your deck, lose 10 max HP', run() {
        const rare = randomCardChoices(8).find((id) => id) || 'judgement_bell';
        state.deck.push({ id: rare, up: false });
        state.maxHp = Math.max(30, state.maxHp - 10);
        state.hp = Math.min(state.hp, state.maxHp);
        return 'Your voice joins theirs — and part of you stays.';
      } },
      { label: 'Cover your ears', detail: 'Gain 40 gold from the collection plate', run() {
        state.gold += 40;
        return 'The plate was full of drowned coins.';
      } },
    ],
  },
  {
    title: 'A Ferryman, Off Duty',
    text: '"No crossing today," says the ferryman, polishing a lantern. "But I trade. Memories, mostly. Yours look heavy."',
    choices: [
      { label: 'Trade a memory', detail: 'Lose 25 gold, gain a relic', run() {
        if (state.gold < 25) return 'He shakes his head. "Not enough weight."';
        state.gold -= 25;
        const relic = randomRelic();
        grantRelic(relic);
        return relic ? `He hands over the ${RELICS[relic].name}.` : 'He has nothing left to trade.';
      } },
      { label: 'Ask about the Saint', detail: 'Heal 8 HP while he talks', run() {
        state.hp = clamp(state.hp + 8, 0, state.maxHp);
        return '"She rang the bell herself, keeper. Remember that."';
      } },
    ],
  },
];

function openShop() {
  const cards = randomCardChoices(3).map((id) => ({ id, price: randInt(45, 95), sold: false }));
  const relicId = randomRelic();
  state.shop = {
    cards,
    relic: relicId ? { id: relicId, price: randInt(130, 180), sold: false } : null,
    removePrice: 75, removed: false,
  };
  state.screen = 'shop';
  state.message = '';
  renderAll();
}

const actions = {
  start() { sfx.bell(); newRun(state.seed); },
  restart() { sfx.bell(); newRun(state.seed + 1); },
  mute() { state.muted = !state.muted; renderAll(); },
  potion(arg) { usePotion(Number(arg)); },
  card(arg) { playCard(Number(arg)); },
  enemy(arg) {
    const c = state.combat;
    if (c && c.selected >= 0) playCard(c.selected, Number(arg));
  },
  'end-turn'() { sfx.click(); endTurn(); },
  node(arg) {
    const node = nodeById(arg);
    if (!node || !state.reachable.has(arg)) return;
    enterNode(node);
    sfx.click();
    if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
      startCombat(node.type);
    } else if (node.type === 'shop') openShop();
    else if (node.type === 'rest') { state.screen = 'rest'; state.message = ''; renderAll(); }
    else if (node.type === 'event') {
      state.event = pick(EVENTS);
      state.screen = 'event';
      state.message = '';
      renderAll();
    } else if (node.type === 'treasure') {
      const gold = randInt(35, 65);
      state.gold += gold;
      const relic = randomRelic();
      grantRelic(relic);
      state.reward = { gold, relic };
      state.screen = 'treasure';
      sfx.coin();
      renderAll();
    }
  },
  'reward-card'(id) {
    state.deck.push({ id, up: false });
    if (state.reward.relic) grantRelic(state.reward.relic);
    if (state.reward.potion && state.potions.length < 3) state.potions.push(state.reward.potion);
    sfx.coin();
    backToMap('The card settles into your deck like a stone into water.');
  },
  'reward-skip'() {
    if (state.reward.relic) grantRelic(state.reward.relic);
    if (state.reward.potion && state.potions.length < 3) state.potions.push(state.reward.potion);
    backToMap('You leave the spoils to the flood.');
  },
  'shop-card'(arg) {
    const item = state.shop.cards[Number(arg)];
    if (!item || item.sold) return;
    if (state.gold < item.price) { state.message = 'The ferryman shakes his head: not enough gold.'; renderAll(); return; }
    state.gold -= item.price;
    item.sold = true;
    state.deck.push({ id: item.id, up: false });
    state.message = 'A fair trade, by drowned standards.';
    sfx.coin();
    renderAll();
  },
  'shop-relic'() {
    const item = state.shop.relic;
    if (!item || item.sold) return;
    if (state.gold < item.price) { state.message = 'The ferryman shakes his head: not enough gold.'; renderAll(); return; }
    state.gold -= item.price;
    item.sold = true;
    grantRelic(item.id);
    state.message = `The ${RELICS[item.id].name} is yours.`;
    sfx.power();
    renderAll();
  },
  'shop-remove'() {
    if (state.shop.removed) return;
    if (state.gold < state.shop.removePrice) { state.message = 'Card removal costs more than you carry.'; renderAll(); return; }
    state.screen = 'remove';
    renderAll();
  },
  'remove-card'(arg) {
    state.gold -= state.shop.removePrice;
    state.shop.removed = true;
    state.deck.splice(Number(arg), 1);
    state.screen = 'shop';
    state.message = 'The ferryman feeds the card to the water.';
    renderAll();
  },
  'rest-heal'() {
    const heal = Math.round(state.maxHp * 0.3);
    state.hp = clamp(state.hp + heal, 0, state.maxHp);
    sfx.heal();
    backToMap(`You rest among dry candles and heal ${heal} HP.`);
  },
  'rest-upgrade'() { state.screen = 'upgrade'; renderAll(); },
  'upgrade-card'(arg) {
    state.deck[Number(arg)].up = true;
    sfx.power();
    backToMap('The card comes off the anvil brighter than before.');
  },
  'event-choice'(arg) {
    const message = state.event.choices[Number(arg)].run();
    backToMap(message);
  },
  leave() {
    if (state.screen === 'upgrade') { state.screen = 'rest'; renderAll(); return; }
    if (state.screen === 'remove') { state.screen = 'shop'; renderAll(); return; }
    backToMap();
  },
};

function boot() {
  fitStage();
  const params = new URLSearchParams(window.location.search);
  const seedParam = params.get('seed');
  state.seed = seedParam ? seedFromString(seedParam) % 900000 + 1000 : randInt(1000, 999999);
  setHandlers(actions);
  installKeyboard(actions);
  const shot = params.get('shot');
  if (shot) {
    state.shotMode = true;
    applyShot(shot, state.seed, newRun);
  } else {
    state.screen = 'title';
    renderAll();
  }
}

boot();
