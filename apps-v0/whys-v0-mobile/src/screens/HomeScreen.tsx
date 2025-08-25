

// // src/screens/Splash.tsx
// import React from 'react';
// import { Image, StatusBar, StyleSheet, useWindowDimensions, View } from 'react-native';
// import { colors } from '../theme/colors';
// import { s, vs } from '../theme/layout';

// export default function HomeScreen() {
//   const { width: W } = useWindowDimensions();

//   // Figma numbers → responsive:
//   const figmaLogoSize = s(601);     // scale width/height from Figma's 601
//   const topOffset = vs(0);        // scale the Y offset (110)

//   // Make sure the logo never exceeds the screen (padding margin):
//   const maxLogoSize = W ;     // 82% of current screen width
//   const logoSize = Math.min(figmaLogoSize, maxLogoSize);

//   return (
//     <View style={styles.container}>
//       <StatusBar barStyle="light-content" />
//       <Image
//         // Adjust the path if your Splash.tsx is in a different folder:
//         source={require('../../assets/logo.jpeg')}
//         style={[
//           styles.logo,
//           {
//             width: logoSize,
//             height: logoSize,
//             marginTop: topOffset,
//           },
//         ]}
//         resizeMode="contain"
//       />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: colors.background,
//     //backgroundColor: ,
//     alignItems: 'center',   // horizontal center
//     justifyContent: 'center'
//   },
//   logo: {
//     alignSelf: 'center',
//   },
// });

// src/screens/Splash.tsx
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  StatusBar,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { colors } from '../theme/colors';
import { s, vs } from '../theme/layout';

// ⬇️ Use *your* GradientButton component
// adjust the path if your folder structure differs
import { GradientButton } from '../components/GradientButton';

export default function Splash() {
  const { width: W,height: H } = useWindowDimensions();

  // Figma → responsive
  const figmaLogoSize = s(601);
  const topOffset = vs(0);

  // Keep logo within screen on small phones
  const maxLogoSize = W ;
  const logoSize = Math.min(figmaLogoSize, maxLogoSize);

  // Anim values
  const logoY = useRef(new Animated.Value(0)).current;          // 0 -> negative to move up
  const buttonsY = useRef(new Animated.Value(H)).current; // start below
  const buttonsOpacity = useRef(new Animated.Value(0)).current; // fade in
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const t = setTimeout(() => {
      Animated.parallel([
        Animated.timing(logoY, {
          toValue: -vs(150),
          duration: 700,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(buttonsY, {
          toValue: -vs(120),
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
      ]).start();
    }, 1000); // wait 1s before animating

    return () => clearTimeout(t);
  }, [logoY, buttonsY, buttonsOpacity]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Animated.Image
        source={require('../../assets/logo.jpeg')}
        resizeMode="contain"
        style={[
          styles.logo,
          { width: logoSize, height: logoSize, marginTop: topOffset, transform: [{ translateY: logoY }] },
        ]}
      />

      {/* Buttons slide/fade up from bottom */}
      <Animated.View
        style={[
          styles.buttons,
          { opacity: buttonsOpacity, transform: [{ translateY: buttonsY }] },
        ]}
      >
        {/* Pass whatever props your GradientButton expects */}
        <GradientButton
          title="Sign Up"
          // tone="A"
          style={styles.btnStretch}
          onPress={() => { /* navigate('SignUp') */ }}
        />
        <GradientButton
          title="Sign In"
          // tone="B"
          style={styles.btnStretch}
          onPress={() => { /* navigate('SignIn') */ }}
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
  position: 'absolute',
  bottom: vs(100),
  alignItems: 'center', // center children horizontally
  width: '100%',
  gap: vs(24),
},
btnStretch: {
  width: s(243),         // fixed width
}

});
