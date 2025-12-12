// src/app/colors.ts

const base = {
  white: "#FAFAFF", // soft neutral white
  black: "#222831",

  // Indigo family (core brand)
  indigo500: "#4A70A9", // main brand color
  indigo600: "#3F5E8E",
  indigo700: "#53629E",
  indigo800: "#25395A",

  // Lavender / blue-purples
  softLavender: "#C5BAFF",
  softLavenderLight: "#DCD3FF",
  softLavenderDark: "#A095E6",

  royalPurple: "#B799FF",
  royalPurpleLight: "#CDB4FF",
  royalPurpleDark: "#8D66E8",

  // Pastel / supporting blues
  pastelBlue: "#C4D9FF",
  pastelBlueLight: "#E5EEFF",
  pastelBlueDark: "#A9C2EB",

  mistBlue: "#E4F1FF",
  mistBlueLight: "#F6FAFF",
  mistBlueDark: "#C9D9EB",

  // Deep contrast anchor (for dark mode text)
  deepIndigo: "#393D7E",
  deepIndigoLight: "#4C51A0",
  deepIndigoDark: "#1A1C4D",

  // Success / semantic
  success: "#82B56B",
  successLight: "#A7D48E",
  successDark: "#5A8E45",

  error: "#F66D7D",
  errorLight: "#FF9AA8",
  errorDark: "#D95062",

  warning: "#FFD371",
  warningLight: "#FFE5A4",
  warningDark: "#E0B34C",

  info: "#7DB5FF",
  infoLight: "#A7CEFF",
  infoDark: "#5A8ECF",
};

// Neutrals
const neutrals = {
  gray100: "#F2F2F5",
  gray200: "#E6E6EA",
  gray300: "#C8C8D0",
  gray400: "#A9A9B5",
  gray500: "#8B8B99",
  gray600: "#6D6D79",
  gray700: "#4F4F57",
  gray800: "#323237",
  gray900: "#1A1A1D",
};

export default {
  ...base,
  ...neutrals,
};
