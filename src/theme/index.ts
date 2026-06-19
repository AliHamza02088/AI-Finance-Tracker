import { useSettingsStore } from '../store/settingsStore';
import { LightColors, DarkColors } from './colors';

export { Colors } from './colors';
export { Typography } from './typography';
export { Spacing, BorderRadius, Shadow } from './spacing';

export const useTheme = () => {
  const darkMode = useSettingsStore((state) => state.darkMode);
  return darkMode ? DarkColors : LightColors;
};

