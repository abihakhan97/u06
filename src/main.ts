import { fetchJson, urlFor } from "./api";
import { parseDepartures } from "./parse";
import { renderDepartures } from "./render";
import type { Departure } from "./types";
import "./style.css";

// Hämtar avgångar från Centralen.
const url = urlFor("sl", "1002");
const latency = 800;

// ---------- 1. el – HTML-element ----------

function find(selector: string): HTMLElement {
  const found = document.querySelector<HTMLElement>(selector);

  if (!found) throw new Error(`Hittar inte ${selector} i index.html`);

  return found;
}

function findButton(selector: string): HTMLButtonElement {
  const found = document.querySelector(selector);

  if (!(found instanceof HTMLButtonElement)) {
    throw new Error(`${selector} är inte en knapp`);
  }

  return found;
}

const el = {
  loadButton: findButton("#load-button"),
  loadLabel: find(".load-button__label"),
  status: find("#status"),
  list: find("#list"),
};

// ---------- 2. state – appens data ----------

const state: {
  departures: Departure[];
  skipped: number;
} = {
  departures: [],
  skipped: 0,
};

// ---------- 3. Actions ----------

// Visar avgångarna och uppdaterar statusmeddelandet.
function render(): void {
  renderDepartures(el.list, state.departures);

  const skipped =
    state.skipped > 0 ? ` ${state.skipped} avgångar kunde inte visas.` : "";

  el.status.textContent = `Visar ${state.departures.length} avgångar.${skipped}`;
}

type ButtonState = "idle" | "loading" | "success" | "error";

const BUTTON_LABEL: Record<ButtonState, string> = {
  idle: "Ladda avgångar",
  loading: "Laddar…",
  success: "Klart!",
  error: "Försök igen",
};

let resetTimer: number | undefined;

// Uppdaterar knappens text och utseende.
function setButtonState(buttonState: ButtonState): void {
  el.loadButton.dataset.state = buttonState;
  el.loadLabel.textContent = BUTTON_LABEL[buttonState];
  el.loadButton.disabled = buttonState === "loading";

  window.clearTimeout(resetTimer);

  if (buttonState === "success") {
    resetTimer = window.setTimeout(() => setButtonState("idle"), 1500);
  }
}

// Hämtar, kontrollerar och visar avgångar från SL.
async function load(): Promise<void> {
  setButtonState("loading");
  el.status.textContent = "Hämtar avgångar…";

  try {
    const data = await fetchJson(url, latency);

    const parsed = parseDepartures(data);

    state.departures = parsed.departures;
    state.skipped = parsed.skipped;

    render();

    setButtonState("success");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    setButtonState("error");

    el.status.textContent = `Kunde inte hämta avgångar (${message}).`;
  }
}

// ---------- 4. Wiring ----------

el.loadButton.addEventListener("click", () => void load());
