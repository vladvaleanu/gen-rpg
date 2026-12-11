import { catalog } from "@arena/runes";
import type { ClassAnalysis, FlaggedSpell } from "./analysis";
import type { SimConfig } from "./config";
import {
  CLASS_LABEL,
  type DuelOutcome,
  type DuelStats,
  duelStats,
  onTarget,
  type SpellUse,
  spellImpact,
} from "./duels";
import type { SpellMetrics } from "./metrics";

/** Romanian number format: one decimal, comma separator. */
export function formatNumber(value: number, decimals = 1): string {
  return value.toFixed(decimals).replace(".", ",");
}

function formatRatio(ratio: number): string {
  const percent = Math.round((ratio - 1) * 100);
  return `${percent > 0 ? "+" : ""}${percent}%`;
}

const METRIC_LABEL: Record<SimConfig["metric"], string> = {
  valuePerMana: "valoare/mană",
  damagePerMana: "damage/mană",
};

function spellTable(rows: readonly SpellMetrics[], analysis: ClassAnalysis, config: SimConfig) {
  const header = [
    "| # | Vrajă | Putere | Mană | Instant | 3 ture | Cu scut 15 | Apărare | Control | Damage/mană | Valoare/mană | Față de mediană |",
    "| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
  ];
  const lines = rows.map((s, i) => {
    const groupMedian = analysis.groups.find((g) => g.mana === s.mana)?.median ?? Number.NaN;
    const ratio = s[config.metric] / groupMedian;
    return `| ${i + 1} | ${s.label} | ${s.power} | ${s.mana} | ${s.instantDamage} | ${s.damage} | ${s.damageVsShield} | ${formatNumber(s.defense)} | ${formatNumber(s.control)} | ${formatNumber(s.damagePerMana)} | ${formatNumber(s.valuePerMana)} | ${formatRatio(ratio)} |`;
  });
  return [...header, ...lines].join("\n");
}

function flaggedList(items: readonly FlaggedSpell[], config: SimConfig, empty: string): string {
  if (items.length === 0) return empty;
  return items
    .map(
      (f) =>
        `- **${f.metrics.label}** (${f.metrics.mana} mană): ${METRIC_LABEL[config.metric]} ${formatNumber(f.metrics[config.metric])}, mediana grupului ${formatNumber(f.median)} (${formatRatio(f.ratio)}).`,
    )
    .join("\n");
}

function classSection(analysis: ClassAnalysis, config: SimConfig): string {
  const groups = [
    `| Mană | Vrăji | Mediana ${METRIC_LABEL[config.metric]} |`,
    "| ---: | ---: | ---: |",
    ...analysis.groups.map((g) => `| ${g.mana} | ${g.count} | ${formatNumber(g.median)} |`),
  ].join("\n");
  const size = config.tableSize;
  const top = analysis.spells.slice(0, size);
  const bottom = analysis.spells.slice(-size).reverse();

  return [
    `## ${analysis.label} (${analysis.hp} HP)`,
    "",
    `${analysis.spells.length} vrăji valide.`,
    "",
    "### Mediane pe cost",
    "",
    groups,
    "",
    `### Top ${size} (${METRIC_LABEL[config.metric]})`,
    "",
    spellTable(top, analysis, config),
    "",
    `### Bottom ${size} (cele mai slabe întâi)`,
    "",
    spellTable(bottom, analysis, config),
    "",
    "### Outlieri",
    "",
    flaggedList(analysis.outliers, config, "Niciunul."),
    "",
    "### Capcane (informativ)",
    "",
    flaggedList(analysis.traps, config, "Niciuna."),
  ].join("\n");
}

export function renderReport(
  analyses: readonly ClassAnalysis[],
  config: SimConfig,
  duels: readonly DuelOutcome[] = [],
): string {
  const pct = (factor: number) => `${Math.round(factor * 100)}%`;
  const summary = [
    "| Clasă | Vrăji valide | Outlieri | Capcane | Mediana valoare/mană | Mediana damage/mană |",
    "| --- | ---: | ---: | ---: | ---: | ---: |",
    ...analyses.map(
      (a) =>
        `| ${a.label} | ${a.spells.length} | ${a.outliers.length} | ${a.traps.length} | ${formatNumber(a.medianValuePerMana)} | ${formatNumber(a.medianDamagePerMana)} |`,
    ),
  ].join("\n");

  return [
    "# Raport de echilibru",
    "",
    `Generat de \`pnpm sim\` din catalogul de rune (lexicon v${catalog.lexiconVersion}, echilibru v${catalog.balanceVersion}). Nu se editează de mână.`,
    "",
    "## Ipoteze",
    "",
    `- **Orizont:** ${config.horizonTurns} ture, inclusiv tura în care e aruncată vraja. Arsura și Bazinul lovesc de la finalul primei ture.`,
    `- **Două scenarii:** adversar fără scut și adversar cu un scut de ${config.referenceShield} al elementului lui (gheață pentru Cavaler, deci Explozia Magului îl sparge).`,
    `- **Valoare** = media damage-ului din cele două scenarii (damage întârziat × ${formatNumber(config.delayedDamageFactor, 2)}) + apărare (scut propriu × ${formatNumber(config.ownShieldFactor, 2)}, Eschivă = ${config.dodgeValue}) + control (1 mană luată = ${config.manaValue}).`,
    `- **Outlier:** ${METRIC_LABEL[config.metric]} peste ${pct(config.outlierAbove)} din mediana clasei la același cost în mană. **Capcană:** sub ${pct(config.trapBelow)}, doar informativ.`,
    "",
    "## Rezumat",
    "",
    summary,
    "",
    ...analyses.flatMap((a) => [classSection(a, config), ""]),
    ...(duels.length > 0 ? [duelSection(duels, config), ""] : []),
  ].join("\n");
}

const STRATEGY_LABEL = { aggressive: "agresivă", defensive: "defensivă", mixed: "mixtă" } as const;
type ClassSide = "ashMage" | "frostKnight";

function percent(share: number): string {
  return `${Math.round(share * 100)}%`;
}

function duelRow(label: string, stats: DuelStats): string {
  return `| ${label} | ${stats.matches} | ${percent(stats.wins.ashMage)} | ${percent(stats.wins.frostKnight)} | ${percent(stats.draws)} | ${percent(stats.score.ashMage)} | ${formatNumber(stats.averageTurns)} | ${percent(stats.withinTarget)} | ${percent(stats.byTurnLimit)} |`;
}

/** Why the duels miss the target, in words; empty when they meet it. */
export function targetMisses(stats: DuelStats, config: SimConfig): string[] {
  const [low, high] = config.targetWinRate;
  const misses: string[] = [];
  for (const classId of ["ashMage", "frostKnight"] as const) {
    const score = stats.score[classId];
    if (score < low || score > high) {
      misses.push(
        `${CLASS_LABEL[classId]} are scorul ${percent(score)} (ținta ${percent(low)}–${percent(high)})`,
      );
    }
  }
  const [min, max] = config.targetTurns;
  if (stats.averageTurns < min || stats.averageTurns > max) {
    misses.push(
      `un meci durează în medie ${formatNumber(stats.averageTurns)} ture (ținta ${min}–${max})`,
    );
  }
  return misses;
}

function spellUseTable(duels: readonly DuelOutcome[], classId: ClassSide): string {
  const total = new Map<string, SpellUse>();
  for (const outcome of duels) {
    for (const [name, use] of Object.entries(outcome.spells[classId])) {
      const sum = total.get(name) ?? { casts: 0, damage: 0 };
      total.set(name, { casts: sum.casts + use.casts, damage: sum.damage + use.damage });
    }
  }
  const casts = [...total.values()].reduce((sum, use) => sum + use.casts, 0);
  const rows = [...total.entries()]
    .sort((a, b) => b[1].casts - a[1].casts || a[0].localeCompare(b[0]))
    .slice(0, 10)
    .map(
      ([name, use]) =>
        `| ${name} | ${use.casts} | ${percent(use.casts / casts)} | ${formatNumber(use.damage / use.casts)} |`,
    );
  return [
    "| Vrajă | Aruncări | Din total | Damage direct pe aruncare |",
    "| --- | ---: | ---: | ---: |",
    ...rows,
  ].join("\n");
}

function impactList(duels: readonly DuelOutcome[], classId: ClassSide, size: number): string {
  const list = spellImpact(duels).filter((impact) => impact.classId === classId);
  const line = (i: (typeof list)[number]) =>
    `- ${i.label}: ${percent(i.winRate)} victorii în ${i.matches} de meciuri`;
  return [
    "Cu cele mai multe victorii când e în Grimoar:",
    "",
    ...list.slice(0, size).map(line),
    "",
    "Cu cele mai puține:",
    "",
    ...list.slice(-size).reverse().map(line),
  ].join("\n");
}

export function duelSection(duels: readonly DuelOutcome[], config: SimConfig): string {
  const stats = duelStats(duels, config);
  const [low, high] = config.targetWinRate;
  const ids = Object.keys(STRATEGY_LABEL) as (keyof typeof STRATEGY_LABEL)[];
  const pairs = ids.flatMap((mage) =>
    ids.map((knight) => {
      const subset = duels.filter((d) => d.mage === mage && d.knight === knight);
      return duelRow(
        `${STRATEGY_LABEL[mage]} / ${STRATEGY_LABEL[knight]}`,
        duelStats(subset, config),
      );
    }),
  );
  return [
    "## Dueluri",
    "",
    `${CLASS_LABEL.ashMage} contra ${CLASS_LABEL.frostKnight}, prin motor: ${config.duelGrimoires} grimoare de câte 3 vrăji eșantionate pe clasă (seed \`${config.duelSeed}\`), fiecare pereche de grimoare cu fiecare pereche de strategii, fără improvizații. **Ținta:** fiecare clasă cu un scor între ${percent(low)} și ${percent(high)} (egalul contează pe jumătate) și meciuri de ${config.targetTurns[0]}–${config.targetTurns[1]} ture în medie.`,
    "",
    onTarget(stats, config)
      ? "**În țintă.**"
      : `**În afara țintei:** ${targetMisses(stats, config).join("; ")}. CI-ul se oprește până la o decizie nouă.`,
    "",
    "| Strategii (Mag / Cavaler) | Meciuri | Mag câștigă | Cavalerul câștigă | Egal | Scor Mag | Ture în medie | 5–7 ture | La limita de ture |",
    "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
    duelRow("**Total**", stats),
    ...pairs,
    "",
    `### Vrăjile aruncate (${CLASS_LABEL.ashMage})`,
    "",
    spellUseTable(duels, "ashMage"),
    "",
    `### Vrăjile aruncate (${CLASS_LABEL.frostKnight})`,
    "",
    spellUseTable(duels, "frostKnight"),
    "",
    `### Vrăjile din Grimoar care contează (${CLASS_LABEL.ashMage}, informativ)`,
    "",
    impactList(duels, "ashMage", 5),
    "",
    `### Vrăjile din Grimoar care contează (${CLASS_LABEL.frostKnight}, informativ)`,
    "",
    impactList(duels, "frostKnight", 5),
  ].join("\n");
}
