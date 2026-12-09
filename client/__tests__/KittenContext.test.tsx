import { renderHook, act } from '@testing-library/react-native';
import { KittenProvider, useKitten } from '../src/context/KittenContext';

describe('KittenContext', () => {

  test('displays the default kitten reaction', async () => {
    const { result } = await renderHook(() => useKitten(), {
      wrapper: KittenProvider,
    });

    expect(result.current.kitten.emoji).toBe('🐱');
    expect(result.current.kitten.message).toBe('Ready to study!');
  });

  test.each([
    ['courseAdded', '😸', 'New course!'],
    ['assignmentAdded', '😺', "Let's get organized!"],
    ['taskCompleted', '😻', 'Great job!'],
    ['timerStarted', '😼', 'Time to focus!'],
    ['timerPaused', '🐱', 'Take your time!'],
    ['sessionCompleted', '😻', "I'm proud of you!"],
    ['breakStarted', '😴', 'Time to rest!'],
    ['overdue', '🙀', "Let's catch up!"],
  ] as const)('updates the kitten for %s', async (reaction, emoji, message) => {
    const { result } = await renderHook(() => useKitten(), {
      wrapper: KittenProvider,
    });

    await act(() => {
      result.current.reactTo(reaction);
    });

    expect(result.current.kitten.emoji).toBe(emoji);
    expect(result.current.kitten.message).toBe(message);
  });

});
