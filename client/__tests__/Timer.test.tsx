import { render, fireEvent, act } from '@testing-library/react-native';
import TimerScreen from '../src/app/timer';
import { KittenProvider } from '../src/context/KittenContext';

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: require('react-native').View,
}));

describe('Study Timer', () => {

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('displays the initial 25-minute timer', async () => {
    const { getByText } = await render(<TimerScreen />, {
      wrapper: KittenProvider,
    });

    expect(getByText('25:00')).toBeTruthy();
    expect(getByText('Start')).toBeTruthy();
  });

  test('starts the timer and updates the kitten', async () => {
    const { getByText } = await render(<TimerScreen />, {
      wrapper: KittenProvider,
    });

    await fireEvent.press(getByText('Start'));

    expect(getByText('Pause')).toBeTruthy();
    expect(getByText('Time to focus!')).toBeTruthy();
  });

  test('counts down while running', async () => {
    const { getByText } = await render(<TimerScreen />, {
      wrapper: KittenProvider,
    });

    await fireEvent.press(getByText('Start'));

    await act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(getByText('24:59')).toBeTruthy();
  });

  test('pauses the countdown and updates the kitten', async () => {
    const { getByText } = await render(<TimerScreen />, {
      wrapper: KittenProvider,
    });

    await fireEvent.press(getByText('Start'));

    await act(() => {
      jest.advanceTimersByTime(1000);
    });

    await fireEvent.press(getByText('Pause'));

    await act(() => {
      jest.advanceTimersByTime(5000);
    });

    expect(getByText('24:59')).toBeTruthy();
    expect(getByText('Start')).toBeTruthy();
    expect(getByText('Take your time!')).toBeTruthy();
  });

  test('resets the timer and kitten to their initial states', async () => {
    const { getByText } = await render(<TimerScreen />, {
      wrapper: KittenProvider,
    });

    await fireEvent.press(getByText('Start'));

    await act(() => {
      jest.advanceTimersByTime(1000);
    });

    await fireEvent.press(getByText('Reset'));

    expect(getByText('25:00')).toBeTruthy();
    expect(getByText('Start')).toBeTruthy();
    expect(getByText('Ready to study!')).toBeTruthy();
  });

  test('completes a study session and updates the kitten', async () => {
    const { getByText } = await render(<TimerScreen />, {
      wrapper: KittenProvider,
    });

    await fireEvent.press(getByText('Start'));

    for (let i = 0; i < 1500; i++) {
      await act(() => {
        jest.advanceTimersByTime(1000);
      });
    }

    expect(getByText('00:00')).toBeTruthy();
    expect(getByText('Start')).toBeTruthy();
    expect(getByText("I'm proud of you!")).toBeTruthy();
  }, 30000);

});
