import { RouterProvider } from 'react-router';
import { Analytics } from '@vercel/analytics/react';
import { router } from './routes';
import { ThemeProvider } from './context/ThemeContext';
import { LenisProvider } from './context/LenisContext';

export default function App() {
  return (
    <ThemeProvider>
      <LenisProvider>
        <RouterProvider router={router} />
      </LenisProvider>
      <Analytics />
    </ThemeProvider>
  );
}
