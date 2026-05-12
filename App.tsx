import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from './frontend/src/context/AuthContext';

import HomeScreen from './frontend/src/presentation/screens/HomeScreen';
import LoginScreen from './frontend/src/presentation/screens/LoginScreen';
import SignUpScreen from './frontend/src/presentation/screens/SignUpScreen';
import Form from './frontend/src/presentation/screens/FormScreen';
import RecipeScreen from './frontend/src/presentation/screens/RecipeScreen';

const Stack = createNativeStackNavigator();

const App = () => {
  return (
  <AuthProvider>
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="HOME" component={HomeScreen} />
        <Stack.Screen name="LOGIN" component={LoginScreen} />
        <Stack.Screen name="SIGNUP" component={SignUpScreen} />
        <Stack.Screen name="FORM" component={Form} />
        <Stack.Screen name="RECIPE" component={RecipeScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  </AuthProvider>
  );
};

export default App;

