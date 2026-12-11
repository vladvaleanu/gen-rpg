import { MockInterpreter, type SpellInterpreter } from "@arena/interpreter";
import { CASES } from "./cases";
import { evaluate, scoreByGroup } from "./evaluate";

/**
 * Usage: pnpm eval [-- --interpreter mock]
 * Runs the 50 test incantations and prints the score by group and every failing case. With the
 * mock, a failing case the word rules should read fails the run (exit code 1).
 */
function interpreterFrom(args: readonly string[]): SpellInterpreter {
  const index = args.indexOf("--interpreter");
  const name = index === -1 ? "mock" : args[index + 1];
  if (name === "mock") return new MockInterpreter();
  throw new Error(`unknown interpreter: ${name} (available: mock)`);
}

const interpreter = interpreterFrom(process.argv.slice(2).filter((arg) => arg !== "--"));
const results = await evaluate(interpreter, CASES);

console.log(`Interpreter: ${interpreter.id}`);
for (const [group, { passed, total }] of scoreByGroup(results)) {
  console.log(`  ${group.padEnd(8)} ${passed}/${total}`);
}
const failing = results.filter((result) => !result.passed);
for (const result of failing) {
  const tag = result.modelOnly ? " (model only)" : "";
  console.log(
    `- ${result.id}${tag} „${result.text}” → ${result.got}: ${result.problems.join("; ")}`,
  );
}
const blocking = failing.filter((result) => interpreter.id !== "mock" || !result.modelOnly);
console.log(`${results.length - failing.length}/${results.length} passed`);
if (interpreter.id === "mock" && blocking.length > 0) process.exitCode = 1;
