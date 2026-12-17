import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { BackHandler, type LayoutRectangle, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { useThemePalette } from '@/hooks/use-theme-palette';
import { getWorkoutSets, type SessionLog } from '@/lib/session-logs';
import { theme } from '@/theme';

export type WorkoutDateSelection = {
  date: string;
  anchor: LayoutRectangle;
  screenWidth: number;
  screenHeight: number;
};

type WorkoutDateTooltipProps = WorkoutDateSelection & {
  logs: readonly SessionLog[];
  onEdit: (log: SessionLog) => void;
  onDismiss: () => void;
};

export function WorkoutDateTooltip({
  date, anchor, screenWidth, screenHeight, logs, onEdit, onDismiss,
}: WorkoutDateTooltipProps) {
  const palette = useThemePalette();
  const insets = useSafeAreaInsets();
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [showLogChoices, setShowLogChoices] = useState(false);
  const dateLabel = new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { dateStyle: 'long' });
  const firstLog = logs[0];
  const leftEdge = insets.left + theme.spacing.sm;
  const rightEdge = screenWidth - insets.right - theme.spacing.sm;
  const topEdge = insets.top + theme.spacing.sm;
  const bottomEdge = screenHeight - insets.bottom - theme.spacing.sm;
  const width = size?.width ?? 0;
  const height = size?.height ?? 0;
  const left = Math.max(leftEdge, Math.min(anchor.x + (anchor.width - width) / 2, rightEdge - width));
  const above = anchor.y - height - theme.spacing.xs;
  const below = anchor.y + anchor.height + theme.spacing.xs;
  const top = above >= topEdge ? above : Math.max(topEdge, Math.min(below, bottomEdge - height));

  useEffect(() => {
    if (Platform.OS === 'web') {
      function handleKeyDown(event: KeyboardEvent) {
        if (event.key === 'Escape') onDismiss();
      }

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onDismiss();
      return true;
    });
    return () => subscription.remove();
  }, [onDismiss]);

  return (
    <View
      onAccessibilityEscape={onDismiss}
      onLayout={({ nativeEvent: { layout } }) => {
        setSize((current) => current?.width === layout.width && current.height === layout.height
          ? current
          : { width: layout.width, height: layout.height });
      }}
      style={[
        styles.tooltip,
        {
          transform: [{ translateX: left }, { translateY: top }],
          maxWidth: Math.min(320, rightEdge - leftEdge),
          maxHeight: bottomEdge - topEdge,
          opacity: size ? 1 : 0,
          backgroundColor: palette.background.paper,
          borderColor: palette.border,
        },
      ]}
    >
      {showLogChoices && logs.length > 1 ? (
        <ScrollView style={styles.choices} keyboardShouldPersistTaps="handled">
          {logs.map((log, index) => {
            const setCount = getWorkoutSets(log.sets).length;
            return (
              <Pressable
                key={log.id}
                accessibilityRole="button"
                onPress={() => onEdit(log)}
                style={({ pressed }) => [
                  styles.row,
                  index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
                  pressed && { backgroundColor: palette.background.default },
                ]}
              >
                <View style={styles.text}>
                  <AppText>Workout log {index + 1}</AppText>
                  {log.edge_size_mm !== null && (
                    <AppText style={{ color: palette.text.secondary }}>
                      {`${log.edge_size_mm} mm · ${setCount} ${setCount === 1 ? 'set' : 'sets'}`}
                    </AppText>
                  )}
                </View>
                <Ionicons name="chevron-forward" size={16} color={palette.text.secondary} />
              </Pressable>
            );
          })}
        </ScrollView>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityHint={logs.length > 1 ? 'Choose a workout log' : 'Edit workout log'}
          onPress={() => {
            if (logs.length > 1) setShowLogChoices(true);
            else if (firstLog) onEdit(firstLog);
          }}
          style={({ pressed }) => [styles.row, pressed && { backgroundColor: palette.background.default }]}
        >
          <AppText style={styles.text}>{dateLabel}</AppText>
          <Ionicons name="chevron-forward" size={16} color={palette.text.secondary} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tooltip: {
    position: 'absolute',
    left: 0,
    top: 0,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: theme.radius.sm,
    overflow: 'hidden',
  },
  row: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  text: { flexShrink: 1 },
  choices: { flexGrow: 0 },
});
