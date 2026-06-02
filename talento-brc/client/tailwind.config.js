/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
      },
      colors: {
        ink: '#0f172a', // slate-900 (Text)
        panel: '#ffffff', // white (Cards)
        panelSoft: '#f8fafc', // slate-50 (Backgrounds)
        brand: '#0f766e', // teal-700 (Primary)
        brandLight: '#ccfbf1', // teal-50
        accent: '#ea580c', // orange-600 (Secondary)
        accentLight: '#ffedd5', // orange-50
      },
      boxShadow: {
        soft: '0 4px 20px rgba(0, 0, 0, 0.05)',
        card: '0 2px 10px rgba(0, 0, 0, 0.02)',
      },
    },
  },
  plugins: [],
};
