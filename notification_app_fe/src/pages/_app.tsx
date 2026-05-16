import type { AppProps } from "next/app";
import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";
import { useEffect } from "react";
import { Log } from "../utils/logger";

const theme = createTheme({
  palette: {
    primary: { main: "#1565c0" },
    secondary: { main: "#e65100" },
    background: { default: "#f5f7fa" },
  },
  typography: {
    fontFamily: '"Segoe UI", "Roboto", "Helvetica Neue", sans-serif',
  },
  components: {
    MuiCard: {
      styleOverrides: { root: { borderRadius: 12 } },
    },
  },
});

export default function App({ Component, pageProps }: AppProps) {
  useEffect(() => {
    Log("frontend", "info", "page", "Campus Notifications app initialized");
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Component {...pageProps} />
    </ThemeProvider>
  );
}
