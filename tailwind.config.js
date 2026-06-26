/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'neon': '#c8f136',
        'neon-hover': '#b2d929', 
        'dark-bg': '#0a0a0a',   
        'panel': '#141414',     
        'panel-border': '#27272a' 
      }
    },
  },
  plugins: [],
}