// Scoring: craving matches, counter duels, reputation damage and tip stars.

// Stars one dish earns on a counter, including the +2 craving-match tip.
export function dishStars(card, counter, bonuses = {}) {
  let stars = card.stars;
  if (card.flavour === counter.craving) stars += 2 + (bonuses.rushBonus || 0);
  if (card.flavour === 'spicy') stars += bonuses.chiliBonus || 0;
  return stars;
}

export function counterTotal(dishes, counter, bonuses = {}) {
  return dishes.reduce((sum, c) => sum + dishStars(c, counter, bonuses), 0);
}

// Resolve all three counters after both chefs have served.
// Winner of a counter banks its stars as tips; the loser loses reputation
// equal to half the margin (rounded up, capped at 6). Ties feed everyone.
export function resolveRound(state) {
  const events = [];
  state.counters.forEach((counter, i) => {
    const mine = counterTotal(counter.mine, counter,
      { chiliBonus: state.chiliBonus, rushBonus: state.rushBonus });
    const theirs = counterTotal(counter.theirs, counter, {});
    if (mine === 0 && theirs === 0) {
      events.push({ counter: i, text: `${counter.customer.name} went hungry.` });
    } else if (mine === theirs) {
      state.myTips += 2;
      state.rivalTips += 2;
      events.push({ counter: i, text: `${counter.customer.name} shared both plates: +2 tips each.` });
    } else if (mine > theirs) {
      const damage = Math.min(6, Math.ceil((mine - theirs) / 2));
      state.myTips += mine;
      state.rivalRep -= damage;
      events.push({ counter: i, text: `You win ${counter.customer.name} ${mine}–${theirs}: +${mine} tips, rival −${damage} rep.` });
    } else {
      const damage = counter.shielded ? 0 : Math.min(6, Math.ceil((theirs - mine) / 2));
      state.rivalTips += theirs;
      state.myRep -= damage;
      events.push({ counter: i, text: counter.shielded
        ? `Rain Cover saves you at ${counter.customer.name} (${mine}–${theirs}).`
        : `${state.rival.name} wins ${counter.customer.name} ${theirs}–${mine}: you −${damage} rep.` });
    }
  });
  return events;
}

// A match ends when a reputation hits zero, or after round 8 on tip stars.
export function matchVerdict(state) {
  if (state.rivalRep <= 0) return 'won';
  if (state.myRep <= 0) return 'lost';
  if (state.round > state.maxRounds) {
    if (state.myTips !== state.rivalTips) return state.myTips > state.rivalTips ? 'won' : 'lost';
    return state.myRep >= state.rivalRep ? 'won' : 'lost';
  }
  return null;
}
