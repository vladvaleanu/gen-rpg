<script lang="ts">
/**
 * /ui-lab: every component of the design system in every state of its spec
 * (docs/design-system/components.md), for Vlad's approval and for the browser captures. Static
 * and deterministic: fixed samples, no clock, no randomness; with reduced motion nothing moves.
 * The state captions quote the spec's states tables; everything inside the components comes
 * from `ro` and the catalog.
 */
import { REJECTION_MESSAGES } from "@arena/runes";
import AbilitySlot from "../components/AbilitySlot.svelte";
import Button from "../components/Button.svelte";
import ClassCard from "../components/ClassCard.svelte";
import CrowdReaction from "../components/CrowdReaction.svelte";
import FailureMessage from "../components/FailureMessage.svelte";
import FavorMeter from "../components/FavorMeter.svelte";
import HpBar from "../components/HpBar.svelte";
import IncantationField from "../components/IncantationField.svelte";
import ManaPips from "../components/ManaPips.svelte";
import NamePlate from "../components/NamePlate.svelte";
import Panel from "../components/Panel.svelte";
import ResultSummary from "../components/ResultSummary.svelte";
import RoomCode from "../components/RoomCode.svelte";
import RuneChip from "../components/RuneChip.svelte";
import RuneCircle from "../components/RuneCircle.svelte";
import SpellCard from "../components/SpellCard.svelte";
import StatusChip from "../components/StatusChip.svelte";
import TextField from "../components/TextField.svelte";
import Tooltip from "../components/Tooltip.svelte";
import TurnLogEntry from "../components/TurnLogEntry.svelte";
import TurnTimer from "../components/TurnTimer.svelte";
import { ro } from "../copy/ro";
import { type LogPart, runeView, type SpellView } from "../lib/view";
import Showcase from "./ui-lab/Showcase.svelte";
import State from "./ui-lab/State.svelte";
import * as s from "./ui-lab/samples";

interface ButtonState {
  readonly label: string;
  readonly demo?: "hover" | "pressed" | "focus";
  readonly disabled?: boolean;
  readonly pending?: boolean;
}

const buttonStates: readonly ButtonState[] = [
  { label: "normal" },
  { label: "hover", demo: "hover" },
  { label: "apăsat", demo: "pressed" },
  { label: "focus", demo: "focus" },
  { label: "dezactivat", disabled: true },
  { label: "în așteptarea serverului", pending: true },
];

interface ButtonVariant {
  readonly label: string;
  readonly variant: "primary" | "secondary";
  readonly tone: "interface" | "fire" | "frost";
  readonly text: string;
}

const buttonVariants: readonly ButtonVariant[] = [
  {
    label: "primary · interface",
    variant: "primary",
    tone: "interface",
    text: ro.lobby.createRoom,
  },
  {
    label: "primary · fire",
    variant: "primary",
    tone: "fire",
    text: ro.battle.cast(s.lanceDeJar.mana),
  },
  {
    label: "primary · frost",
    variant: "primary",
    tone: "frost",
    text: ro.battle.cast(s.valDeChiciura.mana),
  },
  { label: "secondary", variant: "secondary", tone: "interface", text: ro.result.backToLobby },
];

interface BarSlot {
  readonly spell: SpellView;
  readonly type: "ability" | "grimoire" | "improvisation";
}

/** The Ash Mage's bar: 3 abilities, 3 Grimoire spells, the Improvisation. */
const bar: readonly BarSlot[] = [
  { spell: s.mingeDeFoc, type: "ability" },
  { spell: s.scutDeCenusa, type: "ability" },
  { spell: s.flacaraLenta, type: "ability" },
  { spell: s.lanceDeCenusa, type: "grimoire" },
  { spell: s.ploaieDeScantei, type: "grimoire" },
  { spell: s.zidDeJar, type: "grimoire" },
  { spell: s.lanceDeJar, type: "improvisation" },
];
const groups = [
  { label: ro.battle.slots.abilities, from: 0, to: 3 },
  { label: ro.battle.slots.grimoire, from: 3, to: 6 },
  { label: ro.battle.slots.improvisation, from: 6, to: 7 },
];

const runeIds = (spell: SpellView) => spell.runes.map((rune) => rune.id);
const burnFor = ro.battle.log.statusFor(ro.statuses.burn, s.statuses.burn.turnsLeft ?? 0);

const openLog: readonly {
  turn: number;
  who: string;
  spell?: SpellView;
  result: readonly LogPart[];
  current: boolean;
}[] = [
  {
    turn: 7,
    who: ro.common.you,
    spell: s.lanceDeJar,
    result: [
      { text: ro.battle.log.hit(s.lanceDeJar.stats.directDamage) },
      { text: burnFor, status: "burn", element: "fire" },
    ],
    current: true,
  },
  {
    turn: 7,
    who: s.players.opponent,
    spell: s.lamaRece,
    result: [
      { text: ro.battle.log.hit(s.lamaRece.stats.directDamage) },
      { text: ro.battle.log.ignoresShield },
    ],
    current: true,
  },
  {
    turn: 7,
    who: ro.statuses.burn,
    result: [
      {
        text: ro.battle.log.hit(s.burnDamage),
        status: "burn",
        element: "fire",
      },
    ],
    current: true,
  },
  {
    turn: 6,
    who: ro.battle.log.passed(s.players.opponent),
    result: [{ text: ro.battle.log.regen(s.manaRegen) }],
    current: false,
  },
  {
    turn: 6,
    who: ro.common.you,
    spell: s.lanceDeCenusa,
    result: [{ text: ro.battle.log.hit(s.lanceDeCenusa.stats.directDamage) }],
    current: false,
  },
];

const crowdVariants = [
  {
    label: "improvizație",
    line: ro.favor.crowdRises(s.lanceDeJar.name),
    delta: s.favorStep,
  },
  {
    label: "vrajă nouă în meci",
    line: ro.favor.crowdRises(s.flacaraLenta.name),
    delta: s.favorStep,
  },
  {
    label: "interacțiune între elemente",
    line: ro.favor.crowdInteraction,
    delta: s.favorStep,
  },
  {
    label: "mai multe motive",
    line: ro.favor.crowdRises(s.lanceDeJar.name),
    delta: 2 * s.favorStep,
  },
  { label: "repetare", line: ro.favor.crowdBored(s.mingeDeFoc.name), delta: -s.favorStep },
];
</script>

<main class="lab">
  <header class="intro">
    <h1>Arena de Cenușă · /ui-lab</h1>
    <p>
      Cele 21 de componente din docs/design-system/components.md, în toate stările lor. Cifrele vin
      din catalog, textele din ro.ts.
    </p>
  </header>

  <!-- Button -->
  <Showcase name="Button">
    {#each buttonVariants as variant (variant.label)}
      <div class="row">
        <p class="row-label">{variant.label}</p>
        {#each buttonStates as state (state.label)}
          <State label={state.label}>
            <Button
              label={variant.text}
              variant={variant.variant}
              tone={variant.tone}
              demo={state.demo}
              disabled={state.disabled}
              pending={state.pending}
            />
          </State>
        {/each}
      </div>
    {/each}
    <State label="dezactivat, cu motivul alături">
      <Button
        label={ro.battle.cast(s.lanceDeJar.mana)}
        variant="primary"
        tone="fire"
        disabled
        reason={ro.failures.needMana(s.lanceDeJar.mana, s.manaAfterLance)}
      />
    </State>
    <State label="mare, 52 px (ecranele din afara luptei)">
      <Button label={ro.entry.submit} variant="primary" large />
    </State>
    <State label="secundar, mare">
      <Button label={ro.common.back} large />
    </State>
    <State label="cu iconiță">
      <Button label={ro.lobby.copyLink} icon="link" />
    </State>
  </Showcase>

  <!-- Panel -->
  <Showcase name="Panel">
    <State label="default" width={320}>
      <Panel title={ro.grimoire.title} info={ro.grimoire.spellCount(3)} headingLevel={3}>
        <p class="text">{ro.grimoire.subtitle}</p>
      </Panel>
    </State>
    <State label="raised" width={320}>
      <Panel variant="raised">
        <p class="text">{ro.preparation.improvisationHint}</p>
      </Panel>
    </State>
    <State label="overlay" width={320} scene>
      <Panel variant="overlay" title={ro.battle.log.title} headingLevel={3}>
        <p class="text">{ro.battle.log.passed(s.players.opponent)}</p>
      </Panel>
    </State>
    <State label="dock" width={320} scene>
      <Panel variant="dock" title={ro.battle.slots.abilities} headingLevel={3}>
        <p class="text">{ro.battle.cardEmpty}</p>
      </Panel>
    </State>
    <State label="normal" width={320}>
      <Panel title={ro.preparation.title} headingLevel={3}>
        <p class="text">{ro.preparation.subtitle}</p>
      </Panel>
    </State>
    <State label="activ (dock-ul, cât timp alegi)" width={320} scene>
      <Panel variant="dock" state="active" title={ro.battle.slots.improvisation} headingLevel={3}>
        <p class="text">{ro.battle.cardEmptyHint}</p>
      </Panel>
    </State>
    <State label="inactiv (dock-ul în rezolvare)" width={320} scene>
      <Panel variant="dock" state="inactive" title={ro.battle.resolving} headingLevel={3}>
        <p class="text">{ro.battle.chosen}</p>
      </Panel>
    </State>
  </Showcase>

  <!-- AbilitySlot -->
  <Showcase name="AbilitySlot">
    <State label="bara de jos: grupuri, Mag de Cenușă, 7 mană" full>
      <div class="slot-bar">
        {#each groups as group (group.label)}
          <div class="slot-group">
            <p class="group-label">{group.label}</p>
            <div class="slots">
              {#each bar.slice(group.from, group.to) as slot, index (slot.spell.name)}
                <AbilitySlot
                  name={slot.spell.name}
                  type={slot.type}
                  form={slot.spell.form}
                  element={slot.spell.element}
                  cost={slot.spell.mana}
                  hotkey={group.from + index + 1}
                  affordable={slot.spell.mana <= s.manaNow}
                  tooltip={s.tooltipOf(slot.spell)}
                />
              {/each}
            </div>
          </div>
        {/each}
      </div>
    </State>
    <State label="normal">
      <AbilitySlot
        name={s.mingeDeFoc.name}
        type="ability"
        form={s.mingeDeFoc.form}
        element="fire"
        cost={s.mingeDeFoc.mana}
        hotkey={1}
        tooltip={s.tooltipOf(s.mingeDeFoc)}
      />
    </State>
    <State label="hover">
      <AbilitySlot
        name={s.mingeDeFoc.name}
        type="ability"
        form={s.mingeDeFoc.form}
        element="fire"
        cost={s.mingeDeFoc.mana}
        hotkey={1}
        demo="hover"
      />
    </State>
    <State label="selectat">
      <AbilitySlot
        name={s.mingeDeFoc.name}
        type="ability"
        form={s.mingeDeFoc.form}
        element="fire"
        cost={s.mingeDeFoc.mana}
        hotkey={1}
        selected
      />
    </State>
    <State label="selectat și focus">
      <AbilitySlot
        name={s.mingeDeFoc.name}
        type="ability"
        form={s.mingeDeFoc.form}
        element="fire"
        cost={s.mingeDeFoc.mana}
        hotkey={1}
        selected
        demo="focus"
      />
    </State>
    <State label="reîncărcare">
      <AbilitySlot
        name={s.lanceDeCenusa.name}
        type="grimoire"
        form={s.lanceDeCenusa.form}
        element="fire"
        cost={s.lanceDeCenusa.mana}
        cooldown={s.lanceDeCenusa.cooldown}
        hotkey={4}
      />
    </State>
    <State label="mană insuficientă">
      <AbilitySlot
        name={s.lanceDeJar.name}
        type="improvisation"
        form={s.lanceDeJar.form}
        element="fire"
        cost={s.lanceDeJar.mana}
        hotkey={7}
        affordable={false}
      />
    </State>
    <State label="dezactivat">
      <AbilitySlot
        name={s.scutDeCenusa.name}
        type="ability"
        form={s.scutDeCenusa.form}
        element="fire"
        cost={s.scutDeCenusa.mana}
        hotkey={2}
        disabled
      />
    </State>
    <State label="gol (Improvizație)">
      <AbilitySlot
        type="improvisation"
        element="fire"
        hotkey={7}
        tooltip={{ title: ro.battle.slots.improvisation, body: ro.battle.slots.emptyImprovisation }}
      />
    </State>
    <State label="gol (Grimoar)">
      <AbilitySlot type="grimoire" element="fire" hotkey={6} />
    </State>
    <State label="ger">
      <AbilitySlot
        name={s.lovituraDeGheata.name}
        type="ability"
        form={s.lovituraDeGheata.form}
        element="frost"
        cost={s.lovituraDeGheata.mana}
        hotkey={1}
      />
    </State>
    <State label="focus de tastatură: tooltip imediat" tooltipRoom width={300}>
      <AbilitySlot
        name={s.scutDeCenusa.name}
        type="ability"
        form={s.scutDeCenusa.form}
        element="fire"
        cost={s.scutDeCenusa.mana}
        hotkey={2}
        tooltip={s.tooltipOf(s.scutDeCenusa)}
        demo="focus"
      />
    </State>
    <State label="ales pentru tură: celelalte sloturi dezactivate" full>
      <div class="slots">
        {#each bar as slot, index (slot.spell.name)}
          <AbilitySlot
            name={slot.spell.name}
            type={slot.type}
            form={slot.spell.form}
            element={slot.spell.element}
            cost={slot.spell.mana}
            hotkey={index + 1}
            selected={index === bar.length - 1}
            disabled={index !== bar.length - 1}
          />
        {/each}
      </div>
    </State>
  </Showcase>

  <!-- RuneChip -->
  <Showcase name="RuneChip">
    <State label="formă · element · efect, cu fragmentele autorului">
      <ul class="chips" role="list">
        {#each s.lanceDeJar.runes as rune (rune.id)}
          <li><RuneChip {rune} element="fire" showQuote /></li>
        {/each}
      </ul>
    </State>
    <State label="element: ger">
      <ul class="chips" role="list">
        {#each s.valDeChiciura.runes.slice(0, 2) as rune (rune.id)}
          <li><RuneChip {rune} element="frost" showQuote /></li>
        {/each}
      </ul>
    </State>
    <State label="normal, fără fragment („implicită”)">
      <ul class="chips" role="list">
        <li><RuneChip rune={runeView("fire")} element="fire" showQuote /></li>
      </ul>
    </State>
    <State label="hover" tooltipRoom width={300}>
      <ul class="chips" role="list">
        <li><RuneChip rune={runeView("explosion")} element="fire" demo="hover" /></li>
      </ul>
    </State>
    <State label="focus" tooltipRoom width={300}>
      <ul class="chips" role="list">
        <li><RuneChip rune={runeView("burn")} element="fire" demo="focus" /></li>
      </ul>
    </State>
    <State label="așezare (în ritual)">
      <ul class="chips" role="list">
        {#each s.lanceDeJar.runes as rune, index (rune.id)}
          <li><RuneChip {rune} element="fire" placing order={index} /></li>
        {/each}
      </ul>
    </State>
    <State label="tăiată („Ajustat”)">
      <ul class="chips" role="list">
        {#each s.lanceDeJar.cut as rune (rune.id)}
          <li><RuneChip {rune} element="fire" cut showQuote /></li>
        {/each}
      </ul>
    </State>
    <State label="văzută de adversar">
      <ul class="chips" role="list">
        {#each s.lamaRece.runes as rune (rune.id)}
          <li><RuneChip {rune} element="frost" showPoints={false} /></li>
        {/each}
      </ul>
    </State>
  </Showcase>

  <!-- SpellCard -->
  <Showcase name="SpellCard">
    <State label="gata (full, improvizația ta)">
      <SpellCard spell={s.lanceDeCenusa} pertinent showQuotes />
    </State>
    <State label="ajustată">
      <SpellCard spell={s.lanceDeJar} pertinent showQuotes />
    </State>
    <State label="mană insuficientă">
      <SpellCard spell={s.lanceDeJar} pertinent showQuotes state="noMana" mana={s.manaAfterLance} />
    </State>
    <State label="în reîncărcare">
      <SpellCard spell={s.lanceDeCenusa} pertinent state="cooldown" cooldownLeft={1} />
    </State>
    <State label="aleasă pentru tură (Cavaler de Ger)">
      <SpellCard spell={s.valDeChiciura} pertinent showQuotes state="chosen" />
    </State>
    <State label="în așezare: runele intră, bara se umple, numele se scrie">
      <SpellCard spell={s.lanceDeJar} showQuotes state="settling" placed={2} nameLetters={8} />
    </State>
    <State label="compact (pregătire, rezultat, lista Grimoarului)">
      <SpellCard spell={s.lanceDeCenusa} variant="compact" />
    </State>
    <State label="compact, în reîncărcare">
      <SpellCard spell={s.lanceDeCenusa} variant="compact" state="cooldown" cooldownLeft={1} />
    </State>
    <State label="opponent (jurnal, bannerul vrăjii adversarului)">
      <SpellCard spell={s.lamaRece} variant="opponent" />
    </State>
  </Showcase>

  <!-- HpBar -->
  <Showcase name="HpBar">
    <State label="plină" width={320}>
      <HpBar current={s.mageHp} max={s.mageHp} />
    </State>
    <State label="lovită" width={320}>
      <HpBar current={s.mageHpNow} max={s.mageHp} lastDamage={s.mageHit} />
    </State>
    <State label="cu scut" width={320}>
      <HpBar
        current={s.mageHpNow}
        max={s.mageHp}
        shield={{ amount: s.ashShield, element: "fire" }}
      />
    </State>
    <State label="la zero" width={320}>
      <HpBar current={0} max={s.mageHp} />
    </State>
    <State label="oglindită" width={320}>
      <HpBar
        current={s.knightHpNow}
        max={s.knightHp}
        lastDamage={s.knightHit}
        shield={{ amount: s.rimeShield, element: "frost" }}
        mirrored
      />
    </State>
  </Showcase>

  <!-- ManaPips -->
  <Showcase name="ManaPips">
    <State label="normal">
      <ManaPips current={s.manaNow} max={s.maxMana} nextGain={s.manaRegen} />
    </State>
    <State label="previzualizare cost">
      <ManaPips
        current={s.manaNow}
        max={s.maxMana}
        cost={s.lanceDeJar.mana}
        nextGain={s.manaRegen}
      />
    </State>
    <State label="nu-ți ajunge">
      <ManaPips
        current={s.manaAfterLance}
        max={s.maxMana}
        cost={s.lanceDeJar.mana}
        nextGain={s.manaRegen}
      />
    </State>
    <State label="regenerare">
      <ManaPips current={s.manaNow} max={s.maxMana} regen={s.manaRegen} nextGain={s.manaRegen} />
    </State>
    <State label="încetinit (tooltip-ul pietrelor)" tooltipRoom width={320}>
      <ManaPips current={s.manaNow} max={s.maxMana} nextGain={s.slowedRegen} demo="focus" />
    </State>
    <State label="la adversar (oglindită)">
      <ManaPips current={s.manaAfterLance} max={s.maxMana} nextGain={s.manaRegen} mirrored />
    </State>
  </Showcase>

  <!-- StatusChip -->
  <Showcase name="StatusChip">
    <State label="stările jocului">
      <ul class="chips" role="list">
        <li><StatusChip status={s.statuses.burn} /></li>
        <li><StatusChip status={s.statuses.pool} /></li>
        <li><StatusChip status={s.statuses.slow} /></li>
        <li><StatusChip status={s.statuses.shield} /></li>
        <li><StatusChip status={s.statuses.iceShield} /></li>
        <li><StatusChip status={s.statuses.dodge} /></li>
        <li><StatusChip status={s.statuses.pulse} /></li>
      </ul>
    </State>
    <State label="nou">
      <StatusChip status={s.statuses.burn} state="new" />
    </State>
    <State label="reîmprospătat">
      <StatusChip status={s.statuses.pool} state="refreshed" />
    </State>
    <State label="ultima tură">
      <StatusChip status={s.statuses.burnLast} />
    </State>
    <State label="stins / expirat">
      <StatusChip status={s.statuses.burnLast} state="expired" />
    </State>
    <State label="compact (mai mult de 3 stări)">
      <ul class="chips" role="list">
        <li><StatusChip status={s.statuses.burn} compact /></li>
        <li><StatusChip status={s.statuses.pool} compact /></li>
        <li><StatusChip status={s.statuses.slow} compact /></li>
        <li><StatusChip status={s.statuses.shield} compact /></li>
      </ul>
    </State>
    <State label="focus: tooltip" tooltipRoom width={300}>
      <StatusChip status={s.statuses.iceShield} demo="focus" />
    </State>
  </Showcase>

  <!-- FavorMeter -->
  <Showcase name="FavorMeter">
    <State label="0 / 5">
      <FavorMeter value={0} max={s.maxFavor} />
    </State>
    <State label="1–4 / 5">
      <FavorMeter value={3} max={s.maxFavor} />
    </State>
    <State label="5 / 5">
      <FavorMeter value={s.maxFavor} max={s.maxFavor} />
    </State>
    <State label="câștig">
      <FavorMeter value={4} max={s.maxFavor} change={s.favorStep} />
    </State>
    <State label="pierdere">
      <FavorMeter value={2} max={s.maxFavor} change={-s.favorStep} />
    </State>
    <State label="plate, oglindită (adversarul)">
      <FavorMeter value={2} max={s.maxFavor} mirrored />
    </State>
    <State label="compact">
      <FavorMeter value={4} max={s.maxFavor} variant="compact" />
    </State>
    <State label="large">
      <FavorMeter value={3} max={s.maxFavor} variant="large" />
    </State>
    <State label="large, 5 / 5">
      <FavorMeter value={s.maxFavor} max={s.maxFavor} variant="large" />
    </State>
  </Showcase>

  <!-- Tooltip -->
  <Showcase name="Tooltip">
    <State label="ascuns" tooltipRoom width={300}>
      <ul class="chips" role="list">
        <li><RuneChip rune={runeView("explosion")} element="fire" /></li>
      </ul>
    </State>
    <State label="la hover (deasupra țintei)" tooltipRoom width={300}>
      <ul class="chips" role="list">
        <li><RuneChip rune={runeView("explosion")} element="fire" demo="hover" /></li>
      </ul>
    </State>
    <State label="la focus (imediat)" tooltipRoom width={300}>
      <ul class="chips" role="list">
        <li><RuneChip rune={runeView("explosion")} element="fire" demo="focus" /></li>
      </ul>
    </State>
    <State label="închis (Esc, ieșirea mouse-ului, pierderea focusului)" tooltipRoom width={300}>
      <ul class="chips" role="list">
        <li><RuneChip rune={runeView("explosion")} element="fire" /></li>
      </ul>
    </State>
    <State label="rună">
      <Tooltip id="lab-tooltip-rune" content={runeView("explosion").tooltip} open placement="inline" />
    </State>
    <State label="slot (vrajă)">
      <Tooltip
        id="lab-tooltip-slot"
        content={s.tooltipOf(s.scutDeCenusa)}
        element="fire"
        open
        placement="inline"
      />
    </State>
    <State label="stare">
      <Tooltip id="lab-tooltip-status" content={s.statuses.burn.tooltip} open placement="inline" />
    </State>
  </Showcase>

  <!-- FailureMessage -->
  <Showcase name="FailureMessage">
    <State label="respingeri (Mag de Cenușă)" width={520}>
      {#each s.rejectionCategories as category (category)}
        <FailureMessage
          kind="rejection"
          message={REJECTION_MESSAGES[category].ashMage}
          note={ro.failures.rejectedNote}
        />
      {/each}
    </State>
    <State label="respingeri (Cavaler de Ger)" width={520}>
      {#each s.rejectionCategories as category (category)}
        <FailureMessage
          kind="rejection"
          message={REJECTION_MESSAGES[category].frostKnight}
          note={ro.failures.rejectedNote}
        />
      {/each}
    </State>
    <State label="mană insuficientă" width={520}>
      <FailureMessage
        kind="mana"
        message={ro.failures.needMana(s.lanceDeJar.mana, s.manaAfterLance)}
        note={ro.failures.needManaNote}
      />
    </State>
    <State label="risipire" width={520}>
      <FailureMessage kind="dissipated" message={ro.failures.dissipated} note={ro.failures.dissipatedNote} />
    </State>
    <State label="apare · vizibil" width={520}>
      <FailureMessage kind="rejection" message={REJECTION_MESSAGES.summon.ashMage} />
    </State>
    <State label="cu cuvinte subliniate" width={560}>
      <IncantationField
        element="fire"
        value={s.healingIncantation}
        state="rejected"
        underline={[s.healingQuote]}
        failure={{
          kind: "rejection",
          message: REJECTION_MESSAGES.healing.ashMage,
          note: ro.failures.rejectedNote,
        }}
      />
    </State>
  </Showcase>

  <!-- NamePlate -->
  <Showcase name="NamePlate">
    <State label="tu" scene>
      <NamePlate
        side="you"
        name={s.players.you}
        classId="ashMage"
        hp={{ current: s.mageHpNow, max: s.mageHp, shield: { amount: s.ashShield, element: "fire" } }}
        mana={{ current: s.manaNow, max: s.maxMana, cost: s.lanceDeJar.mana }}
        nextGain={s.manaRegen}
        favor={{ value: 4, max: s.maxFavor, change: s.favorStep }}
        statuses={[s.statuses.shield, s.statuses.pulse]}
      />
    </State>
    <State label="adversar, alege" scene>
      <NamePlate
        side="opponent"
        name={s.players.opponent}
        classId="frostKnight"
        hp={{ current: s.knightHpNow, max: s.knightHp }}
        mana={{ current: s.manaAfterLance, max: s.maxMana }}
        nextGain={s.manaRegen}
        favor={{ value: 2, max: s.maxFavor }}
        statuses={[s.statuses.burn]}
      />
    </State>
    <State label="adversar, canalizează" scene>
      <NamePlate
        side="opponent"
        name={s.players.opponent}
        classId="frostKnight"
        hp={{ current: s.knightHpNow, max: s.knightHp, lastDamage: s.knightHit }}
        mana={{ current: s.manaAfterLance, max: s.maxMana }}
        nextGain={s.manaRegen}
        favor={{ value: 2, max: s.maxFavor }}
        statuses={[s.statuses.burn, s.statuses.pool]}
        activity="channeling"
        label={`${ro.battle.opponent.plate} · ${ro.battle.opponent.channeling}`}
      />
    </State>
    <State label="adversar, a ales" scene>
      <NamePlate
        side="opponent"
        name={s.players.opponent}
        classId="frostKnight"
        hp={{ current: s.knightHpNow, max: s.knightHp }}
        mana={{ current: s.manaAfterLance, max: s.maxMana }}
        nextGain={s.manaRegen}
        favor={{ value: 2, max: s.maxFavor }}
        statuses={[s.statuses.iceShield]}
        activity="ready"
        label={`${ro.battle.opponent.plate} · ${ro.battle.opponent.ready}`}
      />
    </State>
    <State label="se reconectează" scene>
      <NamePlate
        side="opponent"
        name={s.players.opponent}
        classId="frostKnight"
        hp={{ current: s.knightHpNow, max: s.knightHp }}
        mana={{ current: s.manaAfterLance, max: s.maxMana }}
        nextGain={s.manaRegen}
        favor={{ value: 1, max: s.maxFavor }}
        reconnecting={48}
        label={`${ro.battle.opponent.plate} · ${ro.battle.opponent.reconnecting("0:48")}`}
      />
    </State>
    <State label="oglindită (adversarul, cu mai mult de 3 stări)" scene>
      <NamePlate
        side="opponent"
        name={s.players.opponent}
        classId="frostKnight"
        hp={{ current: s.knightHpNow, max: s.knightHp, shield: { amount: s.rimeShield, element: "frost" } }}
        mana={{ current: s.manaNow, max: s.maxMana }}
        nextGain={s.manaRegen}
        favor={{ value: 3, max: s.maxFavor }}
        statuses={[s.statuses.burn, s.statuses.pool, s.statuses.iceShield, s.statuses.dodge]}
        label={`${ro.battle.opponent.plate} · ${s.players.opponent}`}
      />
    </State>
  </Showcase>

  <!-- TurnTimer -->
  <Showcase name="TurnTimer">
    <State label="alegi">
      <TurnTimer turn={7} seconds={18} phase="choosing" element="fire" />
    </State>
    <State label="ultimele 10 s">
      <TurnTimer turn={7} seconds={8} phase="choosing" element="fire" />
    </State>
    <State label="incantezi">
      <TurnTimer turn={7} seconds={18} phase="incanting" element="fire" />
    </State>
    <State label="ai ales">
      <TurnTimer turn={7} seconds={12} phase="chosen" element="fire" />
    </State>
    <State label="rezolvare">
      <TurnTimer turn={7} seconds={0} phase="resolving" element="fire" />
    </State>
    <State label="timp expirat">
      <TurnTimer turn={7} seconds={0} phase="expired" element="fire" />
    </State>
  </Showcase>

  <!-- RuneCircle -->
  <Showcase name="RuneCircle">
    <State label="ascuns">
      <div class="empty-circle"><RuneCircle state="hidden" element="fire" /></div>
    </State>
    <State label="canalizare">
      <RuneCircle state="channeling" element="fire" />
    </State>
    <State label="așezare (2 din 4 rune)">
      <RuneCircle state="settling" element="fire" runes={runeIds(s.lanceDeJar).slice(0, 2)} />
    </State>
    <State label="gata">
      <RuneCircle state="ready" element="fire" runes={runeIds(s.lanceDeJar)} />
    </State>
    <State label="gata (3 rune, ger)">
      <RuneCircle state="ready" element="frost" runes={runeIds(s.lamaRece)} />
    </State>
    <State label="risipire">
      <RuneCircle state="dissipating" element="fire" />
    </State>
    <State label="retragere">
      <RuneCircle state="retracting" element="fire" />
    </State>
    <State label="la adversar (canalizare, fără rune)">
      <RuneCircle state="channeling" element="frost" opponent />
    </State>
    <State label="la adversar (gata, fără rune)">
      <RuneCircle state="ready" element="frost" runes={runeIds(s.lamaRece)} opponent />
    </State>
    <State label="mic, 32 px (TurnTimer)">
      <RuneCircle state="channeling" element="fire" size={32} />
    </State>
  </Showcase>

  <!-- TurnLogEntry -->
  <Showcase name="TurnLogEntry">
    <State label="jurnal deschis: tura curentă sus, ture vechi dedesubt" scene>
      <div class="log">
        <div class="log-head">
          <p class="log-title">{ro.battle.log.title}</p>
          <Button label={ro.battle.log.hide} icon="chevron" expanded controls="lab-log-open" />
        </div>
        <div role="log" aria-live="polite" aria-label={ro.battle.log.title}>
          <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
          <ol id="lab-log-open" class="entries" tabindex="0">
            {#each openLog as entry, index (index)}
              <TurnLogEntry
                turn={entry.turn}
                who={entry.who}
                spell={entry.spell === undefined
                  ? undefined
                  : { name: entry.spell.name, element: entry.spell.element, runes: runeIds(entry.spell) }}
                result={entry.result}
                current={entry.current}
              />
            {/each}
          </ol>
        </div>
      </div>
    </State>
    <State label="jurnal pliat: doar ultimul rând" scene>
      <div class="log">
        <div class="log-head">
          <p class="log-title">{ro.battle.log.title}</p>
          <Button label={ro.battle.log.title} icon="log" expanded={false} controls="lab-log-folded" />
        </div>
        <div role="log" aria-live="polite" aria-label={ro.battle.log.title}>
          <ol id="lab-log-folded" class="entries">
            <TurnLogEntry
              turn={7}
              who={ro.statuses.burn}
              result={[{ text: ro.battle.log.hit(s.burnDamage), status: "burn", element: "fire" }]}
              current
            />
          </ol>
        </div>
      </div>
    </State>
    <State label="crainic (announcer)" scene>
      <div class="log">
        <div class="log-head">
          <p class="log-title">{ro.announcer.title}</p>
          <Button label={ro.battle.log.hide} icon="chevron" expanded controls="lab-log-announcer" />
        </div>
        <div role="log" aria-live="polite" aria-label={ro.announcer.title}>
          <ol id="lab-log-announcer" class="entries">
            <TurnLogEntry
              variant="announcer"
              turn={3}
              who={s.players.opponent}
              spell={{ name: s.zidDeBruma.name, element: "frost", runes: runeIds(s.zidDeBruma) }}
              line={ro.announcer.shieldUp(ro.announcer.fighter.frostKnight, s.zidDeBruma.name, s.rimeShield)}
              result={[{ text: ro.battle.log.hitYou(s.zidDeBruma.stats.directDamage) }]}
              current
            />
            <TurnLogEntry
              variant="announcer"
              turn={3}
              who={ro.common.you}
              spell={{ name: s.flacaraLenta.name, element: "fire", runes: runeIds(s.flacaraLenta) }}
              line={ro.announcer.pulsePending(ro.announcer.fighter.ashMage)}
              favor={ro.favor.logLine(ro.favor.delta(s.favorStep), ro.favor.reasons.newSpell)}
              current
            />
            <TurnLogEntry
              variant="announcer"
              turn={2}
              who={s.players.opponent}
              spell={{ name: s.lamaRece.name, element: "frost", runes: runeIds(s.lamaRece) }}
              line={ro.announcer.hit(s.lamaRece.name, ro.announcer.fighterObject.ashMage)}
              result={[
                { text: ro.battle.log.hitYou(s.lamaRece.stats.directDamage) },
                { text: ro.battle.log.ignoresShield },
              ]}
            />
          </ol>
        </div>
      </div>
    </State>
  </Showcase>

  <!-- CrowdReaction -->
  <Showcase name="CrowdReaction">
    {#each crowdVariants as variant (variant.label)}
      <State label={variant.label} scene>
        <CrowdReaction line={variant.line} delta={variant.delta} />
      </State>
    {/each}
    <State label="adversarul" scene width={420}>
      <div class="crowds">
        <CrowdReaction line={ro.favor.crowdCheers(s.players.opponent)} delta={s.favorStep} align="end" />
      </div>
    </State>
    <State label="apare · vizibil" scene>
      <CrowdReaction line={ro.favor.crowdRises(s.lanceDeJar.name)} delta={s.favorStep} />
    </State>
    <State label="pleacă" scene>
      <CrowdReaction line={ro.favor.crowdRises(s.lanceDeJar.name)} delta={s.favorStep} leaving />
    </State>
    <State label="două anunțuri: al tău primul, al adversarului dedesubt" scene width={480}>
      <div class="crowds">
        <CrowdReaction line={ro.favor.crowdRises(s.lanceDeJar.name)} delta={s.favorStep} />
        <CrowdReaction line={ro.favor.crowdCheers(s.players.opponent)} delta={s.favorStep} align="end" />
      </div>
    </State>
  </Showcase>

  <!-- IncantationField -->
  <Showcase name="IncantationField">
    <State label="gol (exemplele, prima dată)" width={560}>
      <IncantationField element="fire" examples={ro.incantation.examples.ashMage} />
    </State>
    <State label="focus" width={560}>
      <IncantationField element="fire" demo="focus" />
    </State>
    <State label="scrii („Incantează” devine principal)" width={560}>
      <IncantationField element="fire" value={s.lanceIncantation} demo="focus" />
    </State>
    <State label="aproape de limită" width={560}>
      <IncantationField element="fire" value={s.nearLimitIncantation} />
    </State>
    <State label="la limită" width={560}>
      <IncantationField element="fire" value={s.atLimitIncantation} />
    </State>
    <State label="incantezi (cuvintele se aprind)" width={560}>
      <IncantationField element="fire" value={s.lanceIncantation} state="incanting" />
    </State>
    <State label="respinsă" width={560}>
      <IncantationField
        element="fire"
        value={s.healingIncantation}
        state="rejected"
        underline={[s.healingQuote]}
        failure={{
          kind: "rejection",
          message: REJECTION_MESSAGES.healing.ashMage,
          note: ro.failures.rejectedNote,
        }}
      />
    </State>
    <State label="risipită" width={560}>
      <IncantationField
        element="fire"
        value={s.lanceIncantation}
        state="dissipated"
        failure={{ kind: "dissipated", message: ro.failures.dissipated, note: ro.failures.dissipatedNote }}
      />
    </State>
    <State label="folosit în tura asta" width={560}>
      <IncantationField element="fire" value={s.lanceIncantation} state="used" />
    </State>
    <State label="dezactivat (în rezolvare)" width={560}>
      <IncantationField element="fire" state="disabled" />
    </State>
    <State label="în Grimoar, 150 px (Cavaler de Ger)" width={560}>
      <IncantationField
        element="frost"
        size="grimoire"
        examples={ro.incantation.examples.frostKnight}
      />
    </State>
  </Showcase>

  <!-- TextField -->
  <Showcase name="TextField">
    <State label="gol">
      <TextField
        label={ro.entry.nameLabel}
        placeholder={ro.entry.namePlaceholder}
        rule={ro.entry.nameRule}
        maxlength={16}
        autocomplete="nickname"
      />
    </State>
    <State label="focus">
      <TextField
        label={ro.entry.nameLabel}
        placeholder={ro.entry.namePlaceholder}
        rule={ro.entry.nameRule}
        maxlength={16}
        demo="focus"
      />
    </State>
    <State label="scrii">
      <TextField
        label={ro.entry.nameLabel}
        value={s.players.you}
        rule={ro.entry.nameRule}
        maxlength={16}
        counter
      />
    </State>
    <State label="eroare">
      <TextField
        label={ro.entry.nameLabel}
        value={s.players.you.slice(0, 2)}
        rule={ro.entry.nameRule}
        error={ro.entry.errors.tooShort}
        maxlength={16}
      />
    </State>
    <State label="dezactivat">
      <TextField
        label={ro.entry.nameLabel}
        value={s.players.you}
        rule={ro.entry.nameRule}
        maxlength={16}
        disabled
      />
    </State>
    <State label="code, scrii">
      <TextField
        label={ro.lobby.codeLabel}
        variant="code"
        value={s.roomCode.slice(0, 2)}
        rule={ro.lobby.codeHint}
        demo="focus"
      />
    </State>
    <State label="code, eroare">
      <TextField
        label={ro.lobby.codeLabel}
        variant="code"
        value={s.roomCode}
        rule={ro.lobby.codeHint}
        error={ro.lobby.errors.notFound}
      />
    </State>
  </Showcase>

  <!-- ClassCard -->
  <Showcase name="ClassCard">
    <State label="normal · selectat (grupul radio)" full>
      <div class="classes" role="radiogroup" aria-label={ro.classSelect.title}>
        <ClassCard classId="ashMage" selected tabindex={0} />
        <ClassCard classId="frostKnight" tabindex={-1} />
      </div>
    </State>
    <State label="hover">
      <div role="radiogroup" aria-label={ro.classSelect.title}>
        <ClassCard classId="frostKnight" demo="hover" />
      </div>
    </State>
    <State label="focus">
      <div role="radiogroup" aria-label={ro.classSelect.title}>
        <ClassCard classId="frostKnight" demo="focus" />
      </div>
    </State>
    <State label="selectat și focus">
      <div role="radiogroup" aria-label={ro.classSelect.title}>
        <ClassCard classId="frostKnight" selected demo="focus" />
      </div>
    </State>
  </Showcase>

  <!-- RoomCode -->
  <Showcase name="RoomCode">
    <State label="afișat">
      <RoomCode mode="display" code={s.roomCode} link={s.roomLink} />
    </State>
    <State label="copiat">
      <RoomCode mode="display" code={s.roomCode} link={s.roomLink} copied />
    </State>
    <State label="aștepți adversarul">
      <RoomCode mode="display" code={s.roomCode} link={s.roomLink} waiting />
    </State>
    <State label="introducere, gol">
      <RoomCode mode="entry" demo="focus" />
    </State>
    <State label="introducere, parțial">
      <RoomCode mode="entry" code={s.roomCode.slice(0, 2)} demo="focus" />
    </State>
    <State label="complet">
      <RoomCode mode="entry" code={s.roomCode} />
    </State>
    <State label="cameră negăsită / plină">
      <RoomCode mode="entry" code={s.roomCode} failure={ro.lobby.errors.notFound} />
    </State>
  </Showcase>

  <!-- ResultSummary -->
  <Showcase name="ResultSummary">
    <State label="victorie · una păstrată · favoritul mulțimii (5 / 5)">
      <ResultSummary
        outcome="victory"
        reason={ro.result.reasons.opponentFell(s.players.opponent, 6)}
        turns={6}
        totalDamage={s.totalDamage}
        strongest={{
          name: s.lanceDeJar.name,
          element: "fire",
          damage: s.lanceDeJar.stats.directDamage,
        }}
        favor={{ value: s.maxFavor, max: s.maxFavor, sources: s.favorSources }}
        improvisations={[s.lanceDeJar, s.lanceDeCenusa]}
        kept={0}
        opponentName={s.players.opponent}
        announce={false}
      />
    </State>
    <State label="înfrângere · fără improvizații · revanșă cerută">
      <ResultSummary
        outcome="defeat"
        reason={ro.result.reasons.youFell(7)}
        turns={7}
        totalDamage={s.totalDamage - s.lanceDeJar.stats.directDamage}
        favor={{ value: 2, max: s.maxFavor, sources: s.favorSources.slice(1) }}
        improvisations={[]}
        rematch="asked"
        opponentName={s.players.opponent}
        announce={false}
      />
    </State>
    <State label="egal · adversarul vrea revanșă">
      <ResultSummary
        outcome="draw"
        reason={ro.result.reasons.bothFell(9)}
        turns={9}
        totalDamage={s.totalDamage}
        strongest={{
          name: s.lanceDeCenusa.name,
          element: "fire",
          damage: s.lanceDeCenusa.stats.directDamage,
        }}
        favor={{ value: 3, max: s.maxFavor, sources: s.favorSources }}
        improvisations={[s.lanceDeCenusa]}
        rematch="offered"
        opponentName={s.players.opponent}
        announce={false}
      />
    </State>
    <State label="adversarul a plecat">
      <ResultSummary
        outcome="victory"
        reason={ro.result.opponentLeft(s.players.opponent)}
        turns={4}
        totalDamage={s.lanceDeJar.stats.directDamage}
        favor={{ value: 1, max: s.maxFavor, sources: s.favorSources.slice(0, 1) }}
        improvisations={[s.lanceDeJar]}
        opponentName={s.players.opponent}
        opponentLeft
        announce={false}
      />
    </State>
  </Showcase>
</main>

<style>
  .lab {
    min-height: 100vh;
    max-width: 1440px;
    margin: 0 auto;
    padding-bottom: var(--space-12);
    color: var(--text);
    font: var(--type-body);
  }
  .intro {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    padding: var(--space-8) var(--space-6) var(--space-6);
  }
  h1 {
    margin: 0;
    font: var(--type-title-lg);
    letter-spacing: var(--type-title-lg-tracking);
  }
  .intro p {
    margin: 0;
    max-width: 720px;
    font: var(--type-ui);
    font-weight: 400;
    color: var(--text-muted);
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: var(--space-6);
    flex-basis: 100%;
  }
  .row-label {
    width: 160px;
    margin: 0;
    padding-top: var(--space-6);
    font: var(--type-num-sm);
    color: var(--text-muted);
  }
  .text {
    margin: 0;
    font: var(--type-ui);
    font-weight: 400;
    color: var(--text-muted);
  }

  .slot-bar {
    display: flex;
    gap: var(--space-4);
    align-items: flex-end;
  }
  .slot-group {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }
  .group-label {
    margin: 0;
    font: var(--type-caption);
    color: var(--text-muted);
  }
  .slots {
    display: flex;
    gap: var(--space-2);
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: var(--space-2) var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .empty-circle {
    width: 120px;
    height: 120px;
    border: var(--border-hairline) dashed var(--border);
    border-radius: var(--radius-round);
  }

  .log {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    width: 360px;
    padding: var(--space-2);
    background: var(--panel-overlay);
    border: var(--border-hairline) solid var(--border);
    border-radius: var(--radius-lg);
  }
  .log-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-left: var(--space-2);
  }
  .log-title {
    margin: 0;
    font: var(--type-section);
    letter-spacing: var(--type-section-tracking);
    color: var(--gold);
  }
  .entries {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    max-height: 420px;
    margin: 0;
    padding: 0;
    overflow-y: auto;
    list-style: none;
    border-radius: var(--radius-md);
  }
  .entries:focus-visible {
    outline: var(--border-focus) solid var(--text);
    outline-offset: var(--border-focus-offset);
  }

  .crowds {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-2);
    width: 100%;
  }

  .classes {
    display: flex;
    gap: var(--space-6);
  }

  /* With reduced motion nothing in the lab moves: every state shows its resting frame. */
  @media (prefers-reduced-motion: reduce) {
    .lab :global(*),
    .lab :global(*::before),
    .lab :global(*::after) {
      animation: none !important;
      transition: none !important;
    }
  }
</style>
