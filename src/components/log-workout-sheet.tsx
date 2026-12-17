import Ionicons from '@expo/vector-icons/Ionicons';
import { BottomSheet, RNHostView } from '@expo/ui';
import { Host, Menu, Button, RNHostView as SwiftRNHostView } from '@expo/ui/swift-ui';
import { frame, disabled as disabledModifier } from '@expo/ui/swift-ui/modifiers';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { WorkoutDatePicker } from '@/components/workout-date-picker';
import { useThemePalette } from '@/hooks/use-theme-palette';
import { toLocalDateKey } from '@/lib/local-date';
import { useSessionLogMutation } from '@/lib/session-log-mutations';
import { getSessionLogDate, getWorkoutSets, type SessionLog, type WorkoutSet } from '@/lib/session-logs';
import { theme } from '@/theme';

const edgeSizes = [6, 8, 10, 12, 15, 20, 25, 30].map((value) => ({ value, label: `${value} mm` }));
const weights = Array.from({ length: 9 }, (_, index) => {
  const value = 40 + index * 5;
  return { value, label: `${value} kg` };
});
const repCounts = Array.from({ length: 20 }, (_, index) => ({ value: index + 1, label: `${index + 1}` }));
const firstSet = { weight_kg: 40, reps: 3 };

type LogWorkoutSheetProps = {
  userId: string | null;
  isPresented: boolean;
  log?: SessionLog;
  onDismiss: () => void;
};

export function LogWorkoutSheet({ userId, isPresented, log, onDismiss }: LogWorkoutSheetProps) {
  const palette = useThemePalette();

  return (
    <BottomSheet
      isPresented={isPresented}
      onDismiss={onDismiss}
      snapPoints={['full']}
      containerColor={palette.background.default}
      contentPadding={0}
    >
      <RNHostView>
        {isPresented ? <WorkoutForm key={log?.id ?? 'new'} userId={userId} log={log} onDismiss={onDismiss} /> : <View />}
      </RNHostView>
    </BottomSheet>
  );
}

function WorkoutForm({ userId, log, onDismiss }: Omit<LogWorkoutSheetProps, 'isPresented'>) {
  const palette = useThemePalette();
  const insets = useSafeAreaInsets();
  const [date, setDate] = useState(() => log ? getSessionLogDate(log) : toLocalDateKey(new Date()));
  const [edgeSize, setEdgeSize] = useState(() => log ? log.edge_size_mm : 20);
  const [sets, setSets] = useState(() => log ? getWorkoutSets(log.sets) : [firstSet]);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const sessionLogMutation = useSessionLogMutation(userId);
  const submitting = useRef(false);
  const isPending = sessionLogMutation.isPending;
  const isFutureDate = date > toLocalDateKey(new Date());
  const canSave = Boolean(date) && !isFutureDate && edgeSize !== null && sets.length > 0;
  const fieldsDisabled = isPending || confirmingDelete;
  const mutationCallbacks = {
    onSuccess: onDismiss,
    onSettled: () => { submitting.current = false; },
  };

  function updateSet(index: number, change: Partial<WorkoutSet>) {
    setSets((current) => current.map((set, setIndex) => setIndex === index ? { ...set, ...change } : set));
  }

  function addSet() {
    setSets((current) => [...current, { ...(current.at(-1) ?? firstSet) }]);
  }

  function saveWorkout() {
    if (!canSave || date > toLocalDateKey(new Date()) || edgeSize === null || submitting.current) return;
    submitting.current = true;
    const workout = { workout_date: date, edge_size_mm: edgeSize, sets };
    sessionLogMutation.mutate(log ? { action: 'update', id: log.id, workout } : { action: 'create', workout }, mutationCallbacks);
  }

  function deleteWorkout() {
    if (!log || submitting.current) return;
    submitting.current = true;
    sessionLogMutation.mutate({ action: 'delete', id: log.id }, mutationCallbacks);
  }

  return (
    <View style={[styles.sheet, { paddingHorizontal: Math.max(insets.left, insets.right) + theme.spacing.lg }]}>
      <View style={styles.header}>
        <AppText variant="title" accessibilityRole="header" style={styles.title}>{log ? 'Edit workout log' : 'Log a workout'}</AppText>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onDismiss} disabled={isPending} style={styles.close}>
          <Ionicons name="close" size={24} color={palette.text.secondary} />
        </Pressable>
      </View>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.fields}
        contentInsetAdjustmentBehavior="never"
        indicatorStyle={palette.scrollIndicator}
        nestedScrollEnabled
      >
        <View style={[styles.card, { backgroundColor: palette.background.paper }]}>
          <View style={styles.row}>
            <AppText style={styles.label}>Date</AppText>
            <WorkoutDatePicker value={date} onChange={setDate} disabled={fieldsDisabled} />
          </View>
          <View style={[styles.divider, { backgroundColor: palette.border }]} />
          <MenuRow label="Edge size" value={edgeSize === null ? 'Select edge size' : `${edgeSize} mm`} options={edgeSizes} onChange={setEdgeSize} disabled={fieldsDisabled} />
        </View>
        {sets.map((set, index) => (
          <View key={index} style={[styles.card, { backgroundColor: palette.background.paper }]}>
            <SetMenu index={index} set={set} onChange={(change) => updateSet(index, change)} onDelete={() => setSets((current) => current.filter((_, setIndex) => setIndex !== index))} disabled={fieldsDisabled} />
          </View>
        ))}
        <AppButton variant="outlined" icon="add" accessibilityLabel="Add set" onPress={addSet} disabled={fieldsDisabled}>Add set</AppButton>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, theme.spacing.md) }]}>
        {!confirmingDelete && isFutureDate && (
          <AppText accessibilityRole="alert">Choose today or an earlier date.</AppText>
        )}
        {!confirmingDelete && sets.length === 0 && (
          <AppText accessibilityRole="alert">At least 1 set is required.</AppText>
        )}
        {sessionLogMutation.isError && (
          <AppText accessibilityRole="alert">
            {sessionLogMutation.variables?.action === 'delete'
              ? 'Couldn’t delete the log. Try again.'
              : log ? 'Couldn’t update the log. Try again.' : 'Couldn’t log your workout. Try again.'}
          </AppText>
        )}
        {confirmingDelete ? (
          <>
            <AppText>Delete this workout log?</AppText>
            <AppButton color="tertiary" accessibilityState={{ busy: isPending }} disabled={isPending} onPress={deleteWorkout}>
              {isPending ? 'Deleting log…' : 'Confirm delete'}
            </AppButton>
            <AppButton variant="text" disabled={isPending} onPress={() => {
              sessionLogMutation.reset();
              setConfirmingDelete(false);
            }}>Cancel</AppButton>
          </>
        ) : (
          <>
            <AppButton accessibilityState={{ busy: isPending }} disabled={!canSave || isPending} onPress={saveWorkout}>
              {log ? (isPending ? 'Updating log…' : 'Update log') : (isPending ? 'Logging workout…' : 'Log workout')}
            </AppButton>
            {log && (
              <AppButton variant="text" color="tertiary" disabled={isPending} onPress={() => {
                sessionLogMutation.reset();
                setConfirmingDelete(true);
              }}>Delete log</AppButton>
            )}
          </>
        )}
      </View>

    </View>
  );
}

function RowLabel({ label, value }: { label: string; value: string }) {
  const palette = useThemePalette();
  return (
    <View pointerEvents="none" style={styles.row}>
      <AppText style={styles.label}>{label}</AppText>
      <View style={styles.rowValue}>
        <AppText style={[styles.rowText, { color: palette.text.secondary }]}>{value}</AppText>
        <Ionicons name="chevron-forward" size={18} color={palette.text.secondary} />
      </View>
    </View>
  );
}

function MenuRow({ label, value, options, onChange, disabled }: { label: string; value: string; options: { value: number; label: string }[]; onChange: (value: number) => void; disabled: boolean }) {
  return (
    <Host matchContents={{ vertical: true }} style={styles.menuHost}>
      <Menu modifiers={[frame({ maxWidth: Infinity }), disabledModifier(disabled)]} label={<SwiftRNHostView matchContents={{ vertical: true }}><RowLabel label={label} value={value} /></SwiftRNHostView>}>
        {options.map((option) => <Button key={option.value} label={option.label} onPress={() => onChange(option.value)} />)}
      </Menu>
    </Host>
  );
}

function SetMenu({ index, set, onChange, onDelete, disabled }: { index: number; set: WorkoutSet; onChange: (change: Partial<WorkoutSet>) => void; onDelete: () => void; disabled: boolean }) {
  const palette = useThemePalette();
  return (
    <View style={styles.setRow}>
      <Host matchContents={{ vertical: true }} style={styles.setMenuHost}>
        <Menu modifiers={[frame({ maxWidth: Infinity }), disabledModifier(disabled)]} label={
          <SwiftRNHostView matchContents={{ vertical: true }}>
            <View pointerEvents="none" style={[styles.setSection, styles.setLabel]}>
              <AppText style={styles.label}>Set {index + 1}</AppText>
            </View>
          </SwiftRNHostView>
        }>
          <Button label="Delete set" role="destructive" onPress={onDelete} />
        </Menu>
      </Host>
      <View style={[styles.verticalDivider, { backgroundColor: palette.border }]} />
      <Host matchContents={{ vertical: true }} style={styles.setMenuHost}>
        <Menu modifiers={[frame({ maxWidth: Infinity }), disabledModifier(disabled)]} label={
          <SwiftRNHostView matchContents={{ vertical: true }}>
            <View pointerEvents="none" style={styles.setSection}>
              <AppText accessibilityLabel={`Weight, set ${index + 1}, ${set.weight_kg} kilograms`} style={[styles.rowText, { color: palette.text.secondary }]}>{set.weight_kg} kg</AppText>
            </View>
          </SwiftRNHostView>
        }>
          {weights.map((option) => <Button key={option.value} label={option.label} onPress={() => onChange({ weight_kg: option.value })} />)}
        </Menu>
      </Host>
      <View style={[styles.verticalDivider, { backgroundColor: palette.border }]} />
      <Host matchContents={{ vertical: true }} style={styles.setMenuHost}>
        <Menu modifiers={[frame({ maxWidth: Infinity }), disabledModifier(disabled)]} label={
          <SwiftRNHostView matchContents={{ vertical: true }}>
            <View pointerEvents="none" style={styles.setSection}>
              <AppText accessibilityLabel={`Reps, set ${index + 1}, ${set.reps}`} style={[styles.rowText, { color: palette.text.secondary }]}>{set.reps} {set.reps === 1 ? 'rep' : 'reps'}</AppText>
            </View>
          </SwiftRNHostView>
        }>
          {repCounts.map((option) => <Button key={option.value} label={option.label} onPress={() => onChange({ reps: option.value })} />)}
        </Menu>
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, paddingTop: theme.spacing.md, gap: theme.spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  title: { flex: 1, textAlign: 'left' },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  scroll: { flex: 1 },
  fields: { gap: theme.spacing.md, paddingBottom: theme.spacing.xs },
  card: { borderRadius: theme.radius.lg, paddingHorizontal: theme.spacing.md },
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', alignContent: 'center', justifyContent: 'space-between', gap: theme.spacing.sm, flexWrap: 'wrap', paddingVertical: theme.spacing.sm },
  rowValue: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs },
  label: { fontFamily: theme.typography.fontFamily.semibold, textAlignVertical: 'center', includeFontPadding: false },
  rowText: { textAlignVertical: 'center', includeFontPadding: false },
  divider: { height: StyleSheet.hairlineWidth },
  footer: { gap: theme.spacing.sm },
  menuHost: { width: "100%" },
  setRow: { flexDirection: 'row', alignItems: 'stretch' },
  setSection: { flex: 1, minHeight: 64, justifyContent: 'center', alignItems: 'center', paddingVertical: theme.spacing.sm },
  setLabel: { alignItems: 'flex-start' },
  setMenuHost: { flex: 1 },
  verticalDivider: { width: StyleSheet.hairlineWidth, marginVertical: theme.spacing.sm },
});
