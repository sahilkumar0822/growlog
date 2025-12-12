import { RouterProvider } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { lightTheme } from './app/theme';
import { router } from './app/router';
import "./App.css"
import { NotificationProvider } from './contexts/NotificationContext';

function App() {
  return (

    <ThemeProvider theme={lightTheme}>
      <CssBaseline />

      <NotificationProvider>
        <RouterProvider router={router} />
      </NotificationProvider>

    </ThemeProvider>

  );
}

export default App;