import { render, screen } from '@testing-library/react-native';

import { Checkbox } from '../index';

jest.mock(
  '@expo/vector-icons/MaterialCommunityIcons',
  () => {
    throw new Error('Cannot find module');
  },
  { virtual: true }
);

jest.mock(
  'react-native-vector-icons/MaterialCommunityIcons',
  () => {
    const { Text } = require('react-native');
    return {
      __esModule: true,
      default: (props: object) => <Text testID="rnvi-icon" {...props} />,
    };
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

it('uses react-native-vector-icons when @expo/vector-icons is missing', async () => {
  await render(<Checkbox status="checked" size={30} color="blue" />);
  expect(screen.getByTestId('rnvi-icon').props).toMatchObject({
    name: 'checkbox-marked',
    size: 30,
    color: 'blue',
    allowFontScaling: false,
  });
});
