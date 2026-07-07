import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import './App.css';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Home       from './pages/Home';
import Dashboard  from './pages/Dashboard';
import EditorPage from './pages/EditorPage';

/* ── Inner app — needs useTheme inside ThemeProvider ── */
function AppRoutes() {
  const location = useLocation();
  const { theme } = useTheme();

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route path="/"                 element={<Home />} />
          <Route path="/dashboard"        element={<Dashboard />} />
          <Route path="/editor/:roomId"   element={<EditorPage />} />
        </Routes>
      </AnimatePresence>

      {/* react-hot-toast portal */}
      <Toaster
        position="bottom-right"
        gutter={10}
        toastOptions={{
          duration: 3500,
          className: 'hot-toast-custom',
          style: {
            background: theme === 'dark' ? '#1a1a2e' : '#ffffff',
            color:       theme === 'dark' ? '#e8e8f0' : '#1a1a2e',
            border:      `1px solid ${theme === 'dark' ? '#2a2a45' : '#d4d4e8'}`,
          },
          success: {
            iconTheme: { primary: '#10b981', secondary: '#ffffff' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#ffffff' },
          },
        }}
      />
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppRoutes />
    </ThemeProvider>
  );
}

export default App;