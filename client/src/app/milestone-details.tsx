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
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiRequest } from '@/lib/api';
import { useKitten } from '@/context/KittenContext';

type StudyTask = {
  id: string;
  milestoneId: string;
  title: string;
  completed: boolean;
};

export default function MilestoneDetailsScreen() {
  const { kitten, reactTo } = useKitten();

  const {
    milestoneId,
    milestoneTitle,
    dueDate,
  } = useLocalSearchParams<{
    milestoneId: string;
    milestoneTitle: string;
    dueDate: string;
  }>();

  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [loading, setLoading] = useState(true);

  const [showSettings, setShowSettings] = useState(false);

  const [showAddTaskModal, setShowAddTaskModal] =
    useState(false);

  const [showEditTaskSelection, setShowEditTaskSelection] =
    useState(false);

  const [showEditTaskModal, setShowEditTaskModal] =
    useState(false);

  const [showDeleteTaskSelection, setShowDeleteTaskSelection] =
    useState(false);

  const [showDeleteTaskConfirmation, setShowDeleteTaskConfirmation] =
    useState(false);

  const [selectedTask, setSelectedTask] =
    useState<StudyTask | null>(null);

  const [newTaskTitle, setNewTaskTitle] =
    useState('');

  const [editTaskTitle, setEditTaskTitle] =
    useState('');

  const [error, setError] = useState('');

  const loadTasks = async () => {
    try {
      const result = await apiRequest(
        `/study-tasks?milestoneId=${milestoneId}`
      );

      setTasks(
        result.map((task: any) => ({
          id: task._id,
          milestoneId: task.milestoneId,
          title: task.title,
          completed: task.completed === true,
        }))
      );
    } catch (error) {
      console.log('LOAD TASKS ERROR:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [milestoneId])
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

  const openAddTaskModal = () => {
    setShowSettings(false);
    setNewTaskTitle('');
    setError('');
    setShowAddTaskModal(true);
  };

  const closeAddTaskModal = () => {
    setShowAddTaskModal(false);
    setNewTaskTitle('');
    setError('');
  };

  const addTask = async () => {
    if (!newTaskTitle.trim()) {
      setError('Please enter a task name.');
      return;
    }

    try {
      await apiRequest('/study-tasks', {
        method: 'POST',
        body: JSON.stringify({
          milestoneId,
          title: newTaskTitle.trim(),
        }),
      });

      closeAddTaskModal();
      await loadTasks();
    } catch (error) {
      console.log('ADD TASK ERROR:', error);
      setError('Unable to add task.');
    }
  };

  const toggleTask = async (task: StudyTask) => {
    const newCompleted = !task.completed;

    setTasks((currentTasks) =>
      currentTasks.map((currentTask) =>
        currentTask.id === task.id
          ? {
              ...currentTask,
              completed: newCompleted,
            }
          : currentTask
      )
    );

    try {
      await apiRequest(`/study-tasks/${task.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          completed: newCompleted,
        }),
      });

      if (newCompleted) {
        reactTo('taskCompleted');
      }
    } catch (error) {
      console.log('TOGGLE TASK ERROR:', error);
      await loadTasks();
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
      await apiRequest(`/study-tasks/${selectedTask.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: editTaskTitle.trim(),
        }),
      });

      closeEditTaskModal();
      await loadTasks();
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
      await apiRequest(`/study-tasks/${selectedTask.id}`, {
        method: 'DELETE',
      });

      setShowDeleteTaskConfirmation(false);
      setSelectedTask(null);
      await loadTasks();
    } catch (error) {
      console.log('DELETE TASK ERROR:', error);
    }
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
            {milestoneTitle}
          </Text>

          <Text style={styles.dueDate}>
            Due: {formatDisplayDate(dueDate)}
          </Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Tasks
          </Text>

          <View style={styles.headerActions}>
            <Pressable
              style={styles.addButton}
              onPress={openAddTaskModal}
            >
              <Text style={styles.addButtonText}>
                + Add Task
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

        {tasks.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No tasks yet.
            </Text>
          </View>
        ) : (
          <View style={styles.taskCard}>
            {tasks.map((task) => (
              <View
                key={task.id}
                style={styles.taskRow}
              >
                <Pressable
                  style={[
                    styles.checkbox,
                    task.completed &&
                      styles.checkboxCompleted,
                  ]}
                  testID={`task-checkbox-${task.id}`}
                  onPress={() => toggleTask(task)}
                >
                  {task.completed ? (
                    <Text style={styles.checkmark}>
                      ✓
                    </Text>
                  ) : null}
                </Pressable>

                <Text
                  style={[
                    styles.taskTitle,
                    task.completed &&
                      styles.completedTaskTitle,
                  ]}
                >
                  {task.title}
                </Text>
              </View>
            ))}
          </View>
        )}
        <View style={styles.kittenSection}>
          <Text style={styles.kitten}>{kitten.emoji}</Text>
          <Text>{kitten.message}</Text>
        </View>
      </ScrollView>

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

            {tasks.map((task) => (
              <Pressable
                key={task.id}
                style={styles.selectionItem}
                onPress={() => selectTaskToEdit(task)}
              >
                <Text style={styles.selectionText}>
                  {task.title}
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

            {tasks.map((task) => (
              <Pressable
                key={task.id}
                style={styles.selectionItem}
                onPress={() => selectTaskToDelete(task)}
              >
                <Text style={styles.selectionText}>
                  {task.title}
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

  kittenSection: {
    alignItems: 'center',
    marginTop: 25,
  },

  kitten: {
    fontSize: 80,
    marginBottom: 10,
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

  dueDate: {
    fontSize: 16,
    color: '#555',
    marginTop: 8,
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
    width: 140,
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

  deleteText: {
    color: '#C45A6A',
  },

  taskCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    paddingHorizontal: 18,
  },

  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0E5EB',
  },

  taskTitle: {
    flex: 1,
    fontSize: 16,
    color: '#444',
    marginLeft: 11,
  },

  completedTaskTitle: {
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
});