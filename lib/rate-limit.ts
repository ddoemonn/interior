const LIMIT = 300;
const WINDOW = 60_000;
const ROOM = 5000;

type Tally = { count: number; until: number };

const tallies = new Map<string, Tally>();

export function tooMany(request: Request) {
  const address = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  const now = Date.now();
  const tally = tallies.get(address);
  if (tally && tally.until > now) {
    tally.count += 1;
    return tally.count > LIMIT;
  }
  tallies.delete(address);
  if (tallies.size >= ROOM) tallies.delete(tallies.keys().next().value ?? "");
  tallies.set(address, { count: 1, until: now + WINDOW });
  return false;
}
