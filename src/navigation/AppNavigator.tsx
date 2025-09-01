
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from '../screens/SplashScreen';
import HomeScreen from '../screens/HomeScreen';
import DetailScreen from '../screens/DetailsScreen';

import type { RootStackParamList, TabParamList } from './types';


const Stack = createNativeStackNavigator<RootStackParamList>();
export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false}} initialRouteName="Splash">
      <Stack.Screen name="Splash" component={SplashScreen} />
      {/* <Stack.Screen name="Tabs" component={Tabs} /> */}
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name= "Detail" component={DetailScreen}/> 
    </Stack.Navigator>
  );
}
