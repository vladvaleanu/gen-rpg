import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { analyzeAll } from "./analysis";
import { DEFAULT_CONFIG, type SimConfig } from "./config";
import { duelStats, onTarget, playDuels } from "./duels";
import { formatNumber, renderReport, targetMisses } from "./report";

/**
 * Usage: pnpm sim [-- --above 1.25 --below 0.75 --metric valuePerMana --shield 15 --grimoires 30
 *   --out path]
 * Writes tools/balance-sim/report.md by default.
 */
function readConfig(): { config: SimConfig; out: string } {
  const { values } = parseArgs({
    // pnpm may forward the "--" separator itself.
    args: process.argv.slice(2).filter((arg) => arg !== "--"),
    options: {
      above: { type: "string" },
      below: { type: "string" },
      metric: { type: "string" },
      shield: { type: "string" },
      grimoires: { type: "string" },
      out: { type: "string" },
    },
  });
  const number = (raw: string | undefined, fallback: number) => {
    if (raw === undefined) return fallback;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= 0) throw new Error(`invalid number: ${raw}`);
    return parsed;
  };
  const metric = values.metric ?? DEFAULT_CONFIG.metric;
  if (metric !== "valuePerMana" && metric !== "damagePerMana") {
    throw new Error(`--metric must be valuePerMana or damagePerMana, got ${metric}`);
  }
  return {
    config: {
      ...DEFAULT_CONFIG,
      metric,
      outlierAbove: number(values.above, DEFAULT_CONFIG.outlierAbove),
      trapBelow: number(values.below, DEFAULT_CONFIG.trapBelow),
      referenceShield: number(values.shield, DEFAULT_CONFIG.referenceShield),
      duelGrimoires: Math.round(number(values.grimoires, DEFAULT_CONFIG.duelGrimoires)),
    },
    out: values.out ?? fileURLToPath(new URL("../report.md", import.meta.url)),
  };
}

const { config, out } = readConfig();
const analyses = analyzeAll(config);
const duels = playDuels(config);
writeFileSync(out, renderReport(analyses, config, duels));

for (const analysis of analyses) {
  console.log(
    `${analysis.label}: ${analysis.spells.length} spells, ${analysis.outliers.length} outliers, ${analysis.traps.length} traps, median value/mana ${formatNumber(analysis.medianValuePerMana)}`,
  );
  for (const outlier of analysis.outliers) {
    console.log(`  outlier: ${outlier.metrics.label} (${formatNumber(outlier.ratio * 100, 0)}%)`);
  }
}
const stats = duelStats(duels, config);
console.log(
  `Duels: ${stats.matches} matches, Mage score ${formatNumber(stats.score.ashMage * 100, 0)}%, Knight score ${formatNumber(stats.score.frostKnight * 100, 0)}%, ${formatNumber(stats.averageTurns)} turns on average`,
);
if (!onTarget(stats, config)) {
  // Blocking since PR 3.7: a catalog change that takes the duels off target needs a new decision.
  const prefix = process.env.GITHUB_ACTIONS === "true" ? "::error::" : "";
  console.log(`${prefix}Duels off target: ${targetMisses(stats, config).join("; ")}`);
  process.exitCode = 1;
}
console.log(`Report written to ${out}`);
