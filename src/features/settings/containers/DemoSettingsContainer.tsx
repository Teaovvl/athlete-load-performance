import { useAppDispatch, useAppSelector } from '@/shared/hooks/store';
import { Toggle } from '../components/Toggle';
import { resetSettings, selectSimulateApiErrors, setSimulateApiErrors } from '../model/settingsSlice';

export function DemoSettingsContainer() {
  const dispatch = useAppDispatch();
  const simulateErrors = useAppSelector(selectSimulateApiErrors);
  return (
    <div className="stack">
      <Toggle
        checked={simulateErrors}
        label="Simulate API errors"
        description="The mock server answers every data request with HTTP 500, to demonstrate error states."
        onChange={(checked) => dispatch(setSimulateApiErrors(checked))}
      />
      <div>
        <button type="button" className="button button--secondary" onClick={() => dispatch(resetSettings())}>
          Reset thresholds and weights to defaults
        </button>
      </div>
    </div>
  );
}
