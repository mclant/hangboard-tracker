declare module '*.riv' {
  const asset: import('@rive-app/react-native').RiveFileSource;
  export default asset;
}

declare module '*.png' {
  const asset: import('react-native').ImageRequireSource;
  export default asset;
}
