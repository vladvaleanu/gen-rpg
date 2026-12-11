# RoomCode

Codul de 5 litere al unei camere: afișat, copiat sau introdus.

**Anatomie**

1. 5 celule de 48 × 56 px, `panel-raised`, contur `border-strong`, rază 10 px, 8 px între ele.
2. Litera: JetBrains Mono 28, 500, `text`, spațiere 0,12em.
3. Acțiunea: la afișare, `Button` secundar „Copiază linkul”; la introducere, `Button` principal „Intră”.
4. Indiciul: Inter 12, `text-muted` („Trimite linkul sau codul adversarului.”).

**Alfabet:** A–Z fără O și I (fără cifre): `ABCDEFGHJKLMNPQRSTUVWXYZ`. Literele mici se transformă în
majuscule; orice alt caracter se ignoră.

**Stări**

| Stare | Cum arată |
| --- | --- |
| afișat | celulele pline; codul poate fi selectat |
| copiat | butonul spune „Link copiat”, cu bifă, 2 s |
| introducere, gol | celule cu contur punctat, cursorul în prima |
| introducere, parțial | celulele completate pline, următoarea cu inel de focus |
| complet | „Intră” devine principal |
| cameră negăsită / plină | `FailureMessage` sub celule; codul rămâne, editabil |
| aștepți adversarul | codul afișat, iar alături locul gol al adversarului din lobby |

**Date:** codul, linkul de invitație, starea introducerii, rezultatul încercării.

**Tastatură:** scrii direct literele; `Backspace` șterge; lipirea unui link sau a unui cod extrage codul;
`Enter` intră.

**Accesibilitate:** la afișare, `aria-label` cu literele despărțite („K V R T M”); la introducere, un singur
`<input>` cu `aria-label="Codul camerei, 5 litere"`, desenat în 5 celule. Introducerea e un `TextField` în
varianta `code`, cu aceleași reguli de alfabet.
