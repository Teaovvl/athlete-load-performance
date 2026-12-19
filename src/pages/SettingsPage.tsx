import { ProfileContainer } from '@/features/auth';
import {
  DemoSettingsContainer,
  FusionWeightsContainer,
  ThresholdsSettingsContainer,
} from '@/features/settings';
import { Card, PageHeader } from '@/shared/ui';

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" subtitle="Profile, risk thresholds and data fusion parameters" />
      <Card title="Profile">
        <ProfileContainer />
      </Card>
      <div className="grid-2">
        <Card title="ACWR risk thresholds">
          <ThresholdsSettingsContainer />
        </Card>
        <Card title="Fusion weights of sensor modalities">
          <FusionWeightsContainer />
        </Card>
      </div>
      <Card title="Demo mode">
        <DemoSettingsContainer />
      </Card>
    </>
  );
}
