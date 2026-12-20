import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import FlashingGuide from './pages/FlashingGuide';
import FAQ from './pages/FAQ';
import Contribute from './pages/Contribute';
import './index.css';

const THEME_STORAGE_KEY = 'faserf-theme';

const getInitialTheme = () => {
  const stored = localStorage.getItem(THEME_STORAGE_KEY) || localStorage.getItem('theme');
  if (stored === 'light' || stored === 'dark' || stored === 'auto') {
    return stored;
  }
  return 'auto';
};

const resolveDark = (mode) => {
  if (mode === 'dark') return true;
  if (mode === 'light') return false;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true;
};

const App = () => {
  const [theme, setTheme] = useState(getInitialTheme);
  const [isDark, setIsDark] = useState(() => resolveDark(theme));

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-faserf-theme', theme);
    root.setAttribute('data-faserf-eco', 'app');

    const applyResolved = () => {
      const dark = resolveDark(theme);
      setIsDark(dark);
      root.classList.toggle('dark', dark);
    };

    applyResolved();
    localStorage.setItem(THEME_STORAGE_KEY, theme);

    if (theme === 'auto' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', applyResolved);
      return () => mq.removeEventListener('change', applyResolved);
    }
    return undefined;
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (resolveDark(prev) ? 'light' : 'dark'));
  };

  const resolvedTheme = isDark ? 'dark' : 'light';

  return (
    <Router>
      <div className="bg-[var(--faserf-bg)] text-[var(--faserf-text)] min-h-dvh transition-colors duration-300">
        <Navbar theme={resolvedTheme} toggleTheme={toggleTheme} />
        <Routes>
          <Route path="/" element={<Home theme={resolvedTheme} />} />
          <Route path="/guides" element={<FlashingGuide />} />
          <Route path="/faq" element={<FAQ theme={resolvedTheme} />} />
          <Route path="/contribute" element={<Contribute />} />
        </Routes>
        <Footer />
      </div>
    </Router>
  );
};

export default App;
