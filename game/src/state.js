// Match state: decks, hands, counters, reputation and tip stars.
import { starterDeck, RIVALS, cardById } from './cards.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle(deck, rng) {
  const a = [...deck];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const FLAVOUR_KEYS = ['spicy', 'sweet', 'sour', 'umami'];
const CUSTOMERS = [
  { name: 'Student', skin: '#f2c79b', hair: '#2b1608', shirt: '#3f7fbf' },
  { name: 'Night Nurse', skin: '#e8b48c', hair: '#5a3405', shirt: '#3fd8cf' },
  { name: 'Taxi Driver', skin: '#c98a5e', hair: '#171717', shirt: '#f2b134' },
  { name: 'Grandma Lin', skin: '#f6d3ae', hair: '#d9d9d9', shirt: '#93254c' },
  { name: 'Skate Kid', skin: '#a96b42', hair: '#0e7c7b', shirt: '#ef6aa5' },
  { name: 'Poet', skin: '#f2c79b', hair: '#3a1c4e', shirt: '#57b93c' },
];

export function freshCounters(rng) {
  const cravings = shuffle(FLAVOUR_KEYS, rng).slice(0, 3);
  const customers = shuffle(CUSTOMERS, rng).slice(0, 3);
  return cravings.map((craving, i) => ({
    craving,
    customer: customers[i],
    mine: [],        // dishes I served here this round
    theirs: [],      // dishes the rival served here
    shielded: false, // Rain Cover: this counter cannot hurt me
  }));
}

export function createMatch(rivalIndex, deckCards, rng) {
  const rival = RIVALS[rivalIndex];
  return {
    rivalIndex,
    rival,
    round: 1,
    maxRounds: 8,
    heat: 3,
    maxHeat: 3,
    myRep: 20,
    rivalRep: rival.rep,
    myTips: 0,
    rivalTips: 0,
    myDeck: shuffle(deckCards, rng),
    rivalDeck: shuffle(rival.deck.map(cardById), rng),
    myHand: [],
    rivalHand: [],
    counters: freshCounters(rng),
    chiliBonus: 0,   // Extra Chili stacks for this round
    rushBonus: 0,    // Rush Order stacks for this round
    revealed: new Set(), // rival hand indexes shown by Taste Test
    phase: 'play',   // play | rival | resolve | won | lost
    log: '',
  };
}

export function drawUpTo(state, who, size) {
  const hand = who === 'me' ? state.myHand : state.rivalHand;
  const deck = who === 'me' ? state.myDeck : state.rivalDeck;
  while (hand.length < size && deck.length) hand.push(deck.pop());
}

export function startRound(state, rng) {
  state.maxHeat = Math.min(6, 2 + state.round);
  state.heat = state.maxHeat;
  state.counters = freshCounters(rng);
  state.chiliBonus = 0;
  state.rushBonus = 0;
  state.revealed = new Set();
  state.phase = 'play';
  drawUpTo(state, 'me', 5);
  drawUpTo(state, 'rival', 5);
}

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    rng,
    deck: starterDeck(),
    rivalIndex: 0,
    totalTips: 0,
    bestTips: Number(globalThis.localStorage?.getItem('wok-duel-best') || 0),
    match: null,
  };
}
