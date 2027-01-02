import { useState } from 'react';
import { searchParamsConfig } from '../../constants/search-params-config';
import { convertValues } from '../../helpers/convert-values';
import { useAppSearchParams } from '../../hooks/use-app-search-params/use-app-search-params';
import { cn } from '../../lib/utils';
import { usePinnedResults } from '../../state';
import { Calculator } from '../calculator/calculator';
import { Exp } from '../exp/exp';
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

export function Farm() {
  const { searchParams, setSearchParams, url } = useAppSearchParams(searchParamsConfig);
  const { exp, adena, time, from, to } = searchParams;
  const session = { exp, adena, time };
  const values = convertValues(session);
  const history = usePinnedResults();
  const [collapsed, setCollapsed] = useState(readCollapsedSections);
  const oneCollapsed = collapsed.farm !== collapsed.leveling;
  const desktopColumns = oneCollapsed
    ? collapsed.farm
      ? 'lg:grid-cols-[9.5rem_minmax(0,1fr)]'
      : 'lg:grid-cols-[minmax(0,1fr)_9.5rem]'
    : 'lg:grid-cols-2';

  const setSectionCollapsed = (section: Section, value: boolean) => {
    if (collapsed[section] === value) return;
    const next = { ...collapsed, [section]: value };
    setCollapsed(next);
    try {
      localStorage.setItem(collapsedSectionsKey, JSON.stringify(next));
    } catch {
      /* The current session still keeps its layout. */
    }
  };

  const showFarm = (target: Section = 'farm') => {
    setSectionCollapsed('farm', false);
    requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView({ block: 'start' }));
  };
  const historyTarget = !collapsed.leveling && from && to ? 'leveling' : 'farm';

  return (
    <main id="calculator" className="mx-auto max-w-[1080px] px-3 pb-6 pt-3 sm:px-5 sm:pt-4">
      <Card className="overflow-hidden">
        <div className="border-b border-border px-3.5 py-2.5 sm:px-4">
          <h1 className="text-lg font-semibold tracking-tight sm:text-xl">Фарм и прокачка</h1>
        </div>
        <div className={cn('grid', desktopColumns)}>
          <Exp
            from={from}
            to={to}
            expanded={!collapsed.leveling}
            onToggle={() => setSectionCollapsed('leveling', !collapsed.leveling)}
            onShowFarm={() => showFarm()}
            session={session}
            onChange={setSearchParams}
            onClear={() => setSearchParams({ from: '', to: '' })}
          />
          <Calculator
            session={session}
            values={values}
            expanded={!collapsed.farm}
            onToggle={() => setSectionCollapsed('farm', !collapsed.farm)}
            onChange={setSearchParams}
            onClear={() => setSearchParams({ exp: '', adena: '', time: '' })}
            onPin={() => history.pin(session)}
          />
        </div>
      </Card>
      <div className="mt-3">
        <PinnedResults
          items={history.items}
          storageFailed={history.storageFailed}
          onApply={() => showFarm(historyTarget)}
          onChange={history.change}
          onRemove={history.remove}
          onClear={history.clear}
          sessionUrl={(item) => `${url('/', { exp: item.exp, adena: item.adena, time: item.time })}#${historyTarget}`}
        />
      </div>
      <footer className="mt-4 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
        <span>Lineage 2 Legacy · Уровни 1–100</span>
        <span>Данные хранятся в вашем браузере.</span>
      </footer>
    </main>
  );
}
