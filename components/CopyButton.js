'use client';

import { useState } from 'react';

function CopyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="9"
        y="9"
        width="13"
        height="13"
        rx="2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="animate-pop" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <polyline
        points="20 6 9 17 4 12"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function CopyButton({
  text,
  label = 'Copy',
  ariaLabel,
  variant = 'secondary',
  iconOnly = false,
}) {
  const [done, setDone] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setDone(true);
    setTimeout(() => setDone(false), 1500);
  }

  const base = iconOnly
    ? 'pressable inline-flex shrink-0 items-center justify-center border'
    : 'pressable shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] font-medium';

  const iconShape =
    variant === 'inverted-subtle' ? 'rounded-[6px] p-1.5' : 'h-9 w-9 rounded-full';

  const styles =
    variant === 'primary'
      ? 'border-inverted bg-inverted text-ink-inverted hover:border-accent hover:bg-accent hover:text-ink'
      : variant === 'inverted-subtle'
        ? 'border-panel-line bg-panel-hover text-ink-inverted hover:border-panel-muted'
        : 'border-hairline bg-elevated text-secondary hover:border-strong hover:text-ink';

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={ariaLabel || label}
      title={done ? 'Copied' : ariaLabel || label}
      className={`${base} ${iconOnly ? iconShape : ''} ${styles}`}
    >
      {iconOnly ? (
        <>
          {done ? <CheckIcon /> : <CopyIcon />}
          <span className="sr-only">{done ? 'Copied' : label}</span>
        </>
      ) : (
        <span key={String(done)} className={done ? 'animate-pop inline-block' : undefined}>{done ? 'Copied' : label}</span>
      )}
    </button>
  );
}
