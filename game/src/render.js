// All DOM rendering: top bar, combat stage, fanned hand, map, reward/shop/rest/
// event overlays, title and end screens. Figures and card art are inline SVG.
import { GAME_SUBTITLE, GAME_TITLE, NODE_META, hasRelic, state } from './config.js';
import { RARITY_COLORS, resolveCard } from './cards.js';
import { POTIONS, RELICS } from './enemies.js';

let handlers = {};
export function setHandlers(h) { handlers = h; }

const pendingShake = new Set();
let pendingPlayerShake = false;
export function shakeEnemy(i) { pendingShake.add(i); }
export function shakePlayer() { pendingPlayerShake = true; }

export function enemyAnchor(i, count) {
  const spread = count === 1 ? [880] : count === 2 ? [760, 1010] : [660, 880, 1100];
  return { x: spread[i] ?? 880, y: 215 };
}
export const playerAnchor = () => ({ x: 205, y: 235 });

export function floatText(text, cls, x, y) {
  const layer = document.getElementById('floaters');
  if (!layer) return;
  const el = document.createElement('div');
  el.className = `floater ${cls}`;
  el.textContent = text;
  el.style.left = `${x + (Math.random() * 44 - 22)}px`;
  el.style.top = `${y}px`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1250);
}

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

// ---------- SVG art ----------
const ART_PATHS = {
  censer: 'M50 12 v18 M34 34 h32 l-6 26 a10 10 0 0 1 -20 0 z M42 44 h16 M50 70 v10',
  shield: 'M50 10 l30 10 v26 c0 24 -14 36 -30 44 c-16 -8 -30 -20 -30 -44 v-26 z M50 22 v52',
  flame: 'M50 8 c14 20 26 30 26 50 a26 26 0 1 1 -52 0 c0 -14 8 -22 14 -32 c2 8 6 12 10 14 c-2 -12 0 -22 2 -32z',
  bell: 'M50 12 a6 6 0 0 1 6 6 c14 6 20 18 20 36 l6 16 h-64 l6 -16 c0 -18 6 -30 20 -36 a6 6 0 0 1 6 -6z M42 80 a8 8 0 0 0 16 0',
  eye: 'M8 50 q42 -34 84 0 q-42 34 -84 0z M50 34 a16 16 0 1 0 0 32 a16 16 0 1 0 0 -32z',
  seal: 'M50 12 a38 38 0 1 0 0 76 a38 38 0 1 0 0 -76z M50 28 l7 15 16 2 -12 11 3 16 -14 -8 -14 8 3 -16 -12 -11 16 -2z',
  wave: 'M6 38 q14 -16 28 0 t28 0 t28 0 M6 60 q14 -16 28 0 t28 0 t28 0 M20 82 q14 -12 28 0 t28 0',
  candle: 'M50 8 c8 10 8 18 0 26 c-8 -8 -8 -16 0 -26z M38 42 h24 v44 h-24z M30 86 h40',
  boot: 'M36 12 h22 v40 l26 14 v16 h-48z M36 66 h48',
  hook: 'M62 10 v44 a20 20 0 1 1 -34 -14 M62 10 l14 12 M62 10 l-14 10',
  circle: 'M50 14 a36 36 0 1 0 0 72 a36 36 0 1 0 0 -72z M50 30 a20 20 0 1 0 0 40 a20 20 0 1 0 0 -40z',
  thorn: 'M50 90 c0 -30 0 -52 -8 -78 M50 62 q-20 -4 -26 -24 M50 48 q20 -4 26 -24 M42 30 l-8 -14 M58 26 l10 -12',
  pyre: 'M24 86 l52 -34 M76 86 l-52 -34 M50 14 c10 14 16 20 16 32 a16 16 0 1 1 -32 0 c0 -10 6 -16 10 -24 c1 6 3 8 6 10 c-1 -7 0 -12 0 -18z',
  drop: 'M50 8 c16 24 28 38 28 56 a28 28 0 1 1 -56 0 c0 -18 12 -32 28 -56z',
  tooth: 'M28 18 q22 -10 44 0 q10 22 2 44 l-8 26 q-8 4 -12 -8 l-4 -16 q-6 14 -12 16 q-8 2 -10 -10 l-6 -30 q-4 -16 6 -22z',
  arch: 'M18 90 v-44 a32 32 0 0 1 64 0 v44 M34 90 v-40 a16 16 0 0 1 32 0 v40 M10 90 h80',
  halo: 'M50 30 a34 14 0 1 0 0 28 a34 14 0 1 0 0 -28z M50 62 v24 M36 74 h28',
  coffin: 'M36 10 h28 l12 22 v58 h-52 v-58z M50 34 v34 M36 48 h28',
  gear: 'M50 26 a24 24 0 1 0 0 48 a24 24 0 1 0 0 -48z M50 8 v16 M50 76 v16 M8 50 h16 M76 50 h16 M20 20 l12 12 M68 68 l12 12 M80 20 l-12 12 M32 68 l-12 12',
  knife: 'M66 8 c4 26 -6 48 -30 62 l-8 -8 c14 -24 24 -40 38 -54z M30 66 l-16 16 M22 74 l8 8',
};

export function cardArtSVG(art, hue) {
  const path = ART_PATHS[art] || ART_PATHS.seal;
  return `<svg viewBox="0 0 100 100" class="card-art-svg" aria-hidden="true">
    <defs><linearGradient id="g${art}${hue}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="hsl(${hue} 70% 34%)"/><stop offset="1" stop-color="hsl(${hue + 40} 65% 12%)"/>
    </linearGradient></defs>
    <rect width="100" height="100" fill="url(#g${art}${hue})"/>
    <circle cx="50" cy="48" r="34" fill="hsl(${hue} 80% 60% / .22)"/>
    <path d="${path}" fill="hsl(${hue} 85% 72% / .28)" stroke="hsl(${hue} 90% 82%)" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>
  </svg>`;
}

const FIGURE_PATHS = {
  husk: 'M60 18 a17 19 0 1 1 .1 0 M38 44 q22 -12 44 0 l10 84 q-32 12 -64 0z M40 58 l-22 44 M80 58 l22 44',
  acolyte: 'M60 14 l16 26 q22 8 24 34 l6 54 h-92 l6 -54 q2 -26 24 -34z M60 44 v40 M46 58 h28',
  hound: 'M14 78 q-6 -30 22 -38 l34 -6 q26 -14 40 4 l-16 12 q14 10 8 26 l-6 34 h-14 l-4 -30 h-34 l-6 30 h-14 l-4 -28 q-14 2 -10 -4z',
  wraith: 'M60 10 q30 10 30 44 l8 74 q-12 -14 -20 -2 q-8 -14 -18 -2 q-10 -12 -18 2 q-8 -12 -20 2 l8 -74 q0 -34 30 -44z M44 46 a5 7 0 1 0 .1 0 M76 46 a5 7 0 1 0 .1 0',
  knight: 'M42 22 h36 v30 h-36z M60 22 v-12 M34 58 q26 -12 52 0 l8 70 h-68z M88 62 l26 -34 M96 92 l14 -18',
  mother: 'M60 12 a18 20 0 1 1 .1 0 M30 46 q30 -16 60 0 l14 82 h-88z M22 62 q-16 20 -8 44 M98 62 q16 20 8 44',
  king: 'M38 26 l8 -18 14 14 14 -14 8 18 q24 8 26 36 l8 66 h-112 l8 -66 q2 -28 26 -36z M96 70 l30 44 M118 104 h18',
  sisters: 'M38 22 a14 16 0 1 1 .1 0 M84 22 a14 16 0 1 1 .1 0 M16 50 q22 -12 44 0 l8 78 h-60z M62 50 q22 -12 44 0 l8 78 h-60z',
  saint: 'M60 8 a32 12 0 1 0 .1 0 M60 30 a15 17 0 1 1 .1 0 M34 54 q26 -14 52 0 l14 74 h-80z M24 68 q-16 24 -8 50 M96 68 q16 24 8 50 M60 66 v40 M46 80 h28',
  keeper: 'M60 12 q20 4 22 26 l4 14 q18 8 20 30 l8 46 h-108 l8 -46 q2 -22 20 -30 l4 -14 q2 -22 22 -26z M60 40 a13 15 0 1 1 .1 0 M92 78 a12 14 0 1 0 .1 0 M92 64 v-14',
};

export function figureSVG(kind, hue, cls = '') {
  const path = FIGURE_PATHS[kind] || FIGURE_PATHS.husk;
  const gid = `fig${kind}${hue}`;
  return `<svg viewBox="0 0 120 140" class="figure ${cls}" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="hsl(${hue} 45% 42%)"/><stop offset=".55" stop-color="hsl(${hue} 55% 22%)"/><stop offset="1" stop-color="hsl(${hue} 60% 10%)"/>
    </linearGradient></defs>
    <ellipse cx="60" cy="132" rx="46" ry="7" fill="#000" opacity=".45"/>
    <path d="${path}" fill="url(#${gid})" stroke="hsl(${hue} 80% 68%)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="52" cy="38" r="3.4" fill="#ffe9a8"/><circle cx="68" cy="38" r="3.4" fill="#ffe9a8"/>
  </svg>`;
}

// ---------- pieces ----------
function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.round((hp / maxHp) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${hp} / ${maxHp}</span></div>`;
}

function statusBadges(e) {
  const bits = [];
  if (e.block > 0) bits.push(`<span class="badge block">🛡 ${e.block}</span>`);
  if (e.strength) bits.push(`<span class="badge str">▲ ${e.strength} STR</span>`);
  if (e.vuln > 0) bits.push(`<span class="badge vuln">Vuln ${e.vuln}</span>`);
  if (e.weak > 0) bits.push(`<span class="badge weak">Weak ${e.weak}</span>`);
  if (e.burn > 0) bits.push(`<span class="badge burn">🔥 ${e.burn}</span>`);
  return bits.length ? `<div class="badges">${bits.join('')}</div>` : '';
}

export function cardHTML(inst, opts = {}) {
  const card = resolveCard(inst);
  const color = RARITY_COLORS[card.rarity];
  const playable = opts.playable !== false;
  const costLabel = card.xcost ? 'X' : card.cost;
  return `<div class="card ${card.type} ${opts.cls || ''} ${playable ? '' : 'unplayable'} ${opts.selected ? 'selected' : ''}"
      style="--rarity:${color}; ${opts.style || ''}" ${opts.act ? `data-act="${opts.act}" data-arg="${opts.arg}"` : ''}
      title="${esc(card.displayName)} — ${esc(card.description)}">
    <div class="cost-orb ${playable ? '' : 'dim'}">${costLabel}</div>
    <div class="card-name">${esc(card.displayName)}</div>
    <div class="card-art">${cardArtSVG(card.art, card.hue)}</div>
    <div class="card-type">${card.type.toUpperCase()} · ${card.rarity.toUpperCase()}</div>
    <div class="card-text">${esc(card.description)}</div>
    ${opts.key ? `<div class="card-key">${opts.key}</div>` : ''}
    ${opts.price ? `<div class="card-price">◈ ${opts.price}</div>` : ''}
  </div>`;
}

function topBar() {
  const relics = state.relics.map((id) =>
    `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join('');
  const potions = state.potions.map((id, i) =>
    `<button class="potion" data-act="potion" data-arg="${i}" title="${esc(POTIONS[id].name)} — ${esc(POTIONS[id].text)}">${POTIONS[id].icon}</button>`).join('');
  return `<header id="topbar">
    <div class="tb-title">${GAME_TITLE}</div>
    <div class="tb-stat hp">♥ ${state.hp}/${state.maxHp}</div>
    <div class="tb-stat gold">◈ ${state.gold}</div>
    <div class="tb-stat">Floor ${Math.max(1, state.floor)}/15</div>
    <div class="tb-stat">🂠 Deck ${state.deck.length}</div>
    <div class="tb-relics">${relics || '<span class="tb-dim">no relics yet</span>'}</div>
    <div class="tb-potions">${potions}</div>
    <div class="tb-seed">seed ${state.seed}</div>
    <button class="tb-btn" data-act="mute" title="Mute (M)">${state.muted ? '🔇' : '🔊'}</button>
  </header>`;
}

function playerPanel() {
  const c = state.combat;
  const badges = c ? statusBadges({ block: c.block, strength: c.strength, vuln: c.vuln, weak: c.weak, burn: 0 }) : '';
  const powers = c && c.powers.size
    ? `<div class="badges">${[...c.powers].map((p) => `<span class="badge power">✦ ${p}</span>`).join('')}</div>` : '';
  return `<div id="player" class="${pendingPlayerShake ? 'shake' : ''}">
    ${figureSVG('keeper', 38, 'player-fig')}
    <div class="unit-name">THE KEEPER</div>
    ${hpBar(state.hp, state.maxHp)}
    ${badges}${powers}
  </div>`;
}

function enemyPanel(enemy, i, count) {
  if (!enemy.alive) {
    return `<div class="enemy dead" style="left:${enemyAnchor(i, count).x - 95}px">
      <div class="corpse">☠</div><div class="unit-name">${esc(enemy.name)}</div></div>`;
  }
  const intentCls = enemy.intent ? enemy.intent.kind : '';
  const phase = enemy.boss && enemy.phase === 2 ? '<span class="badge burn">PHASE 2 · ENRAGED</span>' : '';
  const halfW = enemy.boss ? 135 : 95;
  return `<div class="enemy ${enemy.boss ? 'boss-unit' : ''} ${pendingShake.has(i) ? 'shake' : ''} ${state.combat.selected >= 0 ? 'targetable' : ''}"
      style="left:${enemyAnchor(i, count).x - halfW}px" data-act="enemy" data-arg="${i}">
    <div class="intent ${intentCls}" title="Intent: what this enemy will do next turn">${enemy.intent ? esc(enemy.intent.label) : '…'}</div>
    ${figureSVG(enemy.kind, enemy.hue, enemy.boss ? 'boss-fig' : '')}
    <div class="unit-name">${esc(enemy.name)}</div>
    ${hpBar(enemy.hp, enemy.maxHp, enemy.boss ? 'boss-hp' : '')}
    ${statusBadges(enemy)}${phase ? `<div class="badges">${phase}</div>` : ''}
  </div>`;
}

function combatScreen() {
  const c = state.combat;
  const n = c.hand.length;
  const hand = c.hand.map((inst, i) => {
    const card = resolveCard(inst);
    const cost = card.xcost ? c.energy : card.cost;
    const mid = (n - 1) / 2;
    const rot = (i - mid) * 4.2;
    const lift = Math.abs(i - mid) * 7;
    return cardHTML(inst, {
      act: 'card', arg: i, key: i + 1,
      playable: !c.busy && cost <= c.energy && !(card.xcost && c.energy === 0),
      selected: c.selected === i,
      style: `transform: rotate(${rot}deg) translateY(${lift}px); z-index:${10 + i}`,
      cls: 'hand-card',
    });
  }).join('');
  const hint = c.selected >= 0
    ? '<div id="target-hint">Choose a target — click an enemy (Esc to cancel)</div>' : '';
  return `${topBar()}
  <div id="stage-combat">
    ${playerPanel()}
    ${c.enemies.map((e, i) => enemyPanel(e, i, c.enemies.length)).join('')}
    <div id="combat-log">${esc(c.log)}</div>
    ${hint}
    <div id="energy-orb" title="Energy"><span>${c.energy}</span><small>/${c.maxEnergy} ENERGY</small></div>
    <div id="draw-pile" class="pile" title="Draw pile">🂠<b>${c.drawPile.length}</b><small>DRAW</small></div>
    <div id="discard-pile" class="pile" title="Discard pile">🂡<b>${c.discardPile.length}</b><small>DISCARD</small></div>
    <div id="exhaust-pile" class="pile" title="Exhausted cards">♨<b>${c.exhaustPile.length}</b><small>EXHAUST</small></div>
    <div id="hand">${hand || '<div class="empty-hand">No cards in hand</div>'}</div>
    <button id="end-turn" data-act="end-turn" ${c.busy ? 'disabled' : ''}>END TURN ▸<small>Enter</small></button>
    <div id="turn-banner">TURN ${c.turn}</div>
  </div>`;
}

function mapScreen() {
  const W = 980, H = 516;
  const pos = (node) => ({ x: 60 + node.x * (W - 120), y: H - 44 - node.floor * ((H - 92) / 14) });
  let edges = '';
  for (const row of state.map) for (const node of row) {
    for (const targetId of node.edges) {
      const target = state.map.flat().find((n) => n.id === targetId);
      if (!target) continue;
      const a = pos(node), b = pos(target);
      const walked = state.visited.includes(node.id) && state.visited.includes(targetId);
      const open = state.currentNode && state.currentNode.id === node.id && state.reachable.has(targetId);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-edge ${walked ? 'walked' : ''} ${open ? 'open' : ''}"/>`;
    }
  }
  const nodes = state.map.flat().map((node) => {
    const p = pos(node);
    const meta = NODE_META[node.type];
    const reachable = state.reachable.has(node.id) && !node.done;
    const current = state.currentNode && state.currentNode.id === node.id;
    return `<button class="map-node ${node.type} ${reachable ? 'reachable' : ''} ${node.done ? 'done' : ''} ${current ? 'current' : ''}"
      style="left:${p.x}px; top:${p.y}px; --node:${meta.color}" ${reachable ? `data-act="node" data-arg="${node.id}"` : 'disabled'}
      title="${meta.label} — floor ${node.floor + 1}">${meta.icon}</button>`;
  }).join('');
  const legend = Object.entries(NODE_META).map(([, m]) =>
    `<span class="legend-item" style="color:${m.color}">${m.icon} ${m.label}</span>`).join('');
  return `${topBar()}
  <div class="panel map-panel">
    <h2>THE SUNKEN CATHEDRAL — choose your path</h2>
    <div id="map-board" style="width:${W}px; height:${H}px">
      <svg width="${W}" height="${H}" class="map-svg">${edges}</svg>${nodes}
      <div class="map-floor-label" style="top:${H - 58}px">FLOOR 1</div>
      <div class="map-floor-label boss-label" style="top:6px">♛ THE DROWNED SAINT AWAITS</div>
    </div>
    <div class="legend">${legend}</div>
    ${state.message ? `<div class="panel-msg">${esc(state.message)}</div>` : ''}
  </div>`;
}

function rewardScreen() {
  const r = state.reward;
  const cards = r.cards.map((id, i) => cardHTML({ id, up: false }, { act: 'reward-card', arg: id, key: i + 1, cls: 'big-card' })).join('');
  const extras = [
    `<div class="reward-extra gold">◈ +${r.gold} gold</div>`,
    r.relic ? `<div class="reward-extra relic-extra">${RELICS[r.relic].icon} <b>${esc(RELICS[r.relic].name)}</b><small>${esc(RELICS[r.relic].text)}</small></div>` : '',
    r.potion ? `<div class="reward-extra">${POTIONS[r.potion].icon} <b>${esc(POTIONS[r.potion].name)}</b><small>${esc(POTIONS[r.potion].text)}</small></div>` : '',
  ].join('');
  return `${topBar()}
  <div class="panel reward-panel">
    <h2>${r.elite ? '☠ ELITE SLAIN — SPOILS OF THE DEEP' : '⚔ VICTORY — CHOOSE A CARD'}</h2>
    <div class="reward-extras">${extras}</div>
    <div class="reward-cards">${cards}</div>
    <button class="big-btn ghost" data-act="reward-skip">Skip card ▸</button>
  </div>`;
}

function shopScreen() {
  const s = state.shop;
  const cards = s.cards.map((item, i) => item.sold
    ? '<div class="card sold-card">SOLD</div>'
    : cardHTML({ id: item.id, up: false }, { act: 'shop-card', arg: i, price: item.price, cls: 'shop-card' })).join('');
  const relic = s.relic && !s.relic.sold
    ? `<button class="shop-relic" data-act="shop-relic">${RELICS[s.relic.id].icon} <b>${esc(RELICS[s.relic.id].name)}</b><small>${esc(RELICS[s.relic.id].text)}</small><span>◈ ${s.relic.price}</span></button>`
    : '<div class="shop-relic sold">relic sold</div>';
  return `${topBar()}
  <div class="panel shop-panel">
    <h2>◈ THE FERRYMAN'S WARES <small>— he takes only drowned gold</small></h2>
    <div class="shop-cards">${cards}</div>
    <div class="shop-row">${relic}
      <button class="big-btn" data-act="shop-remove" ${s.removed ? 'disabled' : ''}>✂ Remove a card — ◈ ${s.removePrice}</button>
      <button class="big-btn ghost" data-act="leave">Leave ▸</button>
    </div>
    ${state.message ? `<div class="panel-msg">${esc(state.message)}</div>` : ''}
  </div>`;
}

function deckGrid(act, filter = () => true) {
  return `<div class="deck-grid">${state.deck.map((inst, i) => filter(inst, i)
    ? cardHTML(inst, { act, arg: i, cls: 'mini-card' }) : '').join('')}</div>`;
}

function restScreen() {
  const heal = Math.round(state.maxHp * 0.3);
  return `${topBar()}
  <div class="panel rest-panel">
    <h2>✚ A DRY ALCOVE — candles still burn here</h2>
    <div class="rest-choices">
      <button class="choice-card" data-act="rest-heal"><span class="choice-icon">✚</span><b>Rest</b><small>Heal ${heal} HP (30% of max)</small></button>
      <button class="choice-card" data-act="rest-upgrade"><span class="choice-icon">⚒</span><b>Smith</b><small>Upgrade a card in your deck</small></button>
    </div>
    ${state.message ? `<div class="panel-msg">${esc(state.message)}</div>` : ''}
  </div>`;
}

function pickCardScreen(title, act) {
  return `${topBar()}<div class="panel pick-panel"><h2>${title}</h2>${deckGrid(act)}
    <button class="big-btn ghost" data-act="leave">Back ▸</button></div>`;
}

function eventScreen() {
  const ev = state.event;
  return `${topBar()}
  <div class="panel event-panel">
    <h2>? ${esc(ev.title)}</h2>
    <p class="event-text">${esc(ev.text)}</p>
    <div class="event-choices">${ev.choices.map((ch, i) =>
      `<button class="choice-card wide" data-act="event-choice" data-arg="${i}"><b>${esc(ch.label)}</b><small>${esc(ch.detail)}</small></button>`).join('')}
    </div>
    ${state.message ? `<div class="panel-msg">${esc(state.message)}</div>` : ''}
  </div>`;
}

function treasureScreen() {
  const t = state.reward;
  return `${topBar()}
  <div class="panel reward-panel">
    <h2>✦ A RELIQUARY, STILL SEALED</h2>
    <div class="treasure-chest">✦</div>
    <div class="reward-extras">
      <div class="reward-extra gold">◈ +${t.gold} gold</div>
      ${t.relic ? `<div class="reward-extra relic-extra">${RELICS[t.relic].icon} <b>${esc(RELICS[t.relic].name)}</b><small>${esc(RELICS[t.relic].text)}</small></div>` : ''}
    </div>
    <button class="big-btn" data-act="leave">Take it and climb ▸</button>
  </div>`;
}

function titleScreen() {
  return `<div id="title-screen">
    <div class="title-halo">◎</div>
    <h1>${GAME_TITLE}</h1>
    <div class="title-sub">${GAME_SUBTITLE}</div>
    <p class="title-flavor">The cathedral drowned a century ago. Its saint did not. Climb 15 flooded floors,
      build a deck from the relics of the dead, and ring the final bell — or join the choir.</p>
    <div class="title-features">
      <span>🂠 30 cards · combos of Burn, Weak &amp; Vulnerable</span>
      <span>⚔ Telegraphed enemy intents</span>
      <span>♛ Branching map · elites · shops · events · a two-phase boss</span>
    </div>
    <button class="big-btn title-start" data-act="start">▶ &nbsp;BEGIN THE CLIMB</button>
    <div class="title-controls">Mouse or keys <b>1–9</b> play cards · <b>Enter</b> end turn · <b>Esc</b> cancel · <b>M</b> mute · seed ${state.seed}</div>
  </div>`;
}

function endScreen(won) {
  const s = state.stats;
  return `${topBar()}
  <div class="panel end-panel ${won ? 'won' : 'lost'}">
    <div class="end-icon">${won ? '♛' : '☠'}</div>
    <h2>${won ? 'THE BELL RINGS TRUE' : 'THE FLOOD CLAIMS ANOTHER KEEPER'}</h2>
    <p class="event-text">${won
      ? 'The Drowned Saint sinks at last, and the waters of the cathedral begin, slowly, to recede. Dawn finds you on the steps, deck in hand.'
      : `You fell on floor ${state.floor}, and the choir gained a voice. The reliquary keeps your cards for the next keeper.`}</p>
    <div class="run-summary">
      <div><b>${state.floor}</b><small>floors climbed</small></div>
      <div><b>${s.kills}</b><small>enemies slain</small></div>
      <div><b>${s.cardsPlayed}</b><small>cards played</small></div>
      <div><b>${s.damageDealt}</b><small>damage dealt</small></div>
      <div><b>${state.deck.length}</b><small>cards in deck</small></div>
      <div><b>${state.relics.length}</b><small>relics held</small></div>
    </div>
    <button class="big-btn title-start" data-act="restart">↻ &nbsp;NEW RUN (seed ${state.seed + 1})</button>
  </div>`;
}

export function renderAll() {
  const ui = document.getElementById('ui');
  if (!ui) return;
  let html = '';
  switch (state.screen) {
    case 'title': html = titleScreen(); break;
    case 'map': html = mapScreen(); break;
    case 'combat': html = combatScreen(); break;
    case 'reward': html = rewardScreen(); break;
    case 'shop': html = shopScreen(); break;
    case 'rest': html = restScreen(); break;
    case 'upgrade': html = pickCardScreen('⚒ CHOOSE A CARD TO UPGRADE', 'upgrade-card'); break;
    case 'remove': html = pickCardScreen('✂ CHOOSE A CARD TO REMOVE', 'remove-card'); break;
    case 'event': html = eventScreen(); break;
    case 'treasure': html = treasureScreen(); break;
    case 'victory': html = endScreen(true); break;
    case 'defeat': html = endScreen(false); break;
    default: html = titleScreen();
  }
  ui.innerHTML = html;
  pendingShake.clear();
  pendingPlayerShake = false;
  ui.querySelectorAll('[data-act]').forEach((el) => {
    el.addEventListener('click', () => {
      const fn = handlers[el.dataset.act];
      if (fn) fn(el.dataset.arg, el);
    });
  });
}

export { hasRelic };
