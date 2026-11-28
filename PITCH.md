# HYDRA-198X: BATTLESTATION CO-OP RAID  Pitch

## One-liner (EN)
A 5-minute co-op battlestation raid where you man a heavy 80s periscope, down three regenerating cyber-hydra heads together, and burn the exposed core before the timer hits zero.

## One-liner (UA)
'ятихвилинний кооперативний рейд на бойовій станції: важкий перископ 80-х, три голови кібер-ідри, що регенерують, і ядро, яке відкривається лише коли всі голови збиті разом.

## Short pitch (UA)
Ти не герой з мечем. Ти  оператор бойової станції на платформі посеред неонового шторму. еред тобою гігантська кібер-ідра, і вона вже прокинулась.

пусти перископ. ідчуй, як важкий механічний привід із запізненням тягне приціл за твоїм поглядом. Тепер у тебе є 5 хвилин, три голови, що регенерують, і одне ядро, яке відкриється лише тоді, коли всі голови впадуть одночасно.

рацюй з командою, вчасно підіймай щит перед раконовим дихом, і якщо твою станцію знесуть  60 секунд у штрафному лімбі, поки команда тримає бій.

исте аркадне напруження: жодного вільного польоту, жодної довгої зав'язки. Тільки ти, приціл і ідра.

## Long pitch (EN)
HYDRA-198X: BATTLESTATION CO-OP RAID is a 5-minute co-op final-boss raid for 1-3 players. You are not a hero  you are a battlestation gunner behind a heavy 80s periscope, facing a giant cyber-hydra.

- Inertial periscope aiming  the reticle lags like a real mechanical turret. Lead your target, don't snap-click.
- Three regenerating heads, one core  heads only stay down for 20 seconds. Down all three together to expose the core.
- Shield vs Dragon's Breath  drop the periscope, raise the shield, survive the telegraphed AOE.
- 60-second Penalty Limbo  when your station dies, you spectate from the limbo deck while your team keeps fighting.
- Join-in-progress scaling  shared boss HP pool, per-shot damage scales with active player count. Late joiners never break the session.
- 5 minutes, no filler  spawn at your turret, read the threat, fight.

Controls: E  periscope  Click  fire  Right Mouse  shield  F4  debug panel (dev build)

## Design notes  the four lenses

1. **Unexpected mechanic**  inertial periscope drift + head regeneration. Not another clicker: players must synchronize damage across heads and time shield drops.
2. **Focus on one feature**  no free flight, no complex physics, no long onboarding. One clean loop: aim, shield, down 3 heads, burn the core, beat the 5:00 timer.
3. **Genre hybrid**  retro 80s periscope/arcade gunnery meets co-op timed boss raid. Familiar cabinet feel, modern co-op tension.
4. **Inversion (intentionally light)**  Penalty Limbo is a pure spectator state for the jam. A future twist could let limbo players highlight threats or jam the hydra, but for the deadline we keep it clean.

## Why this works for the jam
- Readable in 5 seconds: turret, timer, boss.
- Honest difficulty: inertial aim creates skill depth, head regen creates team sync.
- Built-in submission story: "down three heads in a 20-second window while Dragon Breath is charging".
