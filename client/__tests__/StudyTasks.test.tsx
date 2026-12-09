import { render, fireEvent, waitFor } from '@testing-library/react-native';
import MilestoneDetailsScreen from '../src/app/milestone-details';
import { KittenProvider } from '../src/context/KittenContext';
import { apiRequest } from '../src/lib/api';

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: require('react-native').View,
}));

jest.mock('expo-router', () => ({
  router: {
    back: jest.fn(),
  },
  useLocalSearchParams: () => ({
    milestoneId: 'milestone-1',
    milestoneTitle: 'Exam Preparation',
    dueDate: '2026-12-15',
  }),
  useFocusEffect: (callback: () => void) => {
    require('react').useEffect(callback, [callback]);
  },
}));

jest.mock('../src/lib/api', () => ({
  apiRequest: jest.fn(),
}));

describe('Study Task Management', () => {

  const existingTask = {
    _id: 'task-1',
    milestoneId: 'milestone-1',
    title: 'Review lecture notes',
    completed: false,
  };

  beforeEach(() => {
    jest.resetAllMocks();

    jest.mocked(apiRequest).mockResolvedValue([
      existingTask,
    ]);
  });

  test('loads and displays tasks for the selected milestone', async () => {
    const { getByText } = await render(<MilestoneDetailsScreen />, {
      wrapper: KittenProvider,
    });

    await waitFor(() => {
      expect(getByText('Exam Preparation')).toBeTruthy();
      expect(getByText('Review lecture notes')).toBeTruthy();
    });

    expect(apiRequest).toHaveBeenCalledWith(
      '/study-tasks?milestoneId=milestone-1'
    );
  });

  test('creates a new study task', async () => {
    const newTask = {
      _id: 'task-2',
      milestoneId: 'milestone-1',
      title: 'Complete practice problems',
      completed: false,
    };

    jest.mocked(apiRequest)
      .mockResolvedValueOnce([existingTask])
      .mockResolvedValueOnce(newTask)
      .mockResolvedValueOnce([existingTask, newTask]);

    const { getByText, getByPlaceholderText } =
      await render(<MilestoneDetailsScreen />, {
        wrapper: KittenProvider,
      });

    await waitFor(() => {
      expect(getByText('Review lecture notes')).toBeTruthy();
    });

    await fireEvent.press(getByText('+ Add Task'));

    await fireEvent.changeText(
      getByPlaceholderText('Task name'),
      'Complete practice problems'
    );

    await fireEvent.press(getByText('Add Task'));

    await waitFor(() => {
      expect(getByText('Complete practice problems')).toBeTruthy();
    });

    expect(apiRequest).toHaveBeenCalledWith('/study-tasks', {
      method: 'POST',
      body: JSON.stringify({
        milestoneId: 'milestone-1',
        title: 'Complete practice problems',
      }),
    });

    expect(apiRequest).toHaveBeenCalledTimes(3);
  });

  test('edits an existing study task', async () => {
    const updatedTask = {
      ...existingTask,
      title: 'Review chapters 1 and 2',
    };

    jest.mocked(apiRequest)
      .mockResolvedValueOnce([existingTask])
      .mockResolvedValueOnce(updatedTask)
      .mockResolvedValueOnce([updatedTask]);

    const { getByText, getAllByText, getByPlaceholderText } =
      await render(<MilestoneDetailsScreen />, {
        wrapper: KittenProvider,
      });

    await waitFor(() => {
      expect(getByText('Review lecture notes')).toBeTruthy();
    });

    await fireEvent.press(getByText('⚙'));
    await fireEvent.press(getByText('Edit Task'));

    const taskOptions = getAllByText('Review lecture notes');
    await fireEvent.press(taskOptions[taskOptions.length - 1]);

    await fireEvent.changeText(
      getByPlaceholderText('Task name'),
      'Review chapters 1 and 2'
    );

    await fireEvent.press(getByText('Save Changes'));

    await waitFor(() => {
      expect(getByText('Review chapters 1 and 2')).toBeTruthy();
    });

    expect(apiRequest).toHaveBeenCalledWith('/study-tasks/task-1', {
      method: 'PATCH',
      body: JSON.stringify({
        title: 'Review chapters 1 and 2',
      }),
    });
  });

  test('deletes a study task after confirmation', async () => {
    jest.mocked(apiRequest)
      .mockResolvedValueOnce([existingTask])
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce([]);

    const { getByText, getAllByText, queryByText } =
      await render(<MilestoneDetailsScreen />, {
        wrapper: KittenProvider,
      });

    await waitFor(() => {
      expect(getByText('Review lecture notes')).toBeTruthy();
    });

    await fireEvent.press(getByText('⚙'));
    await fireEvent.press(getByText('Delete Task'));

    const taskOptions = getAllByText('Review lecture notes');
    await fireEvent.press(taskOptions[taskOptions.length - 1]);

    expect(getByText('Are you sure?')).toBeTruthy();
    expect(apiRequest).toHaveBeenCalledTimes(1);

    await fireEvent.press(getByText('Delete'));

    await waitFor(() => {
      expect(queryByText('Review lecture notes')).toBeNull();
      expect(getByText('No tasks yet.')).toBeTruthy();
    });

    expect(apiRequest).toHaveBeenCalledWith('/study-tasks/task-1', {
      method: 'DELETE',
    });
  });

  test('completes a study task and updates the kitten', async () => {
    jest.mocked(apiRequest)
      .mockResolvedValueOnce([existingTask])
      .mockResolvedValueOnce({
        ...existingTask,
        completed: true,
      });

    const { getByText, getByTestId } =
      await render(<MilestoneDetailsScreen />, {
        wrapper: KittenProvider,
      });

    await waitFor(() => {
      expect(getByText('Review lecture notes')).toBeTruthy();
    });

    const checkbox = getByTestId('task-checkbox-task-1');

    await fireEvent.press(checkbox);

    await waitFor(() => {
      expect(getByText('✓')).toBeTruthy();
      expect(getByText('Great job!')).toBeTruthy();
    });

    expect(apiRequest).toHaveBeenCalledWith('/study-tasks/task-1', {
      method: 'PATCH',
      body: JSON.stringify({
        completed: true,
      }),
    });
  });

});
