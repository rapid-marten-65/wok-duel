// Wok Duel flow: pick a card, serve it to a counter, rival answers, crowd decides.
import { REWARD_POOL, cardById } from './cards.js';
import { newRun, createMatch, startRound, drawUpTo, shuffle } from './state.js';
import { resolveRound, matchVerdict } from './rules.js';
import { rivalPlays } from './ai.js';
import * as view from './render.js';
import * as sound from './audio.js';
import { shotState, SHOT_REWARDS } from './shots.js';

const params = new URLSearchParams(location.search);
const run = newRun(Number(params.get('seed')) || (Date.now() % 100000));
const ui = { selected: -1, muted: false, busy: false };
let state = null;

function draw() { view.render(state, ui); }

function beginMatch() {
  state = createMatch(run.rivalIndex, run.deck, run.rng);
  startRound(state, run.rng);
  ui.selected = -1;
  view.hideOverlay();
  draw();
  view.showToast(`Stall ${run.rivalIndex + 1}: ${state.rival.name} — ${state.rival.title}`);
}

function playTrick(card, counterIndex) {
  if (card.effect === 'chili') { state.chiliBonus += 2; return 'Extra Chili! Your spicy dishes +2★'; }
  if (card.effect === 'draw') {
    drawUpTo(state, 'me', state.myHand.length + 2);
    state.heat += 1;
    return 'Second Helping: draw 2, +1 heat';
  }
  if (card.effect === 'reveal') {
    const hidden = state.rivalHand.map((_, i) => i).filter((i) => !state.revealed.has(i));
    if (hidden.length) state.revealed.add(hidden[Math.floor(run.rng() * hidden.length)]);
    drawUpTo(state, 'me', state.myHand.length + 1);
    return 'Taste Test: rival card revealed, draw 1';
  }
  if (card.effect === 'rush') { state.rushBonus += 1; return 'Rush Order! Craving matches +1 more'; }
  if (card.effect === 'swap') {
    [state.counters[0].craving, state.counters[2].craving] =
      [state.counters[2].craving, state.counters[0].craving];
    return 'Wok Toss! Left and right cravings swap';
  }
  if (card.effect === 'shield') {
    if (counterIndex < 0) return null; // needs a counter pick first
    state.counters[counterIndex].shielded = true;
    return `Rain Cover over ${state.counters[counterIndex].customer.name}`;
  }
  return '';
}

function serve(handIndex, counterIndex) {
  if (ui.busy || state.phase !== 'play') return;
  const card = state.myHand[handIndex];
  if (!card) return;
  if (card.cost > state.heat) { view.showToast(`Not enough heat for ${card.name}`); return; }
  if (card.kind === 'dish' && counterIndex < 0) { ui.selected = handIndex; draw(); return; }
  const message = card.kind === 'trick' ? playTrick(card, counterIndex) : null;
  if (card.kind === 'trick' && message === null) {
    ui.selected = handIndex;
    view.showToast('Pick a counter for Rain Cover (Q / W / E)');
    draw();
    return;
  }
  state.heat -= card.cost;
  state.myHand.splice(handIndex, 1);
  ui.selected = -1;
  if (card.kind === 'dish') {
    state.counters[counterIndex].mine.push(card);
    sound.sizzle();
    view.showToast(card.flavour === state.counters[counterIndex].craving
      ? `${card.name}: craving match +2 TIP!` : `${card.name} served`);
  } else {
    sound.tipSound();
    view.showToast(message);
  }
  draw();
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function endTurn() {
  if (ui.busy || state.phase !== 'play') return;
  ui.busy = true;
  ui.selected = -1;
  state.phase = 'rival';
  draw();
  view.showToast(`${state.rival.name} is serving…`);
  await wait(650);
  const plays = rivalPlays(state, run.rng);
  const servedIndexes = new Set(plays.map((p) => p.handIndex));
  for (const play of plays) {
    state.counters[play.counter].theirs.push(play.card);
    sound.sizzle();
    draw();
    await wait(560);
  }
  state.rivalHand = state.rivalHand.filter((_, i) => !servedIndexes.has(i));
  state.phase = 'resolve';
  draw();
  await wait(500);
  const events = resolveRound(state);
  for (const event of events) {
    view.showToast(event.text);
    if (event.text.includes('you −')) sound.hurtSound(); else sound.tipSound();
    draw();
    await wait(1050);
  }
  const verdict = matchVerdict(state);
  ui.busy = false;
  if (verdict === 'won') return winMatch();
  if (verdict === 'lost') return loseMatch();
  state.round += 1;
  if (matchVerdict(state) === 'won') return winMatch();
  if (matchVerdict(state) === 'lost') return loseMatch();
  startRound(state, run.rng);
  draw();
  view.showToast(`Round ${state.round}: fresh cravings, heat ${state.maxHeat}`);
}

function winMatch() {
  state.phase = 'won';
  run.totalTips += state.myTips;
  sound.winSound();
  const champion = run.rivalIndex >= 2;
  if (champion && run.totalTips > run.bestTips) {
    run.bestTips = run.totalTips;
    try { localStorage.setItem('wok-duel-best', String(run.bestTips)); } catch { /* storage unavailable */ }
  }
  draw();
  const rewards = shuffle(REWARD_POOL, run.rng).slice(0, 3).map(cardById);
  view.victoryOverlay(state, rewards, champion);
  document.querySelectorAll('.reward-row .card').forEach((el, i) => {
    el.addEventListener('click', () => {
      run.deck.push(rewards[i]);
      run.rivalIndex += 1;
      beginMatch();
    });
  });
  document.getElementById('again-btn')?.addEventListener('click', restartRun);
}

function loseMatch() {
  state.phase = 'lost';
  sound.loseSound();
  draw();
  view.defeatOverlay(state);
  document.getElementById('rematch-btn')?.addEventListener('click', restartRun);
}

function restartRun() {
  run.rivalIndex = 0;
  run.totalTips = 0;
  run.deck = newRun(1).deck;
  beginMatch();
}

document.addEventListener('click', (event) => {
  const cardEl = event.target.closest('[data-hand]');
  const counterEl = event.target.closest('[data-counter]');
  if (event.target.id === 'play-btn') return beginMatch();
  if (event.target.id === 'end-turn') return endTurn();
  if (event.target.id === 'restart-btn') return restartRun();
  if (event.target.id === 'mute-btn') { ui.muted = sound.toggleMute(); return draw(); }
  if (!state || state.phase !== 'play') return;
  if (cardEl && cardEl.closest('#hand')) {
    const index = Number(cardEl.dataset.hand);
    const card = state.myHand[index];
    if (card.kind === 'trick' && card.effect !== 'shield') return serve(index, -1);
    ui.selected = ui.selected === index ? -1 : index;
    sound.pickSound();
    return draw();
  }
  if (counterEl && ui.selected >= 0) serve(ui.selected, Number(counterEl.dataset.counter));
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { ui.muted = sound.toggleMute(); if (state) draw(); return; }
  if (key === 'r') return restartRun();
  if (!state || state.phase !== 'play') {
    if (key === 'enter' && document.getElementById('play-btn')) beginMatch();
    return;
  }
  if (key === 'enter') return endTurn();
  const digit = Number(key);
  if (digit >= 1 && digit <= state.myHand.length) {
    const card = state.myHand[digit - 1];
    if (card.kind === 'trick' && card.effect !== 'shield') return serve(digit - 1, -1);
    ui.selected = digit - 1;
    sound.pickSound();
    return draw();
  }
  const counterIndex = 'qwe'.indexOf(key);
  if (counterIndex >= 0 && ui.selected >= 0) serve(ui.selected, counterIndex);
});

// Boot: screenshot poses, or the title over a live table.
view.renderLights();
const shot = params.get('shot');
if (shot) {
  document.body.classList.add('shot');
  state = shotState(shot);
  ui.selected = shot === 'battle' ? 0 : -1;
  draw();
  if (shot === 'title') view.titleOverlay(0);
  if (shot === 'victory') view.victoryOverlay(state, SHOT_REWARDS, false);
  if (shot === 'defeat') view.defeatOverlay(state);
} else {
  state = createMatch(0, run.deck, run.rng);
  startRound(state, run.rng);
  draw();
  view.titleOverlay(run.bestTips);
}
