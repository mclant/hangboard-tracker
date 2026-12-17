import {
  Image,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { ActivityHeatmap, type ActivityHeatmapProps } from "@/components/activity-heatmap"
import { AppButton } from "@/components/app-button"
import { AppText } from "@/components/app-text"
import { useThemePalette } from "@/hooks/use-theme-palette"
import { theme } from "@/theme"

const forearm = require("../../assets/images/forearm.png")
const iconSize = 128
const curveRadius = 160
const curveHeight = 24

export function TitleScreen({ sessionLogs, isLoadingSessionLogs, onSelectWorkoutDate, onLogWorkout, onScroll }: {
  sessionLogs: ActivityHeatmapProps["data"]
  isLoadingSessionLogs: boolean
  onSelectWorkoutDate: ActivityHeatmapProps["onSelectDate"]
  onLogWorkout: () => void
  onScroll?: () => void
}) {
  const insets = useSafeAreaInsets()
  const { width, height } = useWindowDimensions()
  const palette = useThemePalette()
  const sideInset = Math.max(insets.left, insets.right) + theme.spacing.lg

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: palette.background.default }]}
      indicatorStyle={palette.scrollIndicator}
      contentInsetAdjustmentBehavior="never"
      onScroll={onScroll}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + theme.spacing.lg },
      ]}
    >
      <View
        style={[
          styles.header,
          {
            minHeight: height / 4 + iconSize / 2,
            paddingTop: insets.top + theme.spacing.lg,
            paddingHorizontal: sideInset,
          },
        ]}
      >
        <View
          pointerEvents="none"
          style={[
            styles.headerBackground,
            { backgroundColor: palette.homeHeader },
          ]}
        >
          <View style={styles.curveWindow}>
            {/* Stretch a circle and show only its top edge to form the shallow arc. */}
            <View
              style={[
                styles.curve,
                {
                  backgroundColor: palette.background.default,
                  transform: [{ scaleX: width / curveRadius }],
                },
              ]}
            />
          </View>
        </View>
        <AppText variant="title" accessibilityRole="header" testID="app-title">
          Hangboard Tracker
        </AppText>
        <Image
          source={forearm}
          style={styles.icon}
          resizeMode="contain"
          accessible={false}
        />
      </View>

      <View style={[styles.details, { paddingHorizontal: sideInset }]}>
        <View style={styles.quote}>
          <AppText style={styles.quoteText}>
            &quot;If you&apos;re going to try, try hard.&quot;
          </AppText>
          <AppText
            style={[styles.attribution, { color: palette.text.secondary }]}
          >
            ~Jimmy Webb
          </AppText>
        </View>
        <ActivityHeatmap data={sessionLogs} isLoading={isLoadingSessionLogs} onSelectDate={onSelectWorkoutDate} onScroll={onScroll} />
        <View style={styles.actions}>
          <AppButton variant="primary" color="primary" icon="calendar-outline" accessibilityLabel="Log a workout" onPress={onLogWorkout}>
            Log a workout
          </AppButton>
        </View>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, gap: theme.spacing.md },
  header: {
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.md,
  },
  headerBackground: { ...StyleSheet.absoluteFill, bottom: iconSize / 2 },
  curveWindow: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: curveHeight,
    alignItems: "center",
    overflow: "hidden",
  },
  curve: {
    width: curveRadius * 2,
    height: curveRadius * 2,
    borderRadius: curveRadius,
  },
  icon: { width: iconSize, height: iconSize },
  details: { gap: theme.spacing.lg },
  quote: { gap: theme.spacing.xs },
  quoteText: {
    textAlign: "center",
    fontFamily: theme.typography.fontFamily.medium,
  },
  attribution: { textAlign: "center" },
  actions: { gap: theme.spacing.md },
})
