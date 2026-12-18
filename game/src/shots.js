// Deterministic screenshot states (?shot=title|battle|victory|defeat):
// the same real render code, posed at the clearest moment of each screen.
import { cardById } from './cards.js';
import { createMatch } from './state.js';

const CUSTOMERS = [
  { name: 'Grandma Lin', skin: '#f6d3ae', hair: '#d9d9d9', shirt: '#93254c' },
  { name: 'Taxi Driver', skin: '#c98a5e', hair: '#171717', shirt: '#f2b134' },
  { name: 'Night Nurse', skin: '#e8b48c', hair: '#5a3405', shirt: '#3fd8cf' },
];

function posedMatch() {
  const state = createMatch(1, [], () => 0.42);
  state.round = 4;
  state.maxHeat = 6;
  state.heat = 4;
  state.myRep = 16;
  state.rivalRep = 12;
  state.myTips = 23;
  state.rivalTips = 18;
  state.counters = [
    { craving: 'spicy', customer: CUSTOMERS[0], shielded: false,
      mine: [cardById('ember-noodles')], theirs: [cardById('pepper-skewers')] },
    { craving: 'umami', customer: CUSTOMERS[1], shielded: true,
      mine: [cardById('umami-broth')], theirs: [cardById('mushroom-wok')] },
    { craving: 'sweet', customer: CUSTOMERS[2], shielded: false,
      mine: [], theirs: [cardById('honey-tofu')] },
  ];
  state.myHand = ['caramel-pork', 'pickle-storm', 'extra-chili', 'lime-squid', 'second-helping'].map(cardById);
  state.rivalHand = ['vinegar-ribs', 'honey-tofu', 'umami-broth', 'tamarind-eggs', 'rain-cover'].map(cardById);
  state.revealed = new Set([0, 1, 2]); // rival plan readable: three face-up cards
  state.chiliBonus = 2; // Extra Chili trick visibly in effect on the spicy counter
  return state;
}

export function shotState(kind) {
  const state = posedMatch();
  if (kind === 'victory') {
    state.myRep = 14; state.rivalRep = 0; state.myTips = 41; state.rivalTips = 27;
    state.phase = 'won';
  }
  if (kind === 'defeat') {
    state.myRep = 0; state.rivalRep = 9; state.myTips = 19; state.rivalTips = 34;
    state.phase = 'lost';
  }
  return state;
}

export const SHOT_REWARDS = ['chili-crab', 'golden-dumplings', 'rush-order'].map(cardById);
