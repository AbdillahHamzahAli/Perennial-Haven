import { useState } from 'react';
import './MediaPlaceholder.css';

export interface MediaPlaceholderProps {
  imageSrc?: string;
  imageAlt?: string;
  imageFit?: 'cover' | 'contain';
  aspectRatio?: '4 / 5' | '4 / 3' | '3 / 4' | '1 / 1';
  tone?: 'sage' | 'soft';
  priority?: boolean;
  className?: string;
}

export function MediaPlaceholder({
  imageSrc,
  imageAlt = '',
  imageFit = 'cover',
  aspectRatio = '4 / 5',
  tone = 'sage',
  priority = false,
  className = '',
}: MediaPlaceholderProps) {
  const [hasError, setHasError] = useState(false);
  const showImage = Boolean(imageSrc) && !hasError;

  return (
    <div
      className={`media-frame media-frame--${tone} ${
        showImage && imageFit === 'contain' ? 'media-frame--cutout' : ''
      } ${className}`.trim()}
      style={{ aspectRatio }}
      data-media-state={showImage ? 'loaded' : 'empty'}
      aria-hidden={showImage ? undefined : true}
    >
      {showImage ? (
        <img
          src={imageSrc}
          alt={imageAlt}
          className={`media-frame__img media-frame__img--${imageFit}`}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding={priority ? 'sync' : 'async'}
          onError={() => setHasError(true)}
        />
      ) : null}
    </div>
  );
}
