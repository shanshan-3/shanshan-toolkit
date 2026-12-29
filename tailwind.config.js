/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-geist)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        pixel: ['var(--font-pixel)', 'monospace'],
        doto: ['var(--font-doto)', 'monospace'],
      },
      colors: {
        canvas: 'var(--color-bg-canvas)',
        surface: 'var(--color-bg-surface)',
        elevated: 'var(--color-bg-elevated)',
        inverted: 'var(--color-bg-inverted)',
        hairline: 'var(--color-border-hairline)',
        strong: 'var(--color-border-strong)',
        ink: 'var(--color-text-primary)',
        secondary: 'var(--color-text-secondary)',
        muted: 'var(--color-text-muted)',
        accent: 'var(--color-accent)',
        'accent-ink': 'var(--color-accent-ink)',
        panel: 'var(--color-bg-inverted)',
        'panel-hover': 'var(--color-panel-hover)',
        'panel-line': 'var(--color-panel-line)',
        'panel-text': 'var(--color-panel-text)',
        'panel-muted': 'var(--color-panel-muted)',
        'ink-inverted': 'var(--color-text-inverted)',
      },
    },
  },
  plugins: [],
};
