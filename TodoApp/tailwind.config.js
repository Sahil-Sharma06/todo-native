/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.tsx', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class', // theme is driven by uiStore, applied via NativeWind colorScheme
  theme: {
    extend: {
      colors: {
        // Semantic tokens — resolved per color scheme in src/theme/colors.ts too.
        priority: {
          high: '#EF4444', // red-500
          medium: '#F59E0B', // amber-500
          low: '#3B82F6', // blue-500
        },
      },
      fontFamily: {
        sans: ['System'],
      },
    },
  },
  plugins: [],
};
