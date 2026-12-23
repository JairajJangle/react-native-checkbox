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
    throw new Error('Cannot find module');
  },
  { virtual: true }
);

jest.mock(
  '@react-native-vector-icons/material-design-icons',
  () => {
    const { Text } = require('react-native');
    return {
      __esModule: true,
      default: (props: object) => <Text testID="mdi-icon" {...props} />,
    };
  },
  { virtual: true }
);

it('uses @react-native-vector-icons/material-design-icons when the other libraries are missing', async () => {
  await render(<Checkbox status="checked" size={30} color="blue" />);
  expect(screen.getByTestId('mdi-icon').props).toMatchObject({
    name: 'checkbox-marked',
    size: 30,
    color: 'blue',
    allowFontScaling: false,
  });
});
