// eslint-disable-next-line
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        midnight: '#050006',
        plum: '#1A0826',
        ember: '#C5303C',
        gold: '#D4AF37',
        'warm-fog': '#E6E1D8',
        'slate-warm': '#9AA6B2',
        paper: '#F7F1E1'
      },
      fontFamily: {
        display: ['Merriweather', 'serif'],
        body: ['Inter', 'sans-serif']
      },
      backgroundImage: {
        'hero-radial': 'radial-gradient(circle at 30% 30%, rgba(197,84,84,0.06), transparent 10%), radial-gradient(circle at 70% 70%, rgba(88,28,135,0.06), transparent 18%)'
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        blob: {
          '0%': { transform: 'translateY(0) scale(1)' },
          '33%': { transform: 'translateY(-8px) scale(1.05)' },
          '66%': { transform: 'translateY(6px) scale(0.98)' },
          '100%': { transform: 'translateY(0) scale(1)' },
        },
      },
      animation: {
        'fade-up': 'fadeInUp 600ms ease-out both',
        'fade-in': 'fadeIn 700ms ease-out both',
        blob: 'blob 8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
