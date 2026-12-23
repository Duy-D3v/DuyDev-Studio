/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.js',
    './scripts/generate-instant-shell.mjs'
  ],
  theme: {
    extend: {
      spacing: {
        '7.5': '1.875rem',
        '8.5': '2.125rem'
      },
      screens: {
        xs: '420px',
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
        '2xl': '1536px'
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace']
      },
      colors: {
        brand: {
          400: '#FF7033',
          500: '#FF4F00',
          600: '#C43C00'
        }
      },
      transitionTimingFunction: {
        spring: 'cubic-bezier(0.22, 1, 0.36, 1)'
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translate3d(0, 4px, 0)' },
          '100%': { opacity: '1', transform: 'translate3d(0, 0, 0)' }
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' }
        },
        springPop: {
          '0%': { opacity: '0', transform: 'translate3d(0, 8px, 0) scale(0.965)' },
          '100%': { opacity: '1', transform: 'translate3d(0, 0, 0) scale(1)' }
        },
        modalOut: {
          '0%': { opacity: '1', transform: 'translate3d(0, 0, 0) scale(1)' },
          '100%': { opacity: '0', transform: 'translate3d(0, 6px, 0) scale(0.975)' }
        }
      },
      animation: {
        fadeIn: 'fadeIn 0.2s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        shimmer: 'shimmer 1.8s infinite',
        springPop: 'springPop 0.22s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        modalOut: 'modalOut 0.16s cubic-bezier(0.22, 1, 0.36, 1) forwards'
      }
    }
  },
  safelist: [
    'animate-fadeIn',
    'animate-shimmer',
    'animate-springPop',
    'animate-modalOut',
    'text-indigo-500',
    'text-emerald-500',
    'text-blue-500',
    'text-rose-500',
    'text-amber-500',
    'text-red-500',
    'text-cyan-500',
    'text-orange-500'
  ],
  plugins: []
};
