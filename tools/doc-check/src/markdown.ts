/**
 * Small Markdown readers for checking docs/DESIGN.md against the code. They only understand
 * what the design document uses: ATX headings and pipe tables.
 */

export interface Table {
  readonly header: readonly string[];
  readonly rows: readonly (readonly string[])[];
}

/** The body of a section: from its heading to the next heading of the same or a higher level. */
export function section(markdown: string, heading: string): string {
  const lines = markdown.split(/\r?\n/);
  const start = lines.findIndex(
    (line) => /^#{1,6} /.test(line) && line.replace(/^#+ /, "").trim() === heading,
  );
  if (start === -1) throw new Error(`heading not found in the document: ${heading}`);
  const level = lines[start]?.match(/^#+/)?.[0].length ?? 1;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    const hashes = lines[i]?.match(/^(#+) /)?.[1];
    if (hashes !== undefined && hashes.length <= level) {
      end = i;
      break;
    }
  }
  return lines.slice(start + 1, end).join("\n");
}

function splitRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

/** Every pipe table in a block of Markdown, in order. */
export function tables(markdown: string): Table[] {
  const found: Table[] = [];
  let block: string[][] = [];
  const flush = () => {
    const [header, ...rest] = block;
    if (header) found.push({ header, rows: rest });
    block = [];
  };
  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*\|/.test(line)) {
      const cells = splitRow(line);
      if (!cells.every((cell) => /^:?-{3,}:?$/.test(cell))) block.push(cells);
    } else if (block.length > 0) {
      flush();
    }
  }
  if (block.length > 0) flush();
  return found;
}

export function tableIn(markdown: string, heading: string, index = 0): Table {
  const table = tables(section(markdown, heading))[index];
  if (!table) throw new Error(`no table #${index} under "${heading}"`);
  return table;
}

/** The row whose first cell matches. */
export function rowOf(table: Table, firstCell: string): readonly string[] {
  const row = table.rows.find((cells) => cells[0] === firstCell);
  if (!row) throw new Error(`no row "${firstCell}" in the table`);
  return row;
}

/** Integers and decimals (Romanian comma) in a text, in order. Signs are ignored. */
export function numbersIn(text: string): number[] {
  return (text.match(/\d+(?:,\d+)?/g) ?? []).map((n) => Number(n.replace(",", ".")));
}

/** A Romanian list: "a, b sau c" or "a, b și c" → ["a", "b", "c"]. */
export function listItems(text: string): string[] {
  return text
    .split(/,\s*|\s+sau\s+|\s+și\s+/)
    .map((item) => item.replace(/\s*\(.*?\)\s*/g, " ").trim())
    .filter(Boolean);
}

/** Removes the „…” quotes around a hand-written text. */
export function unquote(text: string): string {
  return text.replace(/^„/, "").replace(/”$/, "").trim();
}
