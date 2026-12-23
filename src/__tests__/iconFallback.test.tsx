import { StyleSheet } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';

// No icon library is installed in the root workspace, so every require in
// loadMaterialIcon fails the way it does in an app without one.
const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
const { Checkbox } = require('../index') as typeof import('../index');
const errorsOnImport = consoleError.mock.calls.slice();
consoleError.mockRestore();

const flatten = (node: { props: { style?: any } }) =>
  StyleSheet.flatten(node.props.style);

it('reports the missing icon library once, on import', () => {
  expect(errorsOnImport).toEqual([
    [expect.stringContaining('No icon library found')],
  ]);
});

it('renders a bordered box and stays pressable', async () => {
  const onPress = jest.fn();
  await render(
    <Checkbox status="checked" color="blue" testID="checkbox" onPress={onPress} />
  );
  const tree = JSON.stringify(screen.toJSON());
  expect(tree).toContain('"borderColor":"blue"');
  expect(flatten(screen.getByTestId('checkbox'))).toMatchObject({ width: 36 });

  await fireEvent.press(screen.getByTestId('checkbox'));
  expect(onPress).toHaveBeenCalledTimes(1);
});
