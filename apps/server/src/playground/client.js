// The rules playground in the browser (PR 3.8, docs/screens/11-mod-local.md). It only shows
// what the server answers: the engine resolves every turn on the server. Texts come from the
// page (the client copy); nothing here is written for the player.

const T = JSON.parse(document.getElementById("texts").textContent);
const CLASSES = JSON.parse(document.getElementById("classes").textContent);
const app = document.getElementById("app");
const API = "/teren/api/meci";
const CHOOSE_SECONDS = 30;
const HANDOVER_GUARD_MS = 600;

let view = null;
let screen = { kind: "setup" };
let timer = null;
let failure = "";
let selected = null;

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "on") {
      for (const [event, handler] of Object.entries(value)) node.addEventListener(event, handler);
    } else if (key === "text") {
      node.textContent = value;
    } else if (value !== false && value !== null && value !== undefined) {
      node.setAttribute(key, value === true ? "" : String(value));
    }
  }
  for (const child of [].concat(children)) {
    if (child) node.append(child);
  }
  return node;
}

async function call(path, body) {
  const response = await fetch(path, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? {} : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || T.serverUnreachable);
  return data;
}

function stopTimer() {
  if (timer) clearInterval(timer.id);
  timer = null;
}

function clock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function startTimer(player) {
  stopTimer();
  const ends = Date.now() + CHOOSE_SECONDS * 1000;
  timer = {
    player,
    id: setInterval(() => {
      const left = (ends - Date.now()) / 1000;
      const node = document.getElementById("clock");
      if (node) node.textContent = clock(left);
      if (left <= 0) {
        stopTimer();
        failure = T.autoPass;
        choose(player, { kind: "pass", timedOut: true });
      }
    }, 250),
  };
}

function fighterPanel(player, active) {
  const f = view.fighters[player];
  return el("section", { class: `panel fighter${active ? " active" : ""}` }, [
    el("h2", { text: f.name }),
    el("h3", { text: f.classLabel }),
    el("div", { text: `${T.hpLabel}: ${f.hp}` }),
    el("div", { class: "bar" }, el("span", { style: `width: ${Math.round(f.hpShare * 100)}%` })),
    el("div", { class: "mana", text: `${T.manaLabel}: ${f.mana}` }),
    el("div", { class: "favor", text: `${T.favorLabel}: ${f.favor}` }),
    el("div", {
      class: "muted",
      text: f.statuses.length > 0 ? f.statuses.join(" · ") : T.statusNone,
    }),
  ]);
}

function renderSetup() {
  const first = el(
    "select",
    { id: "class1" },
    CLASSES.first.map((c) => el("option", { value: c.id, text: c.label })),
  );
  const second = el(
    "select",
    { id: "class2" },
    CLASSES.second.map((c, i) => el("option", { value: c.id, text: c.label, selected: i === 1 })),
  );
  const name1 = el("input", { id: "name1", value: T.defaultNames[0], maxlength: 16 });
  const name2 = el("input", { id: "name2", value: T.defaultNames[1], maxlength: 16 });
  const note = el("p", { class: "muted", text: "" });
  second.addEventListener("change", () => {
    note.textContent = second.value === "obsidianGolem" ? T.golemNote : "";
    name2.disabled = second.value === "obsidianGolem";
  });
  const start = el("button", {
    class: "primary",
    text: T.start,
    on: {
      click: async () => {
        try {
          view = await call(API, {
            players: [
              { name: name1.value, classId: first.value },
              { name: name2.value, classId: second.value },
            ],
          });
          beginTurn();
        } catch (error) {
          failure = error.message;
          render();
        }
      },
    },
  });
  return [
    el("h1", { text: T.title }),
    el("p", { class: "muted", text: T.intro }),
    el("div", { class: "grid" }, [
      el("section", { class: "panel" }, [
        el("h2", { text: T.firstPlayer }),
        el("label", { for: "name1", text: T.nameLabel }),
        name1,
        el("label", { for: "class1", text: T.classLabel }),
        first,
      ]),
      el("section", { class: "panel" }, [
        el("h2", { text: T.secondPlayer }),
        el("label", { for: "name2", text: T.nameLabel }),
        name2,
        el("label", { for: "class2", text: T.classLabel }),
        second,
        note,
      ]),
    ]),
    failure ? el("p", { class: "failure", text: failure }) : null,
    start,
  ];
}

async function choose(player, action) {
  stopTimer();
  try {
    view = await call(`${API}/${view.id}/alegere`, { player, action });
    selected = null;
    if (view.resolution) {
      screen = player === "p2" ? { kind: "gate" } : { kind: "resolution" };
    } else {
      screen = { kind: "handover", at: Date.now() };
    }
    if (action.kind !== "pass" || !action.timedOut) failure = "";
  } catch (error) {
    failure = error.message;
    if (!timer) startTimer(player);
  }
  render();
}

async function incant(player, text) {
  try {
    const answer = await call(`${API}/${view.id}/incantatie`, { player, text });
    view = answer.view;
    failure = answer.failure || "";
    selected = answer.failure ? selected : "improvisation-new";
  } catch (error) {
    failure = error.message;
  }
  render();
}

function confirmSelected(player) {
  if (selected === "pass") return choose(player, { kind: "pass", timedOut: false });
  if (selected === "improvisation-new")
    return choose(player, { kind: "cast", slot: "improvisation", improvise: true });
  if (selected) return choose(player, { kind: "cast", slot: selected, improvise: false });
  return undefined;
}

function renderChoose(player) {
  const me = view.fighters[player];
  const other = player === "p1" ? "p2" : "p1";
  const slots = me.slots.map((s) =>
    el(
      "button",
      {
        class: `slot${selected === s.slot ? " selected" : ""}`,
        disabled: !s.castable,
        on: {
          click: () => {
            selected = s.slot;
            render();
          },
        },
      },
      [
        el("span", {}, [el("span", { class: "key", text: `${s.key} ` }), `${s.name} · ${s.runes}`]),
        el("span", { class: "muted", text: s.note || `${s.mana} ${T.mana}` }),
      ],
    ),
  );
  const field = el("textarea", { id: "incantation", placeholder: T.placeholder, maxlength: 200 });
  field.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (field.value.trim()) incant(player, field.value);
    }
  });
  const card = me.candidate
    ? el("div", { class: "card" }, [
        el("h3", { text: me.candidate.name }),
        el("div", { text: `${me.candidate.runes} · ${me.candidate.mana} ${T.mana}` }),
        el("p", { class: "muted", text: me.candidate.description }),
        me.candidate.adjusted ? el("div", { class: "favor", text: T.adjusted }) : null,
        ...me.candidate.quotes.map((q) => el("div", { class: "muted", text: q })),
        me.candidate.cut.length > 0
          ? el("div", { class: "muted", text: `${T.cutLabel}: ${me.candidate.cut.join(", ")}` })
          : null,
        el("button", {
          class: selected === "improvisation-new" ? "selected" : "",
          text: T.castImprovisation,
          on: {
            click: () => {
              selected = "improvisation-new";
              render();
            },
          },
        }),
      ])
    : null;
  const chosenLabel =
    selected === "pass"
      ? T.pass
      : selected === "improvisation-new"
        ? me.candidate?.castLabel
        : me.slots.find((s) => s.slot === selected)?.castLabel;
  return [
    el("div", { class: "row" }, [
      el("h1", { text: `${view.turnLabel} · ${me.name}` }),
      el("span", { class: "timer", id: "clock", text: clock(CHOOSE_SECONDS) }),
      el("span", { class: "muted", text: T.timerChoose }),
    ]),
    el("div", { class: "grid" }, [fighterPanel(player, true), fighterPanel(other, false)]),
    el("section", { class: "panel" }, [
      el("h3", { text: T.abilities }),
      el("div", { class: "slots" }, slots),
      el("label", { for: "incantation", text: `${T.incantationLabel} · ${T.submitHint}` }),
      field,
      el("div", { class: "row" }, [
        el("button", {
          text: T.submit,
          disabled: me.incantationsLeft === 0,
          on: { click: () => field.value.trim() && incant(player, field.value) },
        }),
        el("span", { class: "muted", text: T.quoteHint }),
      ]),
      card,
      failure ? el("p", { class: "failure", text: failure }) : null,
      el("p", { class: "muted", text: selected ? "" : `${T.cardEmpty} ${T.cardEmptyHint}` }),
      el("div", { class: "row" }, [
        el("button", {
          class: selected === "pass" ? "selected" : "",
          text: T.pass,
          title: T.passHint,
          on: {
            click: () => {
              selected = "pass";
              render();
            },
          },
        }),
        el("button", {
          class: "primary",
          id: "confirm",
          disabled: !selected,
          text: chosenLabel ? `${chosenLabel} · ${T.keyConfirm}` : T.keyConfirm,
          on: { click: () => confirmSelected(player) },
        }),
      ]),
    ]),
  ];
}

function renderHandover() {
  const h = view.handover;
  const ready = el("button", {
    class: "primary",
    id: "ready",
    text: `${T.ready} · ${T.keyConfirm}`,
    on: { click: () => startSecond() },
  });
  return [
    el("section", { class: "panel gold handover", "aria-live": "assertive" }, [
      el("p", { class: "muted", text: T.eyebrow }),
      el("h2", { text: h.next }),
      el("p", { text: h.chose }),
      el("p", { class: "muted", text: h.handover }),
      ready,
      el("p", { class: "muted", text: h.clockNote }),
      el("ol", { class: "muted" }, [
        el("li", { text: `${h.stepFirst} · ${T.steps.hidden}` }),
        el("li", { text: `${T.steps.handover} · ${T.steps.now}` }),
        el("li", { text: `${h.stepSecond} · ${T.steps.hidden}` }),
        el("li", { text: `${T.steps.resolution} · ${T.steps.both}` }),
      ]),
    ]),
  ];
}

function startSecond() {
  if (screen.kind !== "handover") return;
  screen = { kind: "choose", player: "p2" };
  failure = "";
  render();
  startTimer("p2");
}

function renderGate() {
  return [
    el("section", { class: "panel gold handover", "aria-live": "assertive" }, [
      el("p", { class: "muted", text: T.eyebrow }),
      el("h2", { text: T.resolveTitle }),
      el("p", { text: T.resolveBody }),
      el("button", {
        class: "primary",
        id: "ready",
        text: T.showResolution,
        on: {
          click: () => {
            screen = { kind: "resolution" };
            render();
          },
        },
      }),
    ]),
  ];
}

function renderResolution() {
  const r = view.resolution;
  const after = view.result
    ? el("section", { class: "panel gold" }, [
        el("h1", { text: view.result.title }),
        el("p", { text: view.result.reason }),
        el("h3", { text: T.favorTitle }),
        el(
          "ul",
          {},
          view.result.favor.map((line) => el("li", { text: line })),
        ),
        el("div", { class: "row" }, [
          el("button", {
            class: "primary",
            text: T.sameMatch,
            on: {
              click: async () => {
                view = await call(`${API}/${view.id}/revansa`, {});
                beginTurn();
              },
            },
          }),
          el("button", {
            text: T.newMatch,
            on: {
              click: () => {
                view = null;
                screen = { kind: "setup" };
                render();
              },
            },
          }),
        ]),
      ])
    : el("button", {
        class: "primary",
        id: "ready",
        text: T.nextTurn,
        on: { click: () => beginTurn() },
      });
  return [
    el("div", { class: "grid" }, [fighterPanel("p1", false), fighterPanel("p2", false)]),
    el("section", { class: "panel" }, [
      el("h2", { text: r.title }),
      el(
        "ol",
        { class: "lines" },
        r.lines.map((line) => el("li", { text: line })),
      ),
    ]),
    after,
  ];
}

function beginTurn() {
  failure = "";
  selected = null;
  screen = { kind: "choose", player: "p1" };
  render();
  startTimer("p1");
}

function render() {
  let content;
  if (screen.kind === "setup") content = renderSetup();
  else if (screen.kind === "choose") content = renderChoose(screen.player);
  else if (screen.kind === "handover") content = renderHandover();
  else if (screen.kind === "gate") content = renderGate();
  else content = renderResolution();
  app.replaceChildren(...[].concat(content).filter(Boolean));
  document.getElementById("ready")?.focus();
}

document.addEventListener("keydown", (event) => {
  const typing =
    event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLInputElement;
  if (screen.kind === "handover" && (event.key === " " || event.key === "Enter")) {
    event.preventDefault();
    // A hurried Space from the first player must not skip the handover.
    if (Date.now() - screen.at >= HANDOVER_GUARD_MS) startSecond();
    return;
  }
  if (screen.kind !== "choose" || typing) return;
  const me = view.fighters[screen.player];
  if (/^[1-7]$/.test(event.key)) {
    const slot = me.slots.find((s) => s.key === Number(event.key));
    if (slot?.castable) {
      selected = slot.slot;
      render();
    }
  } else if (event.key === " " && selected) {
    event.preventDefault();
    confirmSelected(screen.player);
  }
});

render();
