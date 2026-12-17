// Named guards for the cover room and the playable scene. Each has
// a live countdown the player reads before moving: a turn, a wake,
// a recognition, a fray. Names are the game's own.

export const COVER_GUARDS = [
  { name: "Captain Odile Marchand", kind: "Captain", state: "recognises her own mask",
    countdown: 3.0, unit: "s to name you", x: 0.62, y: 0.30, facing: 2.6 },
  { name: "Bram the Doorman", kind: "Doorman", state: "salutes ushers",
    countdown: 5.0, unit: "s to his turn", x: 0.30, y: 0.24, facing: 0.6 },
  { name: "Ines the Violinist", kind: "Violinist", state: "owner of your mask",
    countdown: 3.8, unit: "s to know her face", x: 0.44, y: 0.58, facing: -0.7 },
  { name: "Widow Anselma", kind: "Widow", state: "watching the row",
    countdown: 8.0, unit: "s of mourning left", x: 0.74, y: 0.62, facing: 3.4 },
  { name: "Tomas the Lamplighter", kind: "Lamplighter", state: "lamp frays masks x2",
    countdown: 6.0, unit: "s till your mask tears", x: 0.20, y: 0.66, facing: 0.2 },
];

export const COVER = {
  level: 97,
  room: "Mirror Salon · Act III · Intermission",
  jewel: 500,
  purse: 118,
  detection: 86,
  mask: "Captain",
  frayLeft: 6.0,
  options: [
    { n: 1, move: "Walk past Odile in her own mask, 4s",
      price: "she names you in 3.0s — lose the $500 jewel" },
    { n: 2, move: "Swap to the Widow mask in the alcove, 7s",
      price: "spare mask $12, lose the $60 time medal" },
    { n: 3, move: "Bribe Bram to look away, 6s",
      price: "$35, then he tells Odile which mask you wore" },
  ],
};
