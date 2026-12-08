import { DarkTheme, DefaultTheme, ThemeProvider, usePathname, router, Slot } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { KittenProvider } from '@/context/KittenContext';

SplashScreen.preventAutoHideAsync();

function AppContent() {
  const { loggedIn } = useAuth();
  const pathname = usePathname();

  useEffect(() => {
    if (!loggedIn && pathname !== '/login') {
      router.replace('/login');
    }

    if (loggedIn && pathname === '/login') {
      router.replace('/explore');
    }
  }, [loggedIn, pathname]);

  if (!loggedIn) {
    if (pathname === '/login') {
      return <Slot />;
    }

    return null;
  }

  if (pathname === '/login') {
    return null;
  }

  if (
    pathname === '/course-details' ||
    pathname === '/assignments' ||
    pathname === '/assignment-details' ||
    pathname === '/study-plan-details' ||
    pathname === '/milestone-details'
  ) {
    return <Slot />;
  }

  return <AppTabs />;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <KittenProvider>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <AnimatedSplashOverlay />
          <AppContent />
        </ThemeProvider>
      </KittenProvider>
    </AuthProvider>
  );
}