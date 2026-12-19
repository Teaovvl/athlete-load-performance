interface ToggleProps {
  checked: boolean;
  label: string;
  description?: string;
  onChange: (checked: boolean) => void;
}

export function Toggle({ checked, label, description, onChange }: ToggleProps) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle__track" aria-hidden="true" />
      <span>
        <strong>{label}</strong>
        {description && <small className="toggle__description">{description}</small>}
      </span>
    </label>
  );
}
