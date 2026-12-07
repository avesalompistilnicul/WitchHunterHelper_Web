// Witch Hunter: Hunter's Companion. Hash-routed single page app, no build step.
import {
  HUNTERS, ASPECTS, BOSSES, SIDES, MODIFIERS, TOWNS, END_REASONS, PHASES, SETUP_GROUPS, ACTORS, ROUND_REF, VIEW_REFS,
  chips, modifiersText, challengeTitle, challengeKey, sortMods, groupSteps, stepTitle, stepDetail, ruleSections, cleanConfig,
} from "./data.js";
import * as store from "./store.js";
import { ICONS } from "./icons.js";
import { mountViewer, pdfUrl } from "./rulebook.js";

const { state } = store;
const $app = document.getElementById("app");
const $modals = document.getElementById("modals");

// ---------- Small helpers ----------

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** A Lucide icon, or "img:name" for a game icon cropped from the rulebook (tinted with currentColor). */
function icon(name, cls = "") {
  if (name.startsWith("img:")) return `<span class="gicon gicon-${name.slice(4)} ${cls}" aria-hidden="true"></span>`;
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
}

const help = (ref, tint = "frost") =>
  `<button class="help tint-${tint}" data-act="ref" data-page="${ref.page}" data-quote="${esc(ref.quote)}" aria-label="Show in rulebook" title="Show in rulebook">${icon("circle-help")}</button>`;

const chipRow = (c) => `<div class="chips">${chips(c).map(([t, col]) => `<span class="chip tint-${col}">${esc(t)}</span>`).join("")}</div>`;

function sectionHeader(title, subtitle, ref) {
  return `<div class="section-header">
    <div class="section-title-row"><h2>${esc(title)}</h2>${ref ? help(ref) : ""}</div>
    ${subtitle ? `<p class="section-sub">${esc(subtitle)}</p>` : ""}
    <div class="section-rule"></div>
  </div>`;
}

function proceed(title, note, ic, tint, act, extra = "") {
  return `<button class="proceed tint-bg-${tint}" data-act="${act}" ${extra}>
    ${icon(ic, "lg")}
    <span class="proceed-text"><strong>${esc(title)}</strong><small>${esc(note)}</small></span>
    ${icon("chevron-right")}
  </button>`;
}

function banner(img, title, sub = "", cls = "") {
  return `<div class="banner ${cls}" style="background-image:url('assets/art/${img}.jpg')">
    <div class="banner-text"><h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ""}</div>
  </div>`;
}

function progressBar(count, index, doneColor = "lantern") {
  return `<div class="progress-steps">${Array.from({ length: count }, (_, i) =>
    `<span class="${i < index ? `on-${doneColor}` : i === index ? "on-lantern" : ""}"></span>`).join("")}</div>`;
}

const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const won = (r) => END_REASONS[r.reason].won;

// ---------- Routing ----------

const ROUTES = ["", "new", "log", "setup", "tracker", "rules", "records"];
const ui = {
  wizard: null, // { mode, step, config, reason, rounds }
  setupPage: null,
  rulesQuery: "",
  rulesOpen: new Set(["game", "win", "round"]),
  grouping: "challenge",
  returnTo: "",
  menuOpen: false,
};

function route() {
  const r = location.hash.replace(/^#\/?/, "").split("?")[0];
  return ROUTES.includes(r) ? r : "";
}

function go(r) {
  const target = `#/${r}`;
  if (location.hash === target) render();
  else location.hash = target;
}

window.addEventListener("hashchange", () => {
  closeAllModals(false);
  ui.menuOpen = false;
  render(true);
});

// ---------- Top bar ----------

function topBar(title, { back = "", actions = "" } = {}) {
  return `<header class="topbar">
    <div class="topbar-inner">
      ${back !== null ? `<a class="icon-btn" href="#/${back}" aria-label="Back">${icon("chevron-left")}</a>` : "<span></span>"}
      <h1 class="topbar-title">${esc(title)}</h1>
      <div class="topbar-actions">${actions}</div>
    </div>
  </header>`;
}

// ---------- Home ----------

function homeView() {
  const n = state.records.length;
  const w = state.records.filter(won).length;
  const recSub = n === 0 ? "Track wins by Boss, side, modifiers, Hunter and Aspect" : `${plural(n, "hunt")} · ${w} won · ${n - w} lost`;
  const h = state.hunt;
  return `<div class="page home">
    <div class="home-art">
      <div class="cover"><img src="assets/art/cover.jpg" alt="Witch Hunter box art"><span>HUNTER'S COMPANION</span></div>
    </div>
    <div class="home-tiles">
      <button class="tile tile-blood" data-act="newHunt">${icon("circle-plus", "lg")}
        <span><strong>NEW HUNT</strong><small>Hunter, Aspect, Boss, side and modifiers</small></span>${icon("chevron-right")}</button>
      ${h ? `<a class="tile tile-continue" href="#/${h.setupFinished ? "tracker" : "setup"}">
        <span class="continue-head">${icon("circle-play", "lg")}<strong>CONTINUE HUNT</strong>${icon("chevron-right")}</span>
        <span class="continue-status">${icon("flag")} ${esc(h.setupFinished ? `Round ${h.turn.round} · ${PHASES[h.turn.phaseIndex].title}` : "Setting up")}</span>
        ${chipRow(h.config)}
      </a>` : ""}
      <a class="tile tile-dark stroke-moss" href="#/log">${icon("square-pen", "lg")}
        <span><strong>LOG A HUNT</strong><small>Record a hunt you played without the tracker</small></span>${icon("chevron-right")}</a>
      <a class="tile tile-dark stroke-frost" href="#/rules">${icon("book-open", "lg")}
        <span><strong>RULES REMINDER</strong><small>Round order, cards, encounters, keywords</small></span>${icon("chevron-right")}</a>
      <a class="tile tile-dark stroke-lantern" href="#/records">${icon("trophy", "lg")}
        <span><strong>VICTORIES &amp; DEFEATS</strong><small>${esc(recSub)}</small></span>${icon("chevron-right")}</a>
      <p class="fine">Unofficial fan-made helper. The rulebook and its art belong to their creators; the rulebook is a free download. Your hunts are saved in this browser only.</p>
    </div>
  </div>`;
}

// ---------- New Hunt / Log a Hunt wizard ----------

const STAGES = {
  hunter: { title: "Choose your Hunter", short: "Hunter" },
  aspect: { title: "Choose an Aspect", short: "Aspect" },
  boss: { title: "Choose the Boss", short: "Boss" },
  side: { title: "Boss side", short: "Side" },
  modifiers: { title: "Difficulty modifiers", short: "Modifiers" },
  town: { title: "Choose the Town", short: "Town" },
  modes: { title: "Modes", short: "Modes" },
  result: { title: "How did it end?", short: "Result" },
};

function wizardFor(mode) {
  if (!ui.wizard || ui.wizard.mode !== mode) {
    ui.wizard = { mode, step: 0, config: cleanConfig(state.lastConfig), reason: null, rounds: 0, forward: true };
  }
  return ui.wizard;
}
const stagesOf = (wz) => Object.keys(STAGES).filter((s) => wz.mode === "log" || s !== "result");

function wizardView(mode) {
  const wz = wizardFor(mode);
  const stages = stagesOf(wz);
  const stage = stages[wz.step];
  const c = wz.config;
  const isLast = wz.step === stages.length - 1;

  let footer = "";
  const backBtn = wz.step > 0
    ? `<button class="back-btn" data-act="wzBack" aria-label="Back to ${esc(STAGES[stages[wz.step - 1]].short)}">${icon("chevron-left")}<small>${esc(STAGES[stages[wz.step - 1]].short)}</small></button>`
    : "";
  if (!isLast) {
    footer = proceed(`NEXT: ${STAGES[stages[wz.step + 1]].short.toUpperCase()}`, currentChoice(stage, c), "circle-arrow-right", "fog", "wzNext");
  } else if (mode === "new") {
    footer = proceed("BEGIN SETUP", `${HUNTERS[c.hunter].name} vs ${BOSSES[c.boss].short} · ${SIDES[c.side].title} · ${modifiersText(c)}`, "crosshair", "blood", "wzStart");
  } else {
    const r = wz.reason && END_REASONS[wz.reason];
    footer = proceed("LOG THIS HUNT", r ? `${r.won ? "Victory" : "Defeat"} · ${r.title}` : "Pick a victory or a defeat first.",
      r && !r.won ? "img:claw" : "trophy", r ? (r.won ? "moss" : "blood") : "ash", "wzLog", r ? "" : "disabled");
  }

  return `${topBar(mode === "log" ? "Log a Hunt" : "New Hunt", { back: "" })}
  <div class="page narrow with-footer">
    ${banner("forest", "Choose your hunt", "", "banner-sm")}
    <div class="wizard-progress">
      ${progressBar(stages.length, wz.step)}
      <p class="label">STEP ${wz.step + 1} OF ${stages.length} · ${esc(STAGES[stage].short.toUpperCase())}</p>
    </div>
    <div class="stage ${wz.forward ? "in-right" : "in-left"}">${stageContent(stage, wz)}</div>
  </div>
  <footer class="footer-bar"><div class="footer-inner">${backBtn}${footer}</div></footer>`;
}

function currentChoice(stage, c) {
  switch (stage) {
    case "hunter": return `${HUNTERS[c.hunter].name} chosen`;
    case "aspect": return `${ASPECTS[c.aspect].name} chosen`;
    case "boss": return `${BOSSES[c.boss].short} chosen`;
    case "side": return `${SIDES[c.side].title} side`;
    case "modifiers": return modifiersText(c);
    case "town": return TOWNS[c.town].name;
    default: return "";
  }
}

function recordText(boss) {
  const games = state.records.filter((r) => r.config.boss === boss);
  if (!games.length) return "";
  const w = games.filter(won).length;
  return `${w}W ${games.length - w}L`;
}

function infoLine(text, ref) {
  return `<div class="info-line"><p>${esc(text)}</p>${help(ref)}</div>`;
}

function grid(table, selected, act, note) {
  return `<div class="choice-grid">${Object.entries(table).map(([id, v]) =>
    `<button class="choice-card ${id === selected ? "on" : ""}" data-act="${act}" data-id="${id}" aria-pressed="${id === selected}">
      <strong>${esc(v.name)}</strong><small>${esc(note(id, v)) || "&nbsp;"}</small></button>`).join("")}</div>`;
}

function choiceRow(label, on, tint, act, id, trailing = "") {
  return `<button class="choice-row tint-${tint} ${on ? "on" : ""}" data-act="${act}" data-id="${id}" aria-pressed="${on}">
    ${icon(on ? "circle-dot" : "circle")}<span>${esc(label)}</span>${trailing ? `<em>${esc(trailing)}</em>` : ""}</button>`;
}

function toggleRow(title, detail, ic, ref, on, act, id) {
  return `<div class="toggle-row ${on ? "on" : ""}">
    <button data-act="${act}" data-id="${id}" aria-pressed="${on}">
      ${icon(on ? "square-check" : "square", "check")}${icon(ic, "accent")}
      <span class="txt"><strong>${esc(title)}</strong><small>${esc(detail)}</small></span>
    </button>${help(ref)}</div>`;
}

function summaryPanel(c) {
  return `<div class="panel tint-lantern summary">
    <p class="label">YOUR HUNT</p>
    <p class="serif strong">${esc(`${HUNTERS[c.hunter].name} (${ASPECTS[c.aspect].name}) vs ${BOSSES[c.boss].name}, ${SIDES[c.side].title.toLowerCase()} side`)}</p>
    ${chipRow(c)}
  </div>`;
}

function stageContent(stage, wz) {
  const c = wz.config;
  switch (stage) {
    case "hunter":
      return sectionHeader("Hunter", "", VIEW_REFS.hunter) +
        grid(HUNTERS, c.hunter, "pickHunter", (id, v) => `Aligned: ${ASPECTS[v.aligned].name}`) +
        infoLine(HUNTERS[c.hunter].style, HUNTERS[c.hunter].ref);
    case "aspect":
      return sectionHeader("Aspect", "", VIEW_REFS.aspect) +
        grid(ASPECTS, c.aspect, "pickAspect", (id) => (id === HUNTERS[c.hunter].aligned ? `Aligned with ${HUNTERS[c.hunter].name}` : "")) +
        infoLine(ASPECTS[c.aspect].style, ASPECTS[c.aspect].ref);
    case "boss":
      return sectionHeader("Boss", "", VIEW_REFS.boss) +
        `<div class="stack">${Object.entries(BOSSES).map(([id, b]) => choiceRow(b.name, c.boss === id, "blood", "pickBoss", id, recordText(id))).join("")}</div>` +
        infoLine(BOSSES[c.boss].style, BOSSES[c.boss].ref);
    case "side":
      return sectionHeader("Boss side", "", VIEW_REFS.side) +
        `<div class="side-row">${Object.entries(SIDES).map(([id, s]) =>
          `<button class="side-btn tint-${s.color} ${c.side === id ? "on" : ""}" data-act="pickSide" data-id="${id}" aria-pressed="${c.side === id}">
            <strong>${s.title.toUpperCase()}</strong><small>${esc(s.detail)}</small></button>`).join("")}</div>`;
    case "modifiers": {
      const t = store.tally(c);
      const played = t.wins + t.losses;
      return sectionHeader("Difficulty modifiers", "", VIEW_REFS.modifiers) +
        `<div class="stack">${Object.entries(MODIFIERS).map(([id, m]) =>
          toggleRow(m.name, m.detail, m.icon, m.ref, c.modifiers.includes(id), "toggleMod", id)).join("")}</div>
        <div class="panel tint-lantern record-line">
          ${icon("trophy", "accent")}
          <span><span class="label">THIS CHALLENGE</span><strong>${esc(`${challengeTitle(c)} · ${modifiersText(c)}`)}</strong></span>
          <b class="${played ? "" : "muted"}">${played ? `${t.wins}W ${t.losses}L` : "Not played yet"}</b>
        </div>`;
    }
    case "town":
      return sectionHeader("Town", "", VIEW_REFS.town) +
        `<div class="stack">${Object.entries(TOWNS).map(([id, t]) => choiceRow(t.name, c.town === id, "frost", "pickTown", id)).join("")}</div>`;
    case "modes":
      return sectionHeader("Modes", "", VIEW_REFS.modes) +
        `<div class="stack">
          ${toggleRow("Potions Module", "Optional tasks on the back of your dashboard earn Potion tokens.", "flask-conical", VIEW_REFS.potions, c.potions, "toggleMode", "potions")}
          ${toggleRow("Deckbuilding variant", "Add a Market card to your hand every round.", "store", VIEW_REFS.deckbuilding, c.deckbuilding, "toggleMode", "deckbuilding")}
        </div>` + summaryPanel(c);
    case "result":
      return sectionHeader("Victory or defeat", "", VIEW_REFS.result) +
        `<div class="stack">${Object.keys(END_REASONS).map((id) => reasonRow(id, wz.reason === id, "pickReason")).join("")}</div>
        <div class="panel tint-ash rounds-row">
          <span><span class="label">ROUNDS PLAYED</span><strong class="${wz.rounds ? "" : "muted"}">${wz.rounds || "Not tracked"}</strong></span>
          <span class="stepper">
            <button data-act="rounds" data-d="-1" aria-label="Fewer rounds" ${wz.rounds <= 0 ? "disabled" : ""}>−</button>
            <button data-act="rounds" data-d="1" aria-label="More rounds" ${wz.rounds >= 40 ? "disabled" : ""}>+</button>
          </span>
        </div>` + summaryPanel(c);
  }
  return "";
}

function reasonRow(id, on, act) {
  const r = END_REASONS[id];
  return `<div class="reason-row tint-${r.won ? "moss" : "blood"} ${on ? "on" : ""}">
    <button data-act="${act}" data-id="${id}">
      ${icon(r.icon, "lg")}
      <span class="txt"><small class="label">${r.won ? "VICTORY" : "DEFEAT"}</small><strong>${esc(r.title)}</strong></span>
      ${on ? icon("circle-check") : ""}
    </button>${help(r.ref)}</div>`;
}

// ---------- Setup checklist ----------

function stepRow(s, c, done, act) {
  const tint = s.actor === "enemy" ? "blood" : s.actor === "table" ? "ash" : "frost";
  const a = ACTORS[s.actor];
  return `<div class="step ${s.actor === "enemy" ? "enemy" : `panel tint-${s.reminder ? "ash" : tint}`} ${done && !s.reminder ? "done" : ""}">
    <button class="step-main" ${s.reminder ? "disabled" : `data-act="${act}" data-id="${s.id}" aria-pressed="${done}"`}>
      <span class="step-check">${icon(s.reminder ? "info" : done ? "circle-check" : "circle")}</span>
      <span class="step-body">
        <span class="badges"><span class="actor actor-${s.actor}">${icon(a.icon)}${a.label.toUpperCase()}</span>${s.reminder ? `<span class="reminder-tag">REMINDER</span>` : ""}</span>
        <strong>${esc(stepTitle(s, c))}</strong>
        <span class="detail">${esc(stepDetail(s, c))}</span>
      </span>
    </button>
    ${help(s.ref, s.actor === "enemy" ? "blood" : "frost")}
  </div>`;
}

const checkAllBtn = (allDone, act) =>
  `<button class="check-all" data-act="${act}">${icon(allDone ? "list-x" : "check-check")}${allDone ? "Uncheck all" : "Check all"}</button>`;

function stepsLeftPanel(n) {
  return `<div class="panel tint-ash steps-left">${icon("list-checks", "lg tint-frost")}
    <span><strong>${n} STEP${n === 1 ? "" : "S"} TO CHECK</strong><small>Check them all to move on.</small></span></div>`;
}

function setupView() {
  const h = state.hunt;
  const groups = SETUP_GROUPS.filter((g) => groupSteps(g, h.config).length);
  if (ui.setupPage == null) {
    const first = groups.findIndex((g) => store.setupLeftIn(g) > 0);
    ui.setupPage = first < 0 ? 0 : first;
  }
  const index = Math.min(ui.setupPage, groups.length - 1);
  const g = groups[index];
  const steps = groupSteps(g, h.config);
  const left = store.setupLeftIn(g);

  let action;
  if (left > 0) action = stepsLeftPanel(left);
  else if (index < groups.length - 1) action = proceed(groups[index + 1].title.toUpperCase(), `${g.title} done.`, "circle-arrow-right", "fog", "setupNext");
  else action = proceed("BEGIN THE HUNT", "Round 1 starts with your Hunter turn.", "sword", "blood", "beginHunt");
  const back = index > 0
    ? `<button class="back-btn" data-act="setupBack" aria-label="Back to ${esc(groups[index - 1].title)}">${icon("chevron-left")}<small>${esc(groups[index - 1].short)}</small></button>`
    : "";

  return `${topBar("Setup", { back: "", actions: `<a class="icon-btn" href="#/rules" data-from="setup" aria-label="Rules reminder" title="Rules reminder">${icon("book-open")}</a>` })}
  <div class="page narrow with-footer">
    ${banner("frost", "SETUP", "", "banner-sm")}
    ${chipRow(h.config)}
    <div class="wizard-progress">
      ${progressBar(groups.length, index, "moss")}
      <p class="label">STEP ${index + 1} OF ${groups.length} · ${esc(g.title.toUpperCase())}</p>
    </div>
    <div class="stage in-right">
      <div class="header-with-action">${sectionHeader(g.title, g.subtitle, g.ref)}</div>
      <div class="check-all-row">${checkAllBtn(left === 0, "setupAll")}</div>
      <div class="stack">${steps.map((s) => stepRow(s, h.config, store.isSetupDone(s), "toggleSetup")).join("")}</div>
    </div>
  </div>
  <footer class="footer-bar"><div class="footer-inner">${back}${action}</div></footer>`;
}

// ---------- Turn tracker ----------

const REMINDER_SHORT = {
  "b.resolve": "Encounter cards", "b.attacks": "Boss attacks", "b.minion": "Minions",
  "b.reaction": "Reaction cards", "m.reaction": "Reaction cards", "m.card": "Minion card icons", "m.isAttack": "Minion damage",
};
const shortTitle = (s, c) => REMINDER_SHORT[s.id] || stepTitle(s, c);

function trackerView() {
  const h = state.hunt;
  const c = h.config;
  const t = h.turn;
  const phase = PHASES[t.phaseIndex];
  const all = groupSteps(phase, c);
  const reminders = all.filter((s) => s.reminder);
  const steps = all.filter((s) => !s.reminder);
  const left = store.remaining(phase);
  const roundSteps = PHASES.flatMap((p) => groupSteps(p, c)).filter((s) => !s.reminder);
  const doneCount = roundSteps.filter((s) => store.isDone(s)).length;
  const enemy = phase.enemy;

  const phaseBar = PHASES.map((p, i) => {
    const current = i === t.phaseIndex;
    const done = store.remaining(p) === 0;
    const reachable = current || store.canReach(i);
    return `<button class="phase-pill ${current ? "current" : done ? "done" : ""}" data-act="phase" data-i="${i}" ${reachable ? "" : "disabled"} ${current ? 'aria-current="step"' : ""}>
      ${icon(done && !current ? "circle-check" : p.icon)}<span>${esc(p.title)}</span></button>`;
  }).join("");

  let action;
  if (left > 0) action = stepsLeftPanel(left);
  else if (t.phaseIndex < PHASES.length - 1) {
    const next = PHASES[t.phaseIndex + 1];
    action = proceed(`ON TO ${next.title.toUpperCase()}`, t.phaseIndex === 1 ? "The Enemy Phase begins." : "All steps done.",
      next.icon, next.enemy ? "blood" : "fog", "nextPhase");
  } else {
    action = proceed(`START ROUND ${t.round + 1}`, "Back to your Hunter turn.", "circle-arrow-right", "fog", "nextRound");
  }
  const back = t.phaseIndex > 0 ? `<button class="back-btn slim" data-act="prevPhase" aria-label="Previous phase">${icon("chevron-left")}</button>` : "";

  const menu = `<div class="menu-wrap">
    <button class="icon-btn" data-act="menu" aria-haspopup="true" aria-expanded="${ui.menuOpen}" aria-label="More" title="More">${icon("ellipsis")}</button>
    ${ui.menuOpen ? `<div class="menu" role="menu">
      <a role="menuitem" href="#/setup">${icon("clipboard-list")}Setup checklist</a>
      <button role="menuitem" data-act="prevRound" ${t.round === 1 ? "disabled" : ""}>${icon("chevron-left")}Previous round</button>
    </div>` : ""}
  </div>`;

  return `${topBar("Turn Tracker", { back: "", actions: `<a class="icon-btn" href="#/rules" data-from="tracker" aria-label="Rules reminder" title="Rules reminder">${icon("book-open")}</a>${menu}` })}
  <div class="page tracker">
    <aside class="tracker-side">
      <section class="round-panel">
        <div class="round-head">
          <div><h2>ROUND ${t.round}</h2><p class="${enemy ? "tint-blood-text" : "tint-frost-text"}">${enemy ? "Enemy Phase" : "Hunter Phase"}</p></div>
          ${help(ROUND_REF)}
        </div>
        ${chipRow(c)}
        <div class="bar"><span style="width:${(doneCount / Math.max(roundSteps.length, 1)) * 100}%"></span></div>
        <p class="small muted">${doneCount} of ${roundSteps.length} steps done this round</p>
        <button class="end-hunt" data-act="endHunt">END THE HUNT</button>
      </section>
      <nav class="phase-bar" aria-label="Phases">${phaseBar}</nav>
    </aside>
    <div class="tracker-main">
      <div class="stage in-right" id="phase-top">
        ${sectionHeader(phase.title, phase.subtitle, phase.ref)}
        ${reminders.length ? `<button class="reminders-btn" data-act="reminders">
          <span class="bang">!</span>
          <span class="rb-text"><strong>${phase.id === "boss" ? "Activation reminders" : "Reminders"}</strong>
          <small>${esc(reminders.map((s) => shortTitle(s, c)).join(", "))}</small></span>
          <span class="count">${reminders.length}</span>${icon("chevron-right")}
        </button>` : ""}
        <div class="check-all-row">${checkAllBtn(left === 0, "phaseAll")}</div>
        <div class="stack">${steps.map((s) => stepRow(s, c, store.isDone(s), "toggleStep")).join("")}</div>
        <div class="tracker-footer">${back}${action}</div>
      </div>
    </div>
  </div>`;
}

// ---------- Reminders sheet ----------

const REMINDER_ICONS = {
  "b.attacks": "img:claw", "b.minion": "users", "b.boss": "flame", "h.order": "arrow-left-right", "h.coins": "coins",
  "h.warden": "shield", "b.reaction": "hand", "m.reaction": "hand", "m.isAttack": "img:claw",
};
const FILTERS = {
  all: { label: "All", has: () => true },
  card: { label: "Instant / Permanent", has: (s) => s.id === "b.resolve" },
  minion: { label: "Minion", has: (s) => s.id === "b.minion" },
  boss: { label: "Boss", has: (s) => s.id === "b.attacks" || s.id === "b.boss" },
};

function remindersBody(phase, filter) {
  const c = state.hunt.config;
  const steps = groupSteps(phase, c).filter((s) => s.reminder);
  const isBoss = phase.id === "boss";
  const shown = steps.filter(FILTERS[isBoss ? filter : "all"].has);
  return `${isBoss ? `<p class="small muted">${esc(`${BOSSES[c.boss].name}, ${SIDES[c.side].title.toLowerCase()}`)}</p>
    <div class="segmented" role="tablist">${Object.entries(FILTERS).map(([id, f]) =>
      `<button role="tab" aria-selected="${filter === id}" class="${filter === id ? "on" : ""}" data-act="remFilter" data-id="${id}">${esc(f.label)}</button>`).join("")}</div>` : ""}
    <div class="stack">${shown.map((s) => {
      if (s.id === "b.resolve") return encounterCard(s);
      if (s.id === "m.card") return minionCard(s);
      const boss = s.id === "b.boss";
      return `<div class="rcard ${boss ? "enemy" : "panel tint-ash"}">
        <div class="rcard-head"><span class="rcard-icon ${s.actor === "hunter" ? "bg-frost" : "bg-blood"}">${icon(REMINDER_ICONS[s.id] || "info")}</span>
        <strong>${esc(boss ? `${BOSSES[c.boss].short} · Boss track` : stepTitle(s, c))}</strong>${help(boss ? BOSSES[c.boss].ref : s.ref, boss ? "blood" : "frost")}</div>
        <p>${esc(stepDetail(s, c))}</p></div>`;
    }).join("")}</div>`;
}

const letter = (l) => `<span class="letter">${l}</span>`;
const whenTag = (text, tint) => `<span class="when tint-${tint}">${text}</span>`;

function encounterCard(s) {
  const part = (l, title, when, tint, body, ref) => `<div class="part">${letter(l)}
    <div class="part-body"><p class="part-title"><strong>${title}</strong>${whenTag(when, tint)}</p>${body}</div>${help(ref)}</div>`;
  return `<div class="rcard panel tint-ash">
    <div class="rcard-head"><span class="rcard-icon bg-blood">${icon("copy")}</span>
      <span><strong>${esc(s.title)}</strong><small>Resolve in order: A, then B, then C</small></span>${help(s.ref)}</div>
    <div class="diagram">
      <div class="enc-card" role="img" aria-label="Encounter card: A, the top corner icons. B, the title and written effect. C, the black box at the bottom.">
        <span class="enc-type">INSTANT</span>
        <span class="enc-corner left">${icon("img:claw")}<b>2</b></span>
        <span class="enc-corner right">${icon("img:skull")}<b>1</b></span>
        <span class="enc-emblem">${icon("img:emblem")}</span>
        <span class="enc-title">THE BOSS<br>TERRORIZES!<small>Written effect of the card</small></span>
        <span class="enc-box">DRAW ANOTHER ❯❯</span>
        <span class="ring circle" style="left:-1px;top:1px"></span><span class="ring circle" style="right:-1px;top:1px"></span>
        <span class="ring pill" style="left:-8px;right:-8px;top:116px;height:84px"></span>
        <span class="ring pill" style="left:12px;right:12px;bottom:14px;height:44px"></span>
        <span class="letter" style="left:-14px;top:-10px">A</span><span class="letter" style="right:-14px;top:-10px">A</span>
        <span class="letter" style="right:-26px;top:146px">B</span><span class="letter" style="left:-8px;bottom:24px">C</span>
      </div>
    </div>
    ${part("A", "Corner icons", "ON REVEAL ONLY", "gold",
      `<p class="icon-line">${icon("img:claw")}<span>Damage to your Hunter</span></p><p class="icon-line">${icon("img:skull")}<span>Terror to the Town</span></p><p>Not an Attack, so attack effects don't trigger.</p>`, VIEW_REFS.encA)}
    ${part("B", "Written effect", "PERMANENT: STAYS", "pink",
      `<p><b>Instant:</b> resolve it, then discard.<br><b>Permanent:</b> place it by the Town with its Terror tokens. Its effect lasts until the last token is removed.</p>`, VIEW_REFS.encB)}
    ${part("C", "Black box ❯❯", "ON REVEAL ONLY", "gold", `<p>Extra effects after <b class="gold">B</b>.</p>`, VIEW_REFS.encC)}
  </div>`;
}

function minionCard(s) {
  const part = (l, title, when, tint, body, ref) => `<div class="part">${letter(l)}
    <div class="part-body"><p class="part-title"><strong>${title}</strong>${whenTag(when, tint)}</p>${body}</div>${help(ref)}</div>`;
  const badge = (img, html) => `<p class="badge-line"><img src="assets/icons/${img}.png" alt=""><span>${html}</span></p>`;
  return `<div class="rcard panel tint-ash">
    <div class="rcard-head"><span class="rcard-icon bg-blood">${icon("users")}</span>
      <span><strong>Minion card</strong><small>Stays by the Town until defeated</small></span>${help(s.ref)}</div>
    <div class="diagram">
      <div class="min-card" role="img" aria-label="Minion card: A, the Attack, Health and Terror icons at the bottom. B, the name and keyword. C, the black box.">
        <img src="assets/art/minion-card.jpg" alt="">
        <span class="ring pill" style="left:17%;width:66%;top:50%;height:12%"></span>
        <span class="ring pill" style="left:6%;width:88%;top:63.1%;height:7.8%"></span>
        <span class="ring pill" style="left:6%;width:88%;top:71.75%;height:12.5%"></span>
        <span class="letter" style="left:85%;top:56%">B</span>
        <span class="letter" style="left:4%;top:66.6%">C</span>
        <span class="letter" style="left:97%;top:78%">A</span>
      </div>
    </div>
    ${part("A", "Bottom icons", "EVERY ACTIVATION", "gold",
      badge("badge-attack", "<b>Attack:</b> damage to your Hunter. It counts as an Attack.") +
      badge("badge-terror", "<b>Terror:</b> added to the Town.") +
      badge("badge-health", "<b>Health:</b> defeated when its Damage tokens reach this number."), VIEW_REFS.minA)}
    ${part("B", "Keyword and abilities", "WHILE IN PLAY", "pink",
      "<p><b>Warden:</b> defeat it before you can damage the Boss, Reaction cards included. Any other written ability is active while the Minion is in play.</p>", VIEW_REFS.minB)}
    ${part("C", "Black box ❯❯", "ON REVEAL ONLY", "gold", "<p>Resolve it once, when the card is revealed.</p>", VIEW_REFS.minC)}
  </div>`;
}

function openReminders() {
  const phase = store.currentPhase();
  let filter = "all";
  const m = openModal({
    title: `${phase.title} reminders`,
    cls: "sheet-large",
    body: remindersBody(phase, filter),
    right: `<button class="icon-btn" data-close aria-label="Close">${icon("x")}</button>`,
  });
  m.el.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act='remFilter']");
    if (!b) return;
    filter = b.dataset.id;
    m.setBody(remindersBody(phase, filter));
  });
}

// ---------- End of hunt ----------

function openEndHunt() {
  const h = state.hunt;
  const c = h.config;
  const m = openModal({
    title: "End the hunt",
    left: `<button class="text-btn tint-moss-light" data-close>Keep playing</button>`,
    right: `<button class="text-btn tint-blood-light" data-act="abandon" title="Ends the hunt without logging a win or a loss">Abandon hunt</button>`,
    body: `<h2 class="sheet-h">How did the hunt end?</h2>
      <p class="small muted">${esc(`${HUNTERS[c.hunter].name} (${ASPECTS[c.aspect].name}) vs ${BOSSES[c.boss].name}, ${SIDES[c.side].title.toLowerCase()} side · ${modifiersText(c)} · round ${h.turn.round}`)}</p>
      <div class="stack">${Object.keys(END_REASONS).map((id) => reasonRow(id, false, "endWith")).join("")}</div>`,
  });
  m.el.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    if (b.dataset.act === "endWith") {
      await m.close();
      store.endHunt(b.dataset.id);
      go("records");
    } else if (b.dataset.act === "abandon") {
      const ok = await confirmDialog({
        title: "Abandon this hunt?",
        message: "It won't be logged in Victories & Defeats, and the progress of this hunt is lost.",
        confirm: "Abandon, don't log it", cancel: "Keep playing", danger: true,
      });
      if (ok) {
        await m.close();
        store.abandonHunt();
        go("");
      }
    }
  });
}

// ---------- Rules reminder ----------

function rulesView() {
  const back = ui.returnTo && state.hunt ? ui.returnTo : "";
  return `${topBar("Rules", { back, actions: `<button class="icon-btn" data-act="ref" data-page="${VIEW_REFS.roundOrder.page}" data-quote="${esc(VIEW_REFS.roundOrder.quote)}" aria-label="Open the rulebook" title="Open the rulebook">${icon("file-text")}</button>` })}
  <div class="page narrow">
    ${banner("peddler", "RULES REMINDER", "Tap ? to see the rule in the rulebook", "banner-sm")}
    <label class="search">${icon("search")}<input id="rules-search" type="search" placeholder="Search rules" value="${esc(ui.rulesQuery)}" autocomplete="off" aria-label="Search rules"></label>
    <div id="rules-list">${rulesList()}</div>
  </div>`;
}

function rulesList() {
  const q = ui.rulesQuery.trim().toLowerCase();
  let sections = ruleSections(state.hunt?.config);
  if (q) {
    sections = sections
      .map((s) => ({ ...s, items: s.items.filter((i) => i.title.toLowerCase().includes(q) || i.text.toLowerCase().includes(q)) }))
      .filter((s) => s.items.length);
  }
  if (!sections.length) return `<p class="panel tint-ash empty">No rule matches “${esc(ui.rulesQuery)}”. Try another word, or open the rulebook.</p>`;
  return sections.map((s) => {
    const open = q || ui.rulesOpen.has(s.id);
    return `<section class="rules-section">
      <button class="rules-head panel tint-${s.id === "game" ? "lantern" : "frost"}" data-act="ruleSection" data-id="${s.id}" aria-expanded="${!!open}">
        ${icon(s.icon, "accent")}<strong>${esc(s.title.toUpperCase())}</strong><small>${s.items.length}</small>${icon(open ? "chevron-up" : "chevron-down")}
      </button>
      ${open ? `<div class="rules-items">${s.items.map((i) => `<div class="rule-item">
        <div><strong>${highlight(i.title, q)}</strong><p>${highlight(i.text, q)}</p></div>${help(i.ref)}</div>`).join("")}</div>` : ""}
    </section>`;
  }).join("");
}

function highlight(text, q) {
  const t = esc(text);
  if (!q) return t;
  const qe = esc(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return t.replace(new RegExp(qe, "gi"), (m) => `<mark>${m}</mark>`);
}

// ---------- Victories & Defeats ----------

const GROUPINGS = { challenge: "Challenge", boss: "Boss", hunter: "Hunter", aspect: "Aspect" };

function tallies() {
  const map = new Map();
  for (const r of state.records) {
    const c = r.config;
    const [key, title, subtitle] = {
      challenge: [challengeKey(c), challengeTitle(c), modifiersText(c)],
      boss: [c.boss, BOSSES[c.boss].name, ""],
      hunter: [c.hunter, HUNTERS[c.hunter].name, ""],
      aspect: [c.aspect, ASPECTS[c.aspect].name, ""],
    }[ui.grouping];
    if (!map.has(key)) map.set(key, { title, subtitle, wins: 0, losses: 0 });
    const t = map.get(key);
    if (won(r)) t.wins++; else t.losses++;
  }
  const rate = (t) => t.wins / (t.wins + t.losses);
  return [...map.values()].sort((a, b) => (b.wins + b.losses) - (a.wins + a.losses) || rate(b) - rate(a));
}

function recordsView() {
  const n = state.records.length;
  const w = state.records.filter(won).length;
  const stat = (v, l, col) => `<span class="stat"><b class="tint-${col}-text">${v}</b><small>${l}</small></span>`;
  let body;
  if (!n) {
    body = `<p class="panel tint-ash empty">No hunts recorded yet. End a hunt from the turn tracker as a victory or a defeat, or log one you played, and it shows up here.</p>`;
  } else {
    const ts = tallies();
    body = `<div class="segmented" role="tablist">${Object.entries(GROUPINGS).map(([id, l]) =>
      `<button role="tab" aria-selected="${ui.grouping === id}" class="${ui.grouping === id ? "on" : ""}" data-act="grouping" data-id="${id}">${l}</button>`).join("")}</div>
    <div class="tally-grid">${ts.map((t) => {
      const played = t.wins + t.losses;
      const rate = t.wins / played;
      return `<div class="panel tint-ash tally">
        <div class="tally-head"><span><strong>${esc(t.title)}</strong>${t.subtitle ? `<small>${esc(t.subtitle)}</small>` : ""}</span>
        <b>${t.wins}W&nbsp;&nbsp;${t.losses}L</b><em>${Math.round(rate * 100)}%</em></div>
        <div class="wl-bar">${t.wins ? `<span class="w" style="flex:${t.wins}"></span>` : ""}${t.losses ? `<span class="l" style="flex:${t.losses}"></span>` : ""}</div>
      </div>`;
    }).join("")}</div>
    ${ui.grouping === "boss" ? sideMatrix() : ""}
    <h2 class="list-h">HUNTS</h2>
    <div class="records">${state.records.map(recordRow).join("")}</div>`;
  }
  return `${topBar("Victories & Defeats", { back: "" })}
  <div class="page narrow">
    <div class="banner banner-stats" style="background-image:url('assets/art/blade.jpg')">
      <div class="stats-row">${stat(n, "HUNTS", "bone")}${stat(w, "WON", "moss")}${stat(n - w, "LOST", "blood")}
        ${n ? `<span class="spacer"></span>${stat(`${Math.round((w / n) * 100)}%`, "WIN RATE", "lantern")}` : ""}</div>
    </div>
    ${body}
  </div>`;
}

function sideMatrix() {
  return `<div class="panel tint-ash matrix">
    <div class="matrix-row head"><span>BOSS</span>${Object.values(SIDES).map((s) => `<span>${s.title.toUpperCase()}</span>`).join("")}</div>
    ${Object.entries(BOSSES).map(([id, b]) => `<div class="matrix-row"><span>${esc(b.short)}</span>${Object.keys(SIDES).map((side) => {
      const games = state.records.filter((r) => r.config.boss === id && r.config.side === side);
      const w = games.filter(won).length;
      return `<b class="${!games.length ? "muted" : w ? "tint-moss-text" : "tint-blood-text"}">${games.length ? `${w}–${games.length - w}` : "–"}</b>`;
    }).join("")}</div>`).join("")}
  </div>`;
}

function recordRow(r) {
  const c = r.config;
  const reason = END_REASONS[r.reason];
  const date = new Date(r.date).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  return `<div class="panel record tint-${reason.won ? "moss" : "blood"}">
    <span class="tint-${reason.won ? "moss" : "blood"}-text">${icon(reason.icon, "lg")}</span>
    <span class="record-text">
      <strong>${esc(`${HUNTERS[c.hunter].name} · ${ASPECTS[c.aspect].name}`)}</strong>
      <small>${esc(`vs ${BOSSES[c.boss].short} (${SIDES[c.side].title.toLowerCase()}) · ${modifiersText(c)}`)}</small>
      <small class="muted">${esc(`${reason.title}${r.rounds > 0 ? ` · round ${r.rounds}` : ""} · ${TOWNS[c.town].name} · ${date}`)}</small>
    </span>
    <b class="label tint-${reason.won ? "moss" : "blood"}-text">${reason.won ? "WON" : "LOST"}</b>
    <button class="icon-btn small" data-act="deleteRecord" data-id="${esc(r.id)}" aria-label="Delete this hunt" title="Delete this hunt">${icon("trash-2")}</button>
  </div>`;
}

// ---------- Modals ----------

const openModals = [];

/** A sheet on phones, a centered dialog on wider screens. */
function openModal({ title, body, left = "", right = "", cls = "" }) {
  const el = document.createElement("div");
  el.className = `modal ${cls}`;
  el.innerHTML = `<div class="modal-backdrop" data-close></div>
    <div class="modal-box" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="modal-bar"><div class="modal-left">${left}</div><h2>${esc(title)}</h2><div class="modal-right">${right}</div></div>
      <div class="modal-body"></div>
    </div>`;
  const bodyEl = el.querySelector(".modal-body");
  bodyEl.innerHTML = body;
  $modals.append(el);
  document.body.classList.add("modal-open");
  const prevFocus = document.activeElement;
  const m = {
    el, bodyEl, onClose: null,
    setBody(html) { const st = bodyEl.scrollTop; bodyEl.innerHTML = html; bodyEl.scrollTop = st; },
    /** Resolves once the sheet's history entry is gone, so navigating right after is safe. */
    close(viaHistory = true) {
      const i = openModals.indexOf(m);
      if (i < 0) return Promise.resolve();
      openModals.splice(i, 1);
      el.classList.add("closing");
      setTimeout(() => el.remove(), 160);
      if (!openModals.length) document.body.classList.remove("modal-open");
      const finish = () => { m.onClose?.(); prevFocus?.focus?.({ preventScroll: true }); };
      if (viaHistory && history.state?.modal) {
        return new Promise((res) => {
          const h = () => { window.removeEventListener("popstate", h); finish(); res(); };
          window.addEventListener("popstate", h);
          history.back();
        });
      }
      finish();
      return Promise.resolve();
    },
  };
  el.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) m.close(); });
  openModals.push(m);
  history.pushState({ modal: openModals.length }, "");
  requestAnimationFrame(() => el.querySelector(".modal-box").focus?.());
  el.querySelector(".modal-box").tabIndex = -1;
  return m;
}

function closeAllModals(viaHistory) {
  while (openModals.length) openModals[openModals.length - 1].close(viaHistory);
}

window.addEventListener("popstate", () => {
  // Back button or swipe closes the top sheet.
  const depth = history.state?.modal || 0;
  while (openModals.length > depth) openModals[openModals.length - 1].close(false);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && openModals.length) openModals[openModals.length - 1].close();
  if (e.key === "Escape" && ui.menuOpen) { ui.menuOpen = false; render(); }
});

function confirmDialog({ title, message, confirm, cancel = "Cancel", danger = false }) {
  return new Promise((resolve) => {
    let result = false;
    const m = openModal({
      title, cls: "dialog",
      body: `<p>${esc(message)}</p><div class="dialog-actions">
        <button class="btn" data-close>${esc(cancel)}</button>
        <button class="btn ${danger ? "btn-danger" : "btn-primary"}" data-act="ok">${esc(confirm)}</button></div>`,
    });
    m.onClose = () => resolve(result);
    m.el.querySelector("[data-act='ok']").addEventListener("click", () => { result = true; m.close(); });
  });
}

function openRulebook(ref) {
  let viewer = null;
  const m = openModal({
    title: "Rulebook",
    cls: "sheet-full rulebook",
    left: `<a class="text-btn small" href="${pdfUrl(ref.page)}" target="_blank" rel="noopener" title="Open the PDF in a new tab">${icon("external-link")}<span class="hide-sm">PDF</span></a>`,
    right: `<button class="icon-btn" data-zoom="0.8" aria-label="Zoom out">${icon("zoom-out")}</button>
      <button class="icon-btn" data-zoom="1.25" aria-label="Zoom in">${icon("zoom-in")}</button>
      <button class="text-btn" data-close>Done</button>`,
    body: `<div class="pdf-status" aria-live="polite"></div><div class="pdf-scroll"></div>`,
  });
  const statusEl = m.el.querySelector(".pdf-status");
  const setStatus = (kind, page) => {
    const msg = {
      searching: ["search", "frost", "Finding the rule…"],
      found: ["badge-check", "moss", `Rule highlighted on page ${page}`],
      notFound: ["triangle-alert", "blood", `Text not found. Showing page ${page}. Looking for: “${ref.quote}”`],
      missing: ["octagon-x", "blood", "The rulebook could not be loaded. Check your connection and try again."],
    }[kind];
    statusEl.className = `pdf-status tint-${msg[1]}`;
    statusEl.innerHTML = `${icon(msg[0])}<span>${esc(msg[2])}</span>`;
  };
  viewer = mountViewer(m.el.querySelector(".pdf-scroll"), ref, setStatus);
  m.onClose = () => viewer.destroy();
  m.el.addEventListener("click", (e) => {
    const z = e.target.closest("[data-zoom]");
    if (z) viewer.zoomBy(Number(z.dataset.zoom));
  });
}

// ---------- Actions ----------

const actions = {
  ref: (b) => openRulebook({ page: Number(b.dataset.page), quote: b.dataset.quote }),

  async newHunt() {
    if (state.hunt) {
      const ok = await confirmDialog({
        title: "Start a new hunt?",
        message: "The hunt in progress is not recorded. To record it, continue it and end it as a victory or a defeat.",
        confirm: "Abandon the current hunt", danger: true,
      });
      if (!ok) return;
      store.abandonHunt();
    }
    ui.wizard = null;
    go("new");
  },

  // Wizard
  wzNext() { const wz = ui.wizard; wz.forward = true; wz.step = Math.min(wz.step + 1, stagesOf(wz).length - 1); render(true); },
  wzBack() { const wz = ui.wizard; wz.forward = false; wz.step = Math.max(wz.step - 1, 0); render(true); },
  pickHunter(b) {
    const c = ui.wizard.config;
    // Keep the Aspect aligned if it was aligned with the previous Hunter.
    if (c.aspect === HUNTERS[c.hunter].aligned) c.aspect = HUNTERS[b.dataset.id].aligned;
    c.hunter = b.dataset.id;
    render();
  },
  pickAspect(b) { ui.wizard.config.aspect = b.dataset.id; render(); },
  pickBoss(b) { ui.wizard.config.boss = b.dataset.id; render(); },
  pickSide(b) { ui.wizard.config.side = b.dataset.id; render(); },
  pickTown(b) { ui.wizard.config.town = b.dataset.id; render(); },
  toggleMod(b) {
    const c = ui.wizard.config;
    const id = b.dataset.id;
    c.modifiers = sortMods(c.modifiers.includes(id) ? c.modifiers.filter((m) => m !== id) : [...c.modifiers, id]);
    render();
  },
  toggleMode(b) { const c = ui.wizard.config; c[b.dataset.id] = !c[b.dataset.id]; render(); },
  pickReason(b) { ui.wizard.reason = b.dataset.id; render(); },
  rounds(b) { const wz = ui.wizard; wz.rounds = Math.min(Math.max(wz.rounds + Number(b.dataset.d), 0), 40); render(); },
  wzStart() {
    store.startHunt(ui.wizard.config);
    ui.wizard = null;
    ui.setupPage = null;
    go("setup");
  },
  wzLog() {
    const wz = ui.wizard;
    if (!wz.reason) return;
    store.logHunt(wz.config, wz.reason, wz.rounds);
    ui.wizard = null;
    go("records");
  },

  // Setup
  toggleSetup(b) { const s = findStep(SETUP_GROUPS, b.dataset.id); if (s) store.toggleSetup(s); },
  setupAll() {
    const g = currentSetupGroup();
    store.setSetupGroup(g, store.setupLeftIn(g) > 0);
  },
  setupNext() { ui.setupPage += 1; render(true); },
  setupBack() { ui.setupPage = Math.max(0, ui.setupPage - 1); render(true); },
  beginHunt() { store.finishSetup(); go("tracker"); },

  // Tracker
  toggleStep(b) { const s = findStep(PHASES, b.dataset.id); if (s) store.toggleStep(s); },
  async phaseAll() {
    const p = store.currentPhase();
    if (store.remaining(p) === 0) {
      const ok = await confirmDialog({ title: `Uncheck all of ${p.title}?`, message: "Every step of this phase goes back to unchecked.", confirm: "Uncheck all", danger: true });
      if (ok) store.setPhaseDone(p, false);
    } else store.setPhaseDone(p, true);
  },
  phase(b) { store.goToPhase(Number(b.dataset.i)); scrollToPhase(); },
  nextPhase() { store.goToPhase(state.hunt.turn.phaseIndex + 1); scrollToPhase(); },
  prevPhase() { store.goToPhase(state.hunt.turn.phaseIndex - 1); scrollToPhase(); },
  nextRound() { store.nextRound(); scrollToPhase(true); },
  prevRound() { ui.menuOpen = false; store.previousRound(); },
  menu() { ui.menuOpen = !ui.menuOpen; render(); },
  reminders: () => openReminders(),
  endHunt: () => openEndHunt(),

  // Rules
  ruleSection(b) {
    const id = b.dataset.id;
    if (ui.rulesOpen.has(id)) ui.rulesOpen.delete(id); else ui.rulesOpen.add(id);
    document.getElementById("rules-list").innerHTML = rulesList();
  },

  // Records
  grouping(b) { ui.grouping = b.dataset.id; render(); },
  async deleteRecord(b) {
    const ok = await confirmDialog({ title: "Delete this hunt?", message: "It is removed from Victories & Defeats.", confirm: "Delete", danger: true });
    if (ok) store.deleteRecord(b.dataset.id);
  },
};

function findStep(groups, id) {
  for (const g of groups) for (const s of g.steps) if (s.id === id) return s;
  return null;
}

function currentSetupGroup() {
  const groups = SETUP_GROUPS.filter((g) => groupSteps(g, state.hunt.config).length);
  return groups[Math.min(ui.setupPage ?? 0, groups.length - 1)];
}

function scrollToPhase(top = false) {
  requestAnimationFrame(() => {
    const el = document.getElementById("phase-top");
    if (!el) return;
    const wide = window.matchMedia("(min-width: 1000px)").matches;
    if (top || !wide) {
      const y = wide ? 0 : document.querySelector(".phase-bar").getBoundingClientRect().top + scrollY - 70;
      if (scrollY > y) window.scrollTo({ top: Math.max(y, 0), behavior: "smooth" });
    }
  });
}

document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-from]");
  if (a) ui.returnTo = a.dataset.from;
  else if (e.target.closest("a[href='#/rules']")) ui.returnTo = "";

  // Menu closes on any outside click.
  if (ui.menuOpen && !e.target.closest(".menu-wrap")) { ui.menuOpen = false; render(); }

  const b = e.target.closest("[data-act]");
  if (!b || b.disabled) return;
  // Sheets handle their own buttons except the rulebook links.
  if (b.closest(".modal") && b.dataset.act !== "ref") return;
  const fn = actions[b.dataset.act];
  if (fn) { e.preventDefault(); fn(b); }
});

document.addEventListener("input", (e) => {
  if (e.target.id === "rules-search") {
    ui.rulesQuery = e.target.value;
    document.getElementById("rules-list").innerHTML = rulesList();
  }
});

// ---------- Render ----------

let lastRoute = null;

function render(navigated = false) {
  let r = route();
  if ((r === "setup" || r === "tracker") && !state.hunt) { go(""); return; }
  if (r === "setup" && navigated && lastRoute !== "setup") ui.setupPage = null;

  const scroll = navigated ? 0 : window.scrollY;
  let html;
  switch (r) {
    case "new": html = wizardView("new"); break;
    case "log": html = wizardView("log"); break;
    case "setup": html = setupView(); break;
    case "tracker": html = trackerView(); break;
    case "rules": html = rulesView(); break;
    case "records": html = recordsView(); break;
    default: html = homeView();
  }
  $app.innerHTML = html;
  $app.dataset.route = r || "home";
  document.title = r ? `${titleFor(r)} · Witch Hunter Companion` : "Witch Hunter · Hunter's Companion";
  if (navigated && lastRoute !== r) {
    window.scrollTo(0, 0);
    if (r !== "log" && r !== "new") { /* keep wizard for back navigation within app */ }
  } else window.scrollTo(0, scroll);
  // Animations play only when moving between steps.
  if (!navigated) $app.querySelectorAll(".stage").forEach((s) => s.classList.remove("in-right", "in-left"));
  lastRoute = r;
  if (r !== "log" && r !== "new" && ui.wizard && navigated) ui.wizard = null;
}

function titleFor(r) {
  return { new: "New Hunt", log: "Log a Hunt", setup: "Setup", tracker: "Turn Tracker", rules: "Rules", records: "Victories & Defeats" }[r];
}

store.onChange(() => render());
drawBackground();
window.addEventListener("resize", debounce(drawBackground, 200));
render(true);

// ---------- Background: moon over a dark forest, drifting snow ----------

function drawBackground() {
  const cv = document.getElementById("bg");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth, h = window.innerHeight;
  cv.width = w * dpr; cv.height = h * dpr;
  const ctx = cv.getContext("2d");
  ctx.scale(dpr, dpr);
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const mx = w * 0.8, my = Math.min(h * 0.06, 60) + 20;
  const glow = ctx.createRadialGradient(mx, my, 4, mx, my, 320);
  glow.addColorStop(0, "rgba(239,235,221,0.16)");
  glow.addColorStop(1, "rgba(239,235,221,0)");
  ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(239,235,221,0.22)";
  ctx.beginPath(); ctx.arc(mx, my, 34, 0, Math.PI * 2); ctx.fill();
  let x = -20;
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  while (x < w + 20) {
    const tw = 30 + rnd() * 40, th = 70 + rnd() * 110;
    ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + tw / 2, h - th); ctx.lineTo(x + tw, h); ctx.closePath(); ctx.fill();
    x += tw * 0.6;
  }
  const flakes = Math.round((w * h) / 5000);
  for (let i = 0; i < flakes; i++) {
    const px = rnd() * w, py = rnd() * h, r = 0.3 + rnd() * 0.8;
    ctx.fillStyle = `rgba(239,235,221,${0.1 + rnd() * 0.25})`;
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
  }
}

function debounce(fn, ms) {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}
