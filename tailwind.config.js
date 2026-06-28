/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        gojo: {
          void: '#05010f',
          purple: '#7c3aed',
          blue: '#3b82f6',
          cyan: '#22d3ee',
        },
      },
    },
  },
  plugins: [],
}
