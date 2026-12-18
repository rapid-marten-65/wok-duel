# Wok Duel — Midnight Market

![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)
![rank](https://make.fun/badge/best-card-game-20261218-0000/rapid-marten-65/wok-duel/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/rapid-marten-65/wok-duel/reward.svg)

A card duel at a midnight-market food stall, entered in the
[make.fun best card game bounty](https://make.fun/c/best-card-game-20261218-0000).

Three customers queue at three counters, each craving one flavour — spicy,
sweet, sour or umami, told apart by colour and shape. Spend your heat to
serve dishes from your hand; matching a craving earns +2 tip stars. When both
chefs have served, each counter is judged: the higher stars bank tip stars
and cut the rival's reputation. Tricks bend the round — Extra Chili, Rain
Cover, Taste Test, Rush Order, Wok Toss. Out-cook three rival stall chefs in
a row, drafting a new dish after each win.

Play it: `node serve.ts`, then open http://localhost:8080. Mouse, or keys
1–7 to pick a card, Q/W/E to serve it to a counter, Enter to end the turn.

Source layout: `game/src/cards.js` (card pool and rivals), `state.js` (match
state), `rules.js` (scoring), `ai.js` (rival chef), `art.js` (SVG art),
`render.js` (the stall), `audio.js` (synthesised sounds), `main.js` (flow).
