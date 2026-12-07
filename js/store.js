// Saved state in localStorage: the hunt in progress, finished hunts and the last choices.
import {
  PHASES, END_REASONS, cleanConfig, defaultConfig, groupSteps, setupSteps,
  challengeKey, challengeTitle, modifiersText,
} from "./data.js";

const KEY = "witchHunterHelper.v1";

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "{}");
    const hunt = raw.hunt && raw.hunt.config ? {
      started: raw.hunt.started || Date.now(),
      config: cleanConfig(raw.hunt.config),
      setupDone: Array.isArray(raw.hunt.setupDone) ? raw.hunt.setupDone : [],
      setupFinished: !!raw.hunt.setupFinished,
      turn: {
        round: Math.max(1, raw.hunt.turn?.round | 0),
        phaseIndex: Math.min(Math.max(raw.hunt.turn?.phaseIndex | 0, 0), PHASES.length - 1),
        completed: Array.isArray(raw.hunt.turn?.completed) ? raw.hunt.turn.completed : [],
      },
    } : null;
    const records = (Array.isArray(raw.records) ? raw.records : [])
      .filter((r) => r && END_REASONS[r.reason])
      .map((r) => ({ id: r.id || uid(), date: r.date || Date.now(), config: cleanConfig(r.config), rounds: r.rounds | 0, reason: r.reason }));
    return { hunt, records, lastConfig: cleanConfig(raw.lastConfig) };
  } catch {
    return { hunt: null, records: [], lastConfig: defaultConfig() };
  }
}

function uid() {
  return (crypto.randomUUID && crypto.randomUUID()) || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export const state = load();
let listeners = [];
export const onChange = (fn) => listeners.push(fn);

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch { /* storage full or blocked: keep going in memory */ }
  listeners.forEach((fn) => fn());
}

// ----- Hunt lifecycle -----

export function startHunt(config) {
  state.lastConfig = cleanConfig(config);
  state.hunt = {
    started: Date.now(), config: cleanConfig(config), setupDone: [], setupFinished: false,
    turn: { round: 1, phaseIndex: 0, completed: [] },
  };
  save();
}

export function endHunt(reason) {
  const h = state.hunt;
  if (!h) return;
  state.records.unshift({ id: uid(), date: Date.now(), config: h.config, rounds: h.turn.round, reason });
  state.hunt = null;
  save();
}

/** Record a hunt played without the tracker. rounds 0 means not tracked. */
export function logHunt(config, reason, rounds) {
  state.lastConfig = cleanConfig(config);
  state.records.unshift({ id: uid(), date: Date.now(), config: cleanConfig(config), rounds, reason });
  save();
}

/** Abandoned hunts are never logged. */
export function abandonHunt() {
  state.hunt = null;
  save();
}

export function deleteRecord(id) {
  state.records = state.records.filter((r) => r.id !== id);
  save();
}

// ----- Setup -----

export const isSetupDone = (s) => !!state.hunt?.setupDone.includes(s.id);

export function toggleSetup(s) {
  const h = state.hunt;
  if (!h || s.reminder) return;
  h.setupDone = h.setupDone.includes(s.id) ? h.setupDone.filter((x) => x !== s.id) : [...h.setupDone, s.id];
  save();
}

export function setSetupGroup(group, done) {
  const h = state.hunt;
  if (!h) return;
  const ids = groupSteps(group, h.config).filter((s) => !s.reminder).map((s) => s.id);
  h.setupDone = done ? [...new Set([...h.setupDone, ...ids])] : h.setupDone.filter((x) => !ids.includes(x));
  save();
}

export const setupLeftIn = (group) =>
  state.hunt ? groupSteps(group, state.hunt.config).filter((s) => !s.reminder && !isSetupDone(s)).length : 0;

export function finishSetup() {
  if (!state.hunt) return;
  state.hunt.setupFinished = true;
  save();
}

export const setupRemaining = () =>
  state.hunt ? setupSteps(state.hunt.config).filter((s) => !s.reminder && !isSetupDone(s)).length : 0;

// ----- Turn tracker -----

export const currentPhase = () => PHASES[state.hunt ? state.hunt.turn.phaseIndex : 0];
const turnKey = (id) => `r${state.hunt.turn.round}.${id}`;

export const isDone = (s) => !!state.hunt && state.hunt.turn.completed.includes(turnKey(s.id));

export function toggleStep(s) {
  if (!state.hunt || s.reminder) return;
  const k = turnKey(s.id);
  const c = state.hunt.turn.completed;
  state.hunt.turn.completed = c.includes(k) ? c.filter((x) => x !== k) : [...c, k];
  save();
}

export function remaining(phase) {
  if (!state.hunt) return 0;
  return groupSteps(phase, state.hunt.config).filter((s) => !s.reminder && !isDone(s)).length;
}

export function setPhaseDone(phase, done) {
  if (!state.hunt) return;
  const keys = groupSteps(phase, state.hunt.config).filter((s) => !s.reminder).map((s) => turnKey(s.id));
  const c = state.hunt.turn.completed;
  state.hunt.turn.completed = done ? [...new Set([...c, ...keys])] : c.filter((x) => !keys.includes(x));
  save();
}

export const canReach = (index) => PHASES.slice(0, index).every((p) => remaining(p) === 0);

export function goToPhase(index) {
  if (!state.hunt || index < 0 || index >= PHASES.length) return;
  state.hunt.turn.phaseIndex = index;
  save();
}

export function nextRound() {
  if (!state.hunt) return;
  const t = state.hunt.turn;
  // Keep only this round's checks, so storage doesn't grow every round.
  t.completed = t.completed.filter((k) => k.startsWith(`r${t.round}.`));
  t.round += 1;
  t.phaseIndex = 0;
  save();
}

export function previousRound() {
  if (!state.hunt || state.hunt.turn.round <= 1) return;
  state.hunt.turn.round -= 1;
  state.hunt.turn.phaseIndex = PHASES.length - 1;
  save();
}

// ----- Stats -----

export function tally(config) {
  const key = challengeKey(config);
  const t = { title: challengeTitle(config), subtitle: modifiersText(config), wins: 0, losses: 0 };
  for (const r of state.records) {
    if (challengeKey(r.config) !== key) continue;
    if (END_REASONS[r.reason].won) t.wins++; else t.losses++;
  }
  return t;
}
