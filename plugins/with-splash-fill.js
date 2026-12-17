const { withMod } = require('expo/config-plugins');

module.exports = function withSplashFill(config) {
  return withMod(config, {
    platform: 'ios',
    mod: 'splashScreenStoryboard',
    action: (config) => {
      const imageViews = config.modResults.document.scenes[0]?.scene[0]?.objects[0]
        ?.viewController[0]?.view[0]?.subviews[0]?.imageView;
      const launchImage = imageViews?.find((view) => view.$.id === 'EXPO-SplashScreen');
      if (!launchImage) throw new Error('Unable to find the generated iOS launch image.');

      // Match the full-screen React Native poster and Rive's Fit.Fill.
      launchImage.$.contentMode = 'scaleToFill';
      return config;
    },
  });
};
