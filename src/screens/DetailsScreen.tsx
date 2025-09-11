
// import React from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   Pressable,
//   Platform,
//   ScrollView,
//   Animated,
//   Easing,
// } from 'react-native';
// import { useRoute, useNavigation } from '@react-navigation/native';
// import type { RouteProp } from '@react-navigation/native';
// import type { RootStackParamList } from '../navigation/types';
// import { colors } from '../theme/colors';
// import { s, vs } from '../theme/layout';
// import NavBar from '../components/NavigationBar';
// import { Feather } from '@expo/vector-icons';
// import * as FileSystem from 'expo-file-system';
// import type { AppStackParamList } from '../navigation/types';
// import type { NativeStackScreenProps } from '@react-navigation/native-stack';
// // type DetailRoute = RouteProp<RootStackParamList, 'Detail'>;
// type Props = NativeStackScreenProps<AppStackParamList, 'Detail'>;
// function formatBytes(b?: number | null) {
//   if (!b && b !== 0) return '';
//   if (b < 1024) return `${b} B`;
//   const kb = b / 1024;
//   if (kb < 1024) return `${Math.round(kb)} KB`;
//   const mb = kb / 1024;
//   return `${mb.toFixed(2)} MB`;
// }
// function formatDuration(ms?: number | null) {
//   if (!ms && ms !== 0) return '';
//   const total = Math.max(0, Math.floor(ms / 1000));
//   const h = Math.floor(total / 3600);
//   const m = Math.floor((total % 3600) / 60);
//   const s = total % 60;
//   const hh = h > 0 ? `${h}:` : '';
//   const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
//   const ss = String(s).padStart(2, '0');
//   return h > 0 ? `${hh}${mm}:${ss}` : `${mm}:${ss}`;
// }

// export default function DetailScreen() {
//   const route = useRoute<DetailRoute>();
//   const nav = useNavigation();
//   const { name, uri } = route.params;

//   const [active, setActive] = React.useState<'transcript' | 'summary' | 'todo' | 'blind' >('transcript');
//   const [headerH, setHeaderH] = React.useState(56);

//   // ----- Load meta (date/time, duration, size) -----
//   const [meta, setMeta] = React.useState<{ when?: string; size?: number | null; durationMs?: number | null }>({});

//   React.useEffect(() => {
//     (async () => {
//       try {
//         const info = await FileSystem.getInfoAsync(uri, { size: true });
//         let when: string | undefined;
//         if ((info as any).modificationTime) {
//           when = new Date((info as any).modificationTime * 1000).toLocaleString();
//         }
//         // try sibling JSON (createdAt, durationMs)
//         const metaPath = uri.replace(/\.m4a$/i, '.json');
//         const metaInfo = await FileSystem.getInfoAsync(metaPath);
//         let durationMs: number | null | undefined = undefined;
//         if (metaInfo.exists) {
//           try {
//             const raw = await FileSystem.readAsStringAsync(metaPath);
//             const j = JSON.parse(raw);
//             if (j.createdAt) when = new Date(j.createdAt).toLocaleString();
//             if (j.durationMs != null) durationMs = j.durationMs;
//           } catch {}
//         }
//         setMeta({
//           when,
//           size: (info as any).size ?? null,
//           durationMs: durationMs ?? null,
//         });
//       } catch {}
//     })();
//   }, [uri]);

//   const metaLine = React.useMemo(() => {
//     const parts = [
//       meta.when,
//       meta.durationMs != null ? formatDuration(meta.durationMs) : undefined,
//       meta.size != null ? formatBytes(meta.size) : undefined,
//     ].filter(Boolean);
//     return parts.join('  •  ');
//   }, [meta]);

//   // ----- Animated underline (3 tabs) -----
//   const [w, setW] = React.useState<number[]>([0, 0, 0,0]);
//   const [x, setX] = React.useState<number[]>([0, 0, 0,0]);
//   const ux = React.useRef(new Animated.Value(0)).current; // translateX
//   const uw = React.useRef(new Animated.Value(0)).current; // width

//   React.useEffect(() => {
//   // ✅ Map each tab to an index (handles all 4)
//   const idxMap: Record<typeof active, number> = {
//     transcript: 0,
//     summary: 1,
//     todo: 2,
//     blind: 3,
//   };
//   const i = idxMap[active];
//   Animated.parallel([
//     Animated.timing(ux, {
//       toValue: x[i] ?? 0,
//       duration: 220,
//       easing: Easing.out(Easing.cubic),
//       useNativeDriver: false,
//     }),
//     Animated.timing(uw, {
//       toValue: w[i] ?? 0,
//       duration: 220,
//       easing: Easing.out(Easing.cubic),
//       useNativeDriver: false,
//     }),
//   ]).start();
// }, [active, x, w, ux, uw]);


//   const onTabLayout = (i: number, e: any) => {
//     const { width, x: left } = e.nativeEvent.layout;
//     setW((p) => { const a = [...p]; a[i] = width; return a; });
//     setX((p) => { const a = [...p]; a[i] = left;  return a; });
//   };

//   return (
//     <View style={styles.screen}>
//       {/* Fixed header */}
//       <View
//         style={styles.headerWrap}
//         onLayout={(e) => setHeaderH(e.nativeEvent.layout.height)}
//         pointerEvents="box-none"
//       >
//         {/* Row 1: Back button + (optional) right actions */}
//         <View style={styles.headerRow}>
//           <Pressable
//             onPress={() => nav.goBack()}
//             hitSlop={s(10)}
//             style={styles.backBtn}
//             accessibilityRole="button"
//             accessibilityLabel="Go back"
//           >
//             <Feather name="arrow-left" size={s(25)} color={colors.navIconInactive} />
//           </Pressable>
//           <View style={{ flex: 1 }} />
          
//           <Pressable hitSlop={s(10)} onPress={() => {}} style={styles.iconBtn}>
//             <Feather name="search" size={s(20)} color={colors.navIconInactive} />
//           </Pressable>
//           <Pressable hitSlop={s(10)} onPress={() => {}} style={[styles.iconBtn, { marginLeft: s(6) }]}>
//             <Feather name="bell" size={s(20)} color={colors.navIconInactive} />
//           </Pressable>
//         </View>

//         {/* Row 2: Title + meta */}
//         <Text style={styles.title} numberOfLines={1}>{name}</Text>
//         {!!metaLine && <Text style={styles.meta} numberOfLines={2}>{metaLine}</Text>}

//         {/* Row 3: Tabs with animated underline */}
//         <View style={styles.tabsRow}>
//           <Pressable onPress={() => setActive('transcript')} onLayout={(e) => onTabLayout(0, e)} hitSlop={s(8)} style={styles.tabBtn}>
//             <Animated.Text style={[styles.tabText, active === 'transcript' && styles.tabTextActive]}>TRANSCRIPT</Animated.Text>
//           </Pressable>
//           <Pressable onPress={() => setActive('summary')}    onLayout={(e) => onTabLayout(1, e)} hitSlop={s(8)} style={styles.tabBtn}>
//             <Animated.Text style={[styles.tabText, active === 'summary' && styles.tabTextActive]}>SUMMARY</Animated.Text>
//           </Pressable>
//           <Pressable onPress={() => setActive('todo')}       onLayout={(e) => onTabLayout(2, e)} hitSlop={s(8)} style={styles.tabBtn}>
//             <Animated.Text style={[styles.tabText, active === 'todo' && styles.tabTextActive]}>TO-DO</Animated.Text>
//           </Pressable>
//           <Pressable onPress={() => setActive('blind')}       onLayout={(e) => onTabLayout(3, e)} hitSlop={s(8)} style={styles.tabBtn}>
//             <Animated.Text style={[styles.tabText, active === 'blind' && styles.tabTextActive]}>BLINDSPOTS</Animated.Text>
//           </Pressable>
//         </View>

//         <View style={styles.underlineTrack}>
//           <Animated.View style={[styles.underline, { transform: [{ translateX: ux }], width: uw }]} />
//         </View>
//       </View>

//       {/* Content area scrolls under header */}
//       <ScrollView
//         showsVerticalScrollIndicator={false}
//         contentContainerStyle={[styles.content, { paddingTop: headerH + vs(8) }]}
//       >
//         {active === 'transcript' && (
//           <View style={styles.card}>
//             {/* <Text style={styles.h2}>Transcript</Text> */}
//             <Text style={styles.p}>
//               Render your transcript here Render your transcript here Render your transcript here Render your transcript here Render your transcript here Render your transcript here Render your transcript here Render your transcript here 
//             </Text>
//           </View>
//         )}
//         {active === 'summary' && (
//           <View style={styles.card}>
//             {/* <Text style={styles.h2}>Summary</Text> */}
//             <Text style={styles.p}>Key points, decisions, and highlights.</Text>
//           </View>
//         )}
//         {active === 'todo' && (
//           <View style={styles.card}>
//             {/* <Text style={styles.h2}>To-Do</Text> */}
//             <Text style={styles.p}>Action items extracted from the conversation.</Text>
//           </View>
//         )}

//         {active === 'blind' && (
//           <View style={styles.card}>
//             {/* <Text style={styles.h2}>To-Do</Text> */}
//             <Text style={styles.p}>Blind Spots extracted from the conversation.</Text>
//           </View>
//         )}
//       </ScrollView>

//       {/* Bottom Nav (consistent everywhere) */}
//       <NavBar
//         onLeftPress={() => nav.navigate('Home' as never)}
//         onRightPress={() => nav.navigate('History' as never)}
//         active="center"
//       />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   screen: { flex: 1, backgroundColor: colors.background },

//   headerWrap: {
//     position: 'absolute',
//     top: 0, left: 0, right: 0,
//     zIndex: 20,
//     elevation: 12,
//     backgroundColor: colors.background,
//     ...(Platform.OS === 'ios'
//       ? { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } }
//       : {}),
//     paddingBottom: vs(6),
//     paddingHorizontal: s(16),
//     paddingTop: vs(8),
//   },

//   headerRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginBottom: vs(4),
//     //backgroundColor:colors.gradientA_end
    
//   },
//   backBtn: {
//     height: vs(36), width: vs(36),
//     alignItems: 'center', justifyContent: 'center',
//     borderRadius: 9999,
//     //backgroundColor:colors.surface,
//     marginLeft: -s(11)
//   },
//   iconBtn: {
//     padding: s(6),
//     borderRadius: 10,
//     backgroundColor: colors.border,
//   },

//   title: {
//     color: colors.textSecondary,
//     fontSize: 18,
//     fontWeight: '500',
//   },
//   meta: {
//     color: colors.textTertiary,
//     marginTop: vs(4),
//     fontSize: 13,
//   },

//   tabsRow: {
//     flexDirection: 'row',
//     gap: s(15),
//     paddingTop: vs(10),
//     justifyContent:'flex-start',
//     //backgroundColor:colors.navIconActive

//   },
//   tabBtn: {
//     paddingVertical: vs(8),
//     //backgroundColor:colors.gradientA_end

//   },
//   tabText: {
//     color: colors.navIconInactive,
//     fontSize: 14,
//     fontWeight: '600',
//     opacity:0.7
//   },
//   tabTextActive: {
//     //color: colors.textPrimary,
//     opacity:1
//   },

//   underlineTrack: {
//     height: 2,
//     marginTop: vs(6),
//     backgroundColor: 'transparent',
//   },
//   underline: {
//     height: 2,
//     borderRadius: 2,
//     backgroundColor: colors.gradientA_end,
//   },

//   content: {
//     paddingHorizontal: s(16),
//     paddingBottom: vs(100), // space for bottom nav
//   },

//   card: {
//     backgroundColor: 'rgba(255,255,255,0.03)',
//     borderRadius: 12,
//     padding: s(14),
//     borderWidth: 1,
//     borderColor: colors.border,
//     marginBottom: vs(12),
//   },
//   h2: {
//     color: colors.textPrimary,
//     fontSize: 18,
//     fontWeight: '700',
//     marginBottom: vs(8),
//   },
//   p: {
//     color: colors.textSecondary,
//     fontSize: 15,
//     lineHeight: 22,
//   },
// });

// src/screens/DetailScreen.tsx
import React from 'react';
import {
  View, Text, StyleSheet, Pressable, Platform, ScrollView, Animated, Easing
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { s, vs } from '../theme/layout';
import NavBar from '../components/NavigationBar';

type Props = NativeStackScreenProps<AppStackParamList, 'Detail'>;

function formatBytes(b?: number | null) {
  if (!b && b !== 0) return '';
  if (b < 1024) return `${b} B`;
  const kb = b / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

function formatDuration(ms?: number | null) {
  if (!ms && ms !== 0) return '';
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const hh = h > 0 ? `${h}:` : '';
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${hh}${mm}:${ss}` : `${mm}:${ss}`;
}

export default function DetailScreen({ route, navigation }: Props) {
  const { name, uri } = route.params;

  const [active, setActive] = React.useState<'transcript' | 'summary' | 'todo' | 'blind'>('transcript');
  const [headerH, setHeaderH] = React.useState(56);
  const [meta, setMeta] = React.useState<{ when?: string; size?: number | null; durationMs?: number | null }>({});

  React.useEffect(() => {
    (async () => {
      try {
        const info = await FileSystem.getInfoAsync(uri, { size: true });
        let when: string | undefined;
        if ((info as any).modificationTime) {
          when = new Date((info as any).modificationTime * 1000).toLocaleString();
        }
        const metaPath = uri.replace(/\.m4a$/i, '.json');
        const metaInfo = await FileSystem.getInfoAsync(metaPath);
        let durationMs: number | null | undefined = undefined;
        if (metaInfo.exists) {
          try {
            const raw = await FileSystem.readAsStringAsync(metaPath);
            const j = JSON.parse(raw);
            if (j.createdAt) when = new Date(j.createdAt).toLocaleString();
            if (j.durationMs != null) durationMs = j.durationMs;
          } catch {}
        }
        setMeta({ when, size: (info as any).size ?? null, durationMs: durationMs ?? null });
      } catch {}
    })();
  }, [uri]);

  const metaLine = React.useMemo(() => {
    const parts = [
      meta.when,
      meta.durationMs != null ? formatDuration(meta.durationMs) : undefined,
      meta.size != null ? formatBytes(meta.size) : undefined,
    ].filter(Boolean);
    return parts.join('  •  ');
  }, [meta]);

  // underline anim
  const [w, setW] = React.useState([0, 0, 0, 0]);
  const [x, setX] = React.useState([0, 0, 0, 0]);
  const ux = React.useRef(new Animated.Value(0)).current;
  const uw = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    const idx = { transcript: 0, summary: 1, todo: 2, blind: 3 }[active];
    Animated.parallel([
      Animated.timing(ux, { toValue: x[idx] ?? 0, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      Animated.timing(uw, { toValue: w[idx] ?? 0, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
    ]).start();
  }, [active, x, w, ux, uw]);

  const onTabLayout = (i: number, e: any) => {
    const { width, x: left } = e.nativeEvent.layout;
    setW(p => { const a = [...p]; a[i] = width; return a; });
    setX(p => { const a = [...p]; a[i] = left; return a; });
  };

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.headerWrap} onLayout={(e) => setHeaderH(e.nativeEvent.layout.height)} pointerEvents="box-none">
        <View style={styles.headerRow}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={s(10)} style={styles.backBtn} accessibilityRole="button" accessibilityLabel="Go back">
            <Feather name="arrow-left" size={s(25)} color={colors.navIconInactive} />
          </Pressable>
          <View style={{ flex: 1 }} />
          <Pressable hitSlop={s(10)} onPress={() => {}} style={styles.iconBtn}>
            <Feather name="search" size={s(20)} color={colors.navIconInactive} />
          </Pressable>
          <Pressable hitSlop={s(10)} onPress={() => {}} style={[styles.iconBtn, { marginLeft: s(6) }]}>
            <Feather name="bell" size={s(20)} color={colors.navIconInactive} />
          </Pressable>
        </View>

        <Text style={styles.title} numberOfLines={1}>{name}</Text>
        {!!metaLine && <Text style={styles.meta} numberOfLines={2}>{metaLine}</Text>}

        <View style={styles.tabsRow}>
          {(['transcript','summary','todo','blind'] as const).map((key, i) => (
            <Pressable key={key} onPress={() => setActive(key)} onLayout={(e) => onTabLayout(i, e)} hitSlop={s(8)} style={styles.tabBtn}>
              <Animated.Text style={[styles.tabText, active === key && styles.tabTextActive]}>
                {key === 'blind' ? 'BLINDSPOTS' : key.toUpperCase()}
              </Animated.Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.underlineTrack}>
          <Animated.View style={[styles.underline, { transform: [{ translateX: ux }], width: uw }]} />
        </View>
      </View>

      {/* Content */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingTop: headerH + vs(8) }]}>
        {active === 'transcript' && (
          <View style={styles.card}><Text style={styles.p}>Render your transcript here…</Text></View>
        )}
        {active === 'summary' && (
          <View style={styles.card}><Text style={styles.p}>Key points, decisions, and highlights.</Text></View>
        )}
        {active === 'todo' && (
          <View style={styles.card}><Text style={styles.p}>Action items extracted from the conversation.</Text></View>
        )}
        {active === 'blind' && (
          <View style={styles.card}><Text style={styles.p}>Blind spots extracted from the conversation.</Text></View>
        )}
      </ScrollView>

      {/* Bottom Nav */}
      <NavBar
        onLeftPress={() => navigation.navigate('Home')}
        onRightPress={() =>  {console.log('[NavBar] Right pressed → History')}}
        active="center"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  headerWrap: {
    position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20, elevation: 12,
    backgroundColor: colors.background,
    ...(Platform.OS === 'ios'
      ? { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } }
      : {}),
    paddingBottom: vs(6), paddingHorizontal: s(16), paddingTop: vs(8),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: vs(4) },
  backBtn: { height: vs(36), width: vs(36), alignItems: 'center', justifyContent: 'center', borderRadius: 9999, marginLeft: -s(11) },
  iconBtn: { padding: s(6), borderRadius: 10, backgroundColor: colors.border },
  title: { color: colors.textSecondary, fontSize: 18, fontWeight: '500' },
  meta: { color: colors.textTertiary, marginTop: vs(4), fontSize: 13 },
  tabsRow: { flexDirection: 'row', gap: s(15), paddingTop: vs(10), justifyContent: 'flex-start' },
  tabBtn: { paddingVertical: vs(8) },
  tabText: { color: colors.navIconInactive, fontSize: 14, fontWeight: '600', opacity: 0.7 },
  tabTextActive: { opacity: 1 },
  underlineTrack: { height: 2, marginTop: vs(6), backgroundColor: 'transparent' },
  underline: { height: 2, borderRadius: 2, backgroundColor: colors.gradientA_end },
  content: { paddingHorizontal: s(16), paddingBottom: vs(100) },
  card: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: s(14), borderWidth: 1, borderColor: colors.border, marginBottom: vs(12) },
  p: { color: colors.textSecondary, fontSize: 15, lineHeight: 22 },
});
