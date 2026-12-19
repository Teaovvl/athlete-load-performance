import type { Modality } from '@/core/domain/types';

/**
 * Adapter pattern: every sensor modality delivers data in its own native
 * format. An adapter converts that payload into a single load value of the
 * modality, and then into a dimensionless index on a common scale, so that
 * heterogeneous modalities can be fused.
 */
export interface SensorAdapter<TRaw> {
  modality: Modality;
  label: string;
  unit: string;
  /** Modality-specific load of one session, in the modality's own units. */
  toLoad(raw: TRaw): number;
  /** Load of a typical 75-minute training session; maps to index 100. */
  reference: number;
}

/** Load index on the common scale: 100 = typical training session. */
export function toIndex<TRaw>(adapter: SensorAdapter<TRaw>, raw: TRaw): number {
  return (adapter.toLoad(raw) / adapter.reference) * 100;
}
