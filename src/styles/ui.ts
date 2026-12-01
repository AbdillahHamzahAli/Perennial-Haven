// Shared Tailwind class sets for primitives reused across pages.

export const container = 'mx-auto w-full max-w-page px-gutter';
export const containerNarrow = 'mx-auto w-full max-w-narrow px-gutter';

// Minimum 44px tap target height.
const buttonBase =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border px-[1.35rem] py-2.5 font-body text-sm leading-[1.2] font-medium no-underline transition-[background-color,border-color,color] disabled:opacity-48 aria-disabled:opacity-48';

export const button = {
  primary: `${buttonBase} border-forest bg-forest text-ivory not-disabled:hover:border-forest-hover not-disabled:hover:bg-forest-hover not-disabled:active:border-ink not-disabled:active:bg-ink`,
  outline: `${buttonBase} border-forest bg-transparent text-forest not-disabled:hover:bg-forest not-disabled:hover:text-ivory not-disabled:active:bg-forest-hover not-disabled:active:text-ivory`,
  ghost: `${buttonBase} border-control-border bg-transparent text-ink not-disabled:hover:border-forest not-disabled:hover:bg-sage not-disabled:hover:text-forest not-disabled:active:bg-forest not-disabled:active:text-ivory`,
} as const;

export const textLink =
  'inline-flex min-h-11 items-center py-2 text-sm font-medium text-forest underline decoration-1 underline-offset-[0.28em] transition-colors hover:text-brown active:text-ink';

export const pageHeader = {
  root: 'border-b border-rule pt-[calc(var(--spacing-nav)+clamp(2.5rem,5vw,4.25rem))] pb-[clamp(2rem,4vw,3rem)]',
  title: 'text-h1 text-forest',
  lead: 'mt-[0.9rem] max-w-[56ch] text-lead leading-[1.55] text-brown',
} as const;
