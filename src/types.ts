// En hållplats från SL
export type Stop = {
  id: number;
  name: string;
};

// En hållplats som användaren har sparat
export type SavedStop = {
  id: number;
  name: string;
  walkingTime: number;
};

// Avgångens status
export type DepartureStatus =
  | { kind: "onTime" }
  | { kind: "delayed" }
  | { kind: "cancelled" };

// En avgång
export type Departure = {
  line: string;
  destination: string;
  time: string;
  status: DepartureStatus;
};

// Resultatet efter att avgångarna har kontrollerats
export type ParsedDepartures = {
  departures: Departure[];
  skipped: number;
};

// Om användaren hinner med avgången
export type CatchStatus = "Hinner" | "Spring" | "Missar";
