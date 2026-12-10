import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';

export default function AccountScreen() {
  const { logout } = useAuth();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.kitten}>🐱</Text>
        <Text style={styles.title}>Study Kitten</Text>
      </View>

      <View style={styles.accountSection}>
        <Text style={styles.sectionTitle}>Account</Text>

        <View style={styles.accountCard}>
          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>Your account email</Text>
        </View>

        <View style={styles.accountCard}>
          <Text style={styles.label}>Account Details</Text>
          <Text style={styles.value}>Study Kitten account</Text>
        </View>
      </View>

      <Pressable
        style={styles.logoutButton}
        onPress={async () => {
          await logout();
        }}
      >
        <Text style={styles.logoutText}>Log Out</Text>
      </Pressable>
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
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 35,
  },

  kitten: {
    fontSize: 60,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 8,
  },

  accountSection: {
    flex: 1,
  },

  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  accountCard: {
    backgroundColor: 'white',
    padding: 18,
    borderRadius: 16,
    marginBottom: 12,
  },

  label: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  value: {
    fontSize: 16,
  },

  logoutButton: {
    backgroundColor: '#FADADD',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },

  logoutText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});