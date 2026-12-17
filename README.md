# THE CAPTAIN KNOWS YOUR FACE

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm23-20261217/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm23-20261217/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

**Wear her mask and her guards salute you. Captain Odile Marchand
recognises her own face in 3.0 seconds.**

A top-down mask-stealth game in a grand opera house: **40 rooms x
4 acts = 160 levels, 10 wings, 12 guard kinds, 480 medals, 1,195
guard shifts, 1,627 alcoves and hides, 4 masks, 6 priced tools,
$97,280 of jewels** (summed from the campaign data by
`tools/verify.mjs`, never typed twice). You steal a jewel each
level wearing a stolen mask. Every guard salutes one mask and
challenges the rest: the Usher mask fools Doormen and
Lamplighters, the Violinist mask fools Cellists and the Conductor,
the Widow mask fools Chaperones and Patrons, the Captain mask
fools Lieutenants and Inspectors. But if the mask's real owner is
in the room, she recognises her own face in **4.5 seconds in
Act I, 2.6 seconds in the Finale** — and lamplight frays every
mask (14s down to 7s by act); a torn mask is challenged by
everyone. Each act tightens all three numbers, so the same room
plays four different heists.

In level 97, the Mirror Salon in Act III, you carry the **$500
jewel** with a $118 purse at a near-miss 86% seen, wearing
Odile's own gold mask with 6.0s of fray left: **walk past her in
4s** and she names you in 3.0s and the jewel is hers, **swap to
the Widow mask in the alcove for $12** and lose the $60 time
medal, or **bribe Bram the Doorman $35** to look away for 6s —
after which he tells Odile which mask you wore. Five named guards
hold the room with live countdowns: Odile names her own mask in
3.0s, Bram salutes ushers and turns in 5.0s, Ines the Violinist
owns the mask on your face and knows it in 3.8s, Widow Anselma's
mourning ends in 8.0s, and Tomas the Lamplighter's lamp frays
your mask in 6.0s. Twelve guard kinds play differently — the
Conductor catches a wrong step on his downbeat, the Inspector
checks the Captain's seal twice, the Patron names a challenged
mask to the whole row. Six priced tools each carry a loss: spare
mask $12 (7s swap, lose the time medal), borrowed programme $14
(one challenge waved off, the next doubled), powder puff $18
(fray +5s, dust marks your route), bribed usher $35 (looks away
6s, then tells), champagne tray $41 (crowd parts, a spill ends
the disguise), master key $63 (side door, but the bell names the
room). Detection peaking at 70–99% is a near miss; finishing
under 70% is *never noticed* and earns the third medal, and every
level ends in a debrief: where she looked for you is where your
last mask was. A headless bot searching wear/swap/bribe per
guarded gap finishes **all 160 levels never noticed**, spends
$6,863 across the campaign and never peaks above 68% — measured,
not claimed.

Play: WASD or arrows move, Shift hurry, 1–4 swap mask in an
alcove, Q bribe, R retry, T next level. Serve the folder and open
`game/index.html` in a desktop browser; no network, no build.
Verify counts, mask rules and the bot campaign with
`node tools/verify.mjs`; re-render the screenshots with
`python3 tools/render-screenshots.py`.
