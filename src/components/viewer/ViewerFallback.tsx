import { Link } from 'react-router-dom';
import { button } from '../../styles/ui';

export interface ViewerFallbackProps {
  variant: 'empty' | 'error';
  productName?: string;
  errorMessage?: string;
  onRetry?: () => void;
}

const fallback = {
  root: 'flex h-full min-h-[22rem] w-full items-center justify-center bg-sage-soft p-[clamp(1.5rem,4vw,3rem)] text-left',
  content: 'flex max-w-[34rem] flex-col items-start gap-[0.85rem]',
  heading: 'font-display text-h2 leading-[1.18] text-forest',
  text: 'text-sm leading-[1.65] text-ink',
  actions: 'mt-[0.4rem] flex flex-wrap gap-3',
} as const;

export function ViewerFallback({
  variant,
  productName,
  errorMessage,
  onRetry,
}: ViewerFallbackProps) {
  if (variant === 'error') {
    return (
      <div className={fallback.root} role="alert">
        <div className={fallback.content}>
          <p className={fallback.heading}>Unable to load 3D model</p>
          <p className={fallback.text}>
            {errorMessage ??
              'The requested GLB or GLTF file could not be loaded. Check the asset path and try again.'}
          </p>
          <div className={fallback.actions}>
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
    <div className={fallback.root} role="status">
      <div className={fallback.content}>
        <p className={fallback.heading}>
          {productName
            ? `3D model for ${productName} is not available yet`
            : 'No 3D bouquet model is available yet'}
        </p>
        <p className={fallback.text}>
          PerennialHaven does not display placeholder or synthetic 3D flowers. Once an official
          GLB or GLTF model is supplied by the team and linked in the catalogue data, it will
          load in this viewer with rotate, zoom, pan, and reset controls.
        </p>
        <div className={fallback.actions}>
          <Link to="/collections" className={button.primary}>
            Explore Collection
          </Link>
        </div>
      </div>
    </div>
  );
}
