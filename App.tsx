import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from './frontend/src/context/AuthContext';

import HomeScreen from './frontend/src/presentation/screens/HomeScreen';
import LoginScreen from './frontend/src/presentation/screens/LoginScreen';
import SignUpScreen from './frontend/src/presentation/screens/SignUpScreen';
import Form from './frontend/src/presentation/screens/FormScreen';
import RecipeScreen from './frontend/src/presentation/screens/RecipeScreen';
import WeeklyMenuScreen from './frontend/src/presentation/screens/WeeklyMenuScreen';
import TabNavigator from './frontend/src/navigation/TabNavigator';

console.log('[MEDIFEAST] All imports resolved in App.tsx');

const Stack = createNativeStackNavigator();

console.log('[MEDIFEAST] Stack Navigator created');

const App = () => {
  console.log('[MEDIFEAST] App component rendering');
  return (
  <AuthProvider>
    <NavigationContainer>
      <Stack.Navigator id="root" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="HOME" component={HomeScreen} />
        <Stack.Screen name="LOGIN" component={LoginScreen} />
        <Stack.Screen name="SIGNUP" component={SignUpScreen} />
        <Stack.Screen name="FORM" component={Form} />
        <Stack.Screen name="RECIPE" component={RecipeScreen} />
        <Stack.Screen name="WEEKLY_MENU" component={WeeklyMenuScreen} />
        <Stack.Screen name="TABS" component={TabNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  </AuthProvider>
  );
};

console.log('[MEDIFEAST] App component defined');

export default App;
