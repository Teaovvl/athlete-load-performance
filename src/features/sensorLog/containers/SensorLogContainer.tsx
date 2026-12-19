import { Profiler, useCallback, useMemo, useState } from 'react';
import { useAthletes } from '@/features/athletes';
import { selectFusionWeights } from '@/features/settings';
import { recordCommit } from '@/shared/perf/perfStats';
import { useAppSelector } from '@/shared/hooks/store';
import { AsyncView, Card } from '@/shared/ui';
import { SensorLogDetails } from '../components/SensorLogDetails';
import { SensorLogSummary } from '../components/SensorLogSummary';
import { SensorLogTable } from '../components/SensorLogTable';
import { SensorLogToolbar } from '../components/SensorLogToolbar';
import { useSensorLog } from '../hooks/useSensorLog';
import { buildRows, filterAndSortRows, summarize, type SessionFilter, type SortKey, type SortState } from '../lib/rows';

export function SensorLogContainer() {
  const { entries, status, error, reload } = useSensorLog();
  const { athletes } = useAthletes();
  const weights = useAppSelector(selectFusionWeights);
  const [query, setQuery] = useState('');
  const [sessionType, setSessionType] = useState<SessionFilter>('all');
  const [sort, setSort] = useState<SortState>({ key: 'date', dir: 'desc' });
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  // useMemo: expensive processing runs only when its inputs change.
  // Fusion of ~10,000 records depends on the data and the fusion weights only,
  // so typing in the search box or selecting a row no longer repeats it.
  const rows = useMemo(() => buildRows(entries, athletes, weights), [entries, athletes, weights]);
  const visible = useMemo(
    () => filterAndSortRows(rows, query, sessionType, sort),
    [rows, query, sessionType, sort],
  );
  const summary = useMemo(() => summarize(visible), [visible]);
  const selected = useMemo(
    () => visible.find((row) => row.key === selectedKey) ?? null,
    [visible, selectedKey],
  );

  // useCallback: the same function object on every render, so memoized
  // children (React.memo) do not re-render because of a "new" callback.
  const handleSort = useCallback(
    (key: SortKey) =>
      setSort((prev) => ({ key, dir: prev.key === key && prev.dir === 'desc' ? 'asc' : 'desc' })),
    [],
  );
  const handleSelect = useCallback((key: string) => setSelectedKey(key), []);

  return (
    <AsyncView status={status} error={error} onRetry={reload} loadingLabel="Loading sensor log…">
      <SensorLogSummary summary={summary} />
      <Card>
        <SensorLogToolbar
          query={query}
          sessionType={sessionType}
          shown={visible.length}
          total={rows.length}
          onQueryChange={setQuery}
          onSessionTypeChange={setSessionType}
        />
        <SensorLogDetails row={selected} />
        <Profiler id="SensorLogTable" onRender={recordCommit}>
          <SensorLogTable
            rows={visible}
            sort={sort}
            selectedKey={selectedKey}
            onSort={handleSort}
            onSelect={handleSelect}
          />
        </Profiler>
      </Card>
    </AsyncView>
  );
}
