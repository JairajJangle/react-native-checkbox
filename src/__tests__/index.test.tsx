import { Animated, StyleSheet } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { Checkbox, type CheckboxProps } from '../index';

jest.mock(
  '@expo/vector-icons/MaterialCommunityIcons',
  () => {
    const { Text } = require('react-native');
    return {
      __esModule: true,
      default: (props: object) => <Text testID="expo-icon" {...props} />,
    };
  },
  { virtual: true }
);

jest.mock(
  'react-native-vector-icons/MaterialCommunityIcons',
  () => {
    throw new Error('must not be loaded when @expo/vector-icons is present');
  },
  { virtual: true }
);

jest.mock(
  '@react-native-vector-icons/material-design-icons',
  () => {
    throw new Error('must not be loaded when a preferred library is present');
  },
  { virtual: true }
);

async function renderCheckbox(props: Partial<CheckboxProps> = {}) {
  await render(<Checkbox status="unchecked" testID="checkbox" {...props} />);
}

const container = () => screen.getByTestId('checkbox');
const icon = () => screen.getByTestId('expo-icon');
const containerStyle = () => StyleSheet.flatten(container().props.style);

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe('icon', () => {
  it.each([
    ['checked', 'checkbox-marked'],
    ['unchecked', 'checkbox-blank-outline'],
    ['indeterminate', 'minus-box'],
  ] as const)('renders %s as %s', async (status, name) => {
    await renderCheckbox({ status });
    expect(icon().props.name).toBe(name);
  });

  it('does not scale with the system font size', async () => {
    await renderCheckbox();
    expect(icon().props.allowFontScaling).toBe(false);
  });

  it('follows a status change', async () => {
    await renderCheckbox({ status: 'unchecked' });
    await screen.rerender(<Checkbox status="checked" testID="checkbox" />);
    expect(icon().props.name).toBe('checkbox-marked');
  });
});

describe('color', () => {
  it.each([
    ['checked', '#2196F3'],
    ['unchecked', '#757575'],
    ['indeterminate', '#757575'],
  ] as const)('defaults to the %s color', async (status, color) => {
    await renderCheckbox({ status });
    expect(icon().props.color).toBe(color);
  });

  it.each([
    ['checked', 'blue'],
    ['unchecked', 'red'],
    ['indeterminate', 'red'],
  ] as const)('uses the custom color for %s', async (status, expected) => {
    await renderCheckbox({ status, color: 'blue', uncheckedColor: 'red' });
    expect(icon().props.color).toBe(expected);
  });

  it.each(['checked', 'unchecked', 'indeterminate'] as const)(
    'ignores custom colors when disabled and %s',
    async (status) => {
      await renderCheckbox({
        status,
        disabled: true,
        color: 'blue',
        uncheckedColor: 'red',
      });
      expect(icon().props.color).toBe('#BDBDBD');
    }
  );
});

describe('size and style', () => {
  it('defaults to 24', async () => {
    await renderCheckbox();
    expect(icon().props.size).toBe(24);
    expect(containerStyle()).toMatchObject({
      width: 36,
      height: 36,
      padding: 6,
      borderRadius: 18,
    });
  });

  it('scales the container with the size', async () => {
    await renderCheckbox({ size: 100 });
    expect(icon().props.size).toBe(100);
    expect(containerStyle()).toMatchObject({
      width: 150,
      height: 150,
      padding: 25,
      borderRadius: 75,
    });
  });

  it('lets the style prop extend and override the container', async () => {
    await renderCheckbox({ style: { marginTop: 50, padding: 1 } });
    expect(containerStyle()).toMatchObject({
      width: 36,
      marginTop: 50,
      padding: 1,
    });
  });
});

describe('interaction', () => {
  it('calls onPress with the event', async () => {
    const onPress = jest.fn();
    await renderCheckbox({ onPress });
    await fireEvent.press(container());
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledWith(
      expect.objectContaining({ nativeEvent: expect.any(Object) })
    );
  });

  it('does not call onPress when disabled', async () => {
    const onPress = jest.fn();
    await renderCheckbox({ onPress, disabled: true });
    await fireEvent.press(container());
    expect(onPress).not.toHaveBeenCalled();
  });

  it('is controlled: a press alone does not change the icon', async () => {
    await renderCheckbox({ status: 'unchecked', onPress: jest.fn() });
    await fireEvent.press(container());
    expect(icon().props.name).toBe('checkbox-blank-outline');
  });

  it('can be pressed without an onPress handler', async () => {
    await renderCheckbox();
    await fireEvent.press(container());
    expect(container()).toBeTruthy();
  });
});

describe('accessibility', () => {
  it.each([
    ['checked', false, { checked: true, disabled: false }],
    ['unchecked', false, { checked: false, disabled: false }],
    ['checked', true, { checked: true, disabled: true }],
  ] as const)(
    'exposes role and state for %s with disabled=%s',
    async (status, disabled, state) => {
      await renderCheckbox({ status, disabled });
      expect(container().props.accessibilityRole).toBe('checkbox');
      expect(container().props.accessibilityState).toMatchObject(state);
      expect(container().props.accessibilityLiveRegion).toBe('polite');
    }
  );

  it('forwards other touchable props', async () => {
    const touchableProps = { accessibilityLabel: 'Accept terms' };
    await render(
      <Checkbox status="checked" testID="checkbox" {...touchableProps} />
    );
    expect(screen.getByLabelText('Accept terms')).toBe(container());
  });
});

describe('animation', () => {
  it('does not run on the first render', async () => {
    const timing = jest.spyOn(Animated, 'timing');
    await renderCheckbox({ status: 'checked' });
    expect(timing).not.toHaveBeenCalled();
  });

  it.each([
    ['unchecked', 'checked', [100, 100]],
    ['checked', 'unchecked', [0, 175]],
  ] as const)('runs from %s to %s', async (from, to, durations) => {
    const timing = jest.spyOn(Animated, 'timing');
    await renderCheckbox({ status: from });
    await screen.rerender(<Checkbox status={to} testID="checkbox" />);
    expect(timing.mock.calls.map(([, config]) => config.toValue)).toEqual([
      0.85, 1,
    ]);
    expect(timing.mock.calls.map(([, config]) => config.duration)).toEqual(
      durations
    );
    await act(async () => {
      jest.runAllTimers();
    });
  });

  it('does not run when only other props change', async () => {
    const timing = jest.spyOn(Animated, 'timing');
    await renderCheckbox({ status: 'checked' });
    await screen.rerender(
      <Checkbox status="checked" testID="checkbox" color="blue" />
    );
    expect(timing).not.toHaveBeenCalled();
  });
});
