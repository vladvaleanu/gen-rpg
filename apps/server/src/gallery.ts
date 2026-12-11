import type { ArchiveRevision, ArchiveZone } from "./archive";

/**
 * The design gallery shown at the server's address until the game client exists (stage 6).
 * Hand-written Romanian text; values from the design tokens (docs/DESIGN.md, "Culori").
 */

export function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const stem = (file: string) => file.replace(/\.(dc\.)?html$|\.png$/, "");

function statusTone(status: string): string {
  if (status.startsWith("aprobat")) return "#7BD88F";
  if (status.startsWith("înlocuit")) return "#A69CB8";
  return "#E2B65C";
}

function revisionCard(revision: ArchiveRevision): string {
  const base = `/design/${encodeURIComponent(revision.zone)}/${encodeURIComponent(revision.folder)}`;
  const pageByStem = new Map(revision.pages.map((p) => [stem(p.split("/").pop() ?? p), p]));
  const shots = revision.captures
    .map((file) => {
      const name = stem(file);
      const page = pageByStem.get(name);
      const pageLink = page
        ? ` · <a href="${base}/${page.split("/").map(encodeURIComponent).join("/")}">pagina</a>`
        : "";
      return `<figure><a href="${base}/captures/${encodeURIComponent(file)}"><img src="${base}/captures/${encodeURIComponent(file)}" alt="${escapeHtml(name)}" loading="lazy" width="1440" height="900"></a><figcaption>${escapeHtml(name)}${pageLink}</figcaption></figure>`;
    })
    .join("");
  const status = revision.status
    ? `<span class="badge" style="color: ${statusTone(revision.status)}; border-color: ${statusTone(revision.status)}">${escapeHtml(revision.status.split(/[(.;]/)[0]?.trim() ?? "")}</span>`
    : "";
  const empty = revision.captures.length === 0 ? `<p class="mut">Revizia nu are capturi.</p>` : "";
  return `<article class="rev"><header><h3>${escapeHtml(revision.title)}</h3>${status}</header><p class="mut small">${escapeHtml(revision.status)} · <a href="${base}/README.md">notele reviziei</a></p>${empty}<div class="grid">${shots}</div></article>`;
}

export function renderGallery(
  zones: readonly ArchiveZone[],
  meta: { commit: string | null },
): string {
  const nav = zones
    .map((z) => `<a href="#${escapeHtml(z.id)}">${escapeHtml(z.title)}</a>`)
    .join("");
  const sections = zones
    .map((zone) => {
      const body =
        zone.revisions.length === 0
          ? `<p class="mut">Încă nimic arhivat aici.</p>`
          : zone.revisions.map(revisionCard).join("");
      return `<section id="${escapeHtml(zone.id)}"><h2>${escapeHtml(zone.title)}</h2><p class="mut">${escapeHtml(zone.blurb)}</p>${body}</section>`;
    })
    .join("");
  const commit = meta.commit ? ` · versiunea ${escapeHtml(meta.commit)}` : "";
  return `<!doctype html>
<html lang="ro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Arena de Cenușă · galeria de design</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&amp;family=Inter:wght@400;500;600&amp;display=swap" rel="stylesheet">
<style>
:root{color-scheme:dark}
body{margin:0;background:#0B0A10;color:#F1ECE2;font:400 15px/1.5 Inter,system-ui,sans-serif}
a{color:#E2B65C}a:hover{color:#F3D48F}
a:focus-visible{outline:2px solid #F1ECE2;outline-offset:2px}
.wrap{max-width:1320px;margin:0 auto;padding:40px 24px 80px}
h1,h2,h3{font-family:Cinzel,serif;font-weight:700;margin:0}
h1{font-size:40px}h2{font-size:26px;margin-top:56px}h3{font-size:17px}
.mut{color:#A69CB8}.small{font-size:13px}
.top{display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;align-items:flex-end;padding-bottom:24px;border-bottom:1px solid #3A3145}
nav{display:flex;flex-wrap:wrap;gap:16px;margin-top:16px;font-size:14px}
.note{margin:24px 0 0;padding:14px 18px;background:#15111D;border:1px solid #3A3145;border-radius:14px;max-width:760px}
.rev{margin-top:20px;padding:18px 20px;background:#15111D;border:1px solid #3A3145;border-radius:14px}
.rev header{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}
.badge{display:inline-flex;align-items:center;height:24px;padding:0 9px;border:1px solid;border-radius:6px;font-size:12px;font-weight:600}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px;margin-top:12px}
figure{margin:0}
figure img{display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;border:1px solid #3A3145;border-radius:10px;background:#15111D}
figcaption{margin-top:6px;font-size:13px;color:#A69CB8}
</style>
</head>
<body>
<div class="wrap">
<div class="top"><div><h1>Arena de Cenușă</h1><p class="mut" style="margin:6px 0 0">Galeria de design a prototipului${commit}</p><nav>${nav}</nav></div></div>
<p class="note">Jocul vine în etapele 6–8. Până atunci, aici sunt mockup-urile și designurile, pe revizii, exact cum au fost arhivate. Apasă pe o captură ca s-o vezi mare; „pagina” deschide sursa ei.</p>
${sections}
</div>
</body>
</html>
`;
}
