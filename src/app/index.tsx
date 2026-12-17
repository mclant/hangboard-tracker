import { useQuery } from '@tanstack/react-query';
import { type ComponentRef, useCallback, useRef, useState } from 'react';
import { type LayoutRectangle, Pressable, StyleSheet, View } from 'react-native';

import { LogWorkoutSheet } from '@/components/log-workout-sheet';
import { TitleScreen } from '@/components/title-screen';
import { WorkoutDateTooltip, type WorkoutDateSelection } from '@/components/workout-date-tooltip';
import { getSessionLogDate, sessionLogsQueryOptions, type SessionLog } from '@/lib/session-logs';
import { useCurrentUserId } from '@/providers/auth-provider';

export default function HomeScreen() {
  const userId = useCurrentUserId();
  const { data: sessionLogs, isLoading: isLoadingSessionLogs } = useQuery(sessionLogsQueryOptions(userId));
  const screen = useRef<ComponentRef<typeof View>>(null);
  const [selectedDate, setSelectedDate] = useState<WorkoutDateSelection | null>(null);
  const [workoutSheet, setWorkoutSheet] = useState<{ log?: SessionLog } | null>(null);
  const selectedLogs = selectedDate
    ? sessionLogs?.filter((log) => getSessionLogDate(log) === selectedDate.date)
      .sort((first, second) => first.created_at.localeCompare(second.created_at))
    : undefined;
  const dateTooltip = selectedDate && selectedLogs?.length ? { ...selectedDate, logs: selectedLogs } : null;
  const dismissTooltip = useCallback(() => setSelectedDate(null), []);

  function selectWorkoutDate(date: string, anchor: LayoutRectangle) {
    screen.current?.measureInWindow((x, y, screenWidth, screenHeight) => {
      setSelectedDate({ date, anchor: { ...anchor, x: anchor.x - x, y: anchor.y - y }, screenWidth, screenHeight });
    });
  }

  return (
    <View ref={screen} collapsable={false} style={{ flex: 1 }} onLayout={dismissTooltip}>
      <View style={{ flex: 1 }}>
        <TitleScreen
          sessionLogs={sessionLogs ?? []}
          isLoadingSessionLogs={isLoadingSessionLogs}
          onSelectWorkoutDate={selectWorkoutDate}
          onScroll={dateTooltip ? dismissTooltip : undefined}
          onLogWorkout={() => {
            dismissTooltip();
            setWorkoutSheet({});
          }}
        />
      </View>
      {dateTooltip && (
        <>
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityRole="button"
          accessibilityLabel="Close workout date"
          onPress={dismissTooltip}
        />
        <WorkoutDateTooltip
          key={dateTooltip.date}
          {...dateTooltip}
          onDismiss={dismissTooltip}
          onEdit={(log) => {
            dismissTooltip();
            setWorkoutSheet({ log });
          }}
        />
        </>
      )}
      <LogWorkoutSheet
        userId={userId}
        isPresented={workoutSheet !== null}
        log={workoutSheet?.log}
        onDismiss={() => setWorkoutSheet(null)}
      />
    </View>
  );
}
