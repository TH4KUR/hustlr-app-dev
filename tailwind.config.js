/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./hooks/**/*.{js,jsx,ts,tsx}",
    "./constants/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class',
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554'
        },
        accentBlue: "#ACDEDF"
      },
      fontFamily: {
        palatino: ['palatino'],
        'palatino-light': ['palatino-light'],
        'palatino-light-italic': ['palatino-light-italic'],
        'palatino-roman': ['palatino-roman'],
        'palatino-italic': ['palatino-italic'],
        'palatino-medium': ['palatino-medium'],
        'palatino-medium-italic': ['palatino-medium-italic'],
        'palatino-bold': ['palatino-bold'],
        'palatino-bold-italic': ['palatino-bold-italic'],
        'palatino-black': ['palatino-black'],
        'palatino-black-italic': ['palatino-black-italic'],
        inter: ['Inter_400Regular', 'Inter_500Medium', 'Inter_600SemiBold', 'Inter_700Bold'],
        'inter-thin': ['Inter_100Thin'],
        'inter-extralight': ['Inter_200ExtraLight'],
        'inter-light': ['Inter_300Light'],
        'inter-regular': ['Inter_400Regular'],
        'inter-medium': ['Inter_500Medium'],
        'inter-semibold': ['Inter_600SemiBold'],
        'inter-bold': ['Inter_700Bold'],
        'inter-extrabold': ['Inter_800ExtraBold'],
        'inter-black': ['Inter_900Black'],
      }
    },
  },
  plugins: [],
};


