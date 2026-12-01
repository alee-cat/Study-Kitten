import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useKitten } from '@/context/KittenContext';

const INITIAL_TIME = 25 * 60;

export default function TimerScreen() {
  const { kitten, reactTo } = useKitten();
  const [seconds, setSeconds] = useState(INITIAL_TIME);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;

    const interval = setInterval(() => {
      setSeconds((current) => Math.max(current - 1, 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [running]);

  useEffect(() => {
    if (seconds === 0 && running) {
      setRunning(false);
      reactTo('sessionCompleted');
    }
  }, [seconds, running, reactTo]);

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(
    remainingSeconds
  ).padStart(2, '0')}`;

  const toggleTimer = () => {
    if (seconds === 0) return;

    if (running) {
      setRunning(false);
      reactTo('timerPaused');
    } else {
      setRunning(true);
      reactTo('timerStarted');
    }
  };

  const resetTimer = () => {
    setRunning(false);
    setSeconds(INITIAL_TIME);
    reactTo('idle');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Study Kitten 🐱</Text>

        <Text style={styles.subtitle}>
          Focus with your study kitten!
        </Text>

        <View style={styles.timerCard}>
          <Text style={styles.timerLabel}>Focus Time</Text>

          <Text style={styles.timer}>
            {formattedTime}
          </Text>

          <View style={styles.buttonRow}>
            <Pressable
              style={styles.primaryButton}
              onPress={toggleTimer}
            >
              <Text style={styles.primaryButtonText}>
                {running ? 'Pause' : 'Start'}
              </Text>
            </Pressable>

            <Pressable
              style={styles.secondaryButton}
              onPress={resetTimer}
            >
              <Text style={styles.secondaryButtonText}>
                Reset
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.kittenSection}>
          <Text style={styles.kitten}>{kitten.emoji}</Text>
          <Text>{kitten.message}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF7FC',
    padding: 24,
  },

  content: {
    flex: 1,
    alignItems: 'center',
  },

  title: {
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 10,
  },

  subtitle: {
    fontSize: 16,
    marginTop: 5,
    marginBottom: 30,
    color: '#555',
  },

  timerCard: {
    width: '100%',
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
  },

  timerLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#8C5A7A',
    marginBottom: 15,
  },

  timer: {
    fontSize: 58,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 25,
  },

  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },

  primaryButton: {
    backgroundColor: '#F2D7E9',
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 12,
  },

  primaryButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },

  secondaryButton: {
    backgroundColor: '#E5E5E5',
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 12,
  },

  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#555',
  },

  kittenSection: {
    alignItems: 'center',
    marginTop: 25,
  },

  kitten: {
    fontSize: 80,
    marginBottom: 10,
  },
});