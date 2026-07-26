/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FEFCF8',
          100: '#FAF6F0',
          200: '#F5EDE1',
          300: '#EDE1CF',
          400: '#E0D0B8',
          500: '#D4C0A0',
        },
        gold: {
          50: '#F9F4EB',
          100: '#F0E5CE',
          200: '#E2CCA0',
          300: '#D4B47A',
          400: '#C49E5E',
          500: '#B08D57',
          600: '#9A7A4A',
          700: '#7D633D',
          800: '#604C30',
          900: '#433622',
        },
        anthracite: {
          50: '#F5F3F1',
          100: '#E8E4DF',
          200: '#D1C9BF',
          300: '#B5A899',
          400: '#8F8070',
          500: '#6E6054',
          600: '#544840',
          700: '#443A33',
          800: '#3D3226',
          900: '#2A231B',
        },
        sage: {
          50: '#F3F6F2',
          100: '#E4EAE2',
          200: '#C9D5C5',
          300: '#A8BCA2',
          400: '#87A37E',
          500: '#6B8A62',
          600: '#546E4D',
          700: '#43583E',
          800: '#374634',
          900: '#2E3B2C',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', 'serif'],
        sans: ['"Lato"', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'slide-up': 'slideUp 0.6s ease-out forwards',
        'fade-in-delay-1': 'fadeIn 0.6s ease-out 0.15s forwards',
        'fade-in-delay-2': 'fadeIn 0.6s ease-out 0.3s forwards',
        'fade-in-delay-3': 'fadeIn 0.6s ease-out 0.45s forwards',
        'pulse-gentle': 'pulseGentle 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(40px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseGentle: {
          '0%, 100%': { opacity: '0.7' },
          '50%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
