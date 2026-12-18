// Card pool for Wok Duel: four flavours, told apart by colour AND shape.
export const FLAVOURS = {
  spicy: { label: 'SPICY', colour: '#e23b2e', shape: 'flame' },
  sweet: { label: 'SWEET', colour: '#ef6aa5', shape: 'circle' },
  sour:  { label: 'SOUR',  colour: '#57b93c', shape: 'triangle' },
  umami: { label: 'UMAMI', colour: '#e9a13b', shape: 'diamond' },
};

const dish = (id, name, flavour, cost, stars, text) =>
  ({ id, name, flavour, cost, stars, text, kind: 'dish' });
const trick = (id, name, cost, text, effect) =>
  ({ id, name, flavour: null, cost, stars: 0, text, kind: 'trick', effect });

export const CARD_POOL = [
  dish('ember-noodles', 'Ember Noodles', 'spicy', 2, 5, 'Match the craving: +2 tip stars.'),
  dish('chili-crab', 'Chili Crab Claws', 'spicy', 4, 8, 'The loudest dish on the street.'),
  dish('pepper-skewers', 'Pepper Skewers', 'spicy', 1, 3, 'Cheap heat, fast hands.'),
  dish('volcano-rice', 'Volcano Rice', 'spicy', 3, 6, 'Erupts exactly on cue.'),
  dish('honey-tofu', 'Honey Tofu', 'sweet', 2, 5, 'Match the craving: +2 tip stars.'),
  dish('plum-buns', 'Plum Sugar Buns', 'sweet', 1, 3, 'Soft, warm, gone in seconds.'),
  dish('caramel-pork', 'Caramel Pork', 'sweet', 3, 7, 'Glossy enough to see yourself.'),
  dish('melon-sago', 'Melon Sago Cup', 'sweet', 2, 4, 'Cool finish after the fire.'),
  dish('pickle-storm', 'Pickle Storm', 'sour', 2, 5, 'Match the craving: +2 tip stars.'),
  dish('lime-squid', 'Lime Squid Rings', 'sour', 3, 6, 'Bright enough to wake the block.'),
  dish('tamarind-eggs', 'Tamarind Eggs', 'sour', 1, 3, 'Small plate, big pucker.'),
  dish('vinegar-ribs', 'Black Vinegar Ribs', 'sour', 4, 8, 'Dark, sharp, unforgettable.'),
  dish('umami-broth', 'Umami Broth', 'umami', 2, 5, 'Match the craving: +2 tip stars.'),
  dish('mushroom-wok', 'Mushroom Wok Toss', 'umami', 3, 6, 'Earthy depth in every bite.'),
  dish('soy-greens', 'Soy Glaze Greens', 'umami', 1, 3, 'Simple, savoury, sold out.'),
  dish('golden-dumplings', 'Golden Dumplings', 'umami', 4, 8, 'Crisp bottoms, rich centres.'),
  trick('extra-chili', 'Extra Chili', 1, 'Your SPICY dishes gain +2 stars this round.', 'chili'),
  trick('second-helping', 'Second Helping', 1, 'Draw 2 cards and gain 1 heat.', 'draw'),
  trick('rain-cover', 'Rain Cover', 2, 'Pick a counter: it cannot hurt your reputation.', 'shield'),
  trick('taste-test', 'Taste Test', 1, 'Reveal a rival card, then draw 1.', 'reveal'),
  trick('rush-order', 'Rush Order', 2, 'Every craving match you serve earns +1 more.', 'rush'),
  trick('wok-toss', 'Wok Toss', 1, 'Swap the cravings of the left and right counters.', 'swap'),
];

export const cardById = (id) => CARD_POOL.find((c) => c.id === id);

// The 24-card starter deck: two copies of the eight workhorse dishes,
// one each of the showpieces and tricks.
export function starterDeck() {
  const ids = [
    'ember-noodles', 'ember-noodles', 'pepper-skewers', 'volcano-rice',
    'honey-tofu', 'honey-tofu', 'plum-buns', 'caramel-pork',
    'pickle-storm', 'pickle-storm', 'tamarind-eggs', 'lime-squid',
    'umami-broth', 'umami-broth', 'soy-greens', 'mushroom-wok',
    'chili-crab', 'vinegar-ribs', 'golden-dumplings', 'melon-sago',
    'extra-chili', 'second-helping', 'rain-cover', 'taste-test',
  ];
  return ids.map(cardById);
}

// Rival decks lean into a flavour identity so their plan can be read and countered.
export const RIVALS = [
  {
    name: 'Auntie Fen', title: 'Sweet-tooth veteran', hue: '#ef6aa5', skill: 0.45, rep: 18,
    deck: ['honey-tofu', 'honey-tofu', 'plum-buns', 'plum-buns', 'caramel-pork', 'melon-sago',
      'ember-noodles', 'pickle-storm', 'umami-broth', 'soy-greens', 'pepper-skewers', 'tamarind-eggs',
      'honey-tofu', 'caramel-pork', 'volcano-rice', 'lime-squid', 'mushroom-wok', 'plum-buns',
      'melon-sago', 'umami-broth', 'ember-noodles', 'pickle-storm', 'soy-greens', 'second-helping'],
  },
  {
    name: 'Old Bao', title: 'Sour-and-umami schemer', hue: '#57b93c', skill: 0.7, rep: 20,
    deck: ['pickle-storm', 'pickle-storm', 'lime-squid', 'vinegar-ribs', 'tamarind-eggs',
      'umami-broth', 'umami-broth', 'mushroom-wok', 'golden-dumplings', 'soy-greens',
      'ember-noodles', 'honey-tofu', 'volcano-rice', 'caramel-pork', 'pepper-skewers',
      'pickle-storm', 'lime-squid', 'umami-broth', 'mushroom-wok', 'plum-buns',
      'taste-test', 'rain-cover', 'second-helping', 'extra-chili'],
  },
  {
    name: 'Chef Blaze', title: 'Reigning stall champion', hue: '#e23b2e', skill: 0.92, rep: 22,
    deck: ['chili-crab', 'ember-noodles', 'ember-noodles', 'volcano-rice', 'volcano-rice',
      'pepper-skewers', 'caramel-pork', 'golden-dumplings', 'vinegar-ribs', 'lime-squid',
      'mushroom-wok', 'honey-tofu', 'pickle-storm', 'umami-broth', 'extra-chili',
      'rush-order', 'second-helping', 'rain-cover', 'chili-crab', 'volcano-rice',
      'ember-noodles', 'golden-dumplings', 'caramel-pork', 'wok-toss'],
  },
];

export const REWARD_POOL = ['chili-crab', 'golden-dumplings', 'vinegar-ribs', 'caramel-pork',
  'rush-order', 'wok-toss', 'lime-squid', 'mushroom-wok', 'volcano-rice'];
