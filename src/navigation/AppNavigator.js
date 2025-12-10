// src/navigation/AppNavigator.js
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../screens/HomeScreen';
import CurtainsScreen from '../screens/CurtainsScreen';
import AddCurtainScreen from '../screens/AddCurtainScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Curtains" component={CurtainsScreen} />
      <Stack.Screen name="AddCurtain" component={AddCurtainScreen} />
    </Stack.Navigator>
  );
}