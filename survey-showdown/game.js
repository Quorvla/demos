"use strict";

const ROUNDS = 3, ROUND_SECONDS = 60, FAST_SECONDS = 40, FAST_TARGET = 100, FAST_BONUS = 500;
const LEVELS = { // seconds between rival turns, chance a turn finds an answer
  easy: { every: [11, 15], hit: 0.45 },
  medium: { every: [9, 13], hit: 0.6 },
  hard: { every: [6, 10], hit: 0.75 },
};

const $ = (id) => document.getElementById(id);
const shuffle = (list) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
// localStorage can be blocked (private windows, some file:// setups); the game still works without it.
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* not saved */ } },
};

let pack = "mix";
let state = null;
let clock = null;       // interval for whichever timer is running
let pending = [];       // timeouts to cancel when a game is quit

const later = (fn, ms) => pending.push(setTimeout(fn, ms));
function stopTimers() {
  clearInterval(clock);
  pending.forEach(clearTimeout);
  pending = [];
}

/* ---------- Answer matching ---------- */

function normalize(text) {
  return text.toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9&]+/g, " ")
    .replace(/\b(a|an|the|my|your|some)\b/g, " ")
    .trim()
    .split(/\s+/)
    .map((w) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w))
    .join(" ");
}

// True when the strings differ by one inserted, removed, changed or swapped letter.
function oneTypo(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const rest = (x, y) => a.slice(i + x) === b.slice(i + y);
  return rest(1, 1) || rest(1, 0) || rest(0, 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(2, 2));
}

function parseAnswers(raw) {
  return raw.map(([text, points]) => {
    const [label, aliases = ""] = text.split("|");
    const keys = [label, ...aliases.split(",")].filter(Boolean).map(normalize);
    return { label, points, keys, by: null };
  });
}

function findAnswer(answers, guess) {
  const g = normalize(guess);
  if (!g) return null;
  // Exact matches win over typo matches across the whole board.
  return answers.find((a) => a.keys.includes(g))
    || answers.find((a) => a.keys.some((k) => k.length >= 5 && g.length >= 5 && oneTypo(g, k)))
    || null;
}

/* ---------- Sound and effects ---------- */

let soundOn = store.get("ss-sound", true);
let audio = null;

function tone(freq, start, length, type = "sine", volume = 0.12) {
  if (!soundOn) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  audio ||= new Ctx();
  const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime + start;
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + length);
}
const sfx = {
  ding() { tone(880, 0, 0.35); tone(1318, 0.09, 0.45); },
  buzz() { tone(130, 0, 0.55, "sawtooth", 0.14); },
  rival() { tone(523, 0, 0.25, "triangle"); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.4, "triangle")); },
};

function renderSoundButton() {
  $("soundBtn").textContent = soundOn ? "Sound on" : "Sound off";
  $("soundBtn").setAttribute("aria-pressed", String(soundOn));
}

function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = $("confetti"), ctx = canvas.getContext("2d");
  const w = (canvas.width = canvas.clientWidth), h = (canvas.height = canvas.clientHeight);
  const colors = ["#ffc83d", "#38e1ff", "#ff4d8d", "#5dffb0", "#fff"];
  const bits = Array.from({ length: 160 }, (_, i) => ({
    x: Math.random() * w, y: -Math.random() * h, vx: Math.random() * 2 - 1, vy: 2 + Math.random() * 3, c: colors[i % colors.length],
  }));
  let frames = 0;
  (function draw() {
    ctx.clearRect(0, 0, w, h);
    if (++frames > 240) return;
    for (const b of bits) {
      b.x += b.vx; b.y += b.vy;
      ctx.fillStyle = b.c;
      ctx.fillRect(b.x, b.y, 7, 4 + ((frames + b.x) % 6));
    }
    requestAnimationFrame(draw);
  })();
}

/* ---------- Screens and timer ---------- */

function show(id) {
  for (const el of document.querySelectorAll(".screen")) el.hidden = el.id !== id;
}

// Counts down against the real clock, so a background tab can't stretch the round.
function startClock(seconds, ringId, textId, onEnd) {
  const end = Date.now() + seconds * 1000;
  let last = null;
  const tick = () => {
    const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    if (left === last) return;
    last = left;
    $(textId).textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
    $(ringId).style.setProperty("--p", (left / seconds) * 100);
    $(ringId).classList.toggle("low", left <= 10 && left > 0);
    if (left === 0) { clearInterval(clock); onEnd(); }
  };
  clearInterval(clock);
  tick();
  clock = setInterval(tick, 200);
}

/* ---------- Main rounds ---------- */

function startGame() {
  stopTimers();
  const name = $("nameInput").value.trim() || "Player";
  const level = document.querySelector("input[name=level]:checked").value;
  const pool = pack === "mix" ? Object.values(PACKS).flatMap((p) => p.questions) : PACKS[pack].questions;
  state = { name, level, questions: shuffle(pool).slice(0, ROUNDS), round: 0, you: 0, rival: 0 };
  store.set("ss-name", $("nameInput").value.trim()); // keep the field empty if no name was typed
  $("youName").textContent = name;
  $("youAvatar").textContent = name[0].toUpperCase();
  startRound();
}

function startRound() {
  stopTimers();
  const data = state.questions[state.round];
  Object.assign(state, {
    answers: parseAnswers(data.a),
    multiplier: state.round === ROUNDS - 1 ? 2 : 1,
    strikes: 0,
    live: true,
  });
  show("screenRound");
  $("roundLabel").textContent = `Round ${state.round + 1} of ${ROUNDS}${state.multiplier > 1 ? " · double" : ""}`;
  $("question").textContent = data.q;
  $("board").replaceChildren(...state.answers.map((_, i) => {
    const li = document.createElement("li");
    li.className = "tile";
    li.innerHTML = `<div class="tile-in"><div class="face front">${i + 1}</div><div class="face back" aria-hidden="true"><span class="label"></span><span class="pts"></span></div></div>`;
    return li;
  }));
  $("guessForm").hidden = false;
  $("nextBtn").hidden = true;
  $("guessInput").disabled = false;
  $("guessForm").querySelector("button").disabled = false;
  $("guessInput").value = "";
  $("rivalStatus").textContent = "Thinking…";
  say("");
  updateHud();
  startClock(ROUND_SECONDS, "timer", "timeText", () => endRound("Time's up!"));
  $("guessInput").focus({ preventScroll: true });
  scheduleRival();
}

function updateHud() {
  $("youScore").textContent = state.you;
  $("rivalScore").textContent = state.rival;
  [...$("youStrikes").children].forEach((x, i) => x.classList.toggle("on", i < state.strikes));
}

function say(message, kind = "") {
  $("feedback").textContent = message;
  $("feedback").className = `feedback ${kind}`;
}

function reveal(answer, by) {
  answer.by = by;
  const tile = $("board").children[state.answers.indexOf(answer)];
  tile.querySelector(".label").textContent = answer.label;
  tile.querySelector(".pts").textContent = answer.points * state.multiplier;
  tile.querySelector(".back").removeAttribute("aria-hidden");
  tile.querySelector(".front").setAttribute("aria-hidden", "true");
  tile.classList.add("open", by ? `by-${by}` : "missed");
  if (by) state[by] += answer.points * state.multiplier;
  updateHud();
}

const boardCleared = () => state.answers.every((a) => a.by);

function guess(text) {
  if (!state?.live || state.strikes >= 3 || !normalize(text)) return;
  const answer = findAnswer(state.answers, text);
  if (answer?.by) {
    say(`"${answer.label}" is already on the board.`);
  } else if (answer) {
    reveal(answer, "you");
    sfx.ding();
    say(`${answer.label}! +${answer.points * state.multiplier}`, "good");
    if (boardCleared()) endRound("Board cleared!");
  } else {
    state.strikes++;
    updateHud();
    sfx.buzz();
    $("board").classList.remove("shake");
    void $("board").offsetWidth; // restart the animation
    $("board").classList.add("shake");
    say(`"${text.trim()}" isn't up there. Strike ${state.strikes}!`, "bad");
    if (state.strikes >= 3) lockOut();
  }
}

function rivalTurn() {
  const open = state.answers.filter((a) => !a.by);
  if (!open.length || Math.random() > LEVELS[state.level].hit) {
    $("rivalStatus").textContent = "Missed one!";
    return;
  }
  // Popular answers are more likely to be found first.
  let pick = Math.random() * open.reduce((sum, a) => sum + a.points + 3, 0);
  const answer = open.find((a) => (pick -= a.points + 3) <= 0) || open[0];
  reveal(answer, "rival");
  sfx.rival();
  $("rivalStatus").textContent = "Got one!";
  if (state.strikes < 3) say(`Rival found ${answer.label}.`, "rival-msg");
  if (boardCleared()) endRound("Board cleared!");
}

function scheduleRival() {
  const [min, max] = LEVELS[state.level].every;
  later(() => {
    if (!state.live || state.strikes >= 3) return;
    rivalTurn();
    if (state.live) scheduleRival();
  }, (min + Math.random() * (max - min)) * 1000);
}

// After three strikes the rival gets two last chances, so nobody sits out the clock.
function lockOut() {
  stopTimers();
  $("guessInput").disabled = true;
  $("guessForm").querySelector("button").disabled = true;
  say("Three strikes! Your rival gets two last chances.", "bad");
  [1400, 2800].forEach((ms) => later(() => { if (state.live) rivalTurn(); }, ms));
  later(() => { if (state.live) endRound("Round over."); }, 4000);
}

function endRound(message) {
  if (!state.live) return;
  state.live = false;
  stopTimers();
  $("timer").classList.remove("low");
  $("guessForm").hidden = true;
  state.answers.filter((a) => !a.by).forEach((a, i) => later(() => reveal(a, null), 350 * (i + 1)));
  say(message);
  const last = state.round === ROUNDS - 1;
  const advanced = state.you >= state.rival;
  $("nextBtn").textContent = !last ? "Next round →" : advanced ? "⚡ Lightning Round →" : "See final score →";
  $("nextBtn").hidden = false;
  $("nextBtn").focus({ preventScroll: true });
}

$("nextBtn").addEventListener("click", () => {
  if (state.round < ROUNDS - 1) { state.round++; startRound(); }
  else if (state.you >= state.rival) startFast();
  else finish(null);
});

/* ---------- Lightning round ---------- */

function startFast() {
  stopTimers();
  state.fast = {
    items: shuffle(FAST_QUESTIONS).slice(0, 5).map((item) => ({ q: item.q, answers: parseAnswers(item.a), reply: "", done: false })),
    index: 0,
    live: true,
  };
  show("screenFast");
  $("fastPlay").hidden = false;
  $("fastDone").hidden = true;
  $("fastResults").replaceChildren();
  $("fastTotal").textContent = "";
  askFast();
  startClock(FAST_SECONDS, "fastTimer", "fastTime", endFast);
}

function askFast() {
  const { items, index } = state.fast;
  const left = items.filter((i) => !i.done).length;
  $("fastCount").textContent = `Question ${index + 1} of ${items.length} · ${left} left`;
  $("fastQuestion").textContent = items[index].q;
  $("fastInput").value = "";
  $("fastInput").focus({ preventScroll: true });
}

// Move to the next unanswered question; passed questions come around again.
function advanceFast() {
  const { items, index } = state.fast;
  for (let step = 1; step <= items.length; step++) {
    const next = (index + step) % items.length;
    if (!items[next].done) { state.fast.index = next; return askFast(); }
  }
  endFast();
}

$("fastForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const reply = $("fastInput").value.trim();
  if (!state.fast?.live || !reply) return;
  Object.assign(state.fast.items[state.fast.index], { reply, done: true });
  advanceFast();
});
$("passBtn").addEventListener("click", () => { if (state.fast?.live) advanceFast(); });

function endFast() {
  if (!state.fast.live) return;
  state.fast.live = false;
  stopTimers();
  $("fastTimer").classList.remove("low");
  $("fastPlay").hidden = true;
  let total = 0;
  state.fast.items.forEach((item, i) => {
    later(() => {
      const points = findAnswer(item.answers, item.reply)?.points || 0;
      total += points;
      const li = document.createElement("li");
      const q = document.createElement("small"), r = document.createElement("strong"), p = document.createElement("b");
      q.textContent = item.q;
      r.textContent = item.reply || "(no answer)";
      p.textContent = points;
      li.append(q, p, r);
      $("fastResults").append(li);
      $("fastTotal").textContent = `Lightning total: ${total}`;
      points ? sfx.ding() : sfx.buzz();
    }, 900 * (i + 1));
  });
  later(() => {
    state.fast.total = total;
    if (total >= FAST_TARGET) { confetti(); sfx.win(); $("fastTotal").textContent += ` · +${FAST_BONUS} bonus!`; }
    $("fastDone").hidden = false;
    $("fastDone").focus({ preventScroll: true });
  }, 900 * (state.fast.items.length + 1));
}

$("fastDone").addEventListener("click", () => finish(state.fast.total));

/* ---------- Finish and scores ---------- */

function finish(fastTotal) {
  stopTimers();
  const reached = fastTotal !== null;
  const bonus = reached && fastTotal >= FAST_TARGET ? FAST_BONUS : 0;
  const total = state.you + (reached ? fastTotal + bonus : 0);
  show("screenEnd");
  $("endTitle").textContent = !reached ? "Your rival takes it" : bonus ? "Jackpot, you did it!" : "You won the showdown!";
  $("endScore").textContent = total;
  $("endDetail").textContent = reached
    ? `Rounds ${state.you} · Lightning ${fastTotal}${bonus ? ` · Bonus ${bonus}` : ""} · Rival ${state.rival}`
    : `You ${state.you} · Rival ${state.rival}. Finish ahead to reach the Lightning Round.`;
  if (reached) { confetti(); sfx.win(); }
  if (total > 0) {
    const cutoff = Date.now() - 31 * 864e5;
    const scores = store.get("ss-scores", []).filter((s) => s.at > cutoff);
    scores.push({ name: state.name, score: total, at: Date.now() });
    store.set("ss-scores", scores);
    renderScores();
  }
}

let range = "today";
function renderScores() {
  const midnight = new Date().setHours(0, 0, 0, 0);
  const since = { today: midnight, week: midnight - 6 * 864e5, month: midnight - 29 * 864e5 }[range];
  const rows = store.get("ss-scores", []).filter((s) => s.at >= since).sort((a, b) => b.score - a.score).slice(0, 5);
  const items = rows.map((s, i) => {
    const li = document.createElement("li");
    const rank = document.createElement("b"), name = document.createElement("span"), score = document.createElement("b");
    rank.textContent = `#${i + 1}`;
    name.textContent = s.name;
    score.textContent = s.score;
    li.append(rank, name, score);
    return li;
  });
  if (!items.length) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "🏆 No scores yet. You can be first.";
    items.push(li);
  }
  $("scoreList").replaceChildren(...items);
}

/* ---------- Page wiring ---------- */

function renderPacks() {
  const all = [["mix", { name: "Mixed bag", blurb: "A bit of everything", color: "#8a4dff" }], ...Object.entries(PACKS)];
  $("packList").replaceChildren(...all.map(([id, info]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pack";
    button.style.setProperty("--a", info.color);
    button.setAttribute("aria-pressed", String(id === pack));
    button.innerHTML = `<strong>${info.name}</strong><span>${info.blurb}</span>`;
    button.addEventListener("click", () => {
      pack = id;
      $("packName").textContent = info.name;
      renderPacks();
      toMenu();
      $("game").scrollIntoView();
    });
    return button;
  }));
}

function toMenu() {
  stopTimers();
  if (state) state.live = false;
  show("screenStart");
}

$("startForm").addEventListener("submit", (event) => { event.preventDefault(); startGame(); });
$("guessForm").addEventListener("submit", (event) => {
  event.preventDefault();
  guess($("guessInput").value);
  $("guessInput").value = "";
});
$("againBtn").addEventListener("click", startGame);
$("menuBtn").addEventListener("click", toMenu);
document.querySelectorAll(".quit").forEach((b) => b.addEventListener("click", toMenu));
$("soundBtn").addEventListener("click", () => {
  soundOn = !soundOn;
  store.set("ss-sound", soundOn);
  renderSoundButton();
});
document.querySelectorAll(".tabs button").forEach((tab) => tab.addEventListener("click", () => {
  range = tab.dataset.range;
  document.querySelectorAll(".tabs button").forEach((t) => t.setAttribute("aria-pressed", String(t === tab)));
  renderScores();
}));

$("nameInput").value = store.get("ss-name", "");
renderSoundButton();
renderPacks();
renderScores();
