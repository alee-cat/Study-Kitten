import { useCallback, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { apiRequest } from '@/lib/api';

type CalendarItem = {
  id: string;
  title: string;
  dueDate: string;
  type: 'assignment' | 'test' | 'milestone';
};

export default function CalendarScreen() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [items, setItems] = useState<CalendarItem[]>([]);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [showDayDetails, setShowDayDetails] = useState(false);

  const month = currentDate.getMonth();
  const year = currentDate.getFullYear();

  const monthName = currentDate.toLocaleString('default', {
    month: 'long',
  });

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const days = [];

  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    days.push(day);
  }

  const loadCalendarItems = async () => {
    try {
      const assignments = await apiRequest('/assignments');
      const milestones = await apiRequest('/milestones');

      const assignmentItems = assignments.map((assignment: any) => ({
        id: assignment._id,
        title: assignment.title,
        dueDate: assignment.dueDate,
        type:
          assignment.assignmentType?.toLowerCase() === 'test'
            ? 'test'
            : 'assignment',
      }));

      const milestoneItems = milestones.map((milestone: any) => ({
        id: milestone._id,
        title: milestone.title,
        dueDate: milestone.dueDate,
        type: 'milestone',
      }));

      setItems([...assignmentItems, ...milestoneItems]);
    } catch (error) {
      console.log('LOAD CALENDAR ITEMS ERROR:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadCalendarItems();
    }, [])
  );

  const getItemsForDay = (day: number) => {
    return items.filter((item) => {
      const date = new Date(item.dueDate);

      return (
        date.getFullYear() === year &&
        date.getMonth() === month &&
        date.getDate() === day
      );
    });
  };

  const openDayDetails = (day: number) => {
    setSelectedDay(day);
    setShowDayDetails(true);
  };

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const selectedItems =
    selectedDay !== null ? getItemsForDay(selectedDay) : [];

  const selectedDateText =
    selectedDay !== null
      ? `${monthName} ${selectedDay}, ${year}`
      : '';

  const assignments = selectedItems.filter(
    (item) => item.type === 'assignment'
  );

  const tests = selectedItems.filter(
    (item) => item.type === 'test'
  );

  const milestones = selectedItems.filter(
    (item) => item.type === 'milestone'
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Calendar</Text>

      <View style={styles.calendar}>
        <View style={styles.monthHeader}>
          <Pressable onPress={goToPreviousMonth}>
            <Text style={styles.arrow}>‹</Text>
          </Pressable>

          <Text style={styles.monthTitle}>
            {monthName} {year}
          </Text>

          <Pressable onPress={goToNextMonth}>
            <Text style={styles.arrow}>›</Text>
          </Pressable>
        </View>

        <View style={styles.weekHeader}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(
            (day) => (
              <Text key={day} style={styles.weekDay}>
                {day}
              </Text>
            )
          )}
        </View>

        <View style={styles.daysGrid}>
          {days.map((day, index) => {
            const dayItems = day ? getItemsForDay(day) : [];

            return (
              <Pressable
                key={index}
                style={styles.dayCell}
                onPress={() => {
                  if (day && getItemsForDay(day).length > 0) {
                    openDayDetails(day);
                  }
                }}
              >
                {day && (
                  <>
                    <Text style={styles.dayNumber}>{day}</Text>

                    <View style={styles.dots}>
                      {dayItems.some(
                        (item) => item.type === 'assignment'
                      ) && (
                        <View
                          style={[
                            styles.dot,
                            styles.assignmentDot,
                          ]}
                        />
                      )}

                      {dayItems.some(
                        (item) => item.type === 'test'
                      ) && (
                        <View
                          style={[styles.dot, styles.testDot]}
                        />
                      )}

                      {dayItems.some(
                        (item) => item.type === 'milestone'
                      ) && (
                        <View
                          style={[
                            styles.dot,
                            styles.milestoneDot,
                          ]}
                        />
                      )}
                    </View>
                  </>
                )}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View
            style={[styles.legendDot, styles.assignmentDot]}
          />
          <Text style={styles.legendText}>Assignment</Text>
        </View>

        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.testDot]} />
          <Text style={styles.legendText}>Test</Text>
        </View>

        <View style={styles.legendItem}>
          <View
            style={[styles.legendDot, styles.milestoneDot]}
          />
          <Text style={styles.legendText}>Milestone</Text>
        </View>
      </View>

      <Modal
        visible={showDayDetails}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDayDetails(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.detailsContainer}>
            <Text style={styles.detailsTitle}>
              {selectedDateText}
            </Text>

            {assignments.length > 0 && (
              <View style={styles.detailsSection}>
                <View style={styles.sectionHeader}>
                  <View
                    style={[
                      styles.legendDot,
                      styles.assignmentDot,
                    ]}
                  />
                  <Text style={styles.sectionTitle}>
                    Assignments
                  </Text>
                </View>

                {assignments.map((item) => (
                  <Text
                    key={item.id}
                    style={styles.itemText}
                  >
                    {item.title}
                  </Text>
                ))}
              </View>
            )}

            {tests.length > 0 && (
              <View style={styles.detailsSection}>
                <View style={styles.sectionHeader}>
                  <View
                    style={[
                      styles.legendDot,
                      styles.testDot,
                    ]}
                  />
                  <Text style={styles.sectionTitle}>
                    Tests
                  </Text>
                </View>

                {tests.map((item) => (
                  <Text
                    key={item.id}
                    style={styles.itemText}
                  >
                    {item.title}
                  </Text>
                ))}
              </View>
            )}

            {milestones.length > 0 && (
              <View style={styles.detailsSection}>
                <View style={styles.sectionHeader}>
                  <View
                    style={[
                      styles.legendDot,
                      styles.milestoneDot,
                    ]}
                  />
                  <Text style={styles.sectionTitle}>
                    Milestones
                  </Text>
                </View>

                {milestones.map((item) => (
                  <Text
                    key={item.id}
                    style={styles.itemText}
                  >
                    {item.title}
                  </Text>
                ))}
              </View>
            )}

            <Pressable
              style={styles.closeButton}
              onPress={() => setShowDayDetails(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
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
    marginBottom: 25,
  },

  calendar: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 15,
  },

  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  monthTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },

  arrow: {
    fontSize: 32,
    color: '#555',
    paddingHorizontal: 10,
  },

  weekHeader: {
    flexDirection: 'row',
    marginBottom: 10,
  },

  weekDay: {
    width: '14.285%',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: 'bold',
    color: '#777',
  },

  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  dayCell: {
    width: '14.285%',
    height: 58,
    alignItems: 'center',
    paddingTop: 6,
  },

  dayNumber: {
    fontSize: 15,
    color: '#333',
  },

  dots: {
    flexDirection: 'row',
    marginTop: 5,
    gap: 3,
  },

  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },

  assignmentDot: {
    backgroundColor: '#8DB8E8',
  },

  testDot: {
    backgroundColor: '#E8899B',
  },

  milestoneDot: {
    backgroundColor: '#8FC7A3',
  },

  legend: {
    marginTop: 20,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 15,
  },

  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },

  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginRight: 8,
  },

  legendText: {
    fontSize: 14,
    color: '#555',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  detailsContainer: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    width: '100%',
    maxHeight: '75%',
  },

  detailsTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },

  detailsSection: {
    marginBottom: 18,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },

  itemText: {
    fontSize: 15,
    color: '#555',
    marginLeft: 17,
    marginBottom: 6,
  },

  emptyText: {
    textAlign: 'center',
    fontSize: 15,
    color: '#777',
    marginVertical: 20,
  },

  closeButton: {
    backgroundColor: '#E5E5E5',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 5,
  },

  closeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#555',
  },
});