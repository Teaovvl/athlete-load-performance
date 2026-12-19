import { Link } from 'react-router-dom';
import { PageHeader } from '@/shared/ui';

export default function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" />
      <Link to="/">Back to the dashboard</Link>
    </>
  );
}
