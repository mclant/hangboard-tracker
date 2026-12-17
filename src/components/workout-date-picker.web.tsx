import type { WorkoutDatePickerProps } from '@/components/workout-date-picker';
import { useThemePalette } from '@/hooks/use-theme-palette';
import { toLocalDateKey } from '@/lib/local-date';
import { theme } from '@/theme';

export function WorkoutDatePicker({ value, onChange, disabled }: WorkoutDatePickerProps) {
  const palette = useThemePalette();

  return (
    <input
      aria-label="Date"
      type="date"
      value={value}
      max={toLocalDateKey(new Date())}
      disabled={disabled}
      onInput={({ currentTarget }) => {
        const selectedDate = currentTarget.value;
        if (!selectedDate || selectedDate <= toLocalDateKey(new Date())) onChange(selectedDate);
        else currentTarget.value = value;
      }}
      style={{
        padding: theme.spacing.sm,
        minHeight: 32,
        colorScheme: palette.mode,
        color: palette.text.primary,
        backgroundColor: palette.background.paper,
        border: `1px solid ${palette.border}`,
        borderRadius: theme.radius.sm,
        fontFamily: theme.typography.fontFamily.regular,
        fontSize: '1rem',
      }}
    />
  );
}
