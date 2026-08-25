/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        parchment: '#fefffc',
        paper: '#ffffff',
        linen: '#f9faf7',
        'ink-black': '#171717',
        graphite: '#2c2c2c',
        charcoal: '#444141',
        ash: '#646464',
        fog: '#b4b8b4',
        mist: '#dee2de',
        twilight: '#282834',
        dusk: '#1f1f29',
        'signal-blue': '#41a1cf',
        cerulean: '#0081c0',
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        subtle: 'rgba(0, 0, 0, 0.08) 0px 1px 1px 0px, rgba(0, 0, 0, 0.08) 0px 4px 5px 0px',
        'subtle-2': 'rgb(222, 226, 222) 0px 0px 0px 1px',
        'subtle-3': 'rgba(0, 0, 0, 0.06) 0px 2px 2px 0px, rgba(0, 0, 0, 0.04) 0px 0px 0px 5px',
        'sm-2': 'rgba(0, 0, 0, 0.05) 0px 1px 8px 0px',
      },
      borderRadius: {
        'pill': '50px',
      }
    },
  },
  plugins: [],
}
