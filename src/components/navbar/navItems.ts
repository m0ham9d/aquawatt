import { Sliders, GitBranch, BarChart3, FileText } from 'lucide-react';
import type { ScreenId } from '../../types/solar';

export interface NavItemConfig {
  id: ScreenId;
  label: string;
  landingLabel: string;
  icon: typeof Sliders;
}

export const NAV_ITEMS: NavItemConfig[] = [
  { id: 'calculator', label: 'Calculator', landingLabel: 'Calculator', icon: Sliders },
  { id: 'topology', label: 'Topology', landingLabel: 'Topology', icon: GitBranch },
  { id: 'breakdown', label: 'BOM & ROI', landingLabel: 'ROI & BOM', icon: BarChart3 },
  { id: 'report', label: 'PDF Studio', landingLabel: 'PDF Studio', icon: FileText },
];
