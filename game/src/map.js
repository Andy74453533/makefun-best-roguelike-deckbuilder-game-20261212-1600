// Branching room map: 15 floors of nodes ending in the boss, Slay-the-climb style
// but with our own layout rules (guaranteed rest before the boss, no shop spam).
import { FLOORS, state } from './config.js';
import { pick, randInt, weighted } from './random.js';

export function generateMap() {
  const floors = [];
  for (let f = 0; f < FLOORS; f++) {
    if (f === FLOORS - 1) {
      floors.push([{ id: `f${f}n0`, floor: f, type: 'boss', x: 0.5, edges: [], done: false }]);
      continue;
    }
    const width = f === 0 ? 3 : randInt(2, 4);
    const row = [];
    for (let i = 0; i < width; i++) {
      row.push({
        id: `f${f}n${i}`, floor: f, type: nodeType(f), done: false,
        x: width === 1 ? 0.5 : 0.5 + (i - (width - 1) / 2) * 0.23 + (randInt(-3, 3) / 100),
        edges: [],
      });
    }
    floors.push(row);
  }
  // Edges: each node links to the 1-2 nearest nodes on the next floor.
  for (let f = 0; f < FLOORS - 1; f++) {
    const next = floors[f + 1];
    for (const node of floors[f]) {
      const sorted = next.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.edges = sorted.slice(0, next.length > 1 && Math.abs(sorted[1].x - node.x) < 0.34 ? 2 : 1).map((n) => n.id);
    }
    // Guarantee every next-floor node is reachable from somewhere.
    for (const target of next) {
      if (!floors[f].some((n) => n.edges.includes(target.id))) {
        const nearest = floors[f].slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.edges.push(target.id);
      }
    }
  }
  // A campfire always waits on the floor before the boss.
  floors[FLOORS - 2].forEach((n, i) => { if (i === 0) n.type = 'rest'; });
  state.map = floors;
  state.reachable = new Set(floors[0].map((n) => n.id));
  return floors;
}

function nodeType(floor) {
  if (floor === 0) return 'combat';
  if (floor === 7) return pick(['treasure', 'treasure', 'event']);
  return weighted([
    ['combat', 46], ['elite', floor >= 4 ? 12 : 0], ['rest', 12],
    ['shop', 10], ['event', 14], ['treasure', 6],
  ]);
}

export function nodeById(id) {
  for (const row of state.map) {
    const found = row.find((n) => n.id === id);
    if (found) return found;
  }
  return null;
}

export function enterNode(node) {
  node.done = true;
  state.currentNode = node;
  state.floor = node.floor + 1;
  state.visited.push(node.id);
  state.reachable = new Set(node.edges);
}
