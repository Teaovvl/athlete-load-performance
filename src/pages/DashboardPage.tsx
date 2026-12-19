import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { AlertsPanelContainer } from '@/features/alerts';
import { fetchAthletes } from '@/features/athletes';
import { fetchSessions } from '@/features/sessions';
import {
  fetchSensorData,
  TeamLoadChartContainer,
  TeamLoadTableContainer,
  WorkloadKpisContainer,
} from '@/features/workload';
import { useAppDispatch } from '@/shared/hooks/store';
import { Card, PageHeader } from '@/shared/ui';

/** A page only composes containers of independent features; it has no logic of its own. */
export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);

  return (
    <>
      <PageHeader
        title="Team dashboard"
        subtitle="Fused GPS, heart-rate, IMU and RPE load over the last 28 days"
        actions={
          <button
            type="button"
            className="button button--secondary"
            onClick={() => {
              void dispatch(fetchAthletes());
              void dispatch(fetchSessions());
              void dispatch(fetchSensorData());
            }}
          >
            ↻ Refresh data
          </button>
        }
      />
      <WorkloadKpisContainer />
      <div className="grid-2">
        <Card title="Team load and ACWR">
          <TeamLoadChartContainer />
        </Card>
        <div id="alerts">
          <Card title="Alerts">
            <AlertsPanelContainer />
          </Card>
        </div>
      </div>
      <Card title="Workload by athlete">
        <TeamLoadTableContainer />
      </Card>
    </>
  );
}
