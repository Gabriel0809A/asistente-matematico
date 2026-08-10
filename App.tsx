import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { CalculatorScreen } from './src/screens/CalculatorScreen';
import { StepsScreen } from './src/screens/StepsScreen';
import { ExplanationScreen } from './src/screens/ExplanationScreen';
import { AIDownloadScreen } from './src/screens/AIDownloadScreen';
import { RootStackParamList } from './src/navigation/types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <Stack.Navigator 
          initialRouteName="Calculator"
          screenOptions={{
            headerStyle: {
              backgroundColor: '#FFFFFF',
            },
            headerTintColor: '#111827',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
            headerShadowVisible: false,
          }}
        >
          <Stack.Screen 
            name="Calculator" 
            component={CalculatorScreen} 
            options={{ headerShown: false }} 
          />
          <Stack.Screen 
            name="AIDownload" 
            component={AIDownloadScreen} 
            options={{ 
              title: 'Descargar IA',
              presentation: 'modal'
            }} 
          />
          <Stack.Screen 
            name="Steps" 
            component={StepsScreen} 
            options={{ title: 'Pasos de la solución' }} 
          />
          <Stack.Screen 
            name="Explanation" 
            component={ExplanationScreen} 
            options={{ title: 'Explicación detallada' }} 
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
