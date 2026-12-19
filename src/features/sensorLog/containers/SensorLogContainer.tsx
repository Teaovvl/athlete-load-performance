import { Profiler, useState } from 'react';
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

  // Initial version: all data processing runs again on every render
  // (each keystroke, each click), and new callbacks are created every time.
  const rows = buildRows(entries, athletes, weights);
  const visible = filterAndSortRows(rows, query, sessionType, sort);
  const summary = summarize(visible);
  const selected = visible.find((row) => row.key === selectedKey) ?? null;

  const handleSort = (key: SortKey) =>
    setSort((prev) => ({ key, dir: prev.key === key && prev.dir === 'desc' ? 'asc' : 'desc' }));

  return (
    <AsyncView status={status} error={error} onRetry={reload} loadingLabel="Loading sensor log…">
      <SensorLogSummary summary={summary} />
      <Card>
        <SensorLogToolbar
          query={query}
          sessionType={sessionType}
          shown={visible.length}
          total={rows.length}
          onQueryChange={(value) => setQuery(value)}
          onSessionTypeChange={(value) => setSessionType(value)}
        />
        <SensorLogDetails row={selected} />
        <Profiler id="SensorLogTable" onRender={recordCommit}>
          <SensorLogTable
            rows={visible}
            sort={sort}
            selectedKey={selectedKey}
            onSort={handleSort}
            onSelect={(key) => setSelectedKey(key)}
          />
        </Profiler>
      </Card>
    </AsyncView>
  );
}
