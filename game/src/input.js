// Keyboard controls: 1-9 play/select cards, Enter/Space end turn, Esc cancel, M mute.
import { state } from './config.js';
import { endTurn, playCard } from './combat.js';
import { renderAll } from './render.js';
import { sfx } from './audio.js';

export function installKeyboard(actions) {
  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key === 'm' || key === 'M') {
      state.muted = !state.muted;
      renderAll();
      return;
    }
    if (state.screen === 'title' && (key === 'Enter' || key === ' ')) {
      event.preventDefault();
      actions.start();
      return;
    }
    if ((state.screen === 'victory' || state.screen === 'defeat') && key === 'Enter') {
      actions.restart();
      return;
    }
    if (state.screen === 'reward' && /^[1-3]$/.test(key)) {
      const id = state.reward.cards[Number(key) - 1];
      if (id) actions['reward-card'](id);
      return;
    }
    if (state.screen !== 'combat' || !state.combat) return;
    const c = state.combat;
    if (key === 'Escape') {
      c.selected = -1;
      renderAll();
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      sfx.click();
      endTurn();
    } else if (/^[1-9]$/.test(key)) {
      const index = Number(key) - 1;
      if (index < c.hand.length) playCard(index);
    }
  });
}
