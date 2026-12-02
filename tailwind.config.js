/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#161E32',
        navy: '#2D3250',
        slateblue: '#424769',
        lavender: '#676F9D',
        peach: '#F9B17A',
        panel: '#1B2438',
        panelsoft: '#222C46',
      },
      fontFamily: {
        sans: ['Raleway', 'system-ui', 'sans-serif'],
        doc: ['Tahoma', 'Verdana', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 18px 45px -20px rgba(0, 0, 0, 0.65)',
        sheet: '0 25px 70px -20px rgba(0, 0, 0, 0.75)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(12px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.25s ease-out',
        'toast-in': 'toast-in 0.2s ease-out',
      },
    },
  },
  plugins: [],
}
