// src/screens/Splash.tsx
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StatusBar,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

import { colors } from '../theme/colors';
import { s, vs } from '../theme/layout';
import { GradientButton } from '../components/GradientButton';

type Nav = NativeStackNavigationProp<RootStackParamList>;//all 

export default function SplashScreen() {
  const navigation = useNavigation<Nav>();  
  const { width: W } = useWindowDimensions();//takes width of screen and stores in variable w

  // Figma → responsive
  const figmaLogoSize = s(601);
  const topOffset = vs(0);
  const maxLogoSize = W;
  const logoSize = Math.min(figmaLogoSize, maxLogoSize);

  // Anim values
  const logoY = useRef(new Animated.Value(0)).current;            // starting value 
  const buttonsY = useRef(new Animated.Value(vs(400))).current;   // start slightly below
  const buttonsOpacity = useRef(new Animated.Value(0)).current;   // fade in.not visible in the bedining
  const startedRef = useRef(false); //not started yet
  //const logoScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (startedRef.current) return; //checks if already startes .if yes then stops
    startedRef.current = true;//if not then assigns true(letting it know it already started)

    const t = setTimeout(() => {// runs the code after some delay here 1000
      Animated.parallel([ //all animations at a time 
        Animated.timing(logoY, { //logy is intial position
          toValue: -vs(130),//logo should go 130 upwards 
          duration: 700,
          easing: Easing.out(Easing.cubic), //starts fast end slow
          useNativeDriver: true,//animatin runs smoothb without depending on ract native thread 
        }),
        Animated.timing(buttonsY, {
          toValue: -vs(120), // ✅ slide up into place
          duration: 700,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(buttonsOpacity, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,

          
        }),

  //       Animated.timing(logoScale, {
  // toValue: 0.9,           // shrink to 90%
  // duration: 700,          // ms
  // easing: Easing.out(Easing.quad),
  // useNativeDriver: true,
  //       })
      ]).start();
    }, 1000);

    return () => clearTimeout(t);//claesrs after unmount
  }, [logoY, buttonsY, buttonsOpacity]);

  return (
    <View style={styles.container}>
      {/* <StatusBar barStyle="light-content" /> */}
      <Animated.Image
        source={require('../../assets/logo.jpeg')}
        resizeMode="contain"
        style={[
          styles.logo,
          { width: logoSize, height: logoSize, marginTop: topOffset, transform: [{ translateY: logoY}] },//,{scale:logoScale}
        ]}
      />

      {/* Buttons slide/fade up from bottom */}
      <Animated.View
        style={[
          styles.buttons,
          { opacity: buttonsOpacity, transform: [{ translateY: buttonsY }] },
        ]}
      >
        <GradientButton
          title="Sign Up"
          style={styles.btnStretch}
          onPress={() => {
            // TODO: go to Signup screen (e.g., navigation.navigate('Auth', { screen: 'Signup' }))
          }}
        />
        <GradientButton
          title="Sign In"
          style={styles.btnStretch}
          onPress={() => navigation.navigate('Home')}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    alignSelf: 'center',
  },
  buttons: {
    position: 'absolute', //sets the position relative to parent (here container that is screen)
    bottom: vs(50),       // anchor below the logo area
    alignItems: 'center',
    width: '100%',
    gap: vs(25),
   
  },
  btnStretch: {
    width: s(230),
  },
});
