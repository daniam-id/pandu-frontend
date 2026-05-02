import { Bike } from 'lucide-react';

interface CourierSimulatorButtonProps {
  onOpen: () => void;
}

/**
 * Floating action button, bottom-center of the map view.
 * Opens the Courier Simulator dialog when clicked.
 *
 * - 44 px min touch target
 * - Brand-primary background with white icon
 * - Subtle shadow for floating elevation
 * - Accessible: aria-label, focus-visible ring
 */
export function CourierSimulatorButton({ onOpen }: CourierSimulatorButtonProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-brand-primary text-white shadow-lg shadow-brand-primary/25 hover:bg-brand-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 transition-colors"
      aria-label="Open courier simulator"
    >
      <Bike className="w-5 h-5" aria-hidden="true" />
      <span className="text-sm font-medium">Report Obstacle</span>
    </button>
  );
}
