// ThemeContext.js - Create this file in your context folder
import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    // Get saved theme from localStorage or default to 'light'
    const savedTheme = localStorage.getItem('app-theme');
    return savedTheme || 'light';
  });

  useEffect(() => {
    // Apply theme to document root
    document.documentElement.setAttribute('data-theme', theme);
    // Save theme to localStorage
    localStorage.setItem('app-theme', theme);

      // Apply theme to AG Grid elements
    const agGridElements = document.getElementsByClassName('ag-theme-alpine');
    Array.from(agGridElements).forEach(element => {
      element.setAttribute('data-theme', theme);
    });
    
    // Apply Bootstrap theme classes to body
    const body = document.body;
    if (theme === 'dark') {
      body.classList.add('dark-theme');
      body.classList.remove('light-theme');
    } else {
      body.classList.add('light-theme');
      body.classList.remove('dark-theme');
    }
  }, [theme]);

  // Add AG Grid helper to themeHelper
  themeHelper.getAgGridTheme = (theme) => ({
    background: theme === 'dark' ? '#1a1d1e' : '#ffffff',
    color: theme === 'dark' ? '#e2e8f0' : '#181d1f'
  });

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  const setLightTheme = () => setTheme('light');
  const setDarkTheme = () => setTheme('dark');

  return (
    <ThemeContext.Provider value={{
      theme,
      toggleTheme,
      setLightTheme,
      setDarkTheme,
      isDark: theme === 'dark',
      isLight: theme === 'light'
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Theme Helper Functions
export const themeHelper = {
  // Get theme-aware CSS classes
  getNavbarClass: (theme) => {
    return theme === 'dark' 
      ? 'navbar-dark bg-dark shadow-sm' 
      : 'navbar-white navbar-light shadow-sm';
  },

  getCardClass: (theme) => {
    return theme === 'dark' 
      ? 'card bg-dark text-light border-secondary' 
      : 'card bg-light text-dark border-light';
  },

  getModalClass: (theme) => {
    return theme === 'dark' 
      ? 'modal-content bg-dark text-light' 
      : 'modal-content bg-light text-dark';
  },

  getDropdownClass: (theme) => {
    return theme === 'dark' 
      ? 'dropdown-menu dropdown-menu-dark' 
      : 'dropdown-menu';
  },

  getTextClass: (theme) => {
    return theme === 'dark' ? 'text-light' : 'text-dark';
  },

  getSecondaryTextClass: (theme) => {
    return theme === 'dark' ? 'text-light opacity-75' : 'text-secondary';
  },

  getBorderClass: (theme) => {
    return theme === 'dark' ? 'border-secondary' : 'border-light';
  },

  getButtonClass: (theme, variant = 'primary') => {
    if (theme === 'dark') {
      switch (variant) {
        case 'secondary': return 'btn btn-outline-light';
        case 'danger': return 'btn btn-outline-danger';
        default: return 'btn btn-primary';
      }
    }
    return `btn btn-${variant}`;
  }
};

