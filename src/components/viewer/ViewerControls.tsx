import './ViewerControls.css';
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
    <div className="viewer-controls" role="toolbar" aria-label="3D viewer controls">
      <div className="viewer-controls__group">
        <button
          type="button"
          className={`${button.ghost} viewer-controls__btn`}
          onClick={onZoomIn}
          disabled={disabled}
          aria-label="Zoom in on 3D model"
        >
          Zoom In
        </button>
        <button
          type="button"
          className={`${button.ghost} viewer-controls__btn`}
          onClick={onZoomOut}
          disabled={disabled}
          aria-label="Zoom out from 3D model"
        >
          Zoom Out
        </button>
        <button
          type="button"
          className={`${button.ghost} viewer-controls__btn`}
          onClick={onReset}
          disabled={disabled}
        >
          Reset View
        </button>
      </div>

      {canFullscreen ? (
        <button
          type="button"
          className={`${button.ghost} viewer-controls__btn`}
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
