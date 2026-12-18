// Rival chef AI: greedy about craving matches, sharper at higher skill.
// Its flavour identity is public, so its plan can be read and countered.
import { dishStars, counterTotal } from './rules.js';

// Value of serving `card` on counter `i`, given what I already put there.
function serveValue(state, card, i) {
  const counter = state.counters[i];
  const gain = dishStars(card, counter, {});
  const myTotal = counterTotal(counter.mine, counter,
    { chiliBonus: state.chiliBonus, rushBonus: state.rushBonus });
  const theirTotal = counterTotal(counter.theirs, counter, {});
  let value = gain * 2 - card.cost;
  if (theirTotal + gain > myTotal && myTotal > 0) value += 6;  // flip a counter I lead
  if (myTotal === 0) value += 2;                               // claim an empty counter
  if (counter.shielded) value -= 5;                            // Rain Cover wastes damage
  return value;
}

// Returns a list of plays [{handIndex, counter}] the rival makes this round.
export function rivalPlays(state, rng) {
  let heat = Math.min(6, 2 + state.round);
  const hand = state.rivalHand.map((card, handIndex) => ({ card, handIndex }));
  const plays = [];
  const skill = state.rival.skill;
  while (heat > 0) {
    let best = null;
    for (const entry of hand) {
      if (entry.card.kind !== 'dish' || entry.card.cost > heat) continue;
      for (let i = 0; i < 3; i++) {
        const value = serveValue(state, entry.card, i) + (rng() - 0.5) * 14 * (1 - skill);
        if (!best || value > best.value) best = { ...entry, counter: i, value };
      }
    }
    if (!best || best.value < 1) break;
    plays.push(best);
    heat -= best.card.cost;
    hand.splice(hand.findIndex((e) => e.handIndex === best.handIndex), 1);
    state.counters[best.counter].theirs.push(best.card); // tentative, for later values
  }
  // Undo the tentative serves; the caller replays them with animation.
  for (const play of plays) state.counters[play.counter].theirs.pop();
  return plays;
}
