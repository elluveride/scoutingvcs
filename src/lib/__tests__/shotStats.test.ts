import { describe, it, expect } from 'vitest';
import { biobuzz } from '@/seasons/biobuzz';
import { decode } from '@/seasons/decode';
import { tableColumns } from '@/seasons/fields';
import { shotPhases, shotAccuracy, matchShots, summarizeShots } from '@/lib/shotStats';
import { isPreviewHost } from '@/lib/registerSW';

describe('shot stats', () => {
  it('tracks Auto and TeleOp shots for BIOBUZZ only', () => {
    expect(shotPhases(biobuzz)).toEqual(['auto', 'teleop']);
    expect(shotPhases(decode)).toEqual([]);
  });

  it('computes accuracy as made over attempted, with none when nothing was attempted', () => {
    expect(shotAccuracy(3, 5)).toBe(60);
    expect(shotAccuracy(6, 8)).toBe(75);
    expect(shotAccuracy(0, 0)).toBeNull();
  });

  it('totals shots across matches and pools accuracy over all attempts', () => {
    const entries = [
      { auto_shots_attempted: 5, auto_shots_made: 3, teleop_shots_attempted: 8, teleop_shots_made: 6 },
      { auto_shots_attempted: 5, auto_shots_made: 5, teleop_shots_attempted: 12, teleop_shots_made: 4 },
    ];
    expect(summarizeShots(entries, 'auto')).toEqual({ attempted: 10, made: 8, accuracy: 80, matches: 2 });
    expect(summarizeShots(entries, 'teleop')).toEqual({ attempted: 20, made: 10, accuracy: 50, matches: 2 });
  });

  it('skips matches scouted before shots were tracked', () => {
    const entries = [
      { auto_shots_attempted: null, auto_shots_made: null },
      { auto_shots_attempted: 4, auto_shots_made: 1 },
    ];
    expect(matchShots(entries[0], 'auto').tracked).toBe(false);
    expect(summarizeShots(entries, 'auto')).toEqual({ attempted: 4, made: 1, accuracy: 25, matches: 1 });
  });

  it('shows shot counts as table columns, marked as tracked rather than scored', () => {
    const byKey = new Map(tableColumns(biobuzz).map((c) => [c.key, c]));
    for (const key of ['auto_shots_attempted', 'auto_shots_made', 'teleop_shots_attempted', 'teleop_shots_made']) {
      expect(byKey.get(key)?.tracked, key).toBe(true);
    }
    expect(byKey.get('teleop_garden')?.tracked).toBe(false);
  });
});

describe('update check host guard', () => {
  it('keeps the published site and custom domain eligible', () => {
    expect(isPreviewHost('scout.vcs-robotics.com')).toBe(false);
    expect(isPreviewHost('scoutingvcs.lovable.app')).toBe(false);
  });

  it('refuses preview hosts', () => {
    expect(isPreviewHost('id-preview--118e9275-faf3-4742-ab97-2e95833f33f8.lovable.app')).toBe(true);
    expect(isPreviewHost('id-preview-ab12--118e9275.lovable.app')).toBe(true);
    expect(isPreviewHost('preview--scoutingvcs.lovable.app')).toBe(true);
    expect(isPreviewHost('abc.lovableproject.com')).toBe(true);
  });
});
