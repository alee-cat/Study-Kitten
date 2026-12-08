import { Platform } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiRequest } from '@/lib/api';

type StudyTask = {
  id: string;
  milestoneId: string;
  title: string;
  completed: boolean;
};

type Benchmark = {
  id: string;
  title: string;
  dueDate: string;
  tasks: StudyTask[];
};

export default function StudyPlanDetailsScreen() {
  const { studyPlanId, studyPlanTitle } =
    useLocalSearchParams<{
      studyPlanId: string;
      studyPlanTitle: string;
    }>();

  const [benchmarks, setBenchmarks] =
    useState<Benchmark[]>([]);

  const [loading, setLoading] = useState(true);

  const [showAddBenchmarkModal, setShowAddBenchmarkModal] =
    useState(false);

  const [showEditBenchmarkModal, setShowEditBenchmarkModal] =
    useState(false);

  const [showAddTaskModal, setShowAddTaskModal] =
    useState(false);

  const [showEditTaskModal, setShowEditTaskModal] =
    useState(false);

  const [showDatePicker, setShowDatePicker] =
    useState(false);

  const [showEditDatePicker, setShowEditDatePicker] =
    useState(false);

  const [showSettings, setShowSettings] =
    useState(false);

  const [showEditBenchmarkSelection, setShowEditBenchmarkSelection] =
    useState(false);

  const [showDeleteBenchmarkSelection, setShowDeleteBenchmarkSelection] =
    useState(false);

  const [showDeleteBenchmarkConfirmation, setShowDeleteBenchmarkConfirmation] =
    useState(false);

  const [showEditTaskSelection, setShowEditTaskSelection] =
    useState(false);

  const [showDeleteTaskSelection, setShowDeleteTaskSelection] =
    useState(false);

  const [showDeleteTaskConfirmation, setShowDeleteTaskConfirmation] =
    useState(false);

  const [selectedBenchmark, setSelectedBenchmark] =
    useState<Benchmark | null>(null);

  const [selectedTask, setSelectedTask] =
    useState<StudyTask | null>(null);

  const [newBenchmarkTitle, setNewBenchmarkTitle] =
    useState('');

  const [newBenchmarkDueDate, setNewBenchmarkDueDate] =
    useState('');

  const [selectedDate, setSelectedDate] =
    useState(new Date());

  const [editBenchmarkTitle, setEditBenchmarkTitle] =
    useState('');

  const [editBenchmarkDueDate, setEditBenchmarkDueDate] =
    useState('');

  const [editSelectedDate, setEditSelectedDate] =
    useState(new Date());

  const [newTaskTitle, setNewTaskTitle] =
    useState('');

  const [selectedBenchmarkForTask, setSelectedBenchmarkForTask] =
    useState<Benchmark | null>(null);

  const [editTaskTitle, setEditTaskTitle] =
    useState('');

  const [error, setError] =
    useState('');

  const loadBenchmarks = async () => {
    try {
      const milestoneResult = await apiRequest(
        `/milestones?studyPlanId=${studyPlanId}`
      );

      const loadedBenchmarks = await Promise.all(
        milestoneResult.map(async (milestone: any) => {
          const taskResult = await apiRequest(
            `/study-tasks?milestoneId=${milestone._id}`
          );

          return {
            id: milestone._id,
            title: milestone.title,
            dueDate: milestone.dueDate || '',
            tasks: taskResult.map((task: any) => ({
              id: task._id,
              milestoneId: task.milestoneId,
              title: task.title,
              completed: task.completed === true,
            })),
          };
        })
      );

      setBenchmarks(loadedBenchmarks);
    } catch (error) {
      console.log('LOAD BENCHMARKS ERROR:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadBenchmarks();
    }, [studyPlanId])
  );

  const formatDisplayDate = (dateString: string) => {
    if (!dateString) return '';

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
      return dateString;
    }

    return `${String(date.getMonth() + 1).padStart(2, '0')}/${String(
      date.getDate()
    ).padStart(2, '0')}/${date.getFullYear()}`;
  };

  const formatCalendarDate = (date: Date) => {
    return `${String(date.getMonth() + 1).padStart(2, '0')}/${String(
      date.getDate()
    ).padStart(2, '0')}/${date.getFullYear()}`;
  };

  const openAddBenchmarkModal = () => {
    setNewBenchmarkTitle('');
    setNewBenchmarkDueDate('');
    setSelectedDate(new Date());
    setError('');
    setShowDatePicker(false);
    setShowSettings(false);
    setShowAddBenchmarkModal(true);
  };

  const closeAddBenchmarkModal = () => {
    setShowAddBenchmarkModal(false);
    setShowDatePicker(false);
    setNewBenchmarkTitle('');
    setNewBenchmarkDueDate('');
    setError('');
  };

  const addBenchmark = async () => {
    if (!newBenchmarkTitle.trim()) {
      setError('Please enter a benchmark name.');
      return;
    }

    if (!newBenchmarkDueDate) {
      setError('Please select a due date.');
      return;
    }

    try {
      await apiRequest('/milestones', {
        method: 'POST',
        body: JSON.stringify({
          studyPlanId,
          title: newBenchmarkTitle.trim(),
          dueDate: selectedDate.toISOString(),
        }),
      });

      closeAddBenchmarkModal();
      await loadBenchmarks();
    } catch (error) {
      console.log('ADD BENCHMARK ERROR:', error);
      setError('Unable to add benchmark.');
    }
  };

  const openAddTaskModal = (benchmark: Benchmark) => {
    setSelectedBenchmarkForTask(benchmark);
    setNewTaskTitle('');
    setError('');
    setShowSettings(false);
    setShowAddTaskModal(true);
  };

  const closeAddTaskModal = () => {
    setShowAddTaskModal(false);
    setSelectedBenchmarkForTask(null);
    setNewTaskTitle('');
    setError('');
  };

  const addTask = async () => {
    if (!selectedBenchmarkForTask) return;

    if (!newTaskTitle.trim()) {
      setError('Please enter a task name.');
      return;
    }

    try {
      await apiRequest('/study-tasks', {
        method: 'POST',
        body: JSON.stringify({
          milestoneId: selectedBenchmarkForTask.id,
          title: newTaskTitle.trim(),
        }),
      });

      closeAddTaskModal();
      await loadBenchmarks();
    } catch (error) {
      console.log('ADD TASK ERROR:', error);
      setError('Unable to add task.');
    }
  };

  const toggleTask = async (
    benchmarkId: string,
    task: StudyTask
  ) => {
    const newCompleted = !task.completed;

    setBenchmarks((currentBenchmarks) =>
      currentBenchmarks.map((benchmark) =>
        benchmark.id === benchmarkId
          ? {
              ...benchmark,
              tasks: benchmark.tasks.map((currentTask) =>
                currentTask.id === task.id
                  ? {
                      ...currentTask,
                      completed: newCompleted,
                    }
                  : currentTask
              ),
            }
          : benchmark
      )
    );

    try {
      await apiRequest(`/study-tasks/${task.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          completed: newCompleted,
        }),
      });
    } catch (error) {
      console.log('TOGGLE TASK ERROR:', error);
      await loadBenchmarks();
    }
  };

  const openEditBenchmarkSelection = () => {
    setShowSettings(false);
    setShowEditBenchmarkSelection(true);
  };

  const closeEditBenchmarkSelection = () => {
    setShowEditBenchmarkSelection(false);
  };

  const selectBenchmarkToEdit = (benchmark: Benchmark) => {
    setSelectedBenchmark(benchmark);
    setEditBenchmarkTitle(benchmark.title);
    setEditBenchmarkDueDate(
      formatDisplayDate(benchmark.dueDate)
    );

    const existingDate = new Date(benchmark.dueDate);

    setEditSelectedDate(
      Number.isNaN(existingDate.getTime())
        ? new Date()
        : existingDate
    );

    setError('');
    setShowEditBenchmarkSelection(false);
    setShowEditDatePicker(false);
    setShowEditBenchmarkModal(true);
  };

  const closeEditBenchmarkModal = () => {
    setShowEditBenchmarkModal(false);
    setShowEditDatePicker(false);
    setSelectedBenchmark(null);
    setEditBenchmarkTitle('');
    setEditBenchmarkDueDate('');
    setError('');
  };

  const saveBenchmarkEdit = async () => {
    if (!selectedBenchmark) return;

    if (!editBenchmarkTitle.trim()) {
      setError('Please enter a benchmark name.');
      return;
    }

    if (!editBenchmarkDueDate) {
      setError('Please select a due date.');
      return;
    }

    try {
      await apiRequest(
        `/milestones/${selectedBenchmark.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            title: editBenchmarkTitle.trim(),
            dueDate: editSelectedDate.toISOString(),
          }),
        }
      );

      closeEditBenchmarkModal();
      await loadBenchmarks();
    } catch (error) {
      console.log('EDIT BENCHMARK ERROR:', error);
      setError('Unable to update benchmark.');
    }
  };

  const openDeleteBenchmarkSelection = () => {
    setShowSettings(false);
    setShowDeleteBenchmarkSelection(true);
  };

  const closeDeleteBenchmarkSelection = () => {
    setShowDeleteBenchmarkSelection(false);
  };

  const selectBenchmarkToDelete = (benchmark: Benchmark) => {
    setSelectedBenchmark(benchmark);
    setShowDeleteBenchmarkSelection(false);
    setShowDeleteBenchmarkConfirmation(true);
  };

  const closeDeleteBenchmarkConfirmation = () => {
    setShowDeleteBenchmarkConfirmation(false);
    setSelectedBenchmark(null);
  };

  const confirmDeleteBenchmark = async () => {
    if (!selectedBenchmark) return;

    try {
      await apiRequest(
        `/milestones/${selectedBenchmark.id}`,
        {
          method: 'DELETE',
        }
      );

      setShowDeleteBenchmarkConfirmation(false);
      setSelectedBenchmark(null);
      await loadBenchmarks();
    } catch (error) {
      console.log('DELETE BENCHMARK ERROR:', error);
    }
  };

  const openEditTaskSelection = () => {
    setShowSettings(false);
    setShowEditTaskSelection(true);
  };

  const closeEditTaskSelection = () => {
    setShowEditTaskSelection(false);
  };

  const selectTaskToEdit = (task: StudyTask) => {
    setSelectedTask(task);
    setEditTaskTitle(task.title);
    setError('');
    setShowEditTaskSelection(false);
    setShowEditTaskModal(true);
  };

  const closeEditTaskModal = () => {
    setShowEditTaskModal(false);
    setSelectedTask(null);
    setEditTaskTitle('');
    setError('');
  };

  const saveTaskEdit = async () => {
    if (!selectedTask) return;

    if (!editTaskTitle.trim()) {
      setError('Please enter a task name.');
      return;
    }

    try {
      await apiRequest(
        `/study-tasks/${selectedTask.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            title: editTaskTitle.trim(),
          }),
        }
      );

      closeEditTaskModal();
      await loadBenchmarks();
    } catch (error) {
      console.log('EDIT TASK ERROR:', error);
      setError('Unable to update task.');
    }
  };

  const openDeleteTaskSelection = () => {
    setShowSettings(false);
    setShowDeleteTaskSelection(true);
  };

  const closeDeleteTaskSelection = () => {
    setShowDeleteTaskSelection(false);
  };

  const selectTaskToDelete = (task: StudyTask) => {
    setSelectedTask(task);
    setShowDeleteTaskSelection(false);
    setShowDeleteTaskConfirmation(true);
  };

  const closeDeleteTaskConfirmation = () => {
    setShowDeleteTaskConfirmation(false);
    setSelectedTask(null);
  };

  const confirmDeleteTask = async () => {
    if (!selectedTask) return;

    try {
      await apiRequest(
        `/study-tasks/${selectedTask.id}`,
        {
          method: 'DELETE',
        }
      );

      setShowDeleteTaskConfirmation(false);
      setSelectedTask(null);
      await loadBenchmarks();
    } catch (error) {
      console.log('DELETE TASK ERROR:', error);
    }
  };

  const getAllTasks = () => {
    return benchmarks.flatMap((benchmark) =>
      benchmark.tasks.map((task) => ({
        ...task,
        benchmarkTitle: benchmark.title,
      }))
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </Pressable>

        <View style={styles.header}>
          <Text style={styles.title}>
            {studyPlanTitle}
          </Text>

          <Text style={styles.subtitle}>
            Study Plan
          </Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Benchmarks</Text>

          <View style={styles.headerActions}>
            <Pressable
              style={styles.addButton}
              onPress={openAddBenchmarkModal}
            >
              <Text style={styles.addButtonText}>
                + Add Benchmark
              </Text>
            </Pressable>

            <Pressable
              style={styles.settingsButton}
              onPress={() =>
                setShowSettings((current) => !current)
              }
            >
              <Text style={styles.settingsText}>
                ⚙
              </Text>
            </Pressable>
          </View>

          {showSettings ? (
            <View style={styles.settingsMenu}>
              <Pressable
                style={styles.menuItem}
                onPress={openEditBenchmarkSelection}
              >
                <Text style={styles.menuItemText}>
                  Edit Benchmark
                </Text>
              </Pressable>

              <Pressable
                style={styles.menuItem}
                onPress={openDeleteBenchmarkSelection}
              >
                <Text
                  style={[
                    styles.menuItemText,
                    styles.deleteText,
                  ]}
                >
                  Delete Benchmark
                </Text>
              </Pressable>

              <View style={styles.menuDivider} />

              <Pressable
                style={styles.menuItem}
                onPress={openEditTaskSelection}
              >
                <Text style={styles.menuItemText}>
                  Edit Task
                </Text>
              </Pressable>

              <Pressable
                style={styles.menuItem}
                onPress={openDeleteTaskSelection}
              >
                <Text
                  style={[
                    styles.menuItemText,
                    styles.deleteText,
                  ]}
                >
                  Delete Task
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        {benchmarks.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No benchmarks yet.
            </Text>
          </View>
        ) : (
          benchmarks.map((benchmark) => (
            <View
              key={benchmark.id}
              style={styles.benchmarkCard}
            >
              <View style={styles.benchmarkHeader}>
                <View style={styles.benchmarkInfo}>
                  <Text style={styles.benchmarkTitle}>
                    {benchmark.title}
                  </Text>

                  <Text style={styles.benchmarkDueDate}>
                    Due: {formatDisplayDate(benchmark.dueDate)}
                  </Text>
                </View>

                <Pressable
                  style={styles.addSubtaskButton}
                  onPress={() =>
                    openAddTaskModal(benchmark)
                  }
                >
                  <Text style={styles.addSubtaskText}>
                    + Add Task
                  </Text>
                </Pressable>
              </View>

              {benchmark.tasks.length === 0 ? (
                <Text style={styles.noSubtasksText}>
                  No tasks yet.
                </Text>
              ) : (
                benchmark.tasks.map((task) => (
                  <View
                    key={task.id}
                    style={styles.subtaskRow}
                  >
                    <Pressable
                      style={[
                        styles.checkbox,
                        task.completed &&
                          styles.checkboxCompleted,
                      ]}
                      onPress={() =>
                        toggleTask(benchmark.id, task)
                      }
                    >
                      {task.completed ? (
                        <Text style={styles.checkmark}>
                          ✓
                        </Text>
                      ) : null}
                    </Pressable>

                    <Text
                      style={[
                        styles.subtaskTitle,
                        task.completed &&
                          styles.completedSubtaskTitle,
                      ]}
                    >
                      {task.title}
                    </Text>
                  </View>
                ))
              )}
            </View>
          ))
        )}
      </ScrollView>

      <Modal
        visible={showEditBenchmarkSelection}
        transparent
        animationType="none"
        onRequestClose={closeEditBenchmarkSelection}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Pressable
              style={styles.closeButton}
              onPress={closeEditBenchmarkSelection}
            >
              <Text style={styles.closeButtonText}>
                ✕
              </Text>
            </Pressable>

            <Text style={styles.modalTitle}>
              Edit Benchmark
            </Text>

            {benchmarks.map((benchmark) => (
              <Pressable
                key={benchmark.id}
                style={styles.selectionItem}
                onPress={() =>
                  selectBenchmarkToEdit(benchmark)
                }
              >
                <Text style={styles.selectionText}>
                  {benchmark.title}
                </Text>

                <Text style={styles.selectionSubtext}>
                  Due: {formatDisplayDate(benchmark.dueDate)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDeleteBenchmarkSelection}
        transparent
        animationType="none"
        onRequestClose={closeDeleteBenchmarkSelection}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Pressable
              style={styles.closeButton}
              onPress={closeDeleteBenchmarkSelection}
            >
              <Text style={styles.closeButtonText}>
                ✕
              </Text>
            </Pressable>

            <Text style={styles.modalTitle}>
              Delete Benchmark
            </Text>

            {benchmarks.map((benchmark) => (
              <Pressable
                key={benchmark.id}
                style={styles.selectionItem}
                onPress={() =>
                  selectBenchmarkToDelete(benchmark)
                }
              >
                <Text style={styles.selectionText}>
                  {benchmark.title}
                </Text>

                <Text style={styles.selectionSubtext}>
                  Due: {formatDisplayDate(benchmark.dueDate)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDeleteBenchmarkConfirmation}
        transparent
        animationType="none"
        onRequestClose={closeDeleteBenchmarkConfirmation}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.confirmationModal}>
            <Text style={styles.confirmationTitle}>
              Are you sure?
            </Text>

            <Text style={styles.confirmationText}>
              Are you sure you want to delete &quot;
              {selectedBenchmark?.title}&quot;?
            </Text>

            <Pressable
              style={styles.deleteConfirmButton}
              onPress={confirmDeleteBenchmark}
            >
              <Text style={styles.deleteConfirmText}>
                Delete
              </Text>
            </Pressable>

            <Pressable
              style={styles.cancelButton}
              onPress={closeDeleteBenchmarkConfirmation}
            >
              <Text style={styles.cancelButtonText}>
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showEditTaskSelection}
        transparent
        animationType="none"
        onRequestClose={closeEditTaskSelection}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Pressable
              style={styles.closeButton}
              onPress={closeEditTaskSelection}
            >
              <Text style={styles.closeButtonText}>
                ✕
              </Text>
            </Pressable>

            <Text style={styles.modalTitle}>
              Edit Task
            </Text>

            {getAllTasks().map((task) => (
              <Pressable
                key={task.id}
                style={styles.selectionItem}
                onPress={() => selectTaskToEdit(task)}
              >
                <Text style={styles.selectionText}>
                  {task.title}
                </Text>

                <Text style={styles.selectionSubtext}>
                  {task.benchmarkTitle}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDeleteTaskSelection}
        transparent
        animationType="none"
        onRequestClose={closeDeleteTaskSelection}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Pressable
              style={styles.closeButton}
              onPress={closeDeleteTaskSelection}
            >
              <Text style={styles.closeButtonText}>
                ✕
              </Text>
            </Pressable>

            <Text style={styles.modalTitle}>
              Delete Task
            </Text>

            {getAllTasks().map((task) => (
              <Pressable
                key={task.id}
                style={styles.selectionItem}
                onPress={() => selectTaskToDelete(task)}
              >
                <Text style={styles.selectionText}>
                  {task.title}
                </Text>

                <Text style={styles.selectionSubtext}>
                  {task.benchmarkTitle}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDeleteTaskConfirmation}
        transparent
        animationType="none"
        onRequestClose={closeDeleteTaskConfirmation}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.confirmationModal}>
            <Text style={styles.confirmationTitle}>
              Are you sure?
            </Text>

            <Text style={styles.confirmationText}>
              Are you sure you want to delete &quot;
              {selectedTask?.title}&quot;?
            </Text>

            <Pressable
              style={styles.deleteConfirmButton}
              onPress={confirmDeleteTask}
            >
              <Text style={styles.deleteConfirmText}>
                Delete
              </Text>
            </Pressable>

            <Pressable
              style={styles.cancelButton}
              onPress={closeDeleteTaskConfirmation}
            >
              <Text style={styles.cancelButtonText}>
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showAddBenchmarkModal}
        transparent
        animationType="none"
        onRequestClose={closeAddBenchmarkModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {!showDatePicker ? (
              <>
                <Pressable
                  style={styles.closeButton}
                  onPress={closeAddBenchmarkModal}
                >
                  <Text style={styles.closeButtonText}>
                    ✕
                  </Text>
                </Pressable>

                <Text style={styles.modalTitle}>
                  New Benchmark
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="Benchmark name"
                  placeholderTextColor="#999"
                  value={newBenchmarkTitle}
                  onChangeText={(text) => {
                    setNewBenchmarkTitle(text);
                    setError('');
                  }}
                />

                <Text style={styles.fieldLabel}>
                  Due Date
                </Text>

                <Pressable
                  style={styles.dateInput}
                  onPress={() => {
                    setError('');
                    setShowDatePicker(true);
                  }}
                >
                  <Text
                    style={[
                      styles.dateInputText,
                      !newBenchmarkDueDate &&
                        styles.datePlaceholder,
                    ]}
                  >
                    {newBenchmarkDueDate ||
                      'Select a date'}
                  </Text>
                </Pressable>

                {error ? (
                  <Text style={styles.formError}>
                    {error}
                  </Text>
                ) : null}

                <Pressable
                  style={styles.saveButton}
                  onPress={addBenchmark}
                >
                  <Text style={styles.saveButtonText}>
                    Add Benchmark
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.exitButton}
                  onPress={closeAddBenchmarkModal}
                >
                  <Text style={styles.exitButtonText}>
                    Exit Without Saving
                  </Text>
                </Pressable>
              </>
            ) : (
              <>
                <Pressable
                  style={styles.closeButton}
                  onPress={() =>
                    setShowDatePicker(false)
                  }
                >
                  <Text style={styles.closeButtonText}>
                    ✕
                  </Text>
                </Pressable>

                <Text style={styles.modalTitle}>
                  Select Due Date
                </Text>

                <View style={styles.calendarContainer}>
                  {Platform.OS === 'web' ? (
                    <input
                      type="date"
                      value={`${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`}
                      onChange={(event) => {
                        const [year, month, day] = event.target.value.split('-').map(Number);

                        if (year && month && day) {
                          setSelectedDate(new Date(year, month - 1, day));
                        }
                      }}
                      style={{
                        padding: 12,
                        fontSize: 16,
                        borderRadius: 8,
                        border: '1px solid #D9A9C7',
                      }}
                    />
                  ) : (
                    <DateTimePicker
                    value={selectedDate}
                    mode="date"
                    display="inline"
                    themeVariant="light"
                    accentColor="#D9A9C7"
                    onChange={(event, date) => {
                      if (date) {
                        setSelectedDate(date);
                      }
                    }}
                  />
                  )}
                </View>

                <Pressable
                  style={styles.dateDoneButton}
                  onPress={() => {
                    setNewBenchmarkDueDate(
                      formatCalendarDate(selectedDate)
                    );
                    setError('');
                    setShowDatePicker(false);
                  }}
                >
                  <Text style={styles.dateDoneButtonText}>
                    Done
                  </Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>

      <Modal
        visible={showEditBenchmarkModal}
        transparent
        animationType="none"
        onRequestClose={closeEditBenchmarkModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {!showEditDatePicker ? (
              <>
                <Pressable
                  style={styles.closeButton}
                  onPress={closeEditBenchmarkModal}
                >
                  <Text style={styles.closeButtonText}>
                    ✕
                  </Text>
                </Pressable>

                <Text style={styles.modalTitle}>
                  Edit Benchmark
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="Benchmark name"
                  placeholderTextColor="#999"
                  value={editBenchmarkTitle}
                  onChangeText={(text) => {
                    setEditBenchmarkTitle(text);
                    setError('');
                  }}
                />

                <Text style={styles.fieldLabel}>
                  Due Date
                </Text>

                <Pressable
                  style={styles.dateInput}
                  onPress={() => {
                    setError('');
                    setShowEditDatePicker(true);
                  }}
                >
                  <Text style={styles.dateInputText}>
                    {editBenchmarkDueDate ||
                      'Select a date'}
                  </Text>
                </Pressable>

                {error ? (
                  <Text style={styles.formError}>
                    {error}
                  </Text>
                ) : null}

                <Pressable
                  style={styles.saveButton}
                  onPress={saveBenchmarkEdit}
                >
                  <Text style={styles.saveButtonText}>
                    Save Changes
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.exitButton}
                  onPress={closeEditBenchmarkModal}
                >
                  <Text style={styles.exitButtonText}>
                    Exit Without Saving
                  </Text>
                </Pressable>
              </>
            ) : (
              <>
                <Pressable
                  style={styles.closeButton}
                  onPress={() =>
                    setShowEditDatePicker(false)
                  }
                >
                  <Text style={styles.closeButtonText}>
                    ✕
                  </Text>
                </Pressable>

                <Text style={styles.modalTitle}>
                  Select Due Date
                </Text>

                <View style={styles.calendarContainer}>
                  {Platform.OS === 'web' ? (
                    <input
                      type="date"
                      value={`${editSelectedDate.getFullYear()}-${String(editSelectedDate.getMonth() + 1).padStart(2, '0')}-${String(editSelectedDate.getDate()).padStart(2, '0')}`}
                      onChange={(event) => {
                        const [year, month, day] = event.target.value.split('-').map(Number);

                        if (year && month && day) {
                          setEditSelectedDate(new Date(year, month - 1, day));
                        }
                      }}
                      style={{
                        padding: 12,
                        fontSize: 16,
                        borderRadius: 8,
                        border: '1px solid #D9A9C7',
                      }}
                    />
                  ) : (
                    <DateTimePicker
                    value={editSelectedDate}
                    mode="date"
                    display="inline"
                    themeVariant="light"
                    accentColor="#D9A9C7"
                    onChange={(event, date) => {
                      if (date) {
                        setEditSelectedDate(date);
                      }
                    }}
                  />
                  )}
                </View>

                <Pressable
                  style={styles.dateDoneButton}
                  onPress={() => {
                    setEditBenchmarkDueDate(
                      formatCalendarDate(
                        editSelectedDate
                      )
                    );
                    setError('');
                    setShowEditDatePicker(false);
                  }}
                >
                  <Text style={styles.dateDoneButtonText}>
                    Done
                  </Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>

      <Modal
        visible={showAddTaskModal}
        transparent
        animationType="none"
        onRequestClose={closeAddTaskModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Pressable
              style={styles.closeButton}
              onPress={closeAddTaskModal}
            >
              <Text style={styles.closeButtonText}>
                ✕
              </Text>
            </Pressable>

            <Text style={styles.modalTitle}>
              New Task
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Task name"
              placeholderTextColor="#999"
              value={newTaskTitle}
              onChangeText={(text) => {
                setNewTaskTitle(text);
                setError('');
              }}
            />

            {error ? (
              <Text style={styles.formError}>
                {error}
              </Text>
            ) : null}

            <Pressable
              style={styles.saveButton}
              onPress={addTask}
            >
              <Text style={styles.saveButtonText}>
                Add Task
              </Text>
            </Pressable>

            <Pressable
              style={styles.exitButton}
              onPress={closeAddTaskModal}
            >
              <Text style={styles.exitButtonText}>
                Exit Without Saving
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showEditTaskModal}
        transparent
        animationType="none"
        onRequestClose={closeEditTaskModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Pressable
              style={styles.closeButton}
              onPress={closeEditTaskModal}
            >
              <Text style={styles.closeButtonText}>
                ✕
              </Text>
            </Pressable>

            <Text style={styles.modalTitle}>
              Edit Task
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Task name"
              placeholderTextColor="#999"
              value={editTaskTitle}
              onChangeText={(text) => {
                setEditTaskTitle(text);
                setError('');
              }}
            />

            {error ? (
              <Text style={styles.formError}>
                {error}
              </Text>
            ) : null}

            <Pressable
              style={styles.saveButton}
              onPress={saveTaskEdit}
            >
              <Text style={styles.saveButtonText}>
                Save Changes
              </Text>
            </Pressable>

            <Pressable
              style={styles.exitButton}
              onPress={closeEditTaskModal}
            >
              <Text style={styles.exitButtonText}>
                Exit Without Saving
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#FFF7FC',
  },

  scrollContent: {
    paddingBottom: 40,
  },

  backButton: {
    marginTop: 10,
    marginBottom: 25,
  },

  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8C5A7A',
  },

  header: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    marginBottom: 25,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },

  subtitle: {
    fontSize: 15,
    color: '#777',
    marginTop: 5,
  },

  sectionHeader: {
    zIndex: 100,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    position: 'relative',
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  addButton: {
    backgroundColor: '#F2D7E9',
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 10,
  },

  addButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },

  settingsButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },

  settingsText: {
    fontSize: 21,
    color: '#777',
  },

  settingsMenu: {
    position: 'absolute',
    right: 0,
    top: 43,
    backgroundColor: 'white',
    borderRadius: 12,
    paddingVertical: 5,
    width: 160,
    zIndex: 30,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },

  menuItem: {
    paddingVertical: 10,
    paddingHorizontal: 15,
  },

  menuItemText: {
    fontSize: 15,
    color: '#333',
  },

  menuDivider: {
    height: 1,
    backgroundColor: '#F0E5EB',
    marginVertical: 4,
  },

  deleteText: {
    color: '#C45A6A',
  },

  benchmarkCard: {
    backgroundColor: 'white',
    padding: 18,
    borderRadius: 16,
    marginBottom: 14,
  },

  benchmarkHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  benchmarkInfo: {
    flex: 1,
  },

  benchmarkTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },

  benchmarkDueDate: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },

  addSubtaskButton: {
    backgroundColor: '#F2D7E9',
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 9,
    marginLeft: 10,
  },

  addSubtaskText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
  },

  subtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0E5EB',
  },

  subtaskTitle: {
    flex: 1,
    fontSize: 16,
    color: '#444',
    marginLeft: 11,
  },

  completedSubtaskTitle: {
    color: '#999',
    textDecorationLine: 'line-through',
  },

  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#C9A4BA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkboxCompleted: {
    backgroundColor: '#C9A4BA',
  },

  checkmark: {
    color: 'white',
    fontSize: 15,
    fontWeight: 'bold',
  },

  noSubtasksText: {
    color: '#999',
    fontSize: 14,
    paddingTop: 8,
  },

  emptyCard: {
    backgroundColor: 'white',
    padding: 18,
    borderRadius: 16,
  },

  emptyText: {
    color: '#777',
    fontSize: 15,
  },

  loadingText: {
    fontSize: 16,
    color: '#777',
    marginTop: 20,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  modalContent: {
    backgroundColor: 'white',
    width: '100%',
    borderRadius: 20,
    padding: 20,
  },

  confirmationModal: {
    backgroundColor: 'white',
    width: '100%',
    borderRadius: 20,
    padding: 25,
  },

  closeButton: {
    position: 'absolute',
    top: 12,
    right: 15,
    zIndex: 10,
    padding: 5,
  },

  closeButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
  },

  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },

  selectionItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0E5EB',
  },

  selectionText: {
    fontSize: 16,
    color: '#333',
  },

  selectionSubtext: {
    fontSize: 13,
    color: '#999',
    marginTop: 3,
  },

  confirmationTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 12,
  },

  confirmationText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },

  deleteConfirmButton: {
    backgroundColor: '#E7B8C4',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },

  deleteConfirmText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },

  cancelButton: {
    backgroundColor: '#E5E5E5',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },

  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#555',
  },

  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
    color: '#333',
    backgroundColor: 'white',
  },

  fieldLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },

  dateInput: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    padding: 12,
    height: 48,
    justifyContent: 'center',
    marginBottom: 15,
    backgroundColor: 'white',
  },

  dateInputText: {
    fontSize: 16,
    color: '#333',
  },

  datePlaceholder: {
    color: '#999',
  },

  formError: {
    color: '#C45A6A',
    fontSize: 14,
    marginBottom: 10,
    textAlign: 'center',
  },

  saveButton: {
    backgroundColor: '#F2D7E9',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 5,
  },

  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },

  exitButton: {
    backgroundColor: '#E5E5E5',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },

  exitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#555',
  },

  calendarContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 320,
    marginBottom: 10,
  },

  dateDoneButton: {
    backgroundColor: '#F2D7E9',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },

  dateDoneButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
});