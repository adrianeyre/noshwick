import { text } from '../text.ts';

interface ChoiceProps<Option extends string> {
  readonly label: string;
  readonly value: Option;
  readonly options: readonly Option[];
  readonly name?: (option: Option, index: number) => string;
  readonly onChange: (option: Option) => void;
}

/** One choice in the panel of a viewer. */
export function Choice<Option extends string>({ label, value, options, name = text.object, onChange }: ChoiceProps<Option>) {
  return (
    <label>
      {label}
      <select value={value} onChange={({ target }) => onChange(target.value as Option)}>
        {options.map((option, index) => (
          <option key={option} value={option}>
            {name(option, index)}
          </option>
        ))}
      </select>
    </label>
  );
}
