import { Link } from 'react-router-dom';
import './ViewerFallback.css';
import { button } from '../../styles/ui';

export interface ViewerFallbackProps {
  variant: 'empty' | 'error';
  productName?: string;
  errorMessage?: string;
  onRetry?: () => void;
}

export function ViewerFallback({
  variant,
  productName,
  errorMessage,
  onRetry,
}: ViewerFallbackProps) {
  if (variant === 'error') {
    return (
      <div className="viewer-fallback" role="alert">
        <div className="viewer-fallback__content">
          <p className="viewer-fallback__heading">Unable to load 3D model</p>
          <p className="viewer-fallback__text">
            {errorMessage ??
              'The requested GLB or GLTF file could not be loaded. Check the asset path and try again.'}
          </p>
          <div className="viewer-fallback__actions">
            {onRetry ? (
              <button type="button" className={button.primary} onClick={onRetry}>
                Try Again
              </button>
            ) : null}
            <Link to="/collections" className={button.outline}>
              Back to Collections
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="viewer-fallback" role="status">
      <div className="viewer-fallback__content">
        <p className="viewer-fallback__heading">
          {productName
            ? `3D model for ${productName} is not available yet`
            : 'No 3D bouquet model is available yet'}
        </p>
        <p className="viewer-fallback__text">
          PerennialHaven does not display placeholder or synthetic 3D flowers. Once an official
          GLB or GLTF model is supplied by the team and linked in the catalogue data, it will
          load in this viewer with rotate, zoom, pan, and reset controls.
        </p>
        <div className="viewer-fallback__actions">
          <Link to="/collections" className={button.primary}>
            Explore Collection
          </Link>
        </div>
      </div>
    </div>
  );
}
