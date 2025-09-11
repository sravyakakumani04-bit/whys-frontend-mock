
// App.tsx
import React from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import RootNavigator from './src/navigation/RootNavigator';   // 👈 use Root, not App
import { AuthProvider } from './src/state/AuthContext';
import { colors } from './src/theme/colors'; // or './src/theme' if you re-export


export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NavigationContainer>
          <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
          <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, paddingLeft: 5, paddingRight: 5 }}>
            <RootNavigator /> {/* 👈 Root decides Splash → Auth/App. AppNavigator is nested inside Root */}
          </SafeAreaView>
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
