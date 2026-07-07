import React, { createContext, useContext, useEffect, useState } from 'react';

/* ─────────────────────────────────────────────────────────────────
   ThemeContext — dark / light mode
   • Persists to localStorage under key 'cc_theme'
   • Sets data-theme on <html> element
   • All CSS variables respond to [data-theme="light"]
───────────────────────────────────────────────────────────────── */

const ThemeContext = createContext({
  theme: 'dark',
  toggleTheme: () => {},
});

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('cc_theme') || 'dark'; }
    catch { return 'dark'; }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('cc_theme', theme); }
    catch {}
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
export default ThemeContext;
