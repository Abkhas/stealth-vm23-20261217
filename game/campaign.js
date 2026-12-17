// Campaign data for THE CAPTAIN KNOWS YOUR FACE.
// 40 opera rooms x 4 acts = 160 levels. Every headline count in the
// README and on the screenshots is summed from this file by
// tools/verify.mjs, never typed twice.

export const ACTS = [
  { name: "Act I · Overture", fray: 14, recognize: 4.5, lamp: 0.7,
    note: "masks fray slowly, owners are slow to know you" },
  { name: "Act II · Aria", fray: 11, recognize: 3.8, lamp: 0.9,
    note: "brighter lamps, quicker eyes" },
  { name: "Act III · Intermission", fray: 9, recognize: 3.2, lamp: 1.1,
    note: "the crowd thins, every face is checked" },
  { name: "Act IV · Finale", fray: 7, recognize: 2.6, lamp: 1.35,
    note: "full house lights, masks tear in seconds" },
];

export const WINGS = [
  "Gilded Foyer", "Velvet Stairs", "Orchestra Pit", "Box Corridor",
  "Costume Vault", "Champagne Gallery", "Organ Loft", "Stage Wings",
  "Mirror Salon", "Captain's Landing",
];

const ROOM_WORDS = [
  "Curtain", "Balcony", "Candelabra", "Programme", "Libretto",
  "Chandelier", "Footlight", "Prompt", "Encore", "Aria",
  "Overture", "Intermezzo", "Cadenza", "Recitative", "Finale",
  "Proscenium", "Mezzanine", "Gallery", "Parterre", "Loge",
  "Foyer", "Atrium", "Rotunda", "Colonnade", "Arcade",
  "Vestibule", "Antechamber", "Greenroom", "Wardrobe", "Prop",
  "Rigging", "Flytower", "Orchestra", "Choir", "Soloist",
  "Duet", "Quartet", "Crescendo", "Diminuendo", "Silence",
];

// Twelve guard kinds. `salutes` is the mask that walks past them;
// `ownerOf` is the mask whose real owner they are (they recognise
// their own face fastest of all).
export const GUARD_KINDS = [
  { kind: "Usher", salutes: "Usher", ownerOf: "Usher", cone: 150, turn: 0.9,
    trait: "checks programmes, salutes fellow ushers" },
  { kind: "Violinist", salutes: "Violinist", ownerOf: "Violinist", cone: 130, turn: 1.2,
    trait: "never looks up from the score, unless you wear her face" },
  { kind: "Widow", salutes: "Widow", ownerOf: "Widow", cone: 140, turn: 1.0,
    trait: "mourners pass unquestioned, impostors do not" },
  { kind: "Captain", salutes: "Captain", ownerOf: "Captain", cone: 190, turn: 0.5,
    trait: "Captain Odile Marchand knows every face in her house" },
  { kind: "Doorman", salutes: "Usher", ownerOf: null, cone: 160, turn: 0.8,
    trait: "opens doors for ushers, stops everyone else" },
  { kind: "Cellist", salutes: "Violinist", ownerOf: null, cone: 125, turn: 1.3,
    trait: "nods to the strings section, stares at strangers" },
  { kind: "Chaperone", salutes: "Widow", ownerOf: null, cone: 145, turn: 0.9,
    trait: "escorts widows, questions the unescorted" },
  { kind: "Lieutenant", salutes: "Captain", ownerOf: null, cone: 175, turn: 0.6,
    trait: "salutes the Captain's mask, challenges all others" },
  { kind: "Lamplighter", salutes: "Usher", ownerOf: null, cone: 155, turn: 0.7,
    trait: "his lamp frays masks twice as fast" },
  { kind: "Conductor", salutes: "Violinist", ownerOf: null, cone: 165, turn: 0.8,
    trait: "counts beats; a wrong step lands on his downbeat" },
  { kind: "Patron", salutes: "Widow", ownerOf: null, cone: 120, turn: 1.4,
    trait: "gossips; a challenged mask is named to the whole row" },
  { kind: "Inspector", salutes: "Captain", ownerOf: null, cone: 185, turn: 0.55,
    trait: "checks the Captain's seal, then checks it again" },
];

export const MASKS = [
  { mask: "Usher", colour: "#c0392b", frayNote: "opens doors, fools Doormen and Lamplighters" },
  { mask: "Violinist", colour: "#7d3c98", frayNote: "fools Cellists and the Conductor" },
  { mask: "Widow", colour: "#2e4053", frayNote: "fools Chaperones and Patrons" },
  { mask: "Captain", colour: "#b7950b", frayNote: "fools Lieutenants and Inspectors, enrages Odile" },
];

// Six priced tools; every one carries a loss, not just a price.
export const TOOLS = [
  { name: "spare mask", price: 12, loss: "swap takes 7s in an alcove, lose the $60 time medal" },
  { name: "bribed usher", price: 35, loss: "he looks away 6s, then tells the Captain your mask" },
  { name: "powder puff", price: 18, loss: "repairs fray 5s, white dust marks your route" },
  { name: "borrowed programme", price: 14, loss: "one challenge waved off, the next is doubled" },
  { name: "champagne tray", price: 41, loss: "crowd parts 5s, a spill ends the disguise" },
  { name: "master key", price: 63, loss: "side door opens, the door bell names the room" },
];

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// One level: a chain of guarded gaps between alcoves. Each gap is
// held by one guard kind under one lamp; the bot and the player both
// solve gap by gap, choosing mask, swap, bribe or wait.
export function buildCampaign() {
  const levels = [];
  for (let room = 0; room < 40; room++) {
    for (let act = 0; act < 4; act++) {
      const rnd = seeded(1700 + room * 97 + act * 131);
      const gapCount = 3 + Math.floor(rnd() * 4) + (act === 3 ? 1 : 0);
      const gaps = [];
      let prevKind = null;
      for (let g = 0; g < gapCount; g++) {
        // Rooms have a house uniform: consecutive gaps often salute
        // the same mask, so a good disguise carries you through.
        let kind = GUARD_KINDS[Math.floor(rnd() * GUARD_KINDS.length)];
        if (prevKind && rnd() < 0.55) {
          const same = GUARD_KINDS.filter(k => k.salutes === prevKind.salutes);
          kind = same[Math.floor(rnd() * same.length)];
        }
        prevKind = kind;
        gaps.push({
          guard: kind.kind,
          salutes: kind.salutes,
          ownerPresent: kind.ownerOf !== null && rnd() < 0.45,
          lamp: 0.6 + rnd() * 0.9,
          crowd: Math.floor(rnd() * 5),
          seconds: 3 + Math.floor(rnd() * 4),
        });
      }
      const guards = 4 + Math.floor(rnd() * 5) + act;
      levels.push({
        id: room * 4 + act + 1,
        room: `${ROOM_WORDS[room]} Room`,
        wing: WINGS[Math.floor(room / 4)],
        act,
        gaps,
        guards,
        hides: 6 + Math.floor(rnd() * 9),
        jewel: 240 + Math.floor(rnd() * 37) * 20,
        purse: 80 + Math.floor(rnd() * 9) * 14,
      });
    }
  }
  return levels;
}

export function campaignTotals(levels = buildCampaign()) {
  return {
    levels: levels.length,
    rooms: 40,
    acts: ACTS.length,
    wings: WINGS.length,
    medals: levels.length * 3,
    guardKinds: GUARD_KINDS.length,
    shifts: levels.reduce((a, l) => a + l.guards, 0),
    hides: levels.reduce((a, l) => a + l.hides, 0),
    jewels: levels.reduce((a, l) => a + l.jewel, 0),
    tools: TOOLS.length,
    masks: MASKS.length,
  };
}
