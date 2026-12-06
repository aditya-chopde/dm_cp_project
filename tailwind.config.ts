import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['var(--font-serif)', 'Newsreader', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'monospace'],
      },
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-elevated': 'var(--surface-elevated)',
        border: 'var(--border)',
        'border-strong': 'var(--border-strong)',
        text: 'var(--text)',
        'text-muted': 'var(--text-muted)',
        'text-subtle': 'var(--text-subtle)',
        accent: 'var(--accent)',
        'accent-foreground': 'var(--accent-foreground)',
        'accent-soft': 'var(--accent-soft)',
        math: 'var(--math)',
        'math-soft': 'var(--math-soft)',
        verdict: {
          guaranteed: 'var(--verdict-guaranteed)',
          'guaranteed-soft': 'var(--verdict-guaranteed-soft)',
          observed: 'var(--verdict-observed)',
          'observed-soft': 'var(--verdict-observed-soft)',
          verified: 'var(--verdict-verified)',
          'verified-soft': 'var(--verdict-verified-soft)',
          danger: 'var(--verdict-danger)',
          'danger-soft': 'var(--verdict-danger-soft)',
        },
      },
      borderRadius: {
        sm: '6px',
        md: '8px',
        lg: '10px',
      },
      maxWidth: {
        prose: '70ch',
      },
    },
  },
  plugins: [],
};

export default config;
