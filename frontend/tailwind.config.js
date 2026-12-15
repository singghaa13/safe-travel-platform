/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#18262B', soft: '#55666C', faint: '#6B7B80' },
        line: '#DCE4E5',
        mist: '#F3F7F7',
        // Peacock: the main colour
        mor: { 50: '#E8F4F4', 100: '#CBE6E6', 500: '#0E8288', 600: '#0A6A70', 700: '#08555A', 900: '#053A3E' },
        // Marigold: highlights
        genda: { 100: '#FEF0CF', 400: '#F7B733', 500: '#EE9F0E', 800: '#7A4A00' },
        rani: '#C2185B',
        sos: { DEFAULT: '#C8281E', dark: '#A31D15', light: '#FDECEA' }
      },
      fontFamily: { sans: ['"Anek Latin"', '"Fira Sans"', 'system-ui', 'sans-serif'] },
      boxShadow: {
        float: '0 8px 28px rgba(8, 45, 49, .14)',
        pill: '0 3px 14px rgba(8, 45, 49, .10)'
      }
    }
  },
  plugins: []
}
