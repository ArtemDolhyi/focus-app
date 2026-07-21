interface ToggleProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function Toggle({ label, description, checked, onChange, disabled }: ToggleProps) {
  return (
    <label
      className={`flex items-center justify-between gap-4 py-1 ${
        disabled ? "opacity-40" : "cursor-pointer"
      }`}
    >
      <span className="flex flex-col">
        <span className="text-sm">{label}</span>
        {description ? <span className="text-xs text-muted">{description}</span> : null}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 shrink-0 rounded-full border transition-colors ${
          checked ? "border-accent bg-accent" : "border-edge bg-surface"
        }`}
      >
        <span
          className={`absolute top-0.5 h-3.5 w-3.5 rounded-full transition-transform ${
            checked
              ? "translate-x-4 bg-accent-foreground"
              : "translate-x-0.5 bg-muted"
          }`}
        />
      </button>
    </label>
  );
}
