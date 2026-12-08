import { Platform } from 'react-native';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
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

type Assignment = {
  id: string;
  title: string;
  assignmentType: 'assignment' | 'test';
  dueDate: string;
  courseId: string | null;
};

type Course = {
  id: string;
  code: string;
  name: string;
};

export default function CourseDetailsScreen() {
  const { courseId, courseCode, courseName } = useLocalSearchParams<{
    courseId: string;
    courseCode: string;
    courseName: string;
  }>();

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);

  const [showAssignmentSettings, setShowAssignmentSettings] =
    useState(false);
  const [showTestSettings, setShowTestSettings] =
    useState(false);

  const [showAssignmentEditSelection, setShowAssignmentEditSelection] =
    useState(false);
  const [showTestEditSelection, setShowTestEditSelection] =
    useState(false);

  const [showAssignmentDeleteSelection, setShowAssignmentDeleteSelection] =
    useState(false);
  const [showTestDeleteSelection, setShowTestDeleteSelection] =
    useState(false);

  const [deletingAssignment, setDeletingAssignment] =
    useState<Assignment | null>(null);

  const [editingAssignment, setEditingAssignment] =
    useState<Assignment | null>(null);

  const [editTitle, setEditTitle] = useState('');
  const [editType, setEditType] =
    useState<'assignment' | 'test'>('assignment');
  const [editCourseId, setEditCourseId] =
    useState<string | null>(null);
  const [editDueDate, setEditDueDate] = useState('');
  const [editDate, setEditDate] = useState(new Date());
  const [showEditDatePicker, setShowEditDatePicker] =
    useState(false);
  const [editErrors, setEditErrors] = useState<string[]>([]);

  const loadAssignments = async () => {
    try {
      const result = await apiRequest('/assignments');

      const loadedAssignments = result
        .map((assignment: any) => ({
          id: assignment._id,
          title: assignment.title,
          assignmentType:
            assignment.assignmentType?.toLowerCase() === 'test'
              ? 'test'
              : 'assignment',
          dueDate: assignment.dueDate || '',
          courseId: assignment.courseId || null,
        }))
        .filter(
          (assignment: Assignment) =>
            assignment.courseId === courseId
        )
        .sort(
          (a: Assignment, b: Assignment) =>
            new Date(a.dueDate).getTime() -
            new Date(b.dueDate).getTime()
        );

      setAssignments(loadedAssignments);
    } catch (error) {
      console.log('LOAD COURSE ASSIGNMENTS ERROR:', error);
    }
  };

  const loadCourses = async () => {
    try {
      const result = await apiRequest('/courses');

      const loadedCourses = result.map((course: any) => ({
        id: course._id,
        code: course.title,
        name: course.professor || '',
      }));

      setCourses(loadedCourses);
    } catch (error) {
      console.log('LOAD COURSES ERROR:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadAssignments();
      loadCourses();
    }, [courseId])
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

  const formatEditDate = (dateString: string) => {
    if (!dateString) return '';

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
      return '';
    }

    return `${String(date.getMonth() + 1).padStart(2, '0')}/${String(
      date.getDate()
    ).padStart(2, '0')}/${date.getFullYear()}`;
  };

  const parseDate = (dateString: string) => {
    const parts = dateString.split('/');

    if (parts.length === 3) {
      return new Date(
        Number(parts[2]),
        Number(parts[0]) - 1,
        Number(parts[1])
      );
    }

    return new Date(dateString);
  };

  const formatCalendarDate = (date: Date) => {
    return `${String(date.getMonth() + 1).padStart(2, '0')}/${String(
      date.getDate()
    ).padStart(2, '0')}/${date.getFullYear()}`;
  };

  const isPastDate = (dateString: string) => {
    if (!dateString) return false;

    const selectedDate = parseDate(dateString);
    selectedDate.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return selectedDate < today;
  };

  const openEditForm = (assignment: Assignment) => {
    const assignmentDate = new Date(assignment.dueDate);

    setEditingAssignment(assignment);
    setEditTitle(assignment.title);
    setEditType(assignment.assignmentType);
    setEditCourseId(assignment.courseId);
    setEditDueDate(formatEditDate(assignment.dueDate));
    setEditDate(
      Number.isNaN(assignmentDate.getTime())
        ? new Date()
        : assignmentDate
    );
    setEditErrors([]);

    setShowAssignmentEditSelection(false);
    setShowTestEditSelection(false);
  };

  const exitEditForm = () => {
    setEditingAssignment(null);
    setEditTitle('');
    setEditCourseId(null);
    setEditDueDate('');
    setEditErrors([]);
    setShowEditDatePicker(false);
  };

  const saveChanges = async () => {
    if (!editingAssignment) return;

    const errors: string[] = [];

    if (!editTitle.trim()) {
      errors.push(
        `A field is missing: ${
          editType === 'assignment'
            ? 'Assignment Name'
            : 'Test Name'
        }`
      );
    }

    if (!editCourseId) {
      errors.push('A field is missing: Course');
    }

    if (!editDueDate) {
      errors.push('A field is missing: Date');
    }

    if (editDueDate && isPastDate(editDueDate)) {
      errors.push('Date cannot be in the past.');
    }

    if (errors.length > 0) {
      setEditErrors(errors);
      return;
    }

    try {
      await apiRequest(`/assignments/${editingAssignment.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: editTitle.trim(),
          assignmentType: editType,
          courseId: editCourseId,
          dueDate: parseDate(editDueDate),
        }),
      });

      exitEditForm();
      await loadAssignments();
    } catch (error) {
      console.log('UPDATE ASSIGNMENT ERROR:', error);
    }
  };

  const confirmDelete = async () => {
    if (!deletingAssignment) return;

    try {
      await apiRequest(
        `/assignments/${deletingAssignment.id}`,
        {
          method: 'DELETE',
        }
      );

      setDeletingAssignment(null);
      await loadAssignments();
    } catch (error) {
      console.log('DELETE ASSIGNMENT ERROR:', error);
    }
  };

  const cancelDelete = () => {
    setDeletingAssignment(null);
  };

  const courseAssignments = assignments.filter(
    (item) => item.assignmentType === 'assignment'
  );

  const courseTests = assignments.filter(
    (item) => item.assignmentType === 'test'
  );

  const openAssignmentDetails = (assignment: Assignment) => {
    console.log(
      'OPENING ASSIGNMENT DETAILS:',
      assignment.id
    );

    router.push(
      `/assignment-details?assignmentId=${encodeURIComponent(
        assignment.id
      )}`
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Pressable
          style={styles.backButton}
          onPress={() => router.replace('/explore')}
        >
          <Text style={styles.backButtonText}>← Courses</Text>
        </Pressable>

        <View style={styles.header}>
          <Text style={styles.courseCode}>{courseCode}</Text>
          <Text style={styles.courseName}>{courseName}</Text>
        </View>

        <Pressable
          style={styles.addButton}
          onPress={() =>
            router.push({
              pathname: '/assignments',
              params: {
                courseId,
                courseCode,
                courseName,
              },
            })
          }
        >
          <Text style={styles.addButtonText}>
            + Add Assignment or Test
          </Text>
        </Pressable>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Assignments</Text>

            <Pressable
              style={styles.sectionSettingsButton}
              onPress={() =>
                setShowAssignmentSettings(
                  !showAssignmentSettings
                )
              }
            >
              <Text style={styles.settingsIcon}>⚙️</Text>
            </Pressable>

            {showAssignmentSettings && (
              <View style={styles.sectionSettingsMenu}>
                <Pressable
                  style={styles.settingsMenuItem}
                  onPress={() => {
                    setShowAssignmentSettings(false);
                    setShowAssignmentEditSelection(true);
                  }}
                >
                  <Text style={styles.settingsMenuText}>
                    Edit
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.settingsMenuItem}
                  onPress={() => {
                    setShowAssignmentSettings(false);
                    setShowAssignmentDeleteSelection(true);
                  }}
                >
                  <Text style={styles.settingsMenuText}>
                    Delete
                  </Text>
                </Pressable>
              </View>
            )}
          </View>

          {courseAssignments.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                No assignments yet.
              </Text>
            </View>
          ) : (
            courseAssignments.map((assignment) => (
              <Pressable
                style={styles.assignmentCard}
                key={assignment.id}
                onPress={() =>
                  openAssignmentDetails(assignment)
                }
              >
                <Text style={styles.assignmentTitle}>
                  {assignment.title}
                </Text>

                <Text style={styles.assignmentDate}>
                  {formatDisplayDate(assignment.dueDate)}
                </Text>
              </Pressable>
            ))
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Tests</Text>

            <Pressable
              style={styles.sectionSettingsButton}
              onPress={() =>
                setShowTestSettings(!showTestSettings)
              }
            >
              <Text style={styles.settingsIcon}>⚙️</Text>
            </Pressable>

            {showTestSettings && (
              <View style={styles.sectionSettingsMenu}>
                <Pressable
                  style={styles.settingsMenuItem}
                  onPress={() => {
                    setShowTestSettings(false);
                    setShowTestEditSelection(true);
                  }}
                >
                  <Text style={styles.settingsMenuText}>
                    Edit
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.settingsMenuItem}
                  onPress={() => {
                    setShowTestSettings(false);
                    setShowTestDeleteSelection(true);
                  }}
                >
                  <Text style={styles.settingsMenuText}>
                    Delete
                  </Text>
                </Pressable>
              </View>
            )}
          </View>

          {courseTests.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                No tests yet.
              </Text>
            </View>
          ) : (
            courseTests.map((test) => (
              <Pressable
                style={styles.assignmentCard}
                key={test.id}
                onPress={() => openAssignmentDetails(test)}
              >
                <Text style={styles.assignmentTitle}>
                  {test.title}
                </Text>

                <Text style={styles.assignmentDate}>
                  {formatDisplayDate(test.dueDate)}
                </Text>
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>

      <Modal
        visible={showAssignmentEditSelection}
        transparent
        animationType="none"
        onRequestClose={() =>
          setShowAssignmentEditSelection(false)
        }
      >
        <View style={styles.modalOverlay}>
          <View style={styles.selectionModalContent}>
            <Pressable
              style={styles.modalCloseButton}
              onPress={() =>
                setShowAssignmentEditSelection(false)
              }
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </Pressable>

            <Text style={styles.modalTitle}>
              Edit Assignment
            </Text>

            <Text style={styles.modalSubtitle}>
              Choose an assignment to edit
            </Text>

            {courseAssignments.map((assignment) => (
              <Pressable
                key={assignment.id}
                style={styles.editItem}
                onPress={() => openEditForm(assignment)}
              >
                <View>
                  <Text style={styles.editItemTitle}>
                    {assignment.title}
                  </Text>

                  <Text style={styles.editItemType}>
                    Assignment
                  </Text>
                </View>

                <Text style={styles.editItemDate}>
                  {formatDisplayDate(assignment.dueDate)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

      <Modal
        visible={showTestEditSelection}
        transparent
        animationType="none"
        onRequestClose={() =>
          setShowTestEditSelection(false)
        }
      >
        <View style={styles.modalOverlay}>
          <View style={styles.selectionModalContent}>
            <Pressable
              style={styles.modalCloseButton}
              onPress={() =>
                setShowTestEditSelection(false)
              }
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </Pressable>

            <Text style={styles.modalTitle}>
              Edit Test
            </Text>

            <Text style={styles.modalSubtitle}>
              Choose a test to edit
            </Text>

            {courseTests.map((test) => (
              <Pressable
                key={test.id}
                style={styles.editItem}
                onPress={() => openEditForm(test)}
              >
                <View>
                  <Text style={styles.editItemTitle}>
                    {test.title}
                  </Text>

                  <Text style={styles.editItemType}>
                    Test
                  </Text>
                </View>

                <Text style={styles.editItemDate}>
                  {formatDisplayDate(test.dueDate)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

      <Modal
        visible={showAssignmentDeleteSelection}
        transparent
        animationType="none"
        onRequestClose={() =>
          setShowAssignmentDeleteSelection(false)
        }
      >
        <View style={styles.modalOverlay}>
          <View style={styles.selectionModalContent}>
            <Pressable
              style={styles.modalCloseButton}
              onPress={() =>
                setShowAssignmentDeleteSelection(false)
              }
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </Pressable>

            <Text style={styles.modalTitle}>
              Delete Assignment
            </Text>

            <Text style={styles.modalSubtitle}>
              Choose an assignment to delete
            </Text>

            {courseAssignments.map((assignment) => (
              <Pressable
                key={assignment.id}
                style={styles.deleteItem}
                onPress={() => {
                  setShowAssignmentDeleteSelection(false);
                  setDeletingAssignment(assignment);
                }}
              >
                <Text style={styles.deleteItemTitle}>
                  {assignment.title}
                </Text>

                <Text style={styles.deleteItemDate}>
                  {formatDisplayDate(assignment.dueDate)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

      <Modal
        visible={showTestDeleteSelection}
        transparent
        animationType="none"
        onRequestClose={() =>
          setShowTestDeleteSelection(false)
        }
      >
        <View style={styles.modalOverlay}>
          <View style={styles.selectionModalContent}>
            <Pressable
              style={styles.modalCloseButton}
              onPress={() =>
                setShowTestDeleteSelection(false)
              }
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </Pressable>

            <Text style={styles.modalTitle}>
              Delete Test
            </Text>

            <Text style={styles.modalSubtitle}>
              Choose a test to delete
            </Text>

            {courseTests.map((test) => (
              <Pressable
                key={test.id}
                style={styles.deleteItem}
                onPress={() => {
                  setShowTestDeleteSelection(false);
                  setDeletingAssignment(test);
                }}
              >
                <Text style={styles.deleteItemTitle}>
                  {test.title}
                </Text>

                <Text style={styles.deleteItemDate}>
                  {formatDisplayDate(test.dueDate)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

      <Modal
        visible={deletingAssignment !== null}
        transparent
        animationType="none"
        onRequestClose={cancelDelete}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModalContent}>
            <Text style={styles.confirmTitle}>
              Are you sure?
            </Text>

            <Text style={styles.confirmText}>
              Delete &quot;{deletingAssignment?.title}&quot;?
            </Text>

            <Pressable
              style={styles.deleteButton}
              onPress={confirmDelete}
            >
              <Text style={styles.deleteButtonText}>
                Delete
              </Text>
            </Pressable>

            <Pressable
              style={styles.cancelButton}
              onPress={cancelDelete}
            >
              <Text style={styles.cancelButtonText}>
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={editingAssignment !== null}
        transparent
        animationType="none"
        onRequestClose={exitEditForm}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.editFormContent}>
            <Pressable
              style={styles.modalCloseButton}
              onPress={exitEditForm}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </Pressable>

            <Text style={styles.modalTitle}>
              Edit {editType === 'assignment' ? 'Assignment' : 'Test'}
            </Text>

            <TextInput
              style={styles.input}
              placeholder={
                editType === 'assignment'
                  ? 'Assignment name'
                  : 'Test name'
              }
              value={editTitle}
              onChangeText={(text) => {
                setEditTitle(text);
                setEditErrors([]);
              }}
              placeholderTextColor="#999"
            />

            <Text style={styles.fieldLabel}>Type</Text>

            <View style={styles.typeContainer}>
              <Pressable
                style={[
                  styles.typeButton,
                  editType === 'assignment' &&
                    styles.typeButtonSelected,
                ]}
                onPress={() => setEditType('assignment')}
              >
                <Text style={styles.typeButtonText}>
                  Assignment
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.typeButton,
                  editType === 'test' &&
                    styles.typeButtonSelected,
                ]}
                onPress={() => setEditType('test')}
              >
                <Text style={styles.typeButtonText}>
                  Test
                </Text>
              </Pressable>
            </View>

            <Text style={styles.fieldLabel}>Course</Text>

            <View style={styles.courseList}>
              {courses.map((course) => (
                <Pressable
                  key={course.id}
                  style={[
                    styles.courseOption,
                    editCourseId === course.id &&
                      styles.courseOptionSelected,
                  ]}
                  onPress={() => setEditCourseId(course.id)}
                >
                  <Text style={styles.courseOptionCode}>
                    {course.code}
                  </Text>

                  <Text style={styles.courseOptionName}>
                    {course.name}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Date</Text>

            <Pressable
              style={styles.dateInput}
              onPress={() => setShowEditDatePicker(true)}
            >
              <Text style={styles.dateText}>
                {editDueDate || 'MM/DD/YYYY'}
              </Text>
            </Pressable>

            <Modal
              visible={showEditDatePicker}
              transparent
              animationType="fade"
              onRequestClose={() =>
                setShowEditDatePicker(false)
              }
            >
              <View style={styles.dateModalOverlay}>
                <View style={styles.dateModalContent}>
                  <Text style={styles.dateModalTitle}>
                    Select Date
                  </Text>

                  {Platform.OS === 'web' ? (
                    <input
                      type="date"
                      value={`${editDate.getFullYear()}-${String(editDate.getMonth() + 1).padStart(2, '0')}-${String(editDate.getDate()).padStart(2, '0')}`}
                      onChange={(event) => {
                        const [year, month, day] = event.target.value.split('-').map(Number);

                        if (year && month && day) {
                          setEditDate(new Date(year, month - 1, day));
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
                    value={editDate}
                    mode="date"
                    display="inline"
                    themeVariant="light"
                    accentColor="#D9A9C7"
                    onValueChange={(event, selectedDate) => {
                      if (selectedDate) {
                        setEditDate(selectedDate);
                      }
                    }}
                  />
                  )}

                  <Pressable
                    style={styles.dateDoneButton}
                    onPress={() => {
                      setEditDueDate(
                        formatCalendarDate(editDate)
                      );
                      setEditErrors([]);
                      setShowEditDatePicker(false);
                    }}
                  >
                    <Text style={styles.dateDoneButtonText}>
                      Done
                    </Text>
                  </Pressable>
                </View>
              </View>
            </Modal>

            <Pressable
              style={styles.saveButton}
              onPress={saveChanges}
            >
              <Text style={styles.saveButtonText}>
                Save Changes
              </Text>
            </Pressable>

            <Pressable
              style={styles.exitButton}
              onPress={exitEditForm}
            >
              <Text style={styles.exitButtonText}>
                Exit Without Saving
              </Text>
            </Pressable>

            {editErrors.map((error, index) => (
              <Text key={index} style={styles.formError}>
                {error}
              </Text>
            ))}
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
    marginBottom: 15,
  },

  courseCode: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },

  courseName: {
    fontSize: 16,
    color: '#555',
    marginTop: 5,
  },

  addButton: {
    backgroundColor: '#F2D7E9',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 25,
  },

  addButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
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

  sectionSettingsButton: {
    padding: 5,
  },

  settingsIcon: {
    fontSize: 20,
  },

  sectionSettingsMenu: {
    position: 'absolute',
    top: 38,
    right: 0,
    backgroundColor: 'white',
    borderRadius: 10,
    paddingVertical: 5,
    width: 100,
    zIndex: 20,
    elevation: 6,
  },

  settingsMenuItem: {
    paddingVertical: 10,
    paddingHorizontal: 15,
  },

  settingsMenuText: {
    fontSize: 16,
    color: '#333',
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

  assignmentCard: {
    backgroundColor: 'white',
    padding: 18,
    borderRadius: 16,
    marginBottom: 10,
  },

  assignmentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },

  assignmentDate: {
    color: '#555',
    marginTop: 5,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  selectionModalContent: {
    backgroundColor: 'white',
    width: '100%',
    maxHeight: '80%',
    borderRadius: 20,
    padding: 20,
  },

  editFormContent: {
    backgroundColor: 'white',
    width: '100%',
    maxHeight: '90%',
    borderRadius: 20,
    padding: 20,
  },

  confirmModalContent: {
    backgroundColor: 'white',
    width: '100%',
    borderRadius: 20,
    padding: 25,
  },

  modalCloseButton: {
    position: 'absolute',
    top: 12,
    right: 15,
    zIndex: 1,
    padding: 5,
  },

  modalCloseText: {
    fontSize: 20,
    fontWeight: 'bold',
  },

  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  modalSubtitle: {
    color: '#666',
    marginBottom: 15,
  },

  editItem: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  editItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },

  editItemType: {
    fontSize: 13,
    color: '#777',
    marginTop: 3,
  },

  editItemDate: {
    fontSize: 14,
    color: '#555',
  },

  deleteItem: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  deleteItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },

  deleteItemDate: {
    fontSize: 14,
    color: '#555',
  },

  confirmTitle: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },

  confirmText: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    marginBottom: 20,
  },

  deleteButton: {
    backgroundColor: '#E8A8B5',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
  },

  deleteButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },

  cancelButton: {
    backgroundColor: '#E5E5E5',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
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
    marginBottom: 8,
    color: '#333',
  },

  typeContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },

  typeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#DDD',
    alignItems: 'center',
  },

  typeButtonSelected: {
    backgroundColor: '#F2D7E9',
    borderColor: '#D9A9C7',
  },

  typeButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },

  courseList: {
    marginBottom: 15,
  },

  courseOption: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    marginBottom: 8,
    backgroundColor: 'white',
  },

  courseOptionSelected: {
    backgroundColor: '#F2D7E9',
    borderColor: '#D9A9C7',
  },

  courseOptionCode: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },

  courseOptionName: {
    fontSize: 14,
    marginTop: 2,
    color: '#555',
  },

  dateInput: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
    backgroundColor: 'white',
    height: 48,
    justifyContent: 'center',
  },

  dateText: {
    fontSize: 16,
    color: '#333',
  },

  dateModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  dateModalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    width: '100%',
  },

  dateModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },

  dateDoneButton: {
    backgroundColor: '#F2D7E9',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginTop: 10,
  },

  dateDoneButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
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

  formError: {
    color: '#C45A6A',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
});