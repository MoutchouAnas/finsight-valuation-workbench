import { Info } from 'lucide-react';
import type { MetricId, WorkspaceMode } from '../types/finance';

interface MetricInfoButtonProps {
  metricId: MetricId;
  label: string;
  mode: WorkspaceMode;
  onSelect: (metricId: MetricId) => void;
}

export function MetricInfoButton({
  metricId,
  label,
  mode,
  onSelect,
}: MetricInfoButtonProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(metricId)}
      aria-label={`Inspect formula and MBA guide for ${label}`}
      title={label}
      className={`inline-flex items-center justify-center rounded-[4px] p-1 transition-colors shrink-0 ${
        mode === 'mba'
          ? 'text-[#1B4D3E] bg-[#1B4D3E]/8 hover:bg-[#1B4D3E]/16'
          : 'text-[#647082] hover:text-[#111C2D] hover:bg-[#F1F3F6]'
      }`}
    >
      <Info className="w-3.5 h-3.5" aria-hidden="true" />
    </button>
  );
}
