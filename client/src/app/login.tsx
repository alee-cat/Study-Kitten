import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.kitten}>🐱</Text>
        <Text style={styles.title}>Study Kitten</Text>
        <Text style={styles.subtitle}>Welcome back!</Text>
      </View>

      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <Pressable
          style={styles.loginButton}
          onPress={async () => {
            console.log('LOGIN BUTTON PRESSED');

            try {
              const result = await apiRequest('/auth/login', {
                method: 'POST',
                body: JSON.stringify({
                  email,
                  password,
                }),
              });

              await login(
                result.accessToken,
                result.refreshToken
              );

              console.log('LOGIN SUCCESS');
            } catch (error) {
              console.log('LOGIN ERROR:', error);
            }
          }}
        >
          <Text style={styles.loginButtonText}>Log In</Text>
        </Pressable>
        <Pressable
          style={styles.backButton}
          onPress={() => router.replace('/welcome')}
        >
          <Text style={styles.backButtonText}>Back</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#FFF7FC',
    justifyContent: 'center',
  },

  header: {
    alignItems: 'center',
    marginBottom: 30,
  },

  kitten: {
    fontSize: 70,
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

  form: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
  },

  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },

  loginButton: {
    backgroundColor: '#F2D7E9',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },

  backButton: {
    alignItems: 'center',
    marginTop: 15,
  },
  backButtonText: {
    fontSize: 14,
    color: '#777',
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});