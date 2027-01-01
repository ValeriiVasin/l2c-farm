import AppLayout from '@awsui/components-react/app-layout';
import SpaceBetween from '@awsui/components-react/space-between';
import { useEffect } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import { Exp } from './components/exp/exp';
import { Farm } from './components/farm/farm';
import { Monthly } from './monthly/main';

export function App() {
  useEffect(() => {
    const isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.body.classList.toggle('awsui-dark-mode', isDarkMode);
  }, []);

  return <AppLayout content={<Content />} navigationHide toolsHide></AppLayout>;
}

function Content() {
  return (
    <SpaceBetween size="l">
      <nav aria-label="Калькуляторы">
        <SpaceBetween direction="horizontal" size="m">
          <NavLink to="/" end>
            Фарм
          </NavLink>
          <NavLink to="/exp">Опыт</NavLink>
          <NavLink to="/monthly">Ежедневные задания</NavLink>
        </SpaceBetween>
      </nav>
      <Routes>
        <Route path="exp" element={<Exp />} />
        <Route path="monthly" element={<Monthly />} />
        <Route index element={<Farm />} />
      </Routes>
    </SpaceBetween>
  );
}
