import { CreateSessionContainer, SessionsListContainer } from '@/features/sessions';
import { Card, PageHeader } from '@/shared/ui';

export default function SessionsPage() {
  return (
    <>
      <PageHeader title="Sessions" subtitle="Training sessions and matches" />
      <Card title="Add a session">
        <CreateSessionContainer />
      </Card>
      <Card title="History">
        <SessionsListContainer />
      </Card>
    </>
  );
}
