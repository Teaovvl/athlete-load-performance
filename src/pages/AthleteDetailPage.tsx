import { Link, useParams } from 'react-router-dom';
import { AthleteProfileContainer, selectAthleteById } from '@/features/athletes';
import { AthleteLoadContainer, ModalityBreakdownContainer } from '@/features/workload';
import { useAppSelector } from '@/shared/hooks/store';
import { Card, PageHeader } from '@/shared/ui';

export default function AthleteDetailPage() {
  const { athleteId = '' } = useParams();
  const athlete = useAppSelector((state) => selectAthleteById(state, athleteId));

  return (
    <>
      <Link to="/athletes" className="back-link">
        ← All athletes
      </Link>
      <PageHeader title={athlete?.name ?? 'Athlete'} subtitle="Individual workload profile" />
      <div className="grid-2 grid-2--aside">
        <Card title="Profile">
          <AthleteProfileContainer athleteId={athleteId} />
        </Card>
        <Card title="Sensor modalities in the last 12 sessions (index, 100 = typical training)">
          <ModalityBreakdownContainer athleteId={athleteId} />
        </Card>
      </div>
      <AthleteLoadContainer athleteId={athleteId} />
    </>
  );
}
