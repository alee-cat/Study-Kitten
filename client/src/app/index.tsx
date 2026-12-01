import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiRequest } from '@/lib/api';
import { LinearGradient } from 'expo-linear-gradient';
import { useKitten } from '@/context/KittenContext';

type Course = {
  id: string;
  code: string;
  name: string;
};

type Assignment = {
  id: string;
  title: string;
  assignmentType: 'assignment' | 'test';
  course: string;
  courseId: string | null;
  dueDate: string;
  completionStatus: string;
};

export default function HomeScreen() {
  const { kitten, reactTo } = useKitten();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);

  const formatAssignment = (assignment: any): Assignment => ({
    id: assignment._id,
    title: assignment.title,
    assignmentType:
      assignment.assignmentType?.toLowerCase() === 'test'
        ? 'test'
        : 'assignment',
    course: assignment.course?.title || '',
    courseId: assignment.courseId || null,
    dueDate: assignment.dueDate || '',
    completionStatus: assignment.completionStatus || 'not_started',
  });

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

  const loadAssignments = async () => {
    try {
      const result = await apiRequest('/assignments');
      console.log('ASSIGNMENTS FROM DATABASE:', result);

      const loadedAssignments = result.map(formatAssignment);
      setAssignments(loadedAssignments);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const hasOverdue = loadedAssignments.some(
        (assignment: Assignment) => {
          if (!assignment.dueDate) return false;

          const dueDate = new Date(assignment.dueDate);
          dueDate.setHours(0, 0, 0, 0);

          return (
            dueDate.getTime() < today.getTime() &&
            assignment.completionStatus !== 'completed'
          );
        }
      );

      if (hasOverdue) {
        reactTo('overdue');
      }
    } catch (error) {
      console.log('LOAD ASSIGNMENTS ERROR:', error);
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
      console.log('COURSES FROM DATABASE:', loadedCourses);
    } catch (error) {
      console.log('LOAD COURSES ERROR:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadAssignments();
      loadCourses();
    }, [reactTo])
  );

  const groupedAssignments = courses
    .map((course) => ({
      course,
      items: assignments
        .filter((assignment) => assignment.courseId === course.id)
        .sort(
          (a, b) =>
            new Date(a.dueDate).getTime() -
            new Date(b.dueDate).getTime()
        ),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <LinearGradient
      colors={['#FBE0E9', '#FFF8F5', '#E5DDF7']}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View>
            <Text style={styles.title}>Study Kitten 🐱</Text>
            <Text style={styles.subtitle}>Let&apos;s get some work done!</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Assignments & Tests</Text>

            <Pressable
              style={styles.addButton}
              onPress={() => router.push('/assignments')}
            >
              <Text style={styles.addButtonText}>
                + Add Assignment or Test
              </Text>
            </Pressable>

            {groupedAssignments.map((group) => (
              <View style={styles.courseContainer} key={group.course.id}>
                <Text style={styles.courseContainerTitle}>
                  {group.course.code}
                </Text>

                <Text style={styles.courseContainerName}>
                  {group.course.name}
                </Text>

                {group.items.some(
                  (item) => item.assignmentType === 'assignment'
                ) && (
                  <View style={styles.assignmentGroup}>
                    <Text style={styles.assignmentGroupTitle}>
                      Assignments
                    </Text>

                    {group.items
                      .filter(
                        (item) => item.assignmentType === 'assignment'
                      )
                      .map((item) => (
                        <View
                          style={styles.assignmentCard}
                          key={item.id}
                        >
                          <Text style={styles.assignmentTitle}>
                            {item.title}
                          </Text>

                          <Text style={styles.assignmentDueDate}>
                            Due: {formatDisplayDate(item.dueDate)}
                          </Text>
                        </View>
                      ))}
                  </View>
                )}

                {group.items.some(
                  (item) => item.assignmentType === 'test'
                ) && (
                  <View style={styles.assignmentGroup}>
                    <Text style={styles.assignmentGroupTitle}>
                      Tests
                    </Text>

                    {group.items
                      .filter(
                        (item) => item.assignmentType === 'test'
                      )
                      .map((item) => (
                        <View
                          style={styles.assignmentCard}
                          key={item.id}
                        >
                          <Text style={styles.assignmentTitle}>
                            {item.title}
                          </Text>

                          <Text style={styles.assignmentDueDate}>
                            Due: {formatDisplayDate(item.dueDate)}
                          </Text>
                        </View>
                      ))}
                  </View>
                )}
              </View>
            ))}
          </View>

          <View style={styles.kittenSection}>
            <Text style={styles.kitten}>{kitten.emoji}</Text>

            <Text>{kitten.message}</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: 'transparent',
  },

  title: {
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 10,
  },

  subtitle: {
    fontSize: 16,
    marginTop: 5,
  },

  section: {
    marginTop: 35,
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  courseContainer: {
    backgroundColor: 'white',
    padding: 18,
    borderRadius: 16,
    marginBottom: 12,
  },

  courseContainerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },

  courseContainerName: {
    color: '#555',
    marginTop: 3,
    marginBottom: 12,
  },

  assignmentGroup: {
    marginTop: 8,
  },

  assignmentGroupTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },

  assignmentCard: {
    backgroundColor: '#FFF7FC',
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#F2D7E9',
  },

  assignmentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },

  assignmentDueDate: {
    color: '#555',
    marginTop: 4,
  },

  kittenSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 25,
  },

  kitten: {
    fontSize: 80,
    marginBottom: 10,
  },

  addButton: {
    backgroundColor: '#F2D7E9',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
  },

  addButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },

  scrollContent: {
    paddingBottom: 40,
  },
});