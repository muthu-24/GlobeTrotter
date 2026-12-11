import { fireEvent, render, screen } from '@testing-library/react-native';
import { describe, expect, jest, test } from '@jest/globals';

import { AppButton } from '../AppButton';

jest.mock('../../theme/useAppTheme', () => ({
  useAppTheme: () => ({
    colors: {
      primary: '#123456',
      secondary: '#654321',
      surface: '#ffffff',
      border: '#cccccc',
      white: '#ffffff',
    },
  }),
}));

describe('AppButton', () => {
  test('calls onPress when the enabled button is pressed', async () => {
    const onPress = jest.fn();

    await render(<AppButton title="Continue" onPress={onPress} />);

    fireEvent.press(screen.getByRole('button', { name: 'Continue' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('does not call onPress while loading', async () => {
    const onPress = jest.fn();

    await render(<AppButton title="Continue" onPress={onPress} loading />);

    const button = screen.getByRole('button');
    expect(button.props.accessibilityState).toEqual({
      busy: true,
      disabled: true,
    });

    fireEvent.press(button);

    expect(onPress).not.toHaveBeenCalled();
  });
});
