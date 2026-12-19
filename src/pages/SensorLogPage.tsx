import { SensorLogContainer } from '@/features/sensorLog';
import { PageHeader } from '@/shared/ui';

export default function SensorLogPage() {
  return (
    <>
      <PageHeader title="Sensor log" subtitle="All multimodal sensor records of the last two seasons" />
      <SensorLogContainer />
    </>
  );
}
