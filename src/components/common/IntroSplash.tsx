import { useState } from 'react';

export function IntroSplash() {
  const [visible, setVisible] = useState(true);

  if (!visible) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-300 flex animate-intro-exit items-center justify-center bg-forest px-gutter"
      aria-hidden="true"
      onAnimationEnd={(event) => {
        if (event.animationName === 'intro-exit') {
          setVisible(false);
        }
      }}
    >
      <p className="max-w-none animate-intro-title text-center font-display text-hero font-medium tracking-[-0.01em] text-ivory">
        PerennialHaven
      </p>
    </div>
  );
}
