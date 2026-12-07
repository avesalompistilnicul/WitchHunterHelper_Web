// Game data: choices, setup steps, round phases and rule summaries.
// Each `ref` points into the bundled rulebook: PDF page (1-based) and the exact text to highlight.

export const ref = (page, quote) => ({ page, quote });

// ---------- Choices ----------

export const ASPECTS = {
  crimsonVow: {
    name: "Crimson Vow",
    style: "Take damage to strengthen effects; many cards are stronger if you took damage this turn.",
    ref: ref(29, "The Crimson Vow Aspect gains bonuses from taking"),
  },
  silentTactician: {
    name: "Silent Tactician",
    style: "Discard cards to gain bonuses.",
    ref: ref(29, "The Silent Tactician Aspect asks you to discard cards"),
  },
  alchemicalBulwark: {
    name: "Alchemical Bulwark",
    style: "Build up Brew tokens on the Brew card; many cards scale with your Brew Count.",
    ref: ref(29, "When playing with the Alchemical Bulwark, during setup"),
  },
  arcaneVeil: {
    name: "Arcane Veil",
    style: "Place Coins and other tokens on enemies; bonuses when enemies carry tokens.",
    ref: ref(29, "The Arcane Veil Aspect centers around placing Coins"),
  },
};

export const HUNTERS = {
  kael: {
    name: "Kael", aligned: "crimsonVow",
    style: "Grows stronger when he has taken damage this round or turn.",
    ref: ref(28, "Kael gains bonuses from taking damage"),
  },
  lysa: {
    name: "Lysa", aligned: "silentTactician",
    style: "Gains bonuses from discarding cards.",
    ref: ref(28, "Lysa uses her abilities to discard cards and gain bonuses"),
  },
  serrin: {
    name: "Serrin", aligned: "alchemicalBulwark",
    style: "Spends Coins to power up his cards.",
    ref: ref(28, "Serrin likes to manipulate Coins to gain bonuses"),
  },
  aveline: {
    name: "Aveline", aligned: "arcaneVeil",
    style: "Places Cursed and other tokens on enemies for better effects.",
    ref: ref(28, "When playing as the Hunter Aveline, during setup, gather"),
  },
};

export const BOSSES = {
  mireEater: {
    name: "Mire Eater of Velen", short: "Mire Eater",
    style: "Starts with Plague Fog in play. Gains Rot on the Rot track; at the end of the track Plague Fog returns and the Mire Eater heals. Gets more activations as its health drops.",
    activation: "Advance the Rot track as cards say. At the end of the track, Plague Fog returns and the Mire Eater heals.",
    setup: "Put the Plague Fog Encounter card into play, and a Track marker by the Rot track.",
    ref: ref(30, "The Mire Eater of Velen starts with the Plague Fog"),
  },
  gravePeddler: {
    name: "The Grave Peddler", short: "Grave Peddler",
    style: "Stores Corpses on the Corpse track, then spends them for extra damage or extra Terror.",
    activation: "Move the Corpse track whenever an effect adds or spends Corpses.",
    setup: "Put a Track marker by the Corpse track.",
    ref: ref(30, "The Grave Peddler utilizes Corpses for its nefarious means"),
  },
  brideOfFrostMoon: {
    name: "Bride of the Frost Moon", short: "Frost Moon Bride",
    style: "Builds Ice on the Ice track; its effects pile up. The marker advances when the Bride Terrorizes or when certain Encounter cards come into play.",
    activation: "When the Bride Terrorizes, advance the Ice track. Ice effects are cumulative.",
    setup: "Put a Track marker by the Ice track.",
    ref: ref(30, "The Bride of the Frost Moon utilizes Ice to further its plot"),
  },
  beastOfHollowPines: {
    name: "The Beast of Hollow Pines", short: "Hollow Pines Beast",
    style: "Starts with two Beast Minions in play. Each Beast defeated moves the Rage track up; a full Rage track loses you the game.",
    activation: "Each Beast Minion you defeat raises the Rage track. Fully enraged: you lose.",
    setup: "Put the two Beast Minion cards into play, and a Track marker by the Rage track.",
    ref: ref(30, "The Beast of Hollow Pines starts with two Beasts"),
  },
  lanternWitch: {
    name: "The Lantern Witch of Crooked Marsh", short: "Lantern Witch",
    style: "Adds Fear cards to your deck as it suffers damage. Each Fear card leaves your hand when you meet the condition on it.",
    activation: "As the Lantern Witch suffers damage, Fear cards go into your deck.",
    setup: "Keep the 10 Fear cards nearby.",
    ref: ref(31, "The Lantern Witch of Crooked Marsh is a master of fear"),
  },
  skinTaker: {
    name: "The Skin Taker", short: "Skin Taker",
    style: "Starts with all Mask tokens on its dashboard. Each Villager Minion revealed gets a Mask token, if one is left.",
    activation: "Each Villager Minion revealed takes a Mask token, if any are left.",
    setup: "Put all 5 Mask tokens on the Boss Dashboard.",
    ref: ref(31, "The Skin Taker overtakes the minds of the Villagers"),
  },
};

export const SIDES = {
  normal: { title: "Normal", detail: "Front of the Boss Dashboard", color: "moss" },
  hard: { title: "Hard", detail: "Back of the Boss Dashboard", color: "blood" },
};

/** Optional difficulty modules besides the Back of the Boss (rulebook p. 33). Order matters. */
export const MODIFIERS = {
  headstart: {
    name: "Boss Headstart", short: "Headstart", icon: "rabbit",
    detail: "Reveal 1 Boss Headstart card in setup and follow it.",
    ref: ref(33, "During setup, give the Boss a headstart by shuffling and"),
  },
  eliteBasic: {
    name: "Elite Basic Encounters", short: "Elite Basic", icon: "copy-plus",
    detail: "Use the 10 Elite Basic Encounter cards instead of the regular ones.",
    ref: ref(33, "During setup, swap the regular Basic Encounter cards for"),
  },
  eliteMinions: {
    name: "Elite Minions", short: "Elite Minions", icon: "users",
    detail: "Swap in or add the Boss's 2 Elite Minions.",
    ref: ref(33, "Each Boss has 2 Elite Minions"),
  },
};
const MOD_ORDER = Object.keys(MODIFIERS);

export const TOWNS = {
  ravnbrook: { name: "Ravnbrook Village" },
  kaldvik: { name: "Kaldvik Mount" },
  hallowfen: { name: "Hallowfen" },
};

export const END_REASONS = {
  bossDefeated: { title: "Boss defeated", won: true, icon: "trophy", ref: ref(20, "To win the game, you must defeat the Boss") },
  hunterDefeated: { title: "Hunter defeated", won: false, icon: "img:claw", ref: ref(20, "Your Hunter is defeated") },
  townOverrun: { title: "Town overrun with Terror", won: false, icon: "img:skull", ref: ref(20, "The Town is overrun with Terror") },
  bossCondition: { title: "Boss loss condition", won: false, icon: "flame", ref: ref(20, "You meet the conditions of any additional loss condi") },
};

// ---------- Config helpers ----------

export function defaultConfig() {
  return {
    hunter: "kael", aspect: "crimsonVow", boss: "mireEater", side: "normal",
    modifiers: [], town: "ravnbrook", potions: false, deckbuilding: false,
  };
}

/** Fill in anything missing or unknown in a saved config. */
export function cleanConfig(c) {
  const d = defaultConfig();
  if (!c || typeof c !== "object") return d;
  return {
    hunter: HUNTERS[c.hunter] ? c.hunter : d.hunter,
    aspect: ASPECTS[c.aspect] ? c.aspect : d.aspect,
    boss: BOSSES[c.boss] ? c.boss : d.boss,
    side: SIDES[c.side] ? c.side : d.side,
    modifiers: sortMods((Array.isArray(c.modifiers) ? c.modifiers : []).filter((m) => MODIFIERS[m])),
    town: TOWNS[c.town] ? c.town : d.town,
    potions: !!c.potions,
    deckbuilding: !!c.deckbuilding,
  };
}

export const sortMods = (mods) => [...new Set(mods)].sort((a, b) => MOD_ORDER.indexOf(a) - MOD_ORDER.indexOf(b));
export const hasMod = (c, m) => c.modifiers.includes(m);

/** The difficulty this game was played at: Boss, side and modules. Used to group results. */
export const challengeKey = (c) => [c.boss, c.side, ...sortMods(c.modifiers)].join("|");
export const modifiersText = (c) =>
  c.modifiers.length ? sortMods(c.modifiers).map((m) => MODIFIERS[m].short).join(" + ") : "No modifiers";
export const challengeTitle = (c) => `${BOSSES[c.boss].short} · ${SIDES[c.side].title}`;

export function chips(c) {
  const list = [
    [HUNTERS[c.hunter].name, "frost"],
    [ASPECTS[c.aspect].name, "frost"],
    [BOSSES[c.boss].short, "bone"],
    [SIDES[c.side].title, SIDES[c.side].color],
    ...sortMods(c.modifiers).map((m) => [MODIFIERS[m].short, "lantern"]),
    [TOWNS[c.town].name, "ash"],
  ];
  if (c.potions) list.push(["Potions", "moss"]);
  if (c.deckbuilding) list.push(["Deckbuilding", "moss"]);
  return list;
}

// ---------- Steps ----------

export const ACTORS = {
  hunter: { label: "Hunter", icon: "sword" },
  enemy: { label: "Enemy", icon: "flame" },
  table: { label: "Table", icon: "grid-3x3" },
};

/** title and detail may be strings or functions of the config. */
function step(id, actor, title, detail, r, opts = {}) {
  return { id, actor, title, detail, ref: r, when: opts.when || (() => true), reminder: !!opts.reminder };
}
export const stepTitle = (s, c) => (typeof s.title === "function" ? s.title(c) : s.title);
export const stepDetail = (s, c) => (typeof s.detail === "function" ? s.detail(c) : s.detail);
export const groupSteps = (g, c) => g.steps.filter((s) => s.when(c));

// Setup, rulebook pp. 8–9, adapted to the chosen Hunter, Aspect, Boss, side and modules.
export const SETUP_GROUPS = [
  {
    id: "character", title: "Create your character", short: "Character", subtitle: "Hunter, Aspect and your draw deck",
    icon: "sword", ref: ref(8, "I: CREATE YOUR CHARACTER"),
    steps: [
      step("s.hunter", "hunter", (c) => `Take ${HUNTERS[c.hunter].name}'s dashboard`,
        (c) => "Place the Hunter Dashboard in front of you" +
          (c.potions ? ", reverse side up for the Potions Module," : "") +
          ` and gather ${HUNTERS[c.hunter].name}'s 10 Hunter cards.`,
        ref(8, "Choose a Witch Hunter and place the corresponding")),
      step("s.aspect", "hunter", (c) => `Gather the ${ASPECTS[c.aspect].name} cards`,
        (c) => `Take the 10 ${ASPECTS[c.aspect].name} Aspect cards.`,
        ref(8, "Choose an Aspect and gather the 10 associated Aspect")),
      step("s.deck", "hunter", "Shuffle your draw deck",
        "Shuffle the 10 Hunter cards and 10 Aspect cards together. Place the deck face down to the left of your dashboard.",
        ref(8, "Shuffle your 10 Hunter cards and Aspect cards")),
      step("s.cursed", "hunter", "Cursed tokens nearby",
        "Aveline: put the 3 Cursed tokens in the general supply.",
        ref(28, "gather the 3 Cursed Tokens and place them nearby"), { when: (c) => c.hunter === "aveline" }),
      step("s.brew", "hunter", "Brew card and Brew tokens",
        "Alchemical Bulwark: put the Brew card under your dashboard and the 5 Brew tokens in a nearby supply.",
        ref(29, "place the Brew Card under your Hunter Dashboard"), { when: (c) => c.aspect === "alchemicalBulwark" }),
      step("s.potions", "hunter", "Potion stacks",
        "Separate the Potion tokens by color, shuffle each color and place the 3 stacks on the matching spots of your dashboard.",
        ref(32, "Take all Potion tokens and separate them by color"), { when: (c) => c.potions }),
      step("s.market", "table", "Build the Market",
        "Shuffle the 30 cards of the three Aspects you didn't choose into the Market deck. Reveal 4 cards next to it: that's the Market.",
        ref(36, "Gather all cards from the Aspects that were not chosen"), { when: (c) => c.deckbuilding }),
      step("s.hand", "hunter", "Draw 5 cards", "This is your starting hand.",
        ref(8, "Draw 5 cards from your draw pile to form your")),
    ],
  },
  {
    id: "enemy", title: "Set up the enemy", short: "Enemy", subtitle: "Boss Dashboard and Encounter deck",
    icon: "flame", ref: ref(9, "II: SET UP THE ENEMY"),
    steps: [
      step("e.boss", "enemy", (c) => BOSSES[c.boss].name,
        (c) => "Set the Boss Dashboard above your Hunter Dashboard" +
          (c.side === "hard" ? ", flipped to its back (hard) side," : ", front side up,") +
          " and gather its 10 Boss Encounter cards.",
        ref(9, "Choose a Boss to fight and set its Boss Dashboard")),
      step("e.back", "enemy", "Back of the Boss",
        "Hard side: make sure the Boss Dashboard shows its reverse side.",
        ref(33, "Flip the Boss Dashboard to its reverse side"), { when: (c) => c.side === "hard" }),
      step("e.elite.minions", "enemy", "Elite Minions",
        "Take the Boss's 2 Elite Minions. Swap any of them for their regular Minion counterparts, or simply add them to the Boss cards.",
        ref(33, "Each Boss has 2 Elite Minions"), { when: (c) => hasMod(c, "eliteMinions") }),
      step("e.deck", "enemy", "Build the Encounter deck",
        (c) => hasMod(c, "eliteBasic")
          ? "Shuffle the 10 Elite Basic Encounter cards (not the regular ones) with the Boss Encounter cards. Place the deck face down to the right of the Boss Dashboard."
          : "Shuffle the 10 Basic Encounter cards with the 10 Boss Encounter cards. Place the deck face down to the right of the Boss Dashboard.",
        ref(9, "Gather the 10 Basic Encounter cards and shuffle")),
      step("e.tokens", "enemy", "Boss tokens and track", (c) => BOSSES[c.boss].setup,
        ref(9, "Gather any additional tokens and/or the Track")),
      step("e.headstart", "enemy", "Boss Headstart",
        "Shuffle the 5 Boss Headstart cards and reveal 1. Follow the top and bottom sections of the card.",
        ref(33, "During setup, give the Boss a headstart by shuffling and"), { when: (c) => hasMod(c, "headstart") }),
    ],
  },
  {
    id: "town", title: "Set up the town", short: "Town", subtitle: "Town card and supply",
    icon: "house", ref: ref(9, "III: SET UP THE TOWN"),
    steps: [
      step("t.town", "table", (c) => TOWNS[c.town].name,
        "Place the Town card under the Boss Dashboard, side A face up. Put a Track marker nearby if the Town needs one.",
        ref(9, "Choose a Town to fight in for the game")),
      step("t.supply", "table", "Supply", "Put all Damage, Terror and Coin tokens in a supply nearby.",
        ref(9, "Gather all Damage, Terror and Coin tokens")),
    ],
  },
];

export const setupSteps = (c) => SETUP_GROUPS.flatMap((g) => groupSteps(g, c));

// One Round: the Hunter Phase then the Enemy Phase (rulebook pp. 20–27, round order p. 40).
export const ROUND_REF = ref(20, "Each round consists of 2 phases");

const REACTION_TEXT =
  "In the Enemy Phase you can play only Reaction cards, when their condition is met: pay the cost as usual, resolve, discard. Reaction/Attack counts as an Attack card, Reaction/Defense as a Defense card. A Warden Minion still blocks Reaction damage to the Boss. Attack, Ability and Attachment cards: Hunter Phase only.";

export const PHASES = [
  {
    id: "hunter", title: "Hunter turn", subtitle: "Hunter Phase · play cards and take actions in any order",
    icon: "sword", enemy: false, ref: ref(20, "During your Hunter’s turn, you will be playing cards"),
    steps: [
      step("h.play", "hunter", "Play cards",
        "Pay each card by discarding cards from hand equal to its cost (top left). Discarded cards don't trigger. Resolve every effect in printed order. No limit on cards played.",
        ref(11, "To play a card from hand, discard a number")),
      step("h.actions", "hunter", "Use dashboard actions",
        "Take any actions on your Hunter Dashboard and other cards in play. Many can be used only once per turn.",
        ref(21, "Many of these actions will specify")),
      step("h.potions", "hunter", "Potions",
        "Completed a Potion task? Take the top Potion of that color. Spend Potions any time during your turn, then shuffle them back into their stack.",
        ref(32, "Any time you complete any of the tasks, gain the top Potion"), { when: (c) => c.potions }),
      step("h.order", "hunter", "Any order",
        "Play cards and use dashboard actions in any order, mixing them as you like. The steps in the app are a checklist, not a sequence.",
        ref(20, "You may play cards and take actions in any order."), { reminder: true }),
      step("h.coins", "hunter", "Coins",
        "Hold at most 3 Coins. Spend up to 3 Coins on an effect that deals damage or removes Terror: +1 per Coin.",
        ref(17, "Additionally, up to 3 Coins can be spent on any effect"), { reminder: true }),
      step("h.warden", "hunter", "Warden Minions first",
        "A Minion with Warden must be defeated before you can damage the Boss, Reaction cards included.",
        ref(15, "If a Minion card has the word Warden"), { reminder: true }),
      step("h.end", "hunter", "End of your turn",
        "Resolve any \"end of your turn\" effects, such as Permanent cards that hurt you. You choose the order.",
        ref(22, "Any effects that trigger at the “end of your turn” trigger as")),
    ],
  },
  {
    id: "endHunter", title: "End of Hunter Phase", subtitle: "Hunter Phase · refill your hand",
    icon: "layers", enemy: false, ref: ref(23, "After you have finished playing cards and taking actions"),
    steps: [
      step("x.market", "hunter", "Take a Market card",
        "Add 1 Market card to your hand and refill the Market. Once per round you may spend a Coin to replace the whole Market first.",
        ref(36, "each Hunter will add 1 card from the Market"), { when: (c) => c.deckbuilding }),
      step("x.discard", "hunter", "Keep or discard", "Keep any cards left in hand for next round, or discard them.",
        ref(23, "Any cards left in your hand at this point may be")),
      step("x.draw", "hunter", "Draw up to hand size",
        "Draw back up to 5 (or more if an effect says so). Deck empty? Add 1 Terror to the Town, then shuffle your discard into a new deck.",
        ref(23, "You then will draw back up to")),
      step("x.brew", "hunter", "Brew Count at 5?",
        "5 Brew tokens on the Brew card at the end of the Hunter Phase: remove them all and start again from 0.",
        ref(29, "If you have 5 Brew tokens on your Brew card at the end of the Hunter"), { when: (c) => c.aspect === "alchemicalBulwark" }),
      step("x.effects", "hunter", "\"Hunter Phase ends\" effects",
        "Apply anything that triggers when the Hunter Phase ends. You choose the order.",
        ref(23, "Finally, check if any game effects trigger")),
    ],
  },
  {
    id: "terror", title: "Add Terror", subtitle: "Enemy Phase · step 1",
    icon: "img:skull", enemy: true, ref: ref(24, "The enemy phase consists of three parts"),
    steps: [
      step("t.start", "enemy", "Start of Enemy Phase effects",
        "Resolve any \"start of the enemy phase\" effects first. You choose the order.",
        ref(24, "Any effects that trigger at the “start of the enemy phase”")),
      step("t.terror", "enemy", "Add Terror to the Town",
        "Add Terror equal to the value in the top right of the Town card. Terror at or over the Town's limit: you lose at once.",
        ref(24, "add a number of Terror tokens to the Town card equal")),
    ],
  },
  {
    id: "boss", title: "Boss activation", subtitle: "Enemy Phase · step 2",
    icon: "flame", enemy: true, ref: ref(24, "During this step, the Boss will take actions against the"),
    steps: [
      step("b.start", "enemy", "Start of Boss Activation effects",
        "Resolve \"At the Start of Boss Activation\" effects from the Boss Dashboard or Permanent cards.",
        ref(24, "To start this step, first resolve any “At the Start of Boss")),
      step("b.reveal", "enemy", "Reveal Encounter cards",
        "For each activation (usually one per round) reveal the top Encounter card and resolve it. Deck empty? Shuffle the Encounter discard into a new deck, no Terror added.",
        ref(25, "For each boss activation, the top card of the Encounter deck is revealed")),
      step("b.resolve", "enemy", "Instant or Permanent card",
        "A: damage and Terror icons in the top corners. B: the card's effect; a Permanent card stays and takes its Terror tokens. C: black-box effects (Draw Another, Search for a Minion, Add 1 to Boss Track, Activate a Minion, Heal 2).",
        ref(25, "If the Encounter card is either an Instant or Permanent"), { reminder: true }),
      step("b.attacks", "enemy", "The Boss Attacks",
        "Damage equals the Boss's base Attack plus any bonuses in play. \"The Boss & all Minions Attack\": the Boss first, then every Minion.",
        ref(13, "The Boss Attacks - This written effect will result in"), { reminder: true }),
      step("b.minion", "enemy", "Minion card",
        "A revealed Minion goes next to the Town card and activates in the next step.",
        ref(26, "If the Encounter card is a Minion card, it is placed next to"), { reminder: true }),
      step("b.boss", "enemy", (c) => BOSSES[c.boss].short, (c) => BOSSES[c.boss].activation,
        ref(30, "BOSSES"), { reminder: true }),
      step("b.reaction", "hunter", "Reaction cards only", REACTION_TEXT,
        ref(12, "Reaction cards have a condition for when they can be"), { reminder: true }),
      step("b.end", "enemy", "End of Boss Activation effects",
        "After all activations, resolve \"At the End of Boss Activation\" effects.",
        ref(26, "After all necessary activations are complete, resolve any")),
    ],
  },
  {
    id: "minions", title: "Minion activation", subtitle: "Enemy Phase · step 3",
    icon: "users", enemy: true, ref: ref(26, "After the Boss activates and any End of Activation effects"),
    steps: [
      step("m.attack", "enemy", "Minions attack",
        "Each Minion in play, in the order you choose: deals its Attack in damage to you and adds its Terror to the Town.",
        ref(27, "When a Minion activates, it attacks your Hunter")),
      step("m.card", "enemy", "Minion card", "What the icons and text on a Minion card mean.",
        ref(14, "When a Minion card is revealed, it is placed next to the"), { reminder: true }),
      step("m.isAttack", "enemy", "Minion damage is an Attack",
        "Unlike the corner icons on Encounter cards, Minion damage counts as an Attack, so it triggers effects that require an attack.",
        ref(27, "The damage dealt in this step is considered an Attack"), { reminder: true }),
      step("m.reaction", "hunter", "Reaction cards only", REACTION_TEXT,
        ref(12, "Reaction cards have a condition for when they can be"), { reminder: true }),
      step("m.abilities", "enemy", "Other Minion abilities", "Resolve any other written Minion effects.",
        ref(27, "Some Minions also have additional written effects")),
      step("m.round", "table", "End of Round effects", "Resolve any End of Round effects. Then a new round begins.",
        ref(40, "Resolve any End of Round effects")),
    ],
  },
];

// ---------- Rules reminder ----------

const item = (id, title, text, r, applies) => ({ id, title, text, ref: r, applies: applies || (() => true) });

export const POTION_ITEM = item("potions", "Potions Module",
  "Each Potion color is paired with a task on the reverse of your dashboard. Complete a task: gain the top Potion of that color. Spend it any time during your turn, then shuffle it back into its stack. None left: no Potion. Effects include: defeat up to 2 Minions; look at 3 Encounter cards and reorder them; discard X cards to deal X damage; gain up to 3 Coins; +3 damage on a damage effect; discard X cards then draw 2X.",
  ref(32, "Each color of Potion is paired with a printed task"));

export const DECKBUILDING_ITEMS = [
  item("db.setup", "Deckbuilding: the Market",
    "The unused Aspects' cards form the Market deck; 4 are face up as the Market.",
    ref(36, "Gather all cards from the Aspects that were not chosen")),
  item("db.acquire", "Deckbuilding: acquiring",
    "At the end of the Hunter Phase, before drawing, add 1 Market card to your hand and refill the Market. Once per round you may spend a Coin to replace the whole Market. Added cards can't be removed.",
    ref(36, "At the end of the Hunter phase (after all Hunters have")),
];

const CORE_SECTIONS = [
  { id: "win", title: "Winning and losing", icon: "trophy", items: [
    item("w.win", "You win", "As soon as the damage on the Boss Dashboard meets or exceeds the Boss's health.",
      ref(20, "To win the game, you must defeat the Boss")),
    item("w.hunter", "You lose: Hunter defeated", "Damage on your Hunter Dashboard meets or exceeds your Hunter's health.",
      ref(20, "Your Hunter is defeated")),
    item("w.town", "You lose: Town overrun", "Terror on the Town card meets or exceeds its printed maximum.",
      ref(20, "The Town is overrun with Terror")),
    item("w.boss", "You lose: Boss condition", "Any extra loss condition on the Boss Dashboard is met.",
      ref(20, "You meet the conditions of any additional loss condi")),
  ] },
  { id: "round", title: "Round order", icon: "refresh-cw", items: [
    item("r.order", "Each round",
      "Hunter Phase (your turn, then end of phase), then Enemy Phase (add Terror, Boss activation, Minion activation). Repeat until you win or lose.",
      ref(20, "Each round consists of 2 phases")),
    item("r.end", "Refill your hand", "At the end of the Hunter Phase, keep or discard what's left in hand, then draw up to 5.",
      ref(23, "Any cards left in your hand at this point may be")),
  ] },
  { id: "cards", title: "Your cards", icon: "copy", items: [
    item("c.pay", "Paying for cards",
      "Discard cards from hand equal to the cost in the top left. Cards discarded this way don't trigger their effect.",
      ref(11, "To play a card from hand, discard a number")),
    item("c.resolve", "Resolving effects", "Resolve every effect in printed order. If you can't do it all, do as much as you can.",
      ref(11, "When playing a card, you must resolve all effects printed")),
    item("c.attack", "Attack cards",
      "Usually one target; you can't split damage unless the card says so. Excess damage after a kill is lost.",
      ref(11, "Attack cards are your primary way of dealing damage")),
    item("c.ability", "Ability cards", "Resolve, then discard at once. Lasting effects end with the round.",
      ref(12, "Ability cards can have various effects")),
    item("c.reaction", "Reaction cards",
      "Played when their condition is met, usually in the Enemy Phase. Reaction/Attack counts as an Attack; Reaction/Defense counts as a Defense card.",
      ref(12, "Reaction cards have a condition for when they can be")),
    item("c.attach", "Attachment cards", "Stay under your Hunter Dashboard and work whenever their text applies.",
      ref(12, "Attachment cards have ongoing effects")),
  ] },
  { id: "dmg", title: "Damage, Terror and Coins", icon: "img:claw", items: [
    item("d.damage", "Damage",
      "Damage tokens go on the character hit. Health reached: defeated. \"Take damage\" can't be prevented, isn't an Attack and doesn't count as being dealt damage.",
      ref(10, "When a card or effect instructs you to “take damage,”")),
    item("d.heal", "Healing", "Remove that many damage tokens from the character.",
      ref(10, "To heal, remove damage tokens equal to the value stated")),
    item("d.terror", "Terror", "Town Terror at its limit: you lose. Removed Terror can be split among any cards with Terror on them.",
      ref(10, "When you play a card allowing you to remove Terror")),
    item("d.coins", "Coins",
      "Hold at most 3. Spend up to 3 per effect that deals damage or removes Terror, +1 each. The limit applies to each effect separately.",
      ref(17, "You may hold at most 3 Coins at any time")),
    item("d.tokens", "Tokens", "Effects about tokens never count damage tokens. A token worth 5 counts as 5 tokens.",
      ref(17, "Any effect that interacts with tokens does not include")),
    item("d.reshuffle", "Reshuffling",
      "Your deck empty: add 1 Terror to the Town, then shuffle your discard. The Encounter deck reshuffles with no Terror.",
      ref(18, "When you shuffle your draw deck of Player cards in this")),
  ] },
  { id: "enc", title: "Encounter cards", icon: "layers", items: [
    item("e.instant", "Instant", "Apply the corner damage and Terror (not an Attack), resolve the text, then discard.",
      ref(13, "Instant cards are resolved immediately and discarded")),
    item("e.terrorizes", "The Boss Terrorizes", "No extra effect: apply the corner values and any black-box effect.",
      ref(13, "The Boss Terrorizes - This written effect has no")),
    item("e.attacks", "The Boss Attacks",
      "Boss deals its base Attack plus bonuses from Permanent cards, the dashboard or the Town; also apply printed Terror.",
      ref(13, "The Boss Attacks - This written effect will result in")),
    item("e.permanent", "Permanent",
      "Goes next to the Town with Terror tokens equal to its value. Corner values apply only when revealed. Stays active until all its Terror is removed.",
      ref(14, "When a Permanent card is revealed from the Encounter")),
    item("e.minion", "Minion",
      "Goes next to the Town and activates in Minion activation until defeated. Warden Minions must die before the Boss can be damaged.",
      ref(14, "When a Minion card is revealed, it is placed next to the")),
    item("e.extra", "Black-box effects",
      "Only when revealed. Draw Another; Search for a Minion (reveal until one, put it in play, shuffle the rest back; else take one from the discard); Add 1 to Boss Track; Activate a Minion; Heal 2 (the Boss).",
      ref(15, "Some Enemy Encounter cards")),
  ] },
  { id: "town", title: "The Town", icon: "house", items: [
    item("t.town", "Town card",
      "Starts on its front side with active effects. Meet its flip condition to flip it: weaker effects, but more Terror each round and a more desperate Boss.",
      ref(17, "The Town card begins on its front (night) side")),
  ] },
  { id: "keys", title: "Keywords", icon: "key-round", items: [
    item("k.attack", "Attack",
      "Hunter or Boss damage is an Attack only if the card or effect says \"attack\". Minion activations are always Attacks.",
      ref(19, "Attack - Many effects in the game may trigger from an")),
    item("k.discard", "Discard", "Discards go on top of your discard pile. It's open information, kept in order.",
      ref(19, "Discard - Discarded cards are placed on the top of your")),
    item("k.draw", "Draw", "Deck empty mid-draw: add 1 Terror, shuffle the discard, keep drawing.",
      ref(19, "Draw - Draw (X) cards from your draw deck")),
    item("k.reveal", "Reveal", "Look at the top cards; any not played or discarded go back on top in the same order.",
      ref(19, "Reveal - Look at the top (X) cards from your draw deck")),
  ] },
  { id: "modules", title: "Modules and variants", icon: "sliders-horizontal", items: [
    item("mod.list", "Difficulty modules",
      "Mix and match: Back of the Boss, Boss Headstart cards, Elite Basic Encounter cards, Elite Minion cards.",
      ref(33, "There are 4 optional difficulty modules")),
    POTION_ITEM,
    ...DECKBUILDING_ITEMS,
  ] },
];

const CLARIFICATIONS = [
  item("cl.oiled", "Oiled Blade (Kael)", "While active, every Attack card also draws a card and removes a Terror.",
    ref(37, "Oiled Blade - Every attack card you play"), (c) => c.hunter === "kael"),
  item("cl.predator", "Predator Instinct (Kael)", "Every attack this turn deals +3 damage and can remove 1 Terror.",
    ref(37, "Predator Instinct - Every attack you play"), (c) => c.hunter === "kael"),
  item("cl.twin", "Twin Steel (Kael)", "Its damage can go to 1 or 2 enemies.",
    ref(37, "Twin Steel - This card can deal its damage"), (c) => c.hunter === "kael"),
  item("cl.blink", "Twin Blink Slash (Lysa)", "Damage to 1 or 2 enemies, split as you like.",
    ref(37, "Twin Blink Slash - This card can deal its damage"), (c) => c.hunter === "lysa"),
  item("cl.serrin", "Serrin's Coin cards",
    "Aether Shield, Explosive Formula, Potion Surge and Volcaric Slash: the Coin spent to unlock the effect doesn't count toward the 3-Coin limit.",
    ref(37, "Aether Shield - Spending a Coin for this card"), (c) => c.hunter === "serrin"),
  item("cl.purging", "Purging Circle (Aveline)", "Each 2-damage instance can hit a different enemy.",
    ref(38, "Purging Circle - Each instance of 2 damage"), (c) => c.hunter === "aveline"),
  item("cl.runic", "Runic Counter (Aveline)", "All its damage goes to one enemy.",
    ref(38, "Runic Counter - The damage dealt must all"), (c) => c.hunter === "aveline"),
  item("cl.gambit", "Crimson Gambit (Crimson Vow)",
    "Triggers only if 1 or both top cards of your deck are Attacks; Reaction/Attack cards don't count.",
    ref(38, "Crimson Gambit - This card lets you gamble"), (c) => c.aspect === "crimsonVow"),
  item("cl.advance", "Relentless Advance (Crimson Vow)", "Replay a card you already played this turn without paying its cost.",
    ref(38, "Relentless Advance - This card lets you"), (c) => c.aspect === "crimsonVow"),
  item("cl.vantage", "Vantage Point (Silent Tactician)",
    "1st discard each turn: draw a card. 2nd discard each turn: Boss attack damage -1.",
    ref(38, "Vantage Point - This card gives an advantage"), (c) => c.aspect === "silentTactician"),
  item("cl.oriole", "Golden Oriole Draught (Alchemical Bulwark)",
    "Put the cards you look at on top and/or bottom of the Encounter deck, in any order.",
    ref(38, "Golden Oriole Draught - The cards you look at"), (c) => c.aspect === "alchemicalBulwark"),
  item("cl.moondust", "Moondust Flask (Alchemical Bulwark)", "Prevents damage from any source, even \"take damage\".",
    ref(38, "Moondust Flask - This card can prevent damage"), (c) => c.aspect === "alchemicalBulwark"),
  item("cl.veil", "Arcane Veil token cards",
    "Crescent Invocation, Curseweavers Reflection, Ethereal Sundering, Mirage Warp, Siphon the Marked and Veilflare Bolt never count damage tokens. Siphon the Marked: each 2 damage can hit a different enemy, but all tokens come from one enemy.",
    ref(39, "Siphon the Marked - This card’s effect does not"), (c) => c.aspect === "arcaneVeil"),
];

/** Hunter, Aspect, Boss and modules of the current game. */
function yourGame(c) {
  const items = [
    item("g.hunter", HUNTERS[c.hunter].name, HUNTERS[c.hunter].style, HUNTERS[c.hunter].ref),
    item("g.aspect", ASPECTS[c.aspect].name, ASPECTS[c.aspect].style, ASPECTS[c.aspect].ref),
    item("g.boss", BOSSES[c.boss].name, BOSSES[c.boss].style, BOSSES[c.boss].ref),
  ];
  if (c.side === "hard") {
    items.push(item("g.back", "Back of the Boss", "The Boss Dashboard is flipped to its reverse side.",
      ref(33, "Flip the Boss Dashboard to its reverse side")));
  }
  for (const m of sortMods(c.modifiers)) items.push(item(`g.${m}`, MODIFIERS[m].name, MODIFIERS[m].detail, MODIFIERS[m].ref));
  if (c.potions) items.push(POTION_ITEM);
  if (c.deckbuilding) items.push(...DECKBUILDING_ITEMS);
  return { id: "game", title: "This hunt", icon: "crosshair", items };
}

export function ruleSections(config) {
  const list = [...CORE_SECTIONS];
  if (config) {
    list.unshift(yourGame(config));
    list.push({ id: "clar", title: "Card clarifications", icon: "text-search", items: CLARIFICATIONS.filter((i) => i.applies(config)) });
  } else {
    list.push({ id: "clar", title: "Card clarifications", icon: "text-search", items: CLARIFICATIONS });
  }
  return list.filter((s) => s.items.length);
}

/** Every rule reference in the app, for checking that each quote is found in the PDF. */
export function allRefs() {
  const refs = [ROUND_REF];
  const add = (o) => o && o.ref && refs.push(o.ref);
  [HUNTERS, ASPECTS, BOSSES, MODIFIERS, END_REASONS].forEach((t) => Object.values(t).forEach(add));
  SETUP_GROUPS.forEach((g) => { add(g); g.steps.forEach(add); });
  PHASES.forEach((p) => { add(p); p.steps.forEach(add); });
  CORE_SECTIONS.concat([{ items: CLARIFICATIONS }]).forEach((s) => s.items.forEach(add));
  Object.values(VIEW_REFS).forEach((r) => refs.push(r));
  return refs;
}

// References used only by screens (wizard sections, card explainers).
export const VIEW_REFS = {
  hunter: ref(8, "Choose a Witch Hunter and place the corresponding"),
  aspect: ref(29, "All aspects can be played with any Hunter"),
  boss: ref(9, "Choose a Boss to fight and set its Boss Dashboard"),
  side: ref(33, "Flip the Boss Dashboard to its reverse side"),
  modifiers: ref(33, "There are 4 optional difficulty modules"),
  town: ref(9, "Choose a Town to fight in for the game"),
  modes: ref(32, "ALTERNATE MODES OF PLAY"),
  potions: ref(32, "When playing with the Potions Module, the player has"),
  deckbuilding: ref(36, "You can add some of the player cards not being used into"),
  result: ref(20, "To win the game, you must defeat the Boss"),
  roundOrder: ref(40, "ROUND ORDER"),
  encA: ref(25, "Check the top corners of the card for any Terror"),
  encB: ref(25, "Resolve any active effects on the card"),
  encC: ref(25, "If the card has any Additional Encounter Card Effects"),
  minA: ref(15, "When a Minion card activates, it will deal damage to your"),
  minB: ref(15, "Minion card has the word Warden, that Minion must be"),
  minC: ref(15, "effects are applied only when"),
};
