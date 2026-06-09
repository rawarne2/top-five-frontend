import { MD3LightTheme, MD3Theme } from 'react-native-paper';

/**
 * Ocean-depth shell with warm white elevated surfaces.
 * - background / onBackground: app chrome (tabs, scroll areas)
 * - surface / onSurface: cards, modals, inputs
 * - secondary: accent for selections & CTAs on light surfaces
 */
export const customTheme: MD3Theme = {
  ...MD3LightTheme,
  roundness: 12,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#2B6CB0',
    onPrimary: '#FFFFFF',
    primaryContainer: '#D6E8F7',
    onPrimaryContainer: '#0D3156',

    secondary: '#E6391A',
    onSecondary: '#FFFFFF',
    secondaryContainer: '#FFE4DE',
    onSecondaryContainer: '#5C1408',

    tertiary: '#D4A017',
    onTertiary: '#1A1A1A',
    tertiaryContainer: '#FFF3CC',
    onTertiaryContainer: '#3D2E00',

    background: '#1B4D82',
    onBackground: '#F0F4FA',

    surface: '#FFFFFF',
    onSurface: '#1A2332',
    surfaceVariant: '#E8EEF5',
    onSurfaceVariant: '#4A5568',
    surfaceDisabled: 'rgba(26, 35, 50, 0.08)',

    outline: '#94A3B8',
    outlineVariant: '#CBD5E1',

    error: '#DC2626',
    onError: '#FFFFFF',
    errorContainer: '#FEE2E2',
    onErrorContainer: '#7F1D1D',

    inverseSurface: '#1A2332',
    inverseOnSurface: '#F0F4FA',
    inversePrimary: '#93C5FD',

    shadow: '#000000',
    scrim: '#000000',
    backdrop: 'rgba(27, 77, 130, 0.6)',
  },
};
