import { createTheme } from "@mui/material/styles";
import brand from "./colors";

const semanticPalette = {
  error: {
    main: brand.error,
    light: brand.errorLight,
    dark: brand.errorDark,
    contrastText: brand.white,
  },
  warning: {
    main: brand.warning,
    light: brand.warningLight,
    dark: brand.warningDark,
    contrastText: brand.black,
  },
  info: {
    main: brand.info,
    light: brand.infoLight,
    dark: brand.infoDark,
    contrastText: brand.white,
  },
  success: {
    main: brand.success,
    light: brand.successLight,
    dark: brand.successDark,
    contrastText: brand.black,
  },
};

const lightPalette = {
  mode: "light" as const,

  primary: {
    main: brand.indigo500,
    light: brand.indigo600,
    dark: brand.indigo700,
    contrastText: brand.white,
  },

  secondary: {
    main: brand.softLavender,
    light: brand.softLavenderLight,
    dark: brand.softLavenderDark,
    contrastText: brand.indigo800,
  },

  ...semanticPalette,

  background: {
    default: brand.white,
    paper: brand.pastelBlueDark,
  },

  text: {
    primary: brand.gray900,
    secondary: brand.indigo700,
  },

  divider: brand.gray200,
};

const darkPalette = {
  mode: "dark" as const,

  primary: {
    main: brand.indigo600,
    light: brand.indigo500,
    dark: brand.indigo700,
    contrastText: brand.white,
  },

  secondary: {
    main: brand.royalPurple,
    light: brand.royalPurpleLight,
    dark: brand.royalPurpleDark,
    contrastText: brand.white,
  },

  ...semanticPalette,

  background: {
    default: brand.gray900,
    paper: brand.indigo700,
  },

  text: {
    primary: brand.white,
    secondary: brand.softLavender,
  },

  divider: "rgba(255,255,255,0.15)",
};

const commonOptions = {
  typography: {
    fontFamily: ["Inter", "Roboto", "Arial", "sans-serif"].join(","),
    h1: { fontSize: "2.4rem", fontWeight: 700 },
    h2: { fontSize: "2rem", fontWeight: 700 },
    h3: { fontSize: "1.7rem", fontWeight: 600 },
    h4: { fontSize: "1.4rem", fontWeight: 600 },
    h5: { fontSize: "1.2rem", fontWeight: 600 },
    h6: { fontSize: "1rem", fontWeight: 600 },
    body1: { fontSize: "1rem", lineHeight: 1.6 },
    body2: { fontSize: "0.9rem", lineHeight: 1.5 },
    button: { textTransform: "none", fontWeight: 600 },
  },

  shape: { borderRadius: 10 },

  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 600 },
        containedPrimary: {
          backgroundColor: brand.indigo500,
          "&:hover": { backgroundColor: brand.indigo600 },
        },
        outlinedPrimary: {
          borderColor: brand.indigo500,
          "&:hover": { backgroundColor: "rgba(74,112,169,0.12)" },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: brand.mistBlueLight,
        },
      },
    },
  },
};

export const lightTheme = createTheme({
  ...commonOptions,
  palette: lightPalette,
});

export const darkTheme = createTheme({
  ...commonOptions,
  palette: darkPalette,
});

export const theme = lightTheme;
