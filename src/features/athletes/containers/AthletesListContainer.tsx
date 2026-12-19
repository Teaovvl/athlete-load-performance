import { useMemo, useState } from 'react';
import type { Position } from '@/core/domain/types';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { AsyncView } from '@/shared/ui';
import { AthleteFilters } from '../components/AthleteFilters';
import { AthletesTable } from '../components/AthletesTable';
import { useAthletes } from '../hooks/useAthletes';

export function AthletesListContainer() {
  const { athletes, status, error, reload } = useAthletes();
  const [search, setSearch] = useState('');
  const [position, setPosition] = useState<Position | 'All'>('All');
  const debouncedSearch = useDebouncedValue(search);

  const visible = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    return athletes.filter(
      (a) => (position === 'All' || a.position === position) && a.name.toLowerCase().includes(query),
    );
  }, [athletes, debouncedSearch, position]);

  return (
    <>
      <AthleteFilters
        search={search}
        position={position}
        onSearchChange={setSearch}
        onPositionChange={setPosition}
      />
      <AsyncView status={status} error={error} onRetry={reload} loadingLabel="Loading athletes…">
        <AthletesTable athletes={visible} />
      </AsyncView>
    </>
  );
}
