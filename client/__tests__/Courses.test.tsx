import { render, fireEvent, waitFor } from '@testing-library/react-native';
import CoursesScreen from '../src/app/explore';
import { KittenProvider } from '../src/context/KittenContext';
import { apiRequest } from '../src/lib/api';
import { router } from 'expo-router';

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: require('react-native').View,
}));

jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
  },
  useFocusEffect: (callback: () => void) => {
    require('react').useEffect(callback, [callback]);
  },
}));

jest.mock('../src/lib/api', () => ({
  apiRequest: jest.fn(),
}));

describe('Course Management', () => {

  const existingCourse = {
    _id: 'course-1',
    title: 'CS 415',
    professor: 'Full Stack Development',
  };

  beforeEach(() => {
    jest.resetAllMocks();

    jest.mocked(apiRequest).mockResolvedValue([
      existingCourse,
    ]);
  });

  test('loads and displays existing courses', async () => {
    const { getByText } = await render(<CoursesScreen />, {
      wrapper: KittenProvider,
    });

    await waitFor(() => {
      expect(getByText('CS 415')).toBeTruthy();
      expect(getByText('Full Stack Development')).toBeTruthy();
    });

    expect(apiRequest).toHaveBeenCalledWith('/courses');
  });

  test('creates a new course and updates the kitten', async () => {
    jest.mocked(apiRequest)
      .mockResolvedValueOnce([existingCourse])
      .mockResolvedValueOnce({
        _id: 'course-2',
        title: 'CS 403',
        professor: 'Programming Languages',
      });

    const { getByText, getByPlaceholderText } =
      await render(<CoursesScreen />, {
        wrapper: KittenProvider,
      });

    await waitFor(() => {
      expect(getByText('CS 415')).toBeTruthy();
    });

    await fireEvent.press(getByText('+ Add Course'));

    await fireEvent.changeText(
      getByPlaceholderText('Course code'),
      'CS 403'
    );

    await fireEvent.changeText(
      getByPlaceholderText('Course name'),
      'Programming Languages'
    );

    await fireEvent.press(getByText('Save Course'));

    await waitFor(() => {
      expect(getByText('CS 403')).toBeTruthy();
      expect(getByText('Programming Languages')).toBeTruthy();
      expect(getByText('New course!')).toBeTruthy();
    });

    expect(apiRequest).toHaveBeenCalledWith('/courses', {
      method: 'POST',
      body: JSON.stringify({
        title: 'CS 403',
        professor: 'Programming Languages',
      }),
    });
  });

  test('edits an existing course', async () => {
    jest.mocked(apiRequest)
      .mockResolvedValueOnce([existingCourse])
      .mockResolvedValueOnce({
        _id: 'course-1',
        title: 'CS 515',
        professor: 'Advanced Full Stack Development',
      });

    const { getByText, getAllByText, getByPlaceholderText } =
      await render(<CoursesScreen />, {
        wrapper: KittenProvider,
      });

    await waitFor(() => {
      expect(getByText('CS 415')).toBeTruthy();
    });

    await fireEvent.press(getByText('⚙️'));
    await fireEvent.press(getByText('Edit'));

    const courseOptions = getAllByText('CS 415');
    await fireEvent.press(courseOptions[courseOptions.length - 1]);

    await fireEvent.changeText(
      getByPlaceholderText('Course code'),
      'CS 515'
    );

    await fireEvent.changeText(
      getByPlaceholderText('Course name'),
      'Advanced Full Stack Development'
    );

    await fireEvent.press(getByText('Save Changes'));

    await waitFor(() => {
      expect(getByText('CS 515')).toBeTruthy();
      expect(getByText('Advanced Full Stack Development')).toBeTruthy();
    });

    expect(apiRequest).toHaveBeenCalledWith('/courses/course-1', {
      method: 'PATCH',
      body: JSON.stringify({
        title: 'CS 515',
        professor: 'Advanced Full Stack Development',
      }),
    });
  });

  test('deletes a course after confirmation', async () => {
    jest.mocked(apiRequest)
      .mockResolvedValueOnce([existingCourse])
      .mockResolvedValueOnce(null);

    const { getByText, getAllByText, queryByText } =
      await render(<CoursesScreen />, {
        wrapper: KittenProvider,
      });

    await waitFor(() => {
      expect(getByText('CS 415')).toBeTruthy();
    });

    await fireEvent.press(getByText('⚙️'));
    await fireEvent.press(getByText('Delete'));

    const courseOptions = getAllByText('CS 415');
    await fireEvent.press(courseOptions[courseOptions.length - 1]);

    await fireEvent.press(getByText('Delete'));

    expect(getByText('Are you sure?')).toBeTruthy();
    expect(apiRequest).toHaveBeenCalledTimes(1);

    await fireEvent.press(getByText('Yes, Delete'));

    await waitFor(() => {
      expect(queryByText('CS 415')).toBeNull();
    });

    expect(apiRequest).toHaveBeenCalledWith('/courses/course-1', {
      method: 'DELETE',
    });
  });

  test('navigates to the selected course details', async () => {
    const { getByText } = await render(<CoursesScreen />, {
      wrapper: KittenProvider,
    });

    await waitFor(() => {
      expect(getByText('CS 415')).toBeTruthy();
    });

    await fireEvent.press(getByText('CS 415'));

    expect(router.push).toHaveBeenCalledWith({
      pathname: '/course-details',
      params: {
        courseId: 'course-1',
        courseCode: 'CS 415',
        courseName: 'Full Stack Development',
      },
    });
  });

});
