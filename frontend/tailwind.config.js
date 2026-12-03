/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F5F0E6',
        surface: '#FFFDF8',
        accent: '#E87532',
        terracotta: '#C65D35',
        ink: '#242321',
        muted: '#77716A',
        borderline: '#E5DDD1',
      },
      fontFamily: {
        sans: ['"DM Sans"', '"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
