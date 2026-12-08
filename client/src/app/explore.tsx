import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiRequest } from '@/lib/api';
import { useKitten } from '@/context/KittenContext';

type Course = {
  id: string;
  code: string;
  name: string;
};

export default function CoursesScreen() {
  const { kitten, reactTo } = useKitten();
  const [courses, setCourses] = useState<Course[]>([]);
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [newCourseCode, setNewCourseCode] = useState('');
  const [newCourseName, setNewCourseName] = useState('');
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [showCourseSettings, setShowCourseSettings] = useState(false);
  const [showEditCourses, setShowEditCourses] = useState(false);
  const [showDeleteCourses, setShowDeleteCourses] = useState(false);
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);
  const [showDeleteCourseConfirmation, setShowDeleteCourseConfirmation] = useState(false);

  async function loadCourses() {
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
  }

  useFocusEffect(
    useCallback(() => {
      loadCourses();
    }, [])
  );

  const openNewCourse = () => {
    setEditingCourseId(null);
    setNewCourseCode('');
    setNewCourseName('');
    setShowAddCourse(true);
  };

  const openEditCourse = (course: Course) => {
    setEditingCourseId(course.id);
    setNewCourseCode(course.code);
    setNewCourseName(course.name);
    setShowEditCourses(false);
    setShowAddCourse(true);
  };

  const exitCourseForm = () => {
    setEditingCourseId(null);
    setNewCourseCode('');
    setNewCourseName('');
    setShowAddCourse(false);
  };

  const saveCourse = async () => {
    if (!newCourseCode.trim() || !newCourseName.trim()) {
      return;
    }

    try {
      if (editingCourseId !== null) {
        const updated = await apiRequest(`/courses/${editingCourseId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            title: newCourseCode.trim(),
            professor: newCourseName.trim(),
          }),
        });

        setCourses(
          courses.map((course) =>
            course.id === editingCourseId
              ? {
                  id: updated._id,
                  code: updated.title,
                  name: updated.professor || '',
                }
              : course
          )
        );
      } else {
        const created = await apiRequest('/courses', {
          method: 'POST',
          body: JSON.stringify({
            title: newCourseCode.trim(),
            professor: newCourseName.trim(),
          }),
        });

        setCourses([
          ...courses,
          {
            id: created._id,
            code: created.title,
            name: created.professor || '',
          },
        ]);

        reactTo('courseAdded');
      }

      exitCourseForm();
    } catch (error) {
      console.log('SAVE COURSE ERROR:', error);
    }
  };

  const deleteSelectedCourses = async () => {
    try {
      for (const courseId of selectedCourseIds) {
        await apiRequest(`/courses/${courseId}`, {
          method: 'DELETE',
        });
      }

      setCourses(
        courses.filter(
          (course) => !selectedCourseIds.includes(course.id)
        )
      );

      setSelectedCourseIds([]);
      setShowDeleteCourseConfirmation(false);
    } catch (error) {
      console.log('DELETE COURSE ERROR:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View>
          <Text style={styles.title}>Study Kitten 🐱</Text>

          <Text style={styles.subtitle}>
            Keep all your classes in one place.
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.courseHeader}>
            <Text style={styles.sectionTitle}>Courses</Text>

            <Pressable
              style={styles.settingsButton}
              onPress={() =>
                setShowCourseSettings(!showCourseSettings)
              }
            >
              <Text style={styles.settingsIcon}>⚙️</Text>
            </Pressable>

            {showCourseSettings && (
              <View style={styles.settingsMenu}>
                <Pressable
                  style={styles.settingsMenuItem}
                  onPress={() => {
                    setShowCourseSettings(false);
                    setShowEditCourses(true);
                  }}
                >
                  <Text style={styles.settingsMenuText}>
                    Edit
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.settingsMenuItem}
                  onPress={() => {
                    setShowCourseSettings(false);
                    setSelectedCourseIds([]);
                    setShowDeleteCourses(true);
                  }}
                >
                  <Text style={styles.settingsMenuText}>
                    Delete
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>

        <Pressable
          style={styles.addButton}
          onPress={openNewCourse}
        >
          <Text style={styles.addButtonText}>+ Add Course</Text>
        </Pressable>

        {courses.map((course) => (
          <Pressable
            style={styles.courseCard}
            key={course.id}
            onPress={() =>
              router.push({
                pathname: '/course-details',
                params: {
                  courseId: course.id,
                  courseCode: course.code,
                  courseName: course.name,
                },
              })
            }
          >
            <Text style={styles.courseName}>{course.code}</Text>
            <Text>{course.name}</Text>
          </Pressable>
        ))}

        <View style={styles.kittenSection}>
          <Text style={styles.kitten}>{kitten.emoji}</Text>
          <Text style={styles.kittenMessage}>
            {kitten.message}
          </Text>
        </View>
      </ScrollView>

      <Modal
        visible={showAddCourse}
        transparent
        animationType="none"
        onRequestClose={exitCourseForm}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.formModalContent}>
            <Pressable
              style={styles.modalCloseButton}
              onPress={exitCourseForm}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </Pressable>

            <Text style={styles.formTitle}>
              {editingCourseId !== null
                ? 'Edit Course'
                : 'New Course'}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Course code"
              value={newCourseCode}
              onChangeText={setNewCourseCode}
              placeholderTextColor="#999"
            />

            <TextInput
              style={styles.input}
              placeholder="Course name"
              value={newCourseName}
              onChangeText={setNewCourseName}
              placeholderTextColor="#999"
            />

            <Pressable
              style={styles.saveButton}
              onPress={saveCourse}
            >
              <Text style={styles.saveButtonText}>
                {editingCourseId !== null
                  ? 'Save Changes'
                  : 'Save Course'}
              </Text>
            </Pressable>

            <Pressable
              style={styles.exitButton}
              onPress={exitCourseForm}
            >
              <Text style={styles.exitButtonText}>
                Exit Without Saving
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showEditCourses}
        transparent
        animationType="none"
        onRequestClose={() => setShowEditCourses(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Pressable
              style={styles.modalCloseButton}
              onPress={() => setShowEditCourses(false)}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </Pressable>

            <Text style={styles.modalTitle}>Edit Course</Text>

            <Text style={styles.modalSubtitle}>
              Choose a course to edit
            </Text>

            {courses.map((course) => (
              <Pressable
                key={course.id}
                style={styles.courseSelectItem}
                onPress={() => openEditCourse(course)}
              >
                <Text style={styles.courseSelectCode}>
                  {course.code}
                </Text>

                <Text style={styles.courseSelectName}>
                  {course.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDeleteCourses}
        transparent
        animationType="none"
        onRequestClose={() => setShowDeleteCourses(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Pressable
              style={styles.modalCloseButton}
              onPress={() => setShowDeleteCourses(false)}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </Pressable>

            <Text style={styles.modalTitle}>
              Delete Courses
            </Text>

            <Text style={styles.modalSubtitle}>
              Choose the courses you want to delete
            </Text>

            {courses.map((course) => (
              <Pressable
                key={course.id}
                style={styles.courseSelectItem}
                onPress={() => {
                  setSelectedCourseIds((current) =>
                    current.includes(course.id)
                      ? current.filter(
                          (id) => id !== course.id
                        )
                      : [...current, course.id]
                  );
                }}
              >
                <Text style={styles.courseSelectCode}>
                  {course.code}
                </Text>

                <Text style={styles.courseSelectName}>
                  {course.name}
                </Text>

                <View
                  style={[
                    styles.deleteBubble,
                    selectedCourseIds.includes(course.id) &&
                      styles.deleteBubbleSelected,
                  ]}
                />
              </Pressable>
            ))}

            <Pressable
              style={[
                styles.deleteSelectedButton,
                selectedCourseIds.length === 0 &&
                  styles.deleteSelectedButtonDisabled,
              ]}
              disabled={selectedCourseIds.length === 0}
              onPress={() => {
                setShowDeleteCourses(false);
                setShowDeleteCourseConfirmation(true);
              }}
            >
              <Text style={styles.deleteSelectedButtonText}>
                Delete
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDeleteCourseConfirmation}
        transparent
        animationType="none"
        onRequestClose={() =>
          setShowDeleteCourseConfirmation(false)
        }
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Pressable
              style={styles.modalCloseButton}
              onPress={() =>
                setShowDeleteCourseConfirmation(false)
              }
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </Pressable>

            <Text style={styles.modalTitle}>Are you sure?</Text>

            <Text style={styles.modalSubtitle}>
              Deleting a course will also remove its assignments,
              tests, plans, and tasks.
            </Text>

            {courses
              .filter((course) =>
                selectedCourseIds.includes(course.id)
              )
              .map((course) => (
                <Text
                  key={course.id}
                  style={styles.confirmCourseName}
                >
                  • {course.code} — {course.name}
                </Text>
              ))}

            <Pressable
              style={styles.confirmDeleteButton}
              onPress={deleteSelectedCourses}
            >
              <Text style={styles.deleteSelectedButtonText}>
                Yes, Delete
              </Text>
            </Pressable>

            <Pressable
              style={styles.cancelButton}
              onPress={() =>
                setShowDeleteCourseConfirmation(false)
              }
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

  title: {
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 10,
  },

  subtitle: {
    fontSize: 16,
    marginTop: 5,
    marginBottom: 25,
  },

  addButton: {
    backgroundColor: '#F2D7E9',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },

  addButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },

  courseCard: {
    backgroundColor: 'white',
    padding: 18,
    borderRadius: 16,
    marginBottom: 12,
  },

  courseName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },

  kittenSection: {
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 15,
  },

  kitten: {
    fontSize: 80,
    marginBottom: 10,
  },

  kittenMessage: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },

  scrollContent: {
    paddingBottom: 40,
  },

  courseHeader: {
    position: 'relative',
    zIndex: 100,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  settingsButton: {
    padding: 6,
  },

  settingsIcon: {
    fontSize: 22,
  },

  settingsMenu: {
    position: 'absolute',
    top: 45,
    right: 10,
    backgroundColor: 'white',
    borderRadius: 10,
    paddingVertical: 5,
    width: 100,
    zIndex: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  settingsMenuItem: {
    paddingVertical: 10,
    paddingHorizontal: 15,
  },

  settingsMenuText: {
    fontSize: 16,
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  section: {
    marginTop: 10,
  },

  formModalContent: {
    backgroundColor: 'white',
    width: '100%',
    borderRadius: 20,
    padding: 20,
  },

  modalContent: {
    backgroundColor: 'white',
    width: '100%',
    borderRadius: 20,
    padding: 20,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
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

  formTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  modalSubtitle: {
    marginBottom: 15,
    color: '#666',
  },

  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    color: '#333',
  },

  saveButton: {
    backgroundColor: '#F2D7E9',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },

  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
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

  courseSelectItem: {
    padding: 15,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    marginBottom: 10,
  },

  courseSelectCode: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },

  courseSelectName: {
    fontSize: 14,
  },

  deleteBubble: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#999',
    position: 'absolute',
    right: 15,
    top: 15,
  },

  deleteBubbleSelected: {
    backgroundColor: '#999',
  },

  deleteSelectedButton: {
    marginTop: 10,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#ff6b6b',
    alignItems: 'center',
  },

  deleteSelectedButtonDisabled: {
    opacity: 0.4,
  },

  deleteSelectedButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },

  confirmCourseName: {
    fontSize: 16,
    marginBottom: 8,
  },

  confirmDeleteButton: {
    marginTop: 15,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#ff6b6b',
    alignItems: 'center',
  },

  cancelButton: {
    marginTop: 10,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#E5E5E5',
    alignItems: 'center',
  },

  cancelButtonText: {
    color: '#555',
    fontWeight: '600',
    fontSize: 16,
  },
});