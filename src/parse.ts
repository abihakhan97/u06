import type {
  Departure,
  DepartureStatus,
  ParsedDepartures,
  Stop,
} from "./types";

// Kontrollerar om värdet är ett objekt.
function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Bestämmer avgångens status.
function getDepartureStatus(
  scheduled: string,
  expected: string,
  state: string,
): DepartureStatus {
  if (state === "CANCELLED") {
    return { kind: "cancelled" };
  }

  if (Date.parse(expected) > Date.parse(scheduled)) {
    return { kind: "delayed" };
  }

  return { kind: "onTime" };
}

// Kontrollerar alla avgångar från SL.
export function parseDepartures(data: unknown): ParsedDepartures {
  if (!isObject(data)) {
    throw new Error("Datan är inte ett objekt.");
  }

  if (!Array.isArray(data.departures)) {
    throw new Error("Datan innehåller inga avgångar.");
  }

  const rawDepartures: unknown[] = data.departures;
  const departures: Departure[] = [];

  let skipped = 0;

  for (const raw of rawDepartures) {
    const departure = parseDeparture(raw);

    if (departure === null) {
      skipped++;
    } else {
      departures.push(departure);
    }
  }

  return { departures, skipped };
}

// Kontrollerar en rad och översätter den. Lämnar tillbaka null om raden inte går att använda.
// Kontrollerar och omvandlar en avgång från SL.
function parseDeparture(raw: unknown): Departure | null {
  if (!isObject(raw)) return null;

  if (typeof raw.destination !== "string") return null;
  if (typeof raw.scheduled !== "string") return null;
  if (typeof raw.state !== "string") return null;

  if (!isObject(raw.line)) return null;
  if (typeof raw.line.designation !== "string") return null;

  if (Number.isNaN(Date.parse(raw.scheduled))) return null;

  const expected =
    typeof raw.expected === "string" && !Number.isNaN(Date.parse(raw.expected))
      ? raw.expected
      : raw.scheduled;

  return {
    line: raw.line.designation,
    destination: raw.destination,
    time: expected,
    status: getDepartureStatus(raw.scheduled, expected, raw.state),
  };
}

// Kontrollerar och omvandlar hållplatser från sites.json.
export function parseStops(data: unknown): Stop[] {
  if (!Array.isArray(data)) {
    throw new Error("Hållplatserna är inte en lista.");
  }

  const rawStops: unknown[] = data;
  const stops: Stop[] = [];

  for (const raw of rawStops) {
    if (!isObject(raw)) continue;

    if (typeof raw.id !== "number") continue;
    if (typeof raw.name !== "string") continue;

    stops.push({
      id: raw.id,
      name: raw.name,
    });
  }

  return stops;
}
