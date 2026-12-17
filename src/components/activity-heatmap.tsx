import { type ComponentRef, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  type LayoutRectangle,
  PixelRatio,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { AppText } from '@/components/app-text';
import { useThemePalette } from '@/hooks/use-theme-palette';
import { toLocalDateKey } from '@/lib/local-date';
import { getSessionLogDate, type SessionLog } from '@/lib/session-logs';
import { theme } from '@/theme';

export type ActivityHeatmapProps = {
  data: readonly SessionLog[];
  isLoading?: boolean;
  monthCount?: number;
  onSelectDate: (date: string, anchor: LayoutRectangle) => void;
  onScroll?: () => void;
};

const dayLabels = ['Mon', '', 'Wed', '', 'Fri', '', ''];
const cellGap = theme.spacing.xs / 2;
const maxCellSize = 18;
const maxWeekWidth = maxCellSize + theme.spacing.xs;
const pastWeeksVisible = 13;
const futureWeeksVisible = 4;
const visibleWeeks = pastWeeksVisible + 1 + futureWeeksVisible;
const dayLabelLineHeight = 18;

type Week = { start: Date; days: Date[] };

function startOfWeek(date: Date) {
  const result = new Date(date);
  const day = result.getDay();
  const daysFromMonday = day === 0 ? 6 : day - 1;
  result.setDate(result.getDate() - daysFromMonday);
  result.setHours(0, 0, 0, 0);
  return result;
}

function getWeeks(monthCount: number) {
  const currentWeek = startOfWeek(new Date());
  const start = new Date(currentWeek);
  start.setMonth(start.getMonth() - monthCount);
  const firstWeek = startOfWeek(start);
  const end = new Date(currentWeek);
  end.setDate(end.getDate() + futureWeeksVisible * 7);
  const weeks: Week[] = [];

  for (let week = new Date(firstWeek); week <= end; week.setDate(week.getDate() + 7)) {
    weeks.push({
      start: new Date(week),
      days: Array.from({ length: 7 }, (_, dayIndex) => {
        const date = new Date(week);
        date.setDate(date.getDate() + dayIndex);
        return date;
      }),
    });
  }

  return weeks;
}

function getMonthLabels(weeks: Week[]) {
  return weeks.flatMap(({ start }, index) => {
    const previousWeek = weeks[index - 1];
    return start.getMonth() !== previousWeek?.start.getMonth()
      ? [{ label: start.toLocaleDateString('en-US', { month: 'short' }), offset: index }]
      : [];
  });
}

export function ActivityHeatmap({ data, isLoading = false, monthCount = 6, onSelectDate, onScroll }: ActivityHeatmapProps) {
  const palette = useThemePalette();
  const { fontScale } = useWindowDimensions();
  const scrollView = useRef<ComponentRef<typeof ScrollView>>(null);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [shimmerProgress] = useState(() => new Animated.Value(0));
  const [reduceMotion, setReduceMotion] = useState(true);
  const weeks = getWeeks(monthCount);
  const monthLabels = getMonthLabels(weeks);
  const activeDays = new Set(data.map(getSessionLogDate));
  const weekWidth = viewportWidth / visibleWeeks;
  const cellSize = Math.min(maxCellSize, Math.max(0, weekWidth - cellGap));
  // Weekday labels appear every other row, so each label can use two rows at larger font sizes.
  const rowHeight = Math.max(weekWidth, Math.ceil(dayLabelLineHeight * fontScale / 2));
  const monthHeight = Math.ceil(theme.typography.lineHeight.body * fontScale);
  const initialOffset = Math.max(0, weeks.length - visibleWeeks) * weekWidth;
  const shimmerWidth = weekWidth * 6;
  const showShimmer = isLoading && !reduceMotion && cellSize > 0;
  const shimmerGradient = `linear-gradient(90deg, ${palette.heatmap.empty}, ${palette.heatmap.shimmer}, ${palette.heatmap.empty})`;

  useEffect(() => {
    let active = true;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      active = false;
      setReduceMotion(enabled);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled);
    }, () => {});

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!showShimmer) return;

    const animation = Animated.loop(Animated.timing(shimmerProgress, {
      toValue: 1,
      duration: 1600,
      easing: Easing.linear,
      isInteraction: false,
      useNativeDriver: Platform.OS !== 'web',
    }));
    animation.start();

    return () => {
      animation.stop();
      shimmerProgress.setValue(0);
    };
  }, [shimmerProgress, showShimmer]);

  // React Native Web does not apply the native contentOffset prop.
  useLayoutEffect(() => {
    if (Platform.OS === 'web' && viewportWidth > 0) {
      scrollView.current?.scrollTo({ x: initialOffset, animated: false });
    }
  }, [initialOffset, viewportWidth]);

  return (
    <View
      style={styles.container}
      accessible={isLoading || undefined}
      accessibilityLabel={isLoading ? 'Loading activity heatmap' : 'Activity heatmap'}
      accessibilityState={{ busy: isLoading }}
    >
      <View style={[styles.labelColumn, { width: 40 * fontScale }]}>
        <View style={{ height: monthHeight }} />
        <View>
          {dayLabels.map((label, index) => (
            <View key={index} style={[styles.daySlot, { height: rowHeight }]}>
              <AppText style={[styles.dayLabel, { color: palette.text.secondary }]}>{label}</AppText>
            </View>
          ))}
        </View>
      </View>
      <View
        style={styles.viewport}
        onLayout={({ nativeEvent }) => setViewportWidth(PixelRatio.roundToNearestPixel(nativeEvent.layout.width))}
      >
        {viewportWidth > 0 && (
          <ScrollView
            ref={scrollView}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentInsetAdjustmentBehavior="never"
            contentOffset={{ x: initialOffset, y: 0 }}
            onScroll={onScroll}
          >
            <View style={styles.calendar}>
              <View style={[styles.grid, { height: monthHeight }]}>
                {monthLabels.map(({ label, offset }, index) => {
                  const nextOffset = monthLabels[index + 1]?.offset ?? weeks.length;
                  return (
                    <View key={offset} style={{ width: (nextOffset - offset) * weekWidth, overflow: 'hidden' }}>
                      <AppText numberOfLines={1} ellipsizeMode="clip" style={styles.month}>
                        {label}
                      </AppText>
                    </View>
                  );
                })}
              </View>
              <View style={styles.grid}>
                {weeks.map(({ start, days }, weekIndex) => {
                  // Each cell clips the same moving band at its position in the calendar.
                  const weekOffset = weekIndex * weekWidth;
                  const shimmerX = showShimmer ? shimmerProgress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [weeks.length * weekWidth - weekOffset, -shimmerWidth - weekOffset],
                  }) : null;

                  return (
                    <View key={toLocalDateKey(start)} style={{ width: weekWidth }}>
                      {days.map((date) => {
                        const dateKey = toLocalDateKey(date);
                        if (!isLoading && activeDays.has(dateKey)) {
                          return (
                            <ActiveHeatmapCell
                              key={dateKey}
                              date={date}
                              size={cellSize}
                              rowHeight={rowHeight}
                              onSelectDate={onSelectDate}
                            />
                          );
                        }

                        return (
                          <View key={dateKey} style={[styles.daySlot, { height: rowHeight }]}>
                            <View
                              accessible={!isLoading}
                              accessibilityLabel={isLoading ? undefined : `${dateKey}, no activity`}
                              style={[
                                styles.cell,
                                {
                                  width: cellSize,
                                  height: cellSize,
                                  backgroundColor: palette.heatmap.empty,
                                },
                              ]}
                            >
                              {shimmerX && (
                                <Animated.View
                                  style={[
                                    styles.shimmer,
                                    {
                                      width: shimmerWidth,
                                      backgroundImage: shimmerGradient,
                                      transform: [{ translateX: shimmerX }],
                                    },
                                  ]}
                                />
                              )}
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  );
                })}
              </View>
            </View>
          </ScrollView>
        )}
      </View>
    </View>
  );
}

function ActiveHeatmapCell({ date, size, rowHeight, onSelectDate }: {
  date: Date;
  size: number;
  rowHeight: number;
  onSelectDate: ActivityHeatmapProps['onSelectDate'];
}) {
  const palette = useThemePalette();
  const cell = useRef<ComponentRef<typeof View>>(null);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${date.toLocaleDateString(undefined, { dateStyle: 'long' })}, workout logged`}
      accessibilityHint="Shows the workout date"
      onPress={() => cell.current?.measureInWindow((x, y, width, height) => {
        onSelectDate(toLocalDateKey(date), { x, y, width, height });
      })}
      style={[styles.daySlot, { height: rowHeight }]}
    >
      {({ pressed }) => (
        <View
          ref={cell}
          collapsable={false}
          style={[
            styles.cell,
            { width: size, height: size, backgroundColor: palette.buttons.tertiary.fill, opacity: pressed ? 0.7 : 1 },
          ]}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', flexDirection: 'row' },
  viewport: { flex: 1, maxWidth: visibleWeeks * maxWeekWidth },
  calendar: { gap: theme.spacing.xs },
  month: { fontFamily: theme.typography.fontFamily.medium },
  labelColumn: { gap: theme.spacing.xs },
  daySlot: { justifyContent: 'center' },
  dayLabel: { fontSize: 13, lineHeight: dayLabelLineHeight },
  grid: { flexDirection: 'row' },
  cell: { borderRadius: theme.radius.sm / 2, overflow: 'hidden' },
  shimmer: { position: 'absolute', top: 0, bottom: 0, left: 0 },
});
