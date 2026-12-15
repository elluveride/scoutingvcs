/**
 * Shooting stats from the scouted shot observations (attempted / made).
 * These are observations, never points — see shotTracking.ts.
 */
import type { SeasonConfig } from '@/seasons/types';

export type ShotPhase = 'auto' | 'teleop';

export const SHOT_PHASE_LABEL: Record<ShotPhase, string> = { auto: 'Auto', teleop: 'TeleOp' };

export const attemptedKey = (phase: ShotPhase) => `${phase}_shots_attempted`;
export const madeKey = (phase: ShotPhase) => `${phase}_shots_made`;

/** Phases the season tracks both shot counters for. */
export function shotPhases(season: SeasonConfig): ShotPhase[] {
  const keys = new Set(season.counters.map((c) => c.key));
  return (['auto', 'teleop'] as ShotPhase[]).filter(
    (p) => keys.has(attemptedKey(p)) && keys.has(madeKey(p)),
  );
}

/** Whole-number accuracy, or null when there were no attempts to judge. */
export function shotAccuracy(made: number, attempted: number): number | null {
  if (!Number.isFinite(attempted) || attempted <= 0) return null;
  return Math.round((Math.min(made, attempted) / attempted) * 100);
}

export interface MatchShots {
  attempted: number;
  made: number;
  accuracy: number | null;
  /** False for rows scouted before shots were tracked. */
  tracked: boolean;
}

export function matchShots(entry: Record<string, unknown>, phase: ShotPhase): MatchShots {
  const rawAttempted = entry[attemptedKey(phase)];
  const rawMade = entry[madeKey(phase)];
  const tracked = rawAttempted != null || rawMade != null;
  const attempted = Math.max(0, Number(rawAttempted ?? 0) || 0);
  const made = Math.max(0, Number(rawMade ?? 0) || 0);
  return { attempted, made, accuracy: shotAccuracy(made, attempted), tracked };
}

export interface ShotSummary {
  attempted: number;
  made: number;
  /** Total made over total attempted, so a 1-for-1 match does not outweigh a 2-for-10. */
  accuracy: number | null;
  /** Matches that recorded shots for this phase. */
  matches: number;
}

export function summarizeShots(entries: Record<string, unknown>[], phase: ShotPhase): ShotSummary {
  let attempted = 0;
  let made = 0;
  let matches = 0;
  for (const entry of entries) {
    const shots = matchShots(entry, phase);
    if (!shots.tracked) continue;
    matches += 1;
    attempted += shots.attempted;
    made += shots.made;
  }
  return { attempted, made, accuracy: shotAccuracy(made, attempted), matches };
}
