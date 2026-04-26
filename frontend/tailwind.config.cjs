module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        text: {
          light: '#0E0807',
          dark: '#F1E5E3',
        },
        background: {
          light: '#F1E5E3',
          dark: '#161B13',
        },
        primary: {
          light: '#D3B1A7',
          dark: '#D3B1A7',
        },
        secondary: {
          light: '#4E7339',
          dark: '#82A666',
        },
        accent: {
          light: '#66B36E',
          dark: '#9ED1A2',
        },
      },
      boxShadow: {
        soft: '0 24px 80px rgba(17, 40, 93, 0.18)',
      },
    },
  },
  plugins: [],
};
