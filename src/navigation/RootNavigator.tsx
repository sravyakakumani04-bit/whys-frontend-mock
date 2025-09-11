// import React from 'react';
// import { createNativeStackNavigator } from '@react-navigation/native-stack';
// import type { RootStackParamList } from './types';
// import AuthNavigator from './AuthNavigator';
// import AppStack from './AppNavigator';
// import SplashScreen from '../screens/SplashScreen';

// const Root = createNativeStackNavigator<RootStackParamList>();

// export default function RootNavigator() {
//   return (
//     <Root.Navigator screenOptions={{ headerShown: false, animation: 'fade' }} initialRouteName="Splash">
//       <Root.Screen name="Splash" component={SplashScreen} />
//       <Root.Screen name="Auth" component={AuthNavigator} />
//       <Root.Screen name="App" component={AppStack} />
//     </Root.Navigator>
//   );
// }

// FILE: src/navigation/RootNavigator.tsx
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList, AuthStackParamList, AppStackParamList } from './types';
import SplashScreen from '../screens/SplashScreen';
import SignInScreen from '../screens/SignInScreen';
import SignUpScreen from '../screens/SignUpScreen';
import HomeScreen from '../screens/HomeScreen';
import { useAuth } from '../state/AuthContext';
import DetailScreen from '../screens/DetailsScreen';


const Root = createNativeStackNavigator<RootStackParamList>();
const Auth = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();


function AuthNavigator() {
return (
<Auth.Navigator screenOptions={{ headerShown: false }}>
<Auth.Screen name="SignIn" component={SignInScreen} />
<Auth.Screen name="SignUp" component={SignUpScreen} />
</Auth.Navigator>
);
}


function AppNavigator() {
return (
<AppStack.Navigator>
<AppStack.Screen name="Home" component={HomeScreen}  />
<AppStack.Screen name="Detail" component={DetailScreen} />
</AppStack.Navigator>
);
}





export default function RootNavigator() {
  const { status } = useAuth(); // 'checking' | 'signedIn' | 'signedOut'
  console.log('RootNavigator status =', status);
  
  if (status === 'signedIn') {
    return (
      <Root.Navigator screenOptions={{ headerShown: false }}>
        <Root.Screen name="App" component={AppNavigator} />
      </Root.Navigator>
    );
  }
  
  return (
    <Root.Navigator screenOptions={{ headerShown: false }}>
      <Root.Screen name="Splash" component={SplashScreen} />
      <Root.Screen name="Auth" component={AuthNavigator} />
    </Root.Navigator>
  );
}