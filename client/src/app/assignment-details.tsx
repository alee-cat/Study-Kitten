import { Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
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

type Assignment = {
  id: string;
  title: string;
  assignmentType: 'assignment' | 'test';
  dueDate: string;
  courseId: string | null;
};

type StudyPlan = {
  id: string;
  title: string;
  assignmentId: string;
};

type Milestone = {
  id: string;
  title: string;
  dueDate: string;
  studyPlanId: string;
};

export default function AssignmentDetailsScreen() {
  const { assignmentId } = useLocalSearchParams<{
    assignmentId: string;
  }>();

  const [assignment, setAssignment] =
    useState<Assignment | null>(null);

  const [studyPlan, setStudyPlan] =
    useState<StudyPlan | null>(null);

  const [milestones, setMilestones] =
    useState<Milestone[]>([]);

  const [loading, setLoading] = useState(true);

  const [showAddModal, setShowAddModal] =
    useState(false);

  const [showDatePicker, setShowDatePicker] =
    useState(false);

  const [newTitle, setNewTitle] = useState('');

  const [selectedDate, setSelectedDate] =
    useState(new Date());

  const [newDueDate, setNewDueDate] =
    useState('');

  const [error, setError] = useState('');

  const [showSettings, setShowSettings] =
    useState(false);

  const [showEditMilestoneSelection, setShowEditMilestoneSelection] =
    useState(false);

  const [showEditMilestoneModal, setShowEditMilestoneModal] =
    useState(false);

  const [showEditDatePicker, setShowEditDatePicker] =
    useState(false);

  const [showDeleteMilestoneSelection, setShowDeleteMilestoneSelection] =
    useState(false);

  const [showDeleteMilestoneConfirmation, setShowDeleteMilestoneConfirmation] =
    useState(false);

  const [selectedMilestone, setSelectedMilestone] =
    useState<Milestone | null>(null);

  const [editTitle, setEditTitle] = useState('');

  const [editSelectedDate, setEditSelectedDate] =
    useState(new Date());

  const [editDueDate, setEditDueDate] =
    useState('');

  const loadAssignment = async () => {
    try {
      const result = await apiRequest(
        `/assignments/${assignmentId}`
      );

      setAssignment({
        id: result._id,
        title: result.title,
        assignmentType:
          result.assignmentType?.toLowerCase() === 'test'
            ? 'test'
            : 'assignment',
        dueDate: result.dueDate || '',
        courseId: result.courseId || null,
      });
    } catch (error) {
      console.log('LOAD ASSIGNMENT ERROR:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStudyPlan = async () => {
    try {
      const result = await apiRequest(
        `/study-plans?assignmentId=${assignmentId}`
      );

      if (result.length === 0) {
        setStudyPlan(null);
        setMilestones([]);
        return;
      }

      const plan = result[0];

      const loadedStudyPlan = {
        id: plan._id,
        title: plan.title,
        assignmentId: plan.assignmentId,
      };

      setStudyPlan(loadedStudyPlan);

      const milestoneResult = await apiRequest(
        `/milestones?studyPlanId=${plan._id}`
      );

      setMilestones(
        milestoneResult.map((milestone: any) => ({
          id: milestone._id,
          title: milestone.title,
          dueDate: milestone.dueDate || '',
          studyPlanId: milestone.studyPlanId,
        }))
      );
    } catch (error) {
      console.log('LOAD STUDY PLAN ERROR:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadAssignment();
      loadStudyPlan();
    }, [assignmentId])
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

  const openAddModal = () => {
    setShowSettings(false);
    setNewTitle('');
    setNewDueDate('');
    setSelectedDate(new Date());
    setShowDatePicker(false);
    setError('');
    setShowAddModal(true);
  };

  const closeAddModal = () => {
    setShowAddModal(false);
    setShowDatePicker(false);
    setNewTitle('');
    setNewDueDate('');
    setError('');
  };

  const addMilestone = async () => {
    if (!newTitle.trim()) {
      setError('Please enter a milestone name.');
      return;
    }

    if (!newDueDate) {
      setError('Please select a due date.');
      return;
    }

    try {
      let currentStudyPlan = studyPlan;

      if (!currentStudyPlan) {
        const createdPlan = await apiRequest('/study-plans', {
          method: 'POST',
          body: JSON.stringify({
            assignmentId,
            title: 'Study Plan',
          }),
        });

        currentStudyPlan = {
          id: createdPlan._id,
          title: createdPlan.title,
          assignmentId: createdPlan.assignmentId,
        };

        setStudyPlan(currentStudyPlan);
      }

      await apiRequest('/milestones', {
        method: 'POST',
        body: JSON.stringify({
          studyPlanId: currentStudyPlan.id,
          title: newTitle.trim(),
          dueDate: selectedDate.toISOString(),
        }),
      });

      closeAddModal();
      await loadStudyPlan();
    } catch (error) {
      console.log('ADD MILESTONE ERROR:', error);
      setError('Unable to add milestone.');
    }
  };

  const openMilestone = (milestone: Milestone) => {
    router.push({
      pathname: '/milestone-details',
      params: {
        milestoneId: milestone.id,
        milestoneTitle: milestone.title,
        dueDate: milestone.dueDate,
      },
    });
  };

  const openEditMilestoneSelection = () => {
    setShowSettings(false);
    setShowEditMilestoneSelection(true);
  };

  const closeEditMilestoneSelection = () => {
    setShowEditMilestoneSelection(false);
  };

  const selectMilestoneToEdit = (milestone: Milestone) => {
    const date = new Date(milestone.dueDate);

    setSelectedMilestone(milestone);
    setEditTitle(milestone.title);
    setEditSelectedDate(
      Number.isNaN(date.getTime()) ? new Date() : date
    );
    setEditDueDate(formatDisplayDate(milestone.dueDate));
    setError('');
    setShowEditMilestoneSelection(false);
    setShowEditMilestoneModal(true);
  };

  const closeEditMilestoneModal = () => {
    setShowEditMilestoneModal(false);
    setShowEditDatePicker(false);
    setSelectedMilestone(null);
    setEditTitle('');
    setEditDueDate('');
    setError('');
  };

  const saveMilestoneEdit = async () => {
    if (!selectedMilestone) return;

    if (!editTitle.trim()) {
      setError('Please enter a milestone name.');
      return;
    }

    if (!editDueDate) {
      setError('Please select a due date.');
      return;
    }

    try {
      await apiRequest(
        `/milestones/${selectedMilestone.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            title: editTitle.trim(),
            dueDate: editSelectedDate.toISOString(),
          }),
        }
      );

      closeEditMilestoneModal();
      await loadStudyPlan();
    } catch (error) {
      console.log('EDIT MILESTONE ERROR:', error);
      setError('Unable to update milestone.');
    }
  };

  const openDeleteMilestoneSelection = () => {
    setShowSettings(false);
    setShowDeleteMilestoneSelection(true);
  };

  const closeDeleteMilestoneSelection = () => {
    setShowDeleteMilestoneSelection(false);
  };

  const selectMilestoneToDelete = (milestone: Milestone) => {
    setSelectedMilestone(milestone);
    setShowDeleteMilestoneSelection(false);
    setShowDeleteMilestoneConfirmation(true);
  };

  const closeDeleteMilestoneConfirmation = () => {
    setShowDeleteMilestoneConfirmation(false);
    setSelectedMilestone(null);
  };

  const confirmDeleteMilestone = async () => {
    if (!selectedMilestone) return;

    try {
      await apiRequest(
        `/milestones/${selectedMilestone.id}`,
        {
          method: 'DELETE',
        }
      );

      setShowDeleteMilestoneConfirmation(false);
      setSelectedMilestone(null);
      await loadStudyPlan();
    } catch (error) {
      console.log('DELETE MILESTONE ERROR:', error);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </SafeAreaView>
    );
  }

  if (!assignment) {
    return (
      <SafeAreaView style={styles.container}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </Pressable>

        <Text style={styles.errorText}>
          Assignment or test could not be found.
        </Text>
      </SafeAreaView>
    );
  }

  const typeLabel =
    assignment.assignmentType === 'test'
      ? 'Test'
      : 'Assignment';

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
          <Text style={styles.typeLabel}>
            {typeLabel}
          </Text>

          <Text style={styles.title}>
            {assignment.title}
          </Text>

          <Text style={styles.date}>
            {formatDisplayDate(assignment.dueDate)}
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Study Plan
            </Text>

            <View style={styles.headerActions}>
              <Pressable
                style={styles.addButton}
                onPress={openAddModal}
              >
                <Text style={styles.addButtonText}>
                  + Add Milestone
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
                  onPress={openEditMilestoneSelection}
                >
                  <Text style={styles.menuItemText}>
                    Edit Milestone
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.menuItem}
                  onPress={openDeleteMilestoneSelection}
                >
                  <Text
                    style={[
                      styles.menuItemText,
                      styles.deleteText,
                    ]}
                  >
                    Delete Milestone
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </View>

          {milestones.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                No milestones yet.
              </Text>
            </View>
          ) : (
            milestones.map((milestone) => (
              <Pressable
                key={milestone.id}
                style={styles.milestoneCard}
                onPress={() => openMilestone(milestone)}
              >
                <View style={styles.milestoneInfo}>
                  <Text style={styles.milestoneTitle}>
                    {milestone.title}
                  </Text>

                  <Text style={styles.milestoneDueDate}>
                    Due: {formatDisplayDate(milestone.dueDate)}
                  </Text>
                </View>

                <Text style={styles.milestoneArrow}>
                  →
                </Text>
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>

      <Modal
        visible={showAddModal}
        transparent
        animationType="none"
        onRequestClose={closeAddModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {!showDatePicker ? (
              <>
                <Pressable
                  style={styles.closeButton}
                  onPress={closeAddModal}
                >
                  <Text style={styles.closeButtonText}>
                    ✕
                  </Text>
                </Pressable>

                <Text style={styles.modalTitle}>
                  New Milestone
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="Milestone name"
                  placeholderTextColor="#999"
                  value={newTitle}
                  onChangeText={(text) => {
                    setNewTitle(text);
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
                      !newDueDate &&
                        styles.datePlaceholder,
                    ]}
                  >
                    {newDueDate || 'Select a date'}
                  </Text>
                </Pressable>

                {error ? (
                  <Text style={styles.formError}>
                    {error}
                  </Text>
                ) : null}

                <Pressable
                  style={styles.saveButton}
                  onPress={addMilestone}
                >
                  <Text style={styles.saveButtonText}>
                    Add Milestone
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.exitButton}
                  onPress={closeAddModal}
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
                    setNewDueDate(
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
        visible={showEditMilestoneSelection}
        transparent
        animationType="none"
        onRequestClose={closeEditMilestoneSelection}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Pressable
              style={styles.closeButton}
              onPress={closeEditMilestoneSelection}
            >
              <Text style={styles.closeButtonText}>
                ✕
              </Text>
            </Pressable>

            <Text style={styles.modalTitle}>
              Edit Milestone
            </Text>

            {milestones.map((milestone) => (
              <Pressable
                key={milestone.id}
                style={styles.selectionItem}
                onPress={() =>
                  selectMilestoneToEdit(milestone)
                }
              >
                <Text style={styles.selectionText}>
                  {milestone.title}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

      <Modal
        visible={showEditMilestoneModal}
        transparent
        animationType="none"
        onRequestClose={closeEditMilestoneModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {!showEditDatePicker ? (
              <>
                <Pressable
                  style={styles.closeButton}
                  onPress={closeEditMilestoneModal}
                >
                  <Text style={styles.closeButtonText}>
                    ✕
                  </Text>
                </Pressable>

                <Text style={styles.modalTitle}>
                  Edit Milestone
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="Milestone name"
                  placeholderTextColor="#999"
                  value={editTitle}
                  onChangeText={(text) => {
                    setEditTitle(text);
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
                    {editDueDate || 'Select a date'}
                  </Text>
                </Pressable>

                {error ? (
                  <Text style={styles.formError}>
                    {error}
                  </Text>
                ) : null}

                <Pressable
                  style={styles.saveButton}
                  onPress={saveMilestoneEdit}
                >
                  <Text style={styles.saveButtonText}>
                    Save Changes
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.exitButton}
                  onPress={closeEditMilestoneModal}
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
                    setEditDueDate(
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
        visible={showDeleteMilestoneSelection}
        transparent
        animationType="none"
        onRequestClose={closeDeleteMilestoneSelection}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Pressable
              style={styles.closeButton}
              onPress={closeDeleteMilestoneSelection}
            >
              <Text style={styles.closeButtonText}>
                ✕
              </Text>
            </Pressable>

            <Text style={styles.modalTitle}>
              Delete Milestone
            </Text>

            {milestones.map((milestone) => (
              <Pressable
                key={milestone.id}
                style={styles.selectionItem}
                onPress={() =>
                  selectMilestoneToDelete(milestone)
                }
              >
                <Text style={styles.selectionText}>
                  {milestone.title}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDeleteMilestoneConfirmation}
        transparent
        animationType="none"
        onRequestClose={closeDeleteMilestoneConfirmation}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.confirmationModal}>
            <Text style={styles.confirmationTitle}>
              Are you sure?
            </Text>

            <Text style={styles.confirmationText}>
              Are you sure you want to delete &quot;
              {selectedMilestone?.title}&quot;?
            </Text>

            <Pressable
              style={styles.deleteConfirmButton}
              onPress={confirmDeleteMilestone}
            >
              <Text style={styles.deleteConfirmText}>
                Delete
              </Text>
            </Pressable>

            <Pressable
              style={styles.cancelButton}
              onPress={closeDeleteMilestoneConfirmation}
            >
              <Text style={styles.cancelButtonText}>
                Cancel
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

  typeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8C5A7A',
    marginBottom: 5,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },

  date: {
    fontSize: 16,
    color: '#555',
    marginTop: 8,
  },

  section: {
    marginBottom: 25,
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

  deleteText: {
    color: '#C45A6A',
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

  milestoneCard: {
    backgroundColor: 'white',
    padding: 18,
    borderRadius: 16,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },

  milestoneInfo: {
    flex: 1,
  },

  milestoneTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },

  milestoneDueDate: {
    fontSize: 15,
    color: '#666',
    marginTop: 5,
  },

  milestoneArrow: {
    fontSize: 28,
    color: '#8C5A7A',
    marginLeft: 10,
  },

  loadingText: {
    fontSize: 16,
    color: '#777',
    marginTop: 20,
  },

  errorText: {
    fontSize: 16,
    color: '#777',
    textAlign: 'center',
    marginTop: 30,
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