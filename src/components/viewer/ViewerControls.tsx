import { button } from '../../styles/ui';

export interface ViewerControlsProps {
  disabled: boolean;
  canFullscreen: boolean;
  isFullscreen: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onToggleFullscreen: () => void;
}

const controlButton = `${button.ghost} px-[0.95rem]! py-2!`;

export function ViewerControls({
  disabled,
  canFullscreen,
  isFullscreen,
  onZoomIn,
  onZoomOut,
  onReset,
  onToggleFullscreen,
}: ViewerControlsProps) {
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-[0.65rem] border-t border-rule bg-ivory px-4 py-[0.85rem]"
      role="toolbar"
      aria-label="3D viewer controls"
    >
      <div className="flex flex-wrap gap-[0.65rem]">
        <button
          type="button"
          className={controlButton}
          onClick={onZoomIn}
          disabled={disabled}
          aria-label="Zoom in on 3D model"
        >
          Zoom In
        </button>
        <button
          type="button"
          className={controlButton}
          onClick={onZoomOut}
          disabled={disabled}
          aria-label="Zoom out from 3D model"
        >
          Zoom Out
        </button>
        <button
          type="button"
          className={controlButton}
          onClick={onReset}
          disabled={disabled}
        >
          Reset View
        </button>
      </div>

      {canFullscreen ? (
        <button
          type="button"
          className={controlButton}
          onClick={onToggleFullscreen}
          disabled={disabled}
          aria-pressed={isFullscreen}
        >
          {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
        </button>
      ) : null}
    </div>
  );
}
