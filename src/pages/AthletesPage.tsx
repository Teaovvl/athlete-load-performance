import { AthletesListContainer } from '@/features/athletes';
import { Card, PageHeader } from '@/shared/ui';

export default function AthletesPage() {
  return (
    <>
      <PageHeader title="Athletes" subtitle="Squad roster" />
      <Card>
        <AthletesListContainer />
      </Card>
    </>
  );
}
