import { useDebouncedValue } from '@mantine/hooks';
import { useEffect, useState } from 'react';

// What is being typed, reported to `onChange` once the typing pauses. `parse` reads a draft as a value and
// `format` writes a value back. A change of `resets` drops the draft, even one not reported yet.
export function useDebouncedDraft<Draft, Value>(
  value: Value,
  onChange: (value: Value) => void,
  {
    delay,
    parse,
    format,
    resets,
  }: { delay: number; parse: (draft: Draft) => Value; format: (value: Value) => Draft; resets: number },
) {
  const [draft, setDraft] = useState(() => format(value));
  const [debounced] = useDebouncedValue(draft, delay);

  useEffect(() => {
    if (parse(debounced) !== value) {
      onChange(parse(debounced));
    }
  }, [parse(debounced)]);

  // The draft survives the value it gave: "2," stays while the decimals are being typed.
  useEffect(() => {
    setDraft((current) => (parse(current) === value ? current : format(value)));
  }, [value]);

  useEffect(() => {
    setDraft(format(value));
  }, [resets]);

  return [draft, setDraft] as const;
}
