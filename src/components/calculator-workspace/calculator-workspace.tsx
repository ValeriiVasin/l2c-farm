import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { calculateSession } from '../../calculations/session';
import { useCalculatorParams } from '../../hooks/use-calculator-params';
import { usePinnedResults } from '../../hooks/use-pinned-results';
import { maxLevel } from '../../helpers/get-exp';
import { cn } from '../../lib/utils';
import { FarmSession } from '../farm-session/farm-session';
import { LevelingPlan } from '../leveling-plan/leveling-plan';
import { PinnedResults } from '../pinned-results/pinned-results';
import { Card } from '../ui/card';

type Section = 'farm' | 'leveling';
const collapsedSectionsKey = 'l2c-farm-collapsed-sections';

function readCollapsedSections(): Record<Section, boolean> {
  try {
    const stored = JSON.parse(localStorage.getItem(collapsedSectionsKey) ?? '{}');
    return { farm: stored?.farm === true, leveling: stored?.leveling === true };
  } catch {
    return { farm: false, leveling: false };
  }
}

export function CalculatorWorkspace() {
  const { inputs, update, sectionUrl, clearTarget, sessionUrl } = useCalculatorParams();
  const location = useLocation();
  const navigationType = useNavigationType();
  const initialKey = useRef(location.key);
  const target = location.hash.slice(1);
  const { exp, adena, time, from, to } = inputs;
  const session = { exp, adena, time };
  const values = calculateSession(session);
  const history = usePinnedResults();
  const [collapsed, setCollapsed] = useState(readCollapsedSections);
  const lastCollapsed = useRef(collapsed);
  const revealFarm = target === 'farm' || (target === 'leveling' && Boolean(exp || adena || time));
  const revealLeveling = target === 'leveling';

  // Input edits replace the current URL. Only entry/navigation to an anchor should reveal and scroll.
  useLayoutEffect(() => {
    if (navigationType === 'REPLACE' && location.key !== initialKey.current) return;
    if (!['calculator', 'farm', 'leveling', 'history'].includes(target)) return;

    setCollapsed((current) => {
      if ((!revealFarm || !current.farm) && (!revealLeveling || !current.leveling)) return current;
      return { farm: revealFarm ? false : current.farm, leveling: revealLeveling ? false : current.leveling };
    });
    const frame = requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [location.key, navigationType, target, revealFarm, revealLeveling]);

  useEffect(() => {
    if (lastCollapsed.current === collapsed) return;
    lastCollapsed.current = collapsed;
    try {
      localStorage.setItem(collapsedSectionsKey, JSON.stringify(collapsed));
    } catch {
      /* The current session still keeps its layout. */
    }
  }, [collapsed]);

  const oneCollapsed = collapsed.farm !== collapsed.leveling;
  const desktopColumns = oneCollapsed
    ? collapsed.farm
      ? 'lg:grid-cols-[9.5rem_minmax(0,1fr)]'
      : 'lg:grid-cols-[minmax(0,1fr)_9.5rem]'
    : 'lg:grid-cols-2';

  const toggleSection = (section: Section) => {
    const collapse = !collapsed[section];
    setCollapsed({ ...collapsed, [section]: collapse });
    if (collapse && (section === 'farm' ? revealFarm : revealLeveling)) clearTarget();
  };
  const historyTarget = !collapsed.leveling && from && to ? 'leveling' : 'farm';

  return (
    <main id="calculator" className="mx-auto max-w-[1080px] px-3 pb-6 pt-3 sm:px-5 sm:pt-4">
      <Card className="overflow-hidden">
        <div className="border-b border-border px-3.5 py-2.5 sm:px-4">
          <h1 className="text-lg font-semibold tracking-tight sm:text-xl">Фарм и прокачка</h1>
        </div>
        <div className={cn('grid', desktopColumns)}>
          <LevelingPlan
            from={from}
            to={to}
            expanded={!collapsed.leveling}
            onToggle={() => toggleSection('leveling')}
            farmUrl={sectionUrl('farm')}
            pace={values.exp}
            onChange={update}
            onClear={() => update({ from: '', to: '' })}
          />
          <FarmSession
            session={session}
            values={values}
            expanded={!collapsed.farm}
            onToggle={() => toggleSection('farm')}
            onChange={update}
            onClear={() => update({ exp: '', adena: '', time: '' })}
            onPin={() => history.pin(session)}
          />
        </div>
      </Card>
      <div className="mt-3">
        <PinnedResults
          items={history.items}
          storageFailed={history.storageFailed}
          onChange={history.change}
          onRemove={history.remove}
          onClear={history.clear}
          sessionUrl={(item) => sessionUrl(item, historyTarget)}
        />
      </div>
      <footer className="mt-4 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
        <span>Lineage 2 Legacy · Уровни 1–{maxLevel}</span>
        <span>Данные хранятся в вашем браузере.</span>
      </footer>
    </main>
  );
}
