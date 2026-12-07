interface Props {
  value: number
  onChange: (v: number) => void
  step?: number
  min?: number
  unit?: string
  label: string
}

export function Stepper({ value, onChange, step = 1, min = 0, unit, label }: Props) {
  return (
    <div className="stepper">
      <span className="stepper-label">{label}</span>
      <div className="stepper-row">
        <button type="button" aria-label={`${label} weniger`} onClick={() => onChange(Math.max(min, value - step))}>−</button>
        <label className="stepper-value">
          <input
            type="number"
            inputMode="numeric"
            value={Number.isFinite(value) ? value : ''}
            onFocus={(e) => e.target.select()}
            onChange={(e) => onChange(Math.max(min, parseInt(e.target.value || '0', 10)))}
          />
          {unit && <span>{unit}</span>}
        </label>
        <button type="button" aria-label={`${label} mehr`} onClick={() => onChange(value + step)}>+</button>
      </div>
    </div>
  )
}
