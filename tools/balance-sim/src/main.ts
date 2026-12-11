import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { analyzeAll } from "./analysis";
import { DEFAULT_CONFIG, type SimConfig } from "./config";
import { formatNumber, renderReport } from "./report";

/**
 * Usage: pnpm sim [-- --above 1.25 --below 0.75 --metric valuePerMana --shield 15 --out path]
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
    },
    out: values.out ?? fileURLToPath(new URL("../report.md", import.meta.url)),
  };
}

const { config, out } = readConfig();
const analyses = analyzeAll(config);
writeFileSync(out, renderReport(analyses, config));

for (const analysis of analyses) {
  console.log(
    `${analysis.label}: ${analysis.spells.length} spells, ${analysis.outliers.length} outliers, ${analysis.traps.length} traps, median value/mana ${formatNumber(analysis.medianValuePerMana)}`,
  );
  for (const outlier of analysis.outliers) {
    console.log(`  outlier: ${outlier.metrics.label} (${formatNumber(outlier.ratio * 100, 0)}%)`);
  }
}
console.log(`Report written to ${out}`);
