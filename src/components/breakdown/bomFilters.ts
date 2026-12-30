import type { BomItem } from '../../types/solar';

export type FilterGroup = 'all' | 'pv_vfd' | 'hydraulics' | 'bos';

export const FILTER_TABS: Array<{ id: FilterGroup; label: string }> = [
  { id: 'all', label: 'All Items' },
  { id: 'pv_vfd', label: 'PV & VFD' },
  { id: 'hydraulics', label: 'Hydraulics' },
  { id: 'bos', label: 'BOS & Protection' },
];

export function matchesBomFilter(cat: BomItem['category'], filter: FilterGroup): boolean {
  if (filter === 'all') return true;
  if (filter === 'pv_vfd') return cat === 'pv' || cat === 'inverter';
  if (filter === 'hydraulics') return cat === 'pumping';
  return cat === 'structure' || cat === 'protection' || cat === 'cabling' || cat === 'services';
}
