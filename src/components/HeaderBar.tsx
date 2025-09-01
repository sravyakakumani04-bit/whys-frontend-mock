

// import React from 'react';
// import { View, Pressable, StyleSheet, Image,Platform } from 'react-native'; // ⬅️ add Image
// import { Feather } from '@expo/vector-icons';
// import { s, vs } from '../theme/layout';
// import { colors } from '../theme/colors';
// // import { ThemedText } from './ThemedText'; // ⬅️ no longer needed

// type Props = {
//   onSearchPress?: () => void;
//   onBellPress?: () => void;
// };

// // if your assets folder is at project root: /assets/logo.jpeg
// // components is usually at: /src/components → so go up twice
// const logoSrc = require('../../assets/logo1.jpeg');

// export default function HeaderBar({ onSearchPress, onBellPress }: Props) {
//   return (
//     <View style={styles.wrap}>
//       {/* Left: Logo */}
//       <Image
//         source={logoSrc}
//         style={styles.logo}
//         resizeMode="contain"
//         accessible
//         accessibilityLabel="Whys logo"
//       />

//       {/* Right: two icons side by side */}
//       <View style={styles.actions}>
//         <Pressable hitSlop={s(10)} onPress={onSearchPress} style={styles.btn}>
//           <Feather name="search" size={s(22)} color={colors.navIconInactive} />
//         </Pressable>
//         <Pressable hitSlop={s(10)} onPress={onBellPress} style={styles.btn}>
//           <Feather name="bell" size={s(22)} color={colors.navIconInactive} />
//         </Pressable>
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   wrap: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: s(5),
//     paddingTop: vs(0),
//     paddingBottom: vs(0),
//   },

//   // If your logo is an icon mark (square-ish), keep width/height equal.
//   // If it's a wordmark (wide), use a bigger width or set an aspectRatio.
//   logo: {
//     width: s(45),        // tweak to fit your wordmark; try s(28) for a small square logo
//     height: vs(40),
//     // For perfectly round icons (square logo), you can add:
//      borderRadius: s(22),
//      //backgroundColor:colors.border
//   },

//   actions: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginLeft: 'auto',   // pushes actions to the far right
//     gap: s(6),            // if your RN doesn’t support gap, remove it and add marginLeft on the second btn
//   },
//   btn: {
//     padding: s(6),
//     borderRadius: 10,
//     // backgroundColor: colors.border,
//     backgroundColor: colors.border,
    
    
//   },
// });

//  # Version2 
import React from 'react';
import { View, Pressable, StyleSheet, Image, Platform, Animated, Easing } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { s, vs } from '../theme/layout';
import { colors } from '../theme/colors';

type Props = {
  onSearchPress?: () => void;
  onBellPress?: () => void;
  active: 'convo' | 'todo';
  onTabChange: (next: 'convo' | 'todo') => void;
};

// if your assets folder is at project root: /assets/logo.jpeg
// components is usually at: /src/components → so go up twice
const logoSrc = require('../../assets/logo1.jpeg');

export default function HeaderBar({ onSearchPress, onBellPress,active,onTabChange }: Props) {
  // local tab state (convo|todo)
  //const [active, setActive] = React.useState<'convo' | 'todo'>('convo');

  // measure + animate underline to match the active label
  const [w, setW] = React.useState([0, 0]);
  const [x, setX] = React.useState([0, 0]);
  const ux = React.useRef(new Animated.Value(0)).current;
  const uw = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    const i = active === 'convo' ? 0 : 1;
    Animated.parallel([
      Animated.timing(ux, { toValue: x[i] || 0, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      Animated.timing(uw, { toValue: w[i] || 0, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
    ]).start();
  }, [active, x, w]);

  const onTabLayout = (i: number, e: any) => {
    const { width, x: left } = e.nativeEvent.layout;
    setW((p) => { const a = [...p]; a[i] = width; return a; });
    setX((p) => { const a = [...p]; a[i] = left;  return a; });
  };

  return (
    <View style={styles.wrap}>
      {/* ⬇️ Your original row preserved exactly, just wrapped so we can put tabs below */}
      <View style={styles.topRow}>
        {/* Left: Logo */}
        <Image
          source={logoSrc}
          style={styles.logo}
          resizeMode="contain"
          accessible
          accessibilityLabel="Whys logo"
        />

        {/* Right: two icons side by side */}
        <View style={styles.actions}>
          <Pressable hitSlop={s(10)} onPress={onSearchPress} style={styles.btn}>
            <Feather name="search" size={s(20)} color={colors.navIconInactive} />
          </Pressable>
          <Pressable hitSlop={s(10)} onPress={onBellPress} style={styles.btn}>
            <Feather name="bell" size={s(20)} color={colors.navIconInactive} />
          </Pressable>
        </View>
      </View>

      
      <View style={styles.tabsRow}>
        <Pressable
          onPress={() => onTabChange('convo')}
          onLayout={(e) => onTabLayout(0, e)}
          hitSlop={s(6)}
          style={styles.tabBtn}
        >
          <Animated.Text style={[styles.tabText, active === 'convo' && styles.tabTextActive]}>
            CONVERSATIONS
          </Animated.Text>
        </Pressable>

        <Pressable
          onPress={() => onTabChange('todo')}
          onLayout={(e) => onTabLayout(1, e)}
          hitSlop={s(6)}
          style={styles.tabBtn}
        >
          <Animated.Text style={[styles.tabText, active === 'todo' && styles.tabTextActive]}>
            TO-DO
          </Animated.Text>
        </Pressable>
      </View>

      {/* underline track */}
      <View style={styles.underlineTrack}>
        <Animated.View style={[styles.underline, { transform: [{ translateX: ux }], width: uw }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // ⬇️ unchanged spacing from your header
  wrap: {
    // keep your original padding + bg
    paddingHorizontal: s(5),
    paddingTop: vs(0),
    paddingBottom: vs(0),
  },

  // tiny wrapper so we can stack tabs under your original row
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    
  },

  // ⬇️ your original styles left untouched
  logo: {
    width: s(45),
    height: vs(40),
    borderRadius: s(22),
    // backgroundColor: colors.border,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
    gap: s(6),
  },
  btn: {
    padding: s(6),
    borderRadius: 10,
    backgroundColor: colors.border,
  },

  // ⬇️ new: tabs row + underline (minimal)
  tabsRow: {
    flexDirection: 'row',
    gap: s(2),
    //alignItems: 'center',
    justifyContent:'center',
    marginTop: vs(10),
    paddingLeft: s(5),   // slight indent to line up under logo if you want
    paddingRight: s(5),
     
  },
  tabBtn: { paddingVertical: vs(10),flex:1 },
  tabText: { fontSize: s(15), color: colors.navIconInactive, opacity: 0.7,textAlign:'center' },
  tabTextActive: { opacity: 1 },

  underlineTrack: {
    height: 2,
    marginTop: vs(6),
    backgroundColor: 'transparent',
  },
  underline: {
    height: 2,
    borderRadius: 2,
    backgroundColor: colors.gradientA_end ?? '#2563EB', // your blue accent
  },
});

