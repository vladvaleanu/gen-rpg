import { catalog } from "@arena/runes";
import type { ClassAnalysis, FlaggedSpell } from "./analysis";
import type { SimConfig } from "./config";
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

export function renderReport(analyses: readonly ClassAnalysis[], config: SimConfig): string {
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
  ].join("\n");
}
