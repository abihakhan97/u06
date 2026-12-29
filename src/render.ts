import type { Departure, DepartureStatus } from "./types";

// Säkerställer att alla möjliga statusar hanteras.
function assertNever(value: never): never {
  throw new Error("Okänd status: " + JSON.stringify(value));
}

// Omvandlar avgångens status till svensk text.
function getStatusText(status: DepartureStatus): string {
  switch (status.kind) {
    case "onTime":
      return "I tid";

    case "delayed":
      return "Försenad";

    case "cancelled":
      return "Inställd";

    default:
      return assertNever(status);
  }
}

// Skapar ett listobjekt för en avgång.
function departureToElement(
  departure: Departure,
  index: number,
): HTMLLIElement {
  const li = document.createElement("li");
  li.className = "event";
  li.style.setProperty("--i", String(index));

  const time = document.createElement("span");
  time.className = "event__time";
  time.textContent = new Date(departure.time).toLocaleTimeString("sv-SE", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const title = document.createElement("h2");
  title.className = "event__title";
  title.textContent = `${departure.line} ${departure.destination}`;

  const status = document.createElement("span");
  status.className = "event__meta";
  status.textContent = getStatusText(departure.status);

  li.append(time, title, status);

  return li;
}

// Visar alla avgångar på sidan.
export function renderDepartures(
  listEl: HTMLElement,
  departures: Departure[],
): void {
  if (departures.length === 0) {
    const empty = document.createElement("li");
    empty.className = "events__empty";
    empty.textContent = "Inga avgångar hittades.";

    listEl.replaceChildren(empty);
    return;
  }

  listEl.replaceChildren(...departures.map(departureToElement));
}