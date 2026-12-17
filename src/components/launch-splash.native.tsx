import {
  Fit,
  RiveView,
  useRiveFile,
  useRiveTrigger,
  useViewModelInstance,
} from '@rive-app/react-native';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, Image, StyleSheet, View } from 'react-native';

import { theme } from '@/theme';

import launchAnimation from '../../assets/launch-animation.riv';
import openingFrame from '../../assets/images/splash-opening.png';

const loadTimeoutMs = 2_500;
const playbackTimeoutMs = 7_000;

export function LaunchSplash({ appReady }: { appReady: boolean }) {
  const [finished, setFinished] = useState(false);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [posterReady, setPosterReady] = useState(false);
  const { riveFile, error: fileError } = useRiveFile(finished ? undefined : launchAnimation);
  const { instance, error: instanceError } = useViewModelInstance(riveFile, {
    async: true,
    artboardName: 'Hangboard Splash',
  });
  const finish = useCallback(() => setFinished(true), []);
  const { error: triggerError } = useRiveTrigger('finished', instance, { onTrigger: finish });
  const ready = posterReady && motionAllowed && !!riveFile && !!instance;
  const dismissed = finished || !!fileError || !!instanceError || !!triggerError;

  useEffect(() => {
    let active = true;
    function updateMotion(reduced: boolean) {
      if (!active) return;
      if (reduced) finish();
      else setMotionAllowed(true);
    }

    void AccessibilityInfo.isReduceMotionEnabled().then(updateMotion, () => {
      if (active) finish();
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', updateMotion);
    return () => {
      active = false;
      subscription.remove();
    };
  }, [finish]);

  useEffect(() => {
    if (dismissed) {
      if (appReady) SplashScreen.hide();
      return;
    }

    const timeout = setTimeout(finish, ready ? playbackTimeoutMs : loadTimeoutMs);
    return () => clearTimeout(timeout);
  }, [appReady, dismissed, finish, ready]);

  if (dismissed && appReady) return null;

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.overlay}
    >
      <StatusBar style="light" />
      {!dismissed && (
        <Image
          accessible={false}
          source={openingFrame}
          onLoad={() => {
            SplashScreen.hide();
            setPosterReady(true);
          }}
          onError={() => setPosterReady(true)}
          resizeMode="stretch"
          style={styles.poster}
        />
      )}
      {!dismissed && posterReady && motionAllowed && riveFile && instance && (
        <RiveView
          artboardName="Hangboard Splash"
          stateMachineName="Launch"
          autoPlay
          dataBind={instance}
          file={riveFile}
          fit={Fit.Fill}
          onError={finish}
          onLayout={() => SplashScreen.hide()}
          style={StyleSheet.absoluteFill}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: theme.artwork.outline,
  },
  poster: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
});
