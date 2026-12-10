import { Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { apiRequest } from '@/lib/api';
import { useKitten } from '@/context/KittenContext';

type Course = {
  id: string;
  code: string;
  name: string;
};

export default function AssignmentsScreen() {
  const { reactTo } = useKitten();

  const {
    courseId: passedCourseId,
    courseCode,
    courseName,
  } = useLocalSearchParams<{
    courseId?: string;
    courseCode?: string;
    courseName?: string;
  }>();

  const [selectedType, setSelectedType] = useState<'assignment' | 'test'>(
    'assignment'
  );

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    let active = true;

    const loadCourses = async () => {
      try {
        const result = await apiRequest('/courses');
        const loadedCourses = result.map((course: any) => ({
          id: course._id,
          code: course.title,
          name: course.professor || '',
        }));
        if (active) setCourses(loadedCourses);
      } catch (error) {
        console.log('LOAD COURSES ERROR:', error);
      }
    };

    loadCourses();

    return () => {
      active = false;
    };
  }, []);

  const formatDate = (date: Date) => {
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

    return new Date();
  };

  const isPastDate = (dateString: string) => {
    if (!dateString) return false;

    const selectedDate = parseDate(dateString);
    selectedDate.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return selectedDate < today;
  };

  const returnToCourse = () => {
    if (passedCourseId) {
      router.replace({
        pathname: '/course-details',
        params: {
          courseId: passedCourseId,
          courseCode: courseCode || '',
          courseName: courseName || '',
        },
      });
    } else {
      router.replace('/explore');
    }
  };

  const saveAssignment = async () => {
    const newErrors: string[] = [];

    if (!title.trim()) {
      newErrors.push(
        `A field is missing: ${
          selectedType === 'assignment'
            ? 'Assignment Name'
            : 'Test Name'
        }`
      );
    }

    if (!selectedCourseId) {
      newErrors.push('A field is missing: Course');
    }

    if (!dueDate) {
      newErrors.push('A field is missing: Due Date');
    }

    if (dueDate && isPastDate(dueDate)) {
      newErrors.push('Due Date cannot be in the past.');
    }

    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await apiRequest('/assignments', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          assignmentType: selectedType,
          courseId: selectedCourseId,
          dueDate: parseDate(dueDate),
          completionStatus: 'not_started',
          priority: 'medium',
        }),
      });

      reactTo('assignmentAdded');
      console.log('KITTEN REACTION: assignmentAdded');

      returnToCourse();
    } catch (error) {
      console.log('CREATE ASSIGNMENT ERROR:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Assignments & Tests</Text>

        {passedCourseId && (
          <Text style={styles.courseSubtitle}>
            Adding coursework from {courseCode}
          </Text>
        )}
      </View>

      <View style={styles.typeContainer}>
        <Pressable
          style={[
            styles.typeButton,
            selectedType === 'assignment' && styles.typeButtonSelected,
          ]}
          onPress={() => {
            setSelectedType('assignment');
            setErrors([]);
          }}
        >
          <Text style={styles.typeButtonText}>Assignment</Text>
        </Pressable>

        <Pressable
          style={[
            styles.typeButton,
            selectedType === 'test' && styles.typeButtonSelected,
          ]}
          onPress={() => {
            setSelectedType('test');
            setErrors([]);
          }}
        >
          <Text style={styles.typeButtonText}>Test</Text>
        </Pressable>
      </View>

      <View style={styles.form}>
        <Text style={styles.formTitle}>
          New {selectedType === 'assignment' ? 'Assignment' : 'Test'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder={
            selectedType === 'assignment'
              ? 'Assignment name'
              : 'Test name'
          }
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            setErrors([]);
          }}
          placeholderTextColor="#999"
        />

        <Text style={styles.fieldLabel}>Course</Text>

        {courses.map((course) => (
          <Pressable
            key={course.id}
            style={[
              styles.courseOption,
              selectedCourseId === course.id &&
                styles.courseOptionSelected,
            ]}
            onPress={() => {
              setSelectedCourseId(course.id);
              setErrors([]);
            }}
          >
            <Text style={styles.courseOptionCode}>
              {course.code}
            </Text>

            <Text style={styles.courseOptionName}>
              {course.name}
            </Text>
          </Pressable>
        ))}

        <Text style={styles.fieldLabel}>Due Date</Text>

        <Pressable
          style={styles.dateInput}
          onPress={() => {
            if (dueDate) {
              setDate(parseDate(dueDate));
            } else {
              setDate(new Date());
            }

            setShowDatePicker(true);
          }}
        >
          <Text
            style={
              dueDate
                ? styles.dateText
                : styles.datePlaceholder
            }
          >
            {dueDate || 'MM/DD/YYYY'}
          </Text>
        </Pressable>

        <Modal
          visible={showDatePicker}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDatePicker(false)}
        >
          <View style={styles.dateModalOverlay}>
            <View style={styles.dateModalContent}>
              <Text style={styles.dateModalTitle}>
                Select Due Date
              </Text>

              {Platform.OS === 'web' ? (
                <input
                  type="date"
                  value={`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`}
                  onChange={(event) => {
                    const [year, month, day] = event.target.value.split('-').map(Number);

                    if (year && month && day) {
                      setDate(new Date(year, month - 1, day));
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
                value={date}
                mode="date"
                display="inline"
                themeVariant="light"
                accentColor="#D9A9C7"
                onValueChange={(event, selectedDate) => {
                  if (selectedDate) {
                    setDate(selectedDate);
                  }
                }}
              />
              )}

              <Pressable
                style={styles.dateDoneButton}
                onPress={() => {
                  setDueDate(formatDate(date));
                  setErrors([]);
                  setShowDatePicker(false);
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
          onPress={saveAssignment}
        >
          <Text style={styles.saveButtonText}>
            Save {selectedType === 'assignment' ? 'Assignment' : 'Test'}
          </Text>
        </Pressable>

        <Pressable
          style={styles.exitButton}
          onPress={returnToCourse}
        >
          <Text style={styles.exitButtonText}>
            Exit Without Saving
          </Text>
        </Pressable>

        {errors.map((error, index) => (
          <Text key={index} style={styles.formError}>
            {error}
          </Text>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#FFF7FC',
  },

  header: {
    marginTop: 10,
    marginBottom: 25,
  },

  title: {
    fontSize: 30,
    fontWeight: 'bold',
  },

  courseSubtitle: {
    fontSize: 16,
    color: '#555',
    marginTop: 5,
  },

  typeContainer: {
    flexDirection: 'row',
    gap: 10,
  },

  typeButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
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
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },

  form: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 16,
    marginTop: 20,
  },

  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    padding: 12,
    marginBottom: 18,
    color: '#333',
    backgroundColor: 'white',
  },

  fieldLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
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
    marginBottom: 18,
    backgroundColor: 'white',
    height: 48,
    justifyContent: 'center',
  },

  dateText: {
    fontSize: 16,
    color: '#333',
  },

  datePlaceholder: {
    fontSize: 16,
    color: '#999',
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