import {
  type ClassId,
  catalog,
  REJECTION_MESSAGES,
  type RejectionCategory,
  type RuneId,
  type RuneKind,
} from "@arena/runes";

/**
 * Every text the player sees, hand-written in Romanian (docs/DESIGN.md, "Reguli anti-slop" →
 * "Text"; docs/screens/). Keys are grouped by screen. Rules, checked by ro.test.ts:
 * short, second person, no exclamation marks, no emoji, ș and ț with a comma below, and never
 * the forbidden vocabulary. Templates take only numbers and strings; game numbers come from the
 * catalog or from server events, never from this file.
 *
 * Reused, not copied: rejection messages (`@arena/runes` messages.ts), rune labels
 * (`runeLabel`), class labels and taglines (`CLASSES`) and spell descriptions (`describeSpell`).
 */

/**
 * "1 tură", "2 ture", "20 de ture": Romanian counts take "de" when the last two digits are
 * 00 or 20–99.
 */
export function count(n: number, one: string, many: string): string {
  if (n === 1) return `1 ${one}`;
  const lastTwo = Math.abs(n) % 100;
  const withDe = n !== 0 && (lastTwo === 0 || lastTwo >= 20);
  return `${n} ${withDe ? "de " : ""}${many}`;
}

const turns = (n: number) => count(n, "tură", "ture");
const spells = (n: number) => count(n, "vrajă", "vrăji");

/** Status names, shared by the chips, their tooltips and their accessible names. */
const statusNames = {
  burn: "Arsură",
  pool: "Bazin",
  slow: "Încetinire",
  shield: "Scut",
  iceShield: "Scut de gheață",
  dodge: "Eschivă",
  pulse: "Puls în așteptare",
};

/** Seconds as the HUD shows them: 0:18, 1:00. */
export function clock(seconds: number): string {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

/** Tooltips for runes. Values are read from the catalog when the tooltip is built. */
const runeTooltips: Readonly<Record<RuneId, () => string>> = {
  projectile: () => `${catalog.forms.projectile.damage} damage direct.`,
  wave: () => `${catalog.forms.wave.damage} damage. Scutul țintei contează doar pe jumătate.`,
  pulse: () =>
    `${catalog.forms.pulse.damage} damage la faza de atac a turei următoare. Adversarul îl vede venind.`,
  orbit: () =>
    `${catalog.forms.orbit.damage} damage și un scut de ${catalog.forms.orbit.selfShield} pe tine.`,
  fire: () => "Elementul Magului. Permite Arsura. Explozia sparge scutul de gheață.",
  frost: () =>
    "Elementul Cavalerului. Permite Încetinirea. Scuturile tale sunt de gheață și sting arsura.",
  explosion: () =>
    `+${catalog.effects.explosion.bonusDamage} damage la prima lovitură. Sparge scutul de gheață înainte de impact.`,
  burn: () =>
    `${catalog.effects.burn.damagePerTurn} damage la finalul turei, ${turns(catalog.effects.burn.durationTurns)}. Trece prin scut. O stinge un scut de gheață.`,
  pool: () =>
    `${catalog.effects.pool.damagePerTurn} damage la finalul turei, ${turns(catalog.effects.pool.durationTurns)}. Trece prin scut și nu se stinge.`,
  slow: () =>
    `La finalul turei, ținta primește +${catalog.rules.manaRegenPerTurn - catalog.effects.slow.manaPenalty} mană în loc de +${catalog.rules.manaRegenPerTurn}.`,
  shield: () =>
    `Absoarbe ${catalog.effects.shield.absorb} damage din lovituri directe, până la finalul turei următoare.`,
  pierce: () => "Loviturile vrăjii ignoră complet scutul țintei.",
  volley: () => `A doua lovitură, de ${catalog.effects.volley.secondHitDamage} damage.`,
  dodge: () => "Anulează prima vrajă directă care te lovește tura asta.",
};

export const ro = {
  common: {
    gameTitle: "Arena de Cenușă",
    mana: "mană",
    manaAmount: (n: number) => `${n} mană`,
    damage: (n: number) => `${n} damage`,
    hp: (current: number, max: number) => `${current} / ${max}`,
    hpLabel: "Viață",
    manaLabel: "Mană",
    turns,
    spells,
    you: "Tu",
    versus: "contra",
    /** Separates a label from its suffix: „Aruncă · 3 mană”, „52 / 70 · scut 25”. */
    separator: "·",
    /** Between the parts of a list read in one line: „26 damage, Arsură 2 ture”. */
    comma: ",",
    /** The player's own words, quoted the Romanian way. */
    quote: (text: string) => `„${text}”`,
    counter: (n: number, max: number) => `${n} / ${max}`,
    back: "Înapoi",
    cancel: "Renunță",
    confirm: "Confirmă",
    continue: "Continuă",
    tryAgain: "Încearcă din nou",
    serverUnreachable: "Arena nu răspunde. Încearcă din nou peste câteva clipe.",
    keys: {
      slots: "1–7",
      incant: "Enter",
      confirm: "Space",
    },
  },

  /** 01 · Intrare */
  entry: {
    title: "Arena de Cenușă",
    tagline: "Duel unu la unu. Vrăjile le scrii tu.",
    nameLabel: "Numele tău",
    namePlaceholder: "Cum te vede adversarul",
    nameRule: "3–16 caractere",
    submit: "Intră în arenă",
    welcomeBack: (name: string) => `Bine ai revenit, ${name}.`,
    notYou: "Alt nume",
    errors: {
      tooShort: "Numele are cel puțin 3 caractere.",
      tooLong: "Numele are cel mult 16 caractere.",
      characters: "Folosește litere, cifre, spațiu, - sau _.",
      refused: "Alege alt nume.",
    },
  },

  /** The quiet menu on the home page: everything built so far. */
  home: {
    menuLabel: "Meniu",
    play: "Joacă",
    grimoire: "Grimoar",
    uiLab: "Componente",
    sceneLab: "Scena",
    playground: "Terenul de joc",
    gallery: "Galeria de design",
  },

  /** 02 · Alegerea clasei (labels and taglines come from CLASSES) */
  classSelect: {
    title: "Alege-ți clasa",
    subtitle: "O poți schimba înainte de fiecare meci.",
    hp: (n: number) => `${n} HP`,
    elementLabel: "Element",
    abilitiesLabel: "Abilități de bază",
    selected: "Aleasă",
    confirm: "Continuă",
  },

  /** 03 · Lobby */
  lobby: {
    title: "Lobby",
    createRoom: "Creează cameră",
    createHint: "Primești un link și un cod de trimis adversarului.",
    joinRoom: "Intră în cameră",
    codeLabel: "Codul camerei",
    codeRule: "5 litere",
    join: "Intră",
    grimoire: "Grimoar",
    grimoireHint: "Scrie vrăji și încearcă-le pe manechin.",
    changeClass: "Schimbă clasa",
    waitingTitle: "Aștepți un adversar",
    waitingHint: "Trimite linkul sau codul. Meciul începe când intră.",
    linkLabel: "Link",
    copyLink: "Copiază linkul",
    copyCode: "Copiază codul",
    linkCopied: "Link copiat",
    codeCopied: "Cod copiat",
    subtitle: "Creează o cameră sau intră cu un cod.",
    codeHint: "5 litere. Poți lipi și linkul.",
    codeInputLabel: "Codul camerei, 5 litere",
    codeSpoken: (letters: string) => `Codul camerei: ${letters}`,
    openGrimoire: "Deschide Grimoarul",
    grimoireCount: (n: number) => `Ai ${spells(n)}.`,
    emptySlot: "Locul adversarului",
    closeRoom: "Închide camera",
    opponentJoined: (name: string) => `${name} a intrat în cameră.`,
    errors: {
      codeFormat: "Codul are 5 litere.",
      notFound: "Nu există o cameră cu acest cod.",
      full: "Camera e plină.",
      closed: "Camera s-a închis.",
    },
  },

  /** 04 · Pregătire */
  preparation: {
    title: "Pregătire",
    subtitle: "Alege 3 vrăji din Grimoar pentru meciul ăsta.",
    picked: (n: number, max: number) => `${n} din ${max}`,
    pickMore: (n: number) => `Mai alege ${spells(n)}.`,
    barTitle: "Bara meciului",
    abilitiesLabel: "Abilitățile clasei",
    grimoireLabel: "Din Grimoar",
    improvisationLabel: "Improvizație",
    improvisationHint: "O scrii în luptă.",
    starterBadge: "de start",
    starterHint: "Vrăjile de start. Scrie altele în Grimoar, din lobby.",
    confirm: "Confirmă",
    confirmed: "Ai confirmat. Aștepți adversarul.",
    opponentPicking: (name: string) => `${name} alege`,
    opponentReady: (name: string) => `${name} a confirmat`,
    timeUp: "Timpul s-a scurs. Intri cu vrăjile alese.",
    matchStarts: "Începe meciul.",
  },

  /** 05 · Luptă (HUD) */
  battle: {
    turn: (n: number) => `Tura ${n}`,
    turnOfLimit: (n: number, limit: number) => `Tura ${n} din ${limit}`,
    resolving: "Rezolvare",
    timerPaused: "Timpul stă cât canalizezi.",
    timerWarning: (seconds: number) => `Mai ai ${count(seconds, "secundă", "secunde")}.`,
    hpShield: (n: number) => `scut ${n}`,
    manaPips: {
      value: (n: number, max: number) => `${n} / ${max}`,
      need: (n: number) => `ai nevoie de ${n}`,
      nextTurn: (n: number) => `+${n} la tura următoare`,
    },
    timerLine: {
      choose: "Alege o acțiune",
      chosen: "Aștepți adversarul",
      expired: "Pas.",
    },
    cardEmpty: "Alege o vrajă cu tastele 1–7 sau scrie o incantație.",
    cardEmptyHint: "Space confirmă tura. Pas o trece fără nimic.",
    slots: {
      abilities: "Abilități",
      grimoire: "Grimoar",
      improvisation: "Improvizație",
      emptyImprovisation: "Scrie o incantație",
      cooldown: (n: number) => `Reîncărcare: ${turns(n)}`,
      onCooldown: (n: number) => `Revine în ${turns(n)}.`,
      slotLabel: (name: string, mana: number, key: number) => `${name}, ${mana} mană, tasta ${key}`,
      cooldownLabel: (name: string, n: number, key: number) =>
        `${name}, în reîncărcare încă ${turns(n)}, tasta ${key}`,
      needManaLabel: (name: string, mana: number, key: number) =>
        `${name}, ai nevoie de ${mana} mană, tasta ${key}`,
      emptyLabel: (group: string, key: number) => `${group}, slot gol, tasta ${key}`,
      tooltipKind: (runes: string, mana: number) => `${runes} · ${mana} mană`,
      tooltipBody: (effects: string, cooldown: number) =>
        `${effects}. Reîncărcare ${turns(cooldown)}.`,
      shieldOnYou: (n: number) => `scut ${n} pe tine`,
    },
    pass: "Pas",
    passHint: "Nu faci nimic și păstrezi mana.",
    cast: (mana: number) => `Aruncă · ${mana} mană`,
    /** The cast button's full name: its visible label first, then the spell. */
    castLabel: (spell: string, mana: number) => `Aruncă · ${mana} mană, ${spell}`,
    chosen: "Ai ales. Aștepți adversarul.",
    autoPass: "Timpul s-a scurs. Ai trecut tura.",
    /** Why the arena did not take your choice (`choice.refused`); mana uses `failures.needMana`. */
    refused: {
      emptySlot: "Slotul e gol. Alege altă vrajă.",
      onCooldown: "Vraja nu e gata tura asta.",
      notEnoughMana: "Ai nevoie de mai multă mană.",
      notChoosing: "Nu poți alege acum. Aștepți tura următoare.",
      alreadyChosen: "Ai ales deja tura asta.",
      matchFinished: "Meciul s-a încheiat.",
      improvisationNotAllowed: "Vraja asta nu intră în slotul de Improvizație.",
      duplicateSpellId: "Vraja e deja în alt slot.",
    },
    pulsePending: "lovește tura următoare",
    opponent: {
      channeling: "canalizează",
      ready: "a ales",
      reconnecting: (time: string) => `se reconectează · ${time}`,
      plate: "Adversarul",
      channelingLive: "Adversarul canalizează.",
      readyLive: "Adversarul a ales.",
    },
    reveal: (name: string, spell: string) => `${name} aruncă ${spell}`,
    /** The damage number over the target, in the scene: „−26”, with a real minus. */
    damageNumber: (n: number) => `−${n}`,
    log: {
      title: "Jurnal",
      show: "Arată jurnalul",
      hide: "Ascunde jurnalul",
      turnHeading: (n: number) => `Tura ${n}`,
      turnShort: (n: number) => `T${n}`,
      statusFor: (status: string, n: number) => `${status} ${turns(n)}`,
      ignoresShield: "ignoră scutul",
      hitYou: (n: number) => `${n} damage pe tine`,
      cast: (who: string, spell: string) => `${who}: ${spell}`,
      passed: (who: string) => `${who} trece tura`,
      hit: (n: number) => `${n} damage`,
      absorbed: (n: number) => `scutul oprește ${n}`,
      shieldUp: (n: number) => `scut ${n}`,
      iceShieldUp: (n: number) => `scut de gheață ${n}`,
      iceShieldBroken: "explozia sparge scutul de gheață",
      dodged: "se ferește",
      burnTick: (n: number) => `arsură, ${n} damage`,
      poolTick: (n: number) => `bazin, ${n} damage`,
      burnExtinguished: "scutul de gheață stinge arsura",
      slowed: (n: number) => `${n} mană mai puțin la finalul turei`,
      pulseLands: (n: number) => `pulsul lovește, ${n} damage`,
      regen: (n: number) => `+${n} mană`,
    },
  },

  /** 05 · Luptă and 09 · Grimoar: the incantation field, the spell card and the ritual */
  incantation: {
    label: "Grimoar",
    submitHint: "Enter incantează",
    placeholder: "Descrie vraja: ce arunci și cum lovește.",
    submit: "Incantează",
    length: (n: number, max: number) => `${n} / ${max}`,
    atLimit: (max: number) => `Ai ajuns la ${count(max, "caracter", "caractere")}.`,
    onePerTurn: "O incantație pe tură.",
    usedThisTurn: "Ai folosit incantația turei.",
    examplesLabel: "Încearcă",
    examples: {
      ashMage: ["Lance de foc care explodează", "Scut de cenușă care arde atacatorul"],
      frostKnight: ["Ploaie de cioburi de gheață", "Val de brumă care îi amorțește mâinile"],
    } satisfies Readonly<Record<ClassId, readonly string[]>>,
    channelingLive: "Canalizezi incantația.",
    settledLive: (name: string) => `${name} e gata.`,
    replacesImprovisation: "Noua vrajă o înlocuiește pe cea din slotul de Improvizație.",
    card: {
      adjusted: "Ajustat",
      adjustedHint: "Ai cerut mai mult decât încape. Runa tăiată a ieșit din buget.",
      implicit: "implicită",
      pertinent: "Pertinentă",
      cutLabel: "Tăiate ca să încapă",
      chosen: "Aleasă",
      cooldownLeft: (n: number) => `Reîncărcare: încă ${turns(n)}`,
      quoteHint: "Cuvintele tale. Adversarul vede doar numele și runele.",
      balance: "Echilibru",
      balanceValue: (power: number, budget: number) => `${power} / ${budget}p`,
      cost: "Cost",
      cooldown: "Reîncărcare",
      cooldownValue: (n: number) => turns(n),
      overTime: (n: number, duration: number) => `apoi ${n} pe tură, ${turns(duration)}`,
      shield: (n: number) => `scut ${n}`,
      pierce: "ignoră scutul",
      slow: "încetinire",
      dodge: "eschivă",
      points: (n: number) => `${n}p`,
      cutHidden: "scoasă: nu încape în buget",
      announce: (name: string, mana: number) => `${name}, ${mana} mană`,
      cooldownLine: (n: number) => `Reîncărcare ${turns(n)}`,
      runeKinds: {
        form: "formă",
        element: "element",
        effect: "efect",
      } satisfies Readonly<Record<RuneKind, string>>,
      runeTooltipKind: (kind: string, points: number) => `${kind} · ${points}p`,
    },
  },

  /** 07 · Eșecuri: one pattern for every failure */
  failures: {
    rejection: REJECTION_MESSAGES,
    rejectionCategories: {
      healing: "Vindecare",
      foreign_element: "Element străin",
      control: "Control",
      summon: "Invocare",
      no_spell: "Fără vrajă",
      moderation: "Cuvinte refuzate",
    } satisfies Readonly<Record<RejectionCategory, string>>,
    rejectedNote: "Ai folosit incantația turei.",
    dissipated: "Incantația s-a risipit.",
    dissipatedNote: "Poți încerca din nou tura asta.",
    needMana: (need: number, have: number) => `Ai nevoie de ${need} mană, ai ${have}.`,
    needManaNote: "Vraja rămâne în slot.",
    rateLimited: "Grimoarul are nevoie de odihnă. Revino peste câteva minute.",
  },

  /** 08 · Rezultat */
  result: {
    victory: "Victorie",
    defeat: "Înfrângere",
    draw: "Egal",
    reasons: {
      opponentFell: (name: string, turn: number) => `${name} a căzut în tura ${turn}.`,
      youFell: (turn: number) => `Ai căzut în tura ${turn}.`,
      bothFell: (turn: number) => `Ați căzut amândoi în tura ${turn}.`,
      turnLimit: (limit: number, yours: number, theirs: number) =>
        `După tura ${limit}: ${yours}% din viață față de ${theirs}%.`,
      turnLimitEven: (limit: number) => `După tura ${limit}, aveți același procent de viață.`,
      opponentForfeit: (name: string) => `${name} a pierdut două ture la rând fără legătură.`,
      youForfeit: "Ai pierdut două ture la rând fără legătură.",
    },
    stats: {
      turns: "Ture",
      totalDamage: "Damage total",
      strongestSpell: "Vraja cea mai puternică",
      improvisations: "Improvizații",
    },
    improvisationsTitle: "Improvizațiile tale",
    keep: "Păstrează în Grimoar",
    kept: "Păstrată în Grimoar",
    keepRule: "Poți păstra una.",
    noImprovisations: "N-ai improvizat în meciul ăsta.",
    rematch: "Revanșă",
    rematchWaiting: (name: string) => `Aștepți să accepte ${name}.`,
    rematchOffered: (name: string) => `${name} vrea revanșă.`,
    acceptRematch: "Acceptă",
    backToLobby: "Înapoi în lobby",
    opponentLeft: (name: string) => `${name} a ieșit din cameră.`,
    favorTitle: "Favoarea publicului",
    crowdFavorite: "Favoritul mulțimii",
    opponentFavor: (name: string, n: number, max: number) => `${name}: ${n} / ${max}`,
  },

  /** 09 · Grimoar */
  grimoire: {
    title: "Grimoar",
    subtitle: "Scrie vrăji, încearcă-le pe manechin, păstrează-le.",
    yourSpells: "Vrăjile tale",
    spellCount: (n: number) => spells(n),
    newSpell: "Vrajă nouă",
    steps: {
      write: "Incantația",
      runes: "Runele",
      test: "Proba pe manechin",
    },
    runesEmpty: "Runele apar aici după ce incantezi.",
    dummy: "Manechin",
    testCast: "Aruncă pe manechin",
    testAgain: "Încă o dată",
    testEmpty: "Incantează o vrajă ca s-o încerci.",
    save: "Păstrează în Grimoar",
    saved: "Păstrată în Grimoar.",
    alreadySaved: "E deja în Grimoar.",
    remove: "Scoate din Grimoar",
    removeConfirm: (name: string) => `Scoți ${name} din Grimoar?`,
    backToLobby: "Înapoi în lobby",
    starterBadge: "de start",
    unsaved: "nepăstrată",
    minimumSpells: "Păstrează cel puțin 3 vrăji pentru meci.",
    privateNote: "Textul îl vezi doar tu. Adversarul vede numele și runele.",
  },

  /** 10 · Reconectare */
  reconnect: {
    youLostTitle: "Ai pierdut legătura",
    youLostBody: "Revii în meci de unde a rămas.",
    retrying: "Încerci din nou",
    timeLeft: (seconds: number) => `Mai ai ${seconds} s.`,
    turnsPass: "Cât lipsești, turele tale trec cu Pas.",
    forfeitRule: "Două ture pierdute la rând înseamnă înfrângere.",
    retryNow: "Reîncearcă acum",
    back: "Ai revenit.",
    opponentLost: (name: string) => `${name} a pierdut legătura.`,
    opponentTimeLeft: (seconds: number) =>
      `Are ${seconds} s să revină. Turele trec cu Pas până atunci.`,
    opponentBack: (name: string) => `${name} a revenit.`,
    expired: "Legătura nu a revenit la timp. Meciul s-a încheiat.",
  },

  /** The crowd's favor (DESIGN.md, "Publicul arenei"): FavorMeter, CrowdReaction, the result breakdown */
  favor: {
    label: "Favoare",
    meterLabel: "Favoarea publicului",
    value: (n: number, max: number) => `${n} / ${max}`,
    tooltip:
      "Publicul răsplătește improvizațiile, vrăjile noi și interacțiunile. Nu schimbă lupta.",
    delta: (n: number) => (n < 0 ? `−${Math.abs(n)}` : n === 0 ? "0" : `+${n}`),
    sources: {
      improvisation: "Improvizații aruncate",
      newSpell: "Vrăji noi în meci",
      interaction: "Interacțiuni între elemente",
      repeat: "Aceeași vrajă a treia oară",
    },
    sourceCount: (count: number, delta: string) => `${count} · ${delta}`,
    reasons: {
      improvisation: "improvizație",
      newSpell: "vrajă nouă în meci",
      interaction: "focul și gheața s-au întâlnit",
      repeat: "aceeași vrajă a treia oară",
    },
    crowdRises: (spell: string) => `Publicul se ridică pentru ${spell}`,
    crowdBored: (spell: string) => `Publicul se plictisește de ${spell}`,
    crowdInteraction: "Focul a spart gheața. Tribunele urlă",
    crowdCheers: (name: string) => `Publicul ține cu ${name}`,
    logLine: (delta: string, reason: string) => `Publicul: ${delta} favoare · ${reason}`,
  },

  /**
   * The arena announcer reads the turn log: one line per event, third person, no exclamations
   * (DESIGN.md, "Publicul arenei"). Exact numbers stay under the line, from the event.
   * Fighters are named by class; both class nouns are masculine, so the forms below always agree.
   */
  announcer: {
    title: "Crainicul arenei",
    fighter: { ashMage: "Magul", frostKnight: "Cavalerul", obsidianGolem: "Golemul" },
    fighterObject: { ashMage: "Mag", frostKnight: "Cavaler", obsidianGolem: "Golem" },
    fighterGenitive: {
      ashMage: "Magului",
      frostKnight: "Cavalerului",
      obsidianGolem: "Golemului",
    },
    cast: (who: string, spell: string) => `${who} aruncă ${spell}.`,
    pass: (who: string) => `${who} așteaptă și își păstrează mana.`,
    timeout: (who: string) => `${who} nu alege la timp.`,
    hit: (spell: string, target: string) => `${spell} îl lovește pe ${target}.`,
    absorbed: (target: string) => `Scutul îl apără pe ${target}.`,
    shieldUp: (who: string, spell: string, absorb: number) =>
      `${who} ridică ${spell}. Scutul ține ${absorb}.`,
    iceShieldBroken: (ownerGenitive: string) =>
      `Focul sparge scutul de gheață al ${ownerGenitive}.`,
    burnApplied: (target: string) => `${target} ia foc.`,
    burnTick: (target: string) => `Flăcările îl ard pe ${target}.`,
    burnExtinguished: (target: string) => `Gheața stinge flăcările de pe ${target}.`,
    poolApplied: (target: string) => `Pământul se aprinde sub ${target}.`,
    poolTick: (target: string) => `Pământul încins îl arde pe ${target}.`,
    slowed: (targetGenitive: string) => `Mâinile ${targetGenitive} amorțesc.`,
    dodged: (who: string) => `${who} se ferește la timp.`,
    pulsePending: (who: string) => `${who} adună o vrajă. Cade în tura următoare.`,
    pulseLands: (spell: string, target: string) => `${spell} cade peste ${target}.`,
    falls: (who: string) => `${who} cade în cenușa arenei.`,
    bothFall: "Amândoi cad în aceeași clipă.",
  },

  /** 11 · Mod local: two players, one computer, the keyboard handed over between choices */
  local: {
    entry: "Mod local",
    entryHint: "Doi jucători, un calculator. Vă dați tastatura de la unul la altul.",
    start: "Joacă local",
    secondPlayer: "Al doilea jucător",
    eyebrow: "Mod local · doi jucători, un calculator",
    next: (name: string) => `Urmează ${name}`,
    chose: (name: string) => `${name} a ales. Alegerea rămâne ascunsă până la rezolvare.`,
    handover: (previous: string, next: string) =>
      `${previous}, întoarce privirea. ${next}, apasă Space când ești gata.`,
    ready: "Sunt gata",
    clockNote: (name: string) => `Timpul turei pornește când ${name} e gata.`,
    resolveTitle: "Priviți amândoi",
    resolveBody: "Ați ales amândoi. Urmează rezolvarea.",
    showResolution: "Arată rezolvarea",
    steps: {
      chooses: (name: string) => `${name} alege`,
      hidden: "ascuns",
      handover: "Predarea",
      now: "acum",
      resolution: "Rezolvarea",
      both: "privesc amândoi",
    },
  },

  /**
   * The rules playground (PR 3.8): a real match without graphics, two players on one computer,
   * incantations read by the test interpreter. Development only.
   */
  playground: {
    title: "Terenul de joc",
    intro:
      "Un meci adevărat, fără grafică: regulile, evenimentele și cifrele. Incantațiile le descifrează grimoarul de test, după cuvintele din lexicon.",
    firstPlayer: "Primul jucător",
    nameLabel: "Nume",
    classLabel: "Clasa",
    defaultNames: ["Mara", "Radu"],
    golem: "Golem de Obsidian, bot de test",
    golemNote: "Golemul alege singur, fără predare.",
    golemChose: "Golemul a ales.",
    opponent: "Adversarul",
    statusNone: "fără stări",
    cooldownShort: (n: number) => `revine în ${turns(n)}`,
    noMana: "fără mană",
    incantationsLeft: (n: number) => `Încă ${count(n, "incantație", "incantații")} tura asta.`,
    castImprovisation: "Pune în slotul de Improvizație și aruncă",
    nextTurn: "Tura următoare",
    newMatch: "Meci nou",
    sameMatch: "Revanșă cu aceleași clase",
    gone: "Meciul nu mai există. Pornește unul nou.",
  },

  /**
   * The scene lab (PR 7.1): the arena and the two fighters, to judge the drawing and to measure the
   * frame time. Development only.
   */
  sceneLab: {
    title: "Scena",
    intro:
      "Arena și personajele, din piese, cu ambele clase pe scenă. Aici se judecă desenul și se măsoară timpul de cadru.",
    controls: "Comenzi",
    rest: "Repaus",
    castFire: "Aruncare · foc",
    castFrost: "Aruncare · ger",
    hitFire: "Lovit · foc",
    hitFrost: "Lovit · ger",
    travelFire: "Vraja zboară · foc",
    travelFrost: "Vraja zboară · ger",
    testList: "Lista de test",
    swap: "Schimbă părțile",
    reducedMotion: "Mișcare redusă",
    measure: "Măsurătoare",
    window: (seconds: number) => `ultimele ${count(seconds, "secundă", "secunde")}`,
    fps: "Cadre pe secundă",
    frameAvg: "Timp între cadre, mediu",
    frameWorst: "Timp între cadre, cel mai lung",
    workAvg: "Lucrul scenei pe cadru, mediu",
    workWorst: "Lucrul scenei pe cadru, cel mai lung",
    shapes: "Forme desenate în cadru",
    shapesValue: (drawn: number, dropped: number) =>
      dropped > 0 ? `${drawn}, încă ${dropped} peste buget` : `${drawn}`,
    ms: (value: string) => `${value} ms`,
    remeasure: "Măsoară din nou",
    sides: (left: string, right: string) => `Stânga: ${left}. Dreapta: ${right}.`,
  },

  /** Tooltips: statuses on characters and runes on spell cards (DESIGN.md, "Principii UX") */
  statuses: statusNames,
  /** The short name on a status chip: the ice shield reads „Scut 25”, the pending pulse „Puls 24”. */
  statusShort: {
    burn: statusNames.burn,
    pool: statusNames.pool,
    slow: statusNames.slow,
    shield: statusNames.shield,
    iceShield: statusNames.shield,
    dodge: statusNames.dodge,
    pulse: "Puls",
  },
  /** The full accessible name of a status chip: „Arsură, 6 damage pe tură, încă 2 ture”. */
  statusAria: {
    burn: (damage: number, turnsLeft: number) =>
      `${statusNames.burn}, ${damage} damage pe tură, încă ${turns(turnsLeft)}`,
    pool: (damage: number, turnsLeft: number) =>
      `${statusNames.pool}, ${damage} damage pe tură, încă ${turns(turnsLeft)}`,
    slow: (turnsLeft: number) => `${statusNames.slow}, încă ${turns(turnsLeft)}`,
    shield: (absorb: number) => `${statusNames.shield}, oprește ${absorb} damage`,
    iceShield: (absorb: number) => `${statusNames.iceShield}, oprește ${absorb} damage`,
    dodge: `${statusNames.dodge}, tura asta`,
    pulse: (damage: number) => `${statusNames.pulse}, ${damage} damage tura următoare`,
  },
  statusTooltips: {
    burn: (damage: number, turnsLeft: number) =>
      `${damage} damage la finalul turei, încă ${turns(turnsLeft)}. Trece prin scut. O stinge un scut de gheață.`,
    pool: (damage: number, turnsLeft: number) =>
      `${damage} damage la finalul turei, încă ${turns(turnsLeft)}. Trece prin scut.`,
    slow: (gain: number, usual: number) =>
      `La finalul turei primești +${gain} mană în loc de +${usual}.`,
    shield: (absorb: number) =>
      `Oprește încă ${absorb} damage din lovituri directe, până la finalul turei următoare.`,
    iceShield: (absorb: number) =>
      `Oprește încă ${absorb} damage din lovituri directe și stinge arsura. Explozia îl sparge.`,
    dodge: "Anulează prima vrajă directă care te lovește tura asta.",
    pulse: (damage: number) => `${damage} damage la faza de atac a turei următoare.`,
  },
  runeTooltips,
} as const;

export type Copy = typeof ro;
