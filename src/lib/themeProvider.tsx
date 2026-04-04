import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getCurrentUser } from './authStore';
import { getActiveEquipment } from './rewardsStore';

type ThemeContextType = {
  activeTheme: string;
  refresh: () => void;
};

const ThemeContext = createContext<ThemeContextType>({ activeTheme: '', refresh: () => {} });

export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [activeTheme, setActiveTheme] = useState('');

  const refresh = () => {
    const user = getCurrentUser();
    if (!user) { setActiveTheme(''); return; }
    const eq = getActiveEquipment(user.name);
    setActiveTheme(eq.activeTheme);
  };

  useEffect(() => {
    refresh();
    const handler = () => refresh();
    window.addEventListener('ecolearn-store-update', handler);
    return () => window.removeEventListener('ecolearn-store-update', handler);
  }, []);

  // Apply theme class to document
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'theme-ocean', 'theme-sunset');
    if (activeTheme === 'theme-dark') root.classList.add('dark');
    else if (activeTheme === 'theme-ocean') root.classList.add('theme-ocean');
    else if (activeTheme === 'theme-sunset') root.classList.add('theme-sunset');
  }, [activeTheme]);

  return (
    <ThemeContext.Provider value={{ activeTheme, refresh }}>
      {children}
    </ThemeContext.Provider>
  );
}
