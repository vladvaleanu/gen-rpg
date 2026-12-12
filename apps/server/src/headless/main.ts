import { parseArgs } from "node:util";
import { playHeadlessMatch } from "./play";

/**
 * Usage: pnpm headless [-- --url https://arena-de-cenusa.up.railway.app] [--timeout 300]
 * Two headless players play a whole match against the server and print the result. The exit code
 * is 1 when the match does not reach its end.
 */
const { values } = parseArgs({
  // pnpm may forward the "--" separator itself.
  args: process.argv.slice(2).filter((arg) => arg !== "--"),
  options: { url: { type: "string" }, timeout: { type: "string" } },
});
const url = (values.url ?? "http://localhost:2567").replace(/\/$/, "");
const timeoutMs = Number(values.timeout ?? 300) * 1000;

try {
  const report = await playHeadlessMatch({ url, timeoutMs });
  console.log(`Room ${report.roomCode} on ${url}`);
  console.log(
    `Result: ${report.result.reason}, winner ${report.result.winner ?? "none"}, turn ${report.result.turn}`,
  );
  for (const seat of report.seats) {
    console.log(
      `  ${seat.name} (${seat.classId}): ${seat.improvisations} improvisations, ${seat.passes} passes`,
    );
  }
} catch (error) {
  console.error(`Headless match failed on ${url}:`, error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
