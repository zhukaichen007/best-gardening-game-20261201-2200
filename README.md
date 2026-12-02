[![best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200) [![rank](https://make.fun/badge/best-gardening-game-20261201-2200/zhukaichen007/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200) [![reward](https://make.fun/badge/best-gardening-game-20261201-2200/zhukaichen007/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# Sunny Hollow — A Four-Season Garden

An original gardening game. You inherit 18 empty beds in Sunny Hollow and
one year — four seasons of seven days — to turn them into a harvest worth
600 coins. Plant five original crops, water them with the can in your hand,
and harvest when they ripen. Every crop loves one season and pays 1.5× in
it, so the real game is choosing what to plant now and what the season
rewards.

- **Beds with crops at every stage:** sprout, growing, budding, ripe —
  each crop (Sunpetal, Ember Tomato, Moonbean, Frostberry, Honey Melon)
  looks different at every stage, and grows on its own schedule (2–5 days).
- **Watering can in hand:** the can follows your mouse; click a bed to
  water it. Soil moisture carries between days — damp soil grows, dry
  soil stalls, and three dry days wilt a plant away.
- **Seed and harvest inventory:** a seed shelf (counts, prices, days to
  ripen) and a harvest basket (everything you have picked), plus a shop
  for seeds and compost, which doubles a day of growth.
- **The season's calendar:** all 28 days on screen, one row per season,
  the current day in gold. Rain waters every bed for free; snow does the
  same in Winter, more gently.
- **Depth:** water and soil carry between days, off-season crops grow
  slower, and compost is a scarce boost — spend coins on seeds, compost,
  or save them toward the 600-coin harvest festival goal.

## How to play

Mouse: click a seed row, then a bed to plant; click a bed with the
watering can to water it; click a ripe bed to harvest. Keys: `1–5` pick a
seed, `W` water, `H` harvest, `X` dig out, `C` compost, `Space` end the
day, `M` sound, `R` play again after the year ends.

## How to run it

Serve `game/` with any static HTTP server and open `game/index.html` in
desktop Chrome. No build step, no network request, no dependencies.

```sh
cd game && python3 -m http.server 8080
```

Or `node serve.ts` from the repository root, then open
http://localhost:8080.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots live in `screenshots/` (cover first): Summer cover,
Spring sprouts, Autumn harvest, Winter frostberries — all real renders
of the game's own code, staged with `?shot=cover|spring|harvest|winter`.
