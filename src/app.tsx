import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import logo from './assets/logo.webp';
import { CalculatorWorkspace } from './components/calculator-workspace/calculator-workspace';
import { Button } from './components/ui/button';

const themeKey = 'l2c-farm-theme';

function savedTheme(): 'dark' | 'light' | null {
  try {
    const value = localStorage.getItem(themeKey);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null;
  }
}

function Header() {
  const [override, setOverride] = useState(savedTheme);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);
  const dark = override ? override === 'dark' : systemDark;

  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => setSystemDark(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    const color = getComputedStyle(document.documentElement).getPropertyValue('--card').trim();
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', color);
  }, [dark]);

  const toggleTheme = () => {
    const value = dark ? 'light' : 'dark';
    setOverride(value);
    try {
      localStorage.setItem(themeKey, value);
    } catch {
      /* The theme is still applied for this session. */
    }
  };

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-card/96 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1080px] items-center justify-between gap-3 px-3 py-2 sm:px-5">
        <a
          href="#calculator"
          className="flex min-h-11 shrink-0 items-center gap-2.5 lg:min-h-10"
          aria-label="L2 Farm, главная"
        >
          <img src={logo} alt="" width={40} height={40} className="size-10 shrink-0 object-contain" />
          <span className="whitespace-nowrap text-lg font-bold tracking-tight">
            L2<span className="font-medium text-muted-foreground"> Farm</span>
          </span>
        </a>
        <Button
          variant="ghost"
          size="icon"
          className="ml-auto size-11 [&_svg]:size-5 lg:size-10"
          onClick={toggleTheme}
          aria-label={dark ? 'Светлая тема' : 'Тёмная тема'}
          title={dark ? 'Светлая тема' : 'Тёмная тема'}
        >
          {dark ? <Sun /> : <Moon />}
        </Button>
      </div>
    </header>
  );
}

export function App() {
  const location = useLocation();
  useEffect(() => {
    if (location.pathname !== '/') return;
    const target = location.hash.slice(1);
    if (['calculator', 'farm', 'leveling', 'history'].includes(target))
      document.getElementById(target)?.scrollIntoView();
  }, [location.hash, location.pathname]);

  if (location.pathname !== '/')
    return <Navigate to={{ pathname: '/', search: location.search, hash: location.hash }} replace />;

  return (
    <>
      <Header />
      <CalculatorWorkspace />
    </>
  );
}
