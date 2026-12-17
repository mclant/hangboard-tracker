import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Platform, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { useThemePalette } from '@/hooks/use-theme-palette';
import { toLocalDateKey } from '@/lib/local-date';

export type WorkoutDatePickerProps = {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
};

export function WorkoutDatePicker({ value, onChange, disabled }: WorkoutDatePickerProps) {
  const palette = useThemePalette();
  const [showAndroidPicker, setShowAndroidPicker] = useState(false);
  const date = new Date(`${value}T12:00:00`);
  const maximumDate = new Date();
  maximumDate.setHours(23, 59, 59, 999);
  const pickerDate = date > maximumDate ? maximumDate : date;

  if (Platform.OS === 'android') {
    return (
      <View>
        <AppButton
          variant="outlined"
          icon="calendar-outline"
          accessibilityLabel={`Date, ${date.toLocaleDateString(undefined, { dateStyle: 'long' })}`}
          disabled={disabled}
          onPress={() => setShowAndroidPicker(true)}
        >
          {date.toLocaleDateString(undefined, { dateStyle: 'medium' })}
        </AppButton>
        {showAndroidPicker && (
          <DateTimePicker
            value={pickerDate}
            maximumDate={maximumDate}
            mode="date"
            presentation="dialog"
            accentColor={palette.buttons.primary.foreground}
            onDismiss={() => setShowAndroidPicker(false)}
            onValueChange={(_event, selectedDate) => {
              setShowAndroidPicker(false);
              if (toLocalDateKey(selectedDate) <= toLocalDateKey(new Date())) onChange(toLocalDateKey(selectedDate));
            }}
          />
        )}
      </View>
    );
  }

  return (
    <DateTimePicker
      value={pickerDate}
      maximumDate={maximumDate}
      mode="date"
      display="compact"
      disabled={disabled}
      accentColor={palette.buttons.primary.foreground}
      themeVariant={palette.mode}
      onValueChange={(_event, selectedDate) => {
        if (toLocalDateKey(selectedDate) <= toLocalDateKey(new Date())) onChange(toLocalDateKey(selectedDate));
      }}
    />
  );
}
