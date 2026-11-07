// Replay playback: restore from recorded snapshots + events.
// This module never runs the sim AI. Seeking to a tick returns the
// latest snapshot at or before that tick, plus the events after it
// up to the requested tick.
import type { MatchEvent, MatchResult, Snapshot } from "./types.ts";

export function snapshotAt(result: MatchResult, tick: number): Snapshot {
  let best = result.snapshots[0];
  for (const s of result.snapshots) {
    if (s.tick <= tick) best = s;
    else break;
  }
  return best;
}

export function eventsUpTo(result: MatchResult, tick: number): MatchEvent[] {
  return result.events.filter((e) => e.tick <= tick);
}

export function replayAt(
  result: MatchResult,
  tick: number,
): { snapshot: Snapshot; events: MatchEvent[] } {
  const snapshot = snapshotAt(result, tick);
  const events = result.events.filter(
    (e) => e.tick > snapshot.tick && e.tick <= tick,
  );
  return { snapshot, events };
}
