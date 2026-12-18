// Rendering the stall: top bar, rival hand, counters, my hand and overlays.
import { FLAVOURS } from './cards.js';
import { dishStars, counterTotal } from './rules.js';
import { flavourIcon, heartIcon, flameIcon, dishArt, chefFace, customerFace, brokenHeart } from './art.js';

const $ = (id) => document.getElementById(id);
const flavourColour = (card) => (card.flavour ? FLAVOURS[card.flavour].colour : '#1393a8');

export function renderLights() {
  $('lights').innerHTML = Array.from({ length: 17 }, (_, i) =>
    `<i style="left:${3 + i * 5.9}%;top:${Math.sin(i / 16 * Math.PI) * 12}px;animation-delay:${i * 0.17}s"></i>`).join('');
}

function cardHtml(card, index, selected, heat) {
  const flavour = card.flavour
    ? `<span class="flavor" style="--fc:${flavourColour(card)}">${flavourIcon(card.flavour)}${FLAVOURS[card.flavour].label}</span>`
    : '<span class="flavor" style="--fc:#1393a8">TRICK</span>';
  return `<button class="card ${card.kind} ${selected ? 'selected' : ''} ${card.cost > heat ? 'unaffordable' : ''}"
      style="--fc:${flavourColour(card)};animation-delay:${index * 0.07}s" data-hand="${index}"
      aria-label="${card.name}, cost ${card.cost}${card.kind === 'dish' ? `, ${card.stars} stars` : ''}">
    <span class="cost">${card.cost}</span>
    ${card.kind === 'dish' ? `<span class="stars">★ ${card.stars}</span>` : ''}
    <span class="art">${dishArt(card)}</span>
    <h3>${card.name}</h3>${flavour}<p>${card.text}</p>
    <span class="hotkey">${index + 1}</span>
  </button>`;
}

function dishChip(card, counter, bonuses) {
  const stars = dishStars(card, counter, bonuses);
  const matched = card.flavour === counter.craving;
  return `<span class="dish-chip" style="--fc:${flavourColour(card)}">
    ${flavourIcon(card.flavour, flavourColour(card))}${card.name} <em>★${stars}</em>
    ${matched ? '<span class="tip-badge">+2 TIP</span>' : ''}</span>`;
}

function counterHtml(state, counter, i, selectedCard) {
  const mine = counterTotal(counter.mine, counter,
    { chiliBonus: state.chiliBonus, rushBonus: state.rushBonus });
  const theirs = counterTotal(counter.theirs, counter, {});
  const targetable = selectedCard && state.phase === 'play';
  const hot = targetable && selectedCard.kind === 'dish' && selectedCard.flavour === counter.craving;
  return `<article class="counter ${targetable ? 'targetable' : ''} ${hot ? 'hot' : ''} ${counter.shielded ? 'shielded' : ''}"
      data-counter="${i}" style="--fc:${FLAVOURS[counter.craving].colour}">
    ${counter.shielded ? '<span class="shield-tag">RAIN COVER</span>' : ''}
    <div class="counter-head">${customerFace(counter.customer)}
      <div class="craving"><small>${counter.customer.name.toUpperCase()} CRAVES</small>
        <b>${flavourIcon(counter.craving, FLAVOURS[counter.craving].colour)}${FLAVOURS[counter.craving].label}</b></div>
      <span class="key-hint">${'QWE'[i]}</span>
    </div>
    <div class="slot rival"><span class="side">${state.rival.name.split(' ')[0].toUpperCase()}</span>
      <span class="dishes">${counter.theirs.length
        ? counter.theirs.map((c) => dishChip(c, counter, {})).join('')
        : '<span class="empty-note">nothing served yet</span>'}</span>
      <span class="total">${theirs || '–'}</span></div>
    <div class="versus">VS</div>
    <div class="slot mine"><span class="side">YOU</span>
      <span class="dishes">${counter.mine.length
        ? counter.mine.map((c) => dishChip(c, counter, { chiliBonus: state.chiliBonus, rushBonus: state.rushBonus })).join('')
        : '<span class="empty-note">serve a dish here</span>'}</span>
      <span class="total">${mine || '–'}</span></div>
  </article>`;
}

export function render(state, ui) {
  $('topbar').innerHTML = `
    <div class="chef">${chefFace(state.rival.hue, state.phase === 'rival')}
      <div class="who"><b>${state.rival.name}</b><span>${state.rival.title}</span></div>
      <div class="rep">${heartIcon()}${state.rivalRep}<small>REP</small></div>
    </div>
    <div id="round-pill">ROUND ${state.round} / ${state.maxRounds}<small>STALL ${state.rivalIndex + 1} OF 3</small></div>
    <div class="score-chip"><b>★ ${state.myTips} – ${state.rivalTips}</b><span>TIP STARS · YOU – RIVAL</span></div>`;

  $('rival-hand').innerHTML = state.rivalHand.map((card, i) =>
    state.revealed.has(i)
      ? `<div class="mini-card revealed" style="--fc:${flavourColour(card)};animation-delay:${i * 0.07}s">
           <span class="m-cost">${card.cost}</span><div class="m-stars">★ ${card.stars}</div>
           <div class="m-name">${card.name}</div></div>`
      : `<div class="mini-card card-back" style="animation-delay:${i * 0.07}s"></div>`).join('');

  const selectedCard = ui.selected >= 0 ? state.myHand[ui.selected] : null;
  $('counters').innerHTML = state.counters.map((c, i) => counterHtml(state, c, i, selectedCard)).join('');

  $('player-info').innerHTML = `
    <div class="who"><b>You</b><span>Midnight stall chef</span></div>
    <div class="rep">${heartIcon()}${state.myRep}<small>REP</small></div>
    <div class="heat"><div>${Array.from({ length: state.maxHeat }, (_, i) => flameIcon(i < state.heat)).join('')}
      <small>HEAT</small></div><b>${state.heat}/${state.maxHeat}</b></div>
    ${state.chiliBonus ? `<div class="effect-pill">EXTRA CHILI · SPICY +${state.chiliBonus}★</div>` : ''}
    ${state.rushBonus ? `<div class="effect-pill">RUSH ORDER · MATCH +${state.rushBonus}★</div>` : ''}`;

  $('hand').innerHTML = state.myHand.map((card, i) =>
    cardHtml(card, i, i === ui.selected, state.heat)).join('');

  $('actions').innerHTML = `
    <button id="end-turn" ${state.phase !== 'play' ? 'disabled' : ''}>
      ${state.phase === 'play' ? 'SERVE &amp; END TURN' : state.phase === 'rival' ? 'RIVAL SERVING…' : 'TASTING…'}
      <small>Enter · match cravings for +2</small></button>
    <button class="mini-btn" id="mute-btn">${ui.muted ? 'Sound: off (M)' : 'Sound: on (M)'}</button>
    <button class="mini-btn" id="restart-btn">Restart run (R)</button>`;
}

export function showToast(text) {
  const toast = $('toast');
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2600);
}

export function titleOverlay(bestTips) {
  $('overlay').className = 'show';
  $('overlay').innerHTML = `<div class="sheet title">
    <div class="kicker">MIDNIGHT MARKET · CARD DUEL</div>
    <h1>WOK <span class="teal">DUEL</span></h1>
    <p class="sub">Out-cook three rival stall chefs. Serve dishes to the customers
      who crave them, bank tip stars, and burn down their reputation.</p>
    <div class="how">
      <div><b>1 · Read the craving.</b> Matching flavour earns +2 tip stars.</div>
      <div><b>2 · Spend your heat.</b> Dishes cost 1–4 flames; tricks bend the round.</div>
      <div><b>3 · Win the counter.</b> Higher stars bank tips and cut rival rep.</div>
    </div>
    <button class="big-btn" id="play-btn">▶ PLAY</button>
    <p class="sub" style="font-size:16px">Mouse or keys 1–7 + Q/W/E · Enter ends turn${bestTips ? ` · Best tips: ★ ${bestTips}` : ''}</p>
  </div>`;
}

export function victoryOverlay(state, rewards, champion) {
  $('overlay').className = 'show';
  $('overlay').innerHTML = `<div class="sheet end">
    <div class="kicker">${champion ? 'CHAMPION OF THE MIDNIGHT MARKET' : 'STALL OF THE NIGHT'}</div>
    <h2>${champion ? '👑 YOU RULE THE MARKET!' : `YOU OUT-COOKED ${state.rival.name.toUpperCase()}!`}</h2>
    <div class="final-score">Tip stars <b>★ ${state.myTips} – ${state.rivalTips}</b> · Reputation ${state.myRep} – ${Math.max(0, state.rivalRep)}</div>
    ${champion
      ? '<button class="big-btn" id="again-btn">PLAY AGAIN</button>'
      : `<p class="sub">Pick 1 — click a card to add it to your deck for the next stall:</p>
         <div class="reward-row">${rewards.map((card, i) => cardHtml(card, i, false, 99)).join('')}</div>`}
  </div>`;
}

export function defeatOverlay(state) {
  $('overlay').className = 'show';
  $('overlay').innerHTML = `<div class="sheet end lost">
    ${brokenHeart()}
    <h2>${state.rival.name.toUpperCase()} TAKES THE NIGHT</h2>
    <div class="final-score">Tip stars <b>★ ${state.myTips} – ${state.rivalTips}</b> · Reputation ${Math.max(0, state.myRep)} – ${state.rivalRep}</div>
    <p class="sub">The crowd drifts to the other stall… this time. Shuffle up and cook again.</p>
    <button class="big-btn" id="rematch-btn">↻ REMATCH</button>
  </div>`;
}

export function hideOverlay() {
  $('overlay').className = '';
  $('overlay').innerHTML = '';
}
