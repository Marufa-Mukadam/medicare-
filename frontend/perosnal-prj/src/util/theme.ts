// theme.ts
import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  typography: {
    fontFamily: `ui-sans-serif, system-ui, sans-serif`,
    fontSize: 16, // default base font size
    // h1: { fontSize: "2.25rem" }, // 36px
    // h2: { fontSize: "1.5rem" },  // 24px — matches your screenshot
    // you can customize h3–h6, body1, body2 if needed
  },
});

export default theme;
