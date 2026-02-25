import { createTheme, responsiveFontSizes } from '@mui/material/styles';
import type { PaletteMode } from '@mui/material';

// ────────────────────────────────────────────────
// Color tokens
// ────────────────────────────────────────────────

const SUCCESS_MAIN = '#90EE90';     // light green for chord highlights
const SUCCESS_LIGHT = '#c8f7c8';    // softer variant (optional hover/background)
const SUCCESS_DARK = '#60c060';     // darker variant (optional pressed state)

const getDesignTokens = (mode: PaletteMode) => ({
  palette: {
    mode,
    primary: {
      main: mode === 'dark' ? '#90caf9' : '#1976d2',
    },
    secondary: {
      main: mode === 'dark' ? '#f48fb1' : '#d81b60',
    },
    success: {
      main: SUCCESS_MAIN,
      light: SUCCESS_LIGHT,
      dark: SUCCESS_DARK,
      contrastText: mode === 'dark' ? '#000' : '#000', // black text usually reads best on #90EE90
    },
    background: {
      default: mode === 'dark' ? '#121212' : '#f5f5f5',
      paper: mode === 'dark' ? '#1e1e1e' : '#ffffff',
      
    },
    text: {
      primary: mode === 'dark' ? '#e0e0e0' : '#212121',
      secondary: mode === 'dark' ? '#b0bec5' : '#757575',
    },
  },

  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 500 },
    h2: { fontWeight: 500 },
    h3: { fontWeight: 500 },
    h4: { fontWeight: 500 },
    h5: { fontWeight: 500 },
    h6: { fontWeight: 500 },
    button: { textTransform: 'none' },
  },

  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          scrollbarWidth: 'thin',
          '&::-webkit-scrollbar': { width: '8px' },
          '&::-webkit-scrollbar-track': {
            background: mode === 'dark' ? '#2d2d2d' : '#f1f1f1',
          },
          '&::-webkit-scrollbar-thumb': {
            background: mode === 'dark' ? '#555' : '#888',
            borderRadius: '4px',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            background: mode === 'dark' ? '#777' : '#555',
          },
        },
      },
    },
    // Optional: make highlighted piano keys look nicer
    MuiSvgIcon: {
      styleOverrides: {
        root: {
          // You can target specific icons if needed
        },
      },
    },
  },
});

// ────────────────────────────────────────────────
// Create themes
// ────────────────────────────────────────────────

export const lightTheme = responsiveFontSizes(
  createTheme(getDesignTokens('light'))
);

export const darkTheme = responsiveFontSizes(
  createTheme(getDesignTokens('dark'))
);

// ────────────────────────────────────────────────
// Helper to get the active theme
// ────────────────────────────────────────────────

export const getTheme = (isDarkMode: boolean) =>
  isDarkMode ? darkTheme : lightTheme;

// ────────────────────────────────────────────────
// Optional: Type for theme if you use it in components
// ────────────────────────────────────────────────

export type AppTheme = typeof lightTheme;