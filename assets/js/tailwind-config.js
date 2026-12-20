// Must be loaded AFTER https://cdn.tailwindcss.com
tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      colors: { navy: { 900: '#0b1628', 800: '#10203a', 700: '#1a3052' } },
    },
  },
};
