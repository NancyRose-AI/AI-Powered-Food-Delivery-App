export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'sans-serif'
        ]
      },
      colors: {
        brand: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
          950: '#450a0a'
        },
        surface: {
          DEFAULT: '#000000',
          muted: '#0f172a',
          inverted: '#ffffff'
        },
        border: 'rgba(255, 255, 255, 0.1)',
        ring: 'rgba(220, 38, 38, 0.5)',
        foreground: '#ffffff',
        muted: '#94a3b8',
        card: 'rgba(15, 23, 42, 0.6)',
        'card-foreground': '#ffffff'
      },
      boxShadow: {
        soft: '0 10px 30px rgba(0, 0, 0, 0.5)',
        lifted: '0 20px 60px rgba(0, 0, 0, 0.7)',
        premium: '0 0 20px rgba(220, 38, 38, 0.15)'
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
        '4xl': '2.5rem'
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' }
        },
        floaty: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' }
        }
      },
      animation: {
        shimmer: 'shimmer 1.3s ease-in-out infinite',
        floaty: 'floaty 6s ease-in-out infinite'
      }
    }
  },
  plugins: []
};
