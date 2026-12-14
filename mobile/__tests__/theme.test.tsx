import * as ReactNative from 'react-native';
import { renderHook } from '@testing-library/react-native';
import { makeStyles, palette, useTheme } from '../src/lib/theme';

const useStyles = makeStyles(({ theme }) => ({ root: { backgroundColor: theme.bg } }));

describe('theme', () => {
  afterEach(() => jest.restoreAllMocks());

  it.each([
    ['light', palette.light.background],
    ['dark', palette.dark.background],
    [null, palette.light.background]
  ] as const)('resolves %s appearance to its palette', (scheme, background) => {
    jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue(scheme);

    expect(renderHook(() => useTheme()).result.current.theme.bg).toBe(background);
    expect(ReactNative.StyleSheet.flatten(renderHook(() => useStyles()).result.current.root).backgroundColor).toBe(background);
  });

  it('keeps on-primary text distinct from the primary fill in both schemes', () => {
    for (const p of [palette.light, palette.dark]) {
      expect(p.onPrimary).not.toBe(p.primary);
    }
  });
});
