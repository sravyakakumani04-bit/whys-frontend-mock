



// // src/screens/Conversation.tsx
// import React, { useCallback, useEffect, useRef, useState } from 'react';
// import { View, Text, Pressable, FlatList, Alert, StyleProp, ViewStyle, StyleSheet } from 'react-native';
// import * as FileSystem from 'expo-file-system';
// import { Audio } from 'expo-av';
// import { useFocusEffect } from '@react-navigation/native';
// import { colors } from '../theme/colors';
// import { s, vs } from '../theme/layout';
// import { Feather } from '@expo/vector-icons';

// type Item = {
//   name: string;
//   uri: string;
//   size?: number | null;
//   createdAt?: string;
//   durationMs?: number | null;
// };

// type Props = {
//   showHeader?: boolean;                            // default: true
//   allowDelete?: boolean;                           // default: true
//   emptyText?: string;                              // default: 'No recordings yet. Make one on the Record tab.'
//   contentContainerStyle?: StyleProp<ViewStyle>;    // for embedding padding
//   onOpen?: (row: { name: string; uri: string }) => void;
//   //topSpacer?: number;
// };

// const DIR = FileSystem.documentDirectory + 'recordings/';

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

// export default function Conversation({
//   showHeader = true,
//   allowDelete = true,
//   emptyText = 'No recordings yet. Make one on the Record tab.',
//   contentContainerStyle,
//   //topSpacer = 0, 
//   onOpen, // ✅ bring onOpen into scope
// }: Props) {
//   const [items, setItems] = useState<Item[]>([]);
//   const [loading, setLoading] = useState(true);

//   // playback state
//   const soundRef = useRef<Audio.Sound | null>(null);
//   const [currentUri, setCurrentUri] = useState<string | null>(null);
//   const [isPlaying, setIsPlaying] = useState(false);

//   useEffect(() => {
//     (async () => {
//       try {
//         await Audio.setAudioModeAsync({
//           allowsRecordingIOS: false,
//           playsInSilentModeIOS: true,
//           staysActiveInBackground: false,
//           // @ts-ignore - depending on expo-av version, use constant if available
//           interruptionModeIOS: Audio.InterruptionModeIOS?.Duck ?? 1,
//           shouldDuckAndroid: true,
//           playThroughEarpieceAndroid: false,
//         });
//       } catch {}
//     })();
//   }, []);

//   const stopCurrentSound = useCallback(async () => {
//     if (soundRef.current) {
//       try { await soundRef.current.unloadAsync(); } catch {}
//       soundRef.current = null;
//     }
//     setCurrentUri(null);
//     setIsPlaying(false);
//   }, []);

//   const load = useCallback(async () => {
//     setLoading(true);
//     try {
//       const dirInfo = await FileSystem.getInfoAsync(DIR);
//       if (!dirInfo.exists) { setItems([]); return; }
//       const names = await FileSystem.readDirectoryAsync(DIR);
//       const m4a = names.filter(n => n.toLowerCase().endsWith('.m4a'));

//       const list: Item[] = [];
//       for (const name of m4a) {
//         const full = DIR + name;
//         const info = await FileSystem.getInfoAsync(full, { size: true });
//         if (!info.exists) continue;

//         const metaPath = full.replace(/\.m4a$/i, '.json');
//         let createdAt: string | undefined;
//         let durationMs: number | undefined | null;

//         const metaInfo = await FileSystem.getInfoAsync(metaPath);
//         if (metaInfo.exists) {
//           try {
//             const raw = await FileSystem.readAsStringAsync(metaPath);
//             const meta = JSON.parse(raw);
//             createdAt = meta.createdAt;
//             durationMs = meta.durationMs;
//           } catch {}
//         }
//         if (!createdAt && (info as any).modificationTime) {
//           createdAt = new Date((info as any).modificationTime * 1000).toISOString();
//         }

//         list.push({
//           name,
//           uri: info.uri,
//           size: (info as any).size ?? null,
//           createdAt,
//           durationMs: durationMs ?? null,
//         });
//       }
//       list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '') || b.name.localeCompare(a.name));
//       setItems(list);
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useFocusEffect(useCallback(() => {
//     load();
//     return () => { stopCurrentSound(); };
//   }, [load, stopCurrentSound]));

//   useEffect(() => {
//     return () => { stopCurrentSound(); };
//   }, [stopCurrentSound]);

//   const play = async (uri: string) => {
//     try {
//       if (soundRef.current && currentUri === uri) {
//         const status = await soundRef.current.getStatusAsync();
//         if (status.isLoaded) {
//           if (status.isPlaying) { await soundRef.current.pauseAsync(); setIsPlaying(false); }
//           else { await soundRef.current.playAsync(); setIsPlaying(true); }
//         }
//         return;
//       }
//       await stopCurrentSound();
//       const { sound } = await Audio.Sound.createAsync({ uri }, { shouldPlay: true, progressUpdateIntervalMillis: 250 });
//       soundRef.current = sound;
//       setCurrentUri(uri);
//       setIsPlaying(true);
//       sound.setOnPlaybackStatusUpdate((s: any) => {
//         if (!s || !('isLoaded' in s) || !s.isLoaded) return;
//         if ('isPlaying' in s) setIsPlaying(!!s.isPlaying);
//         if (s.didJustFinish) stopCurrentSound();
//       });
//     } catch {
//       await stopCurrentSound();
//     }
//   };

//   const del = (item: Item) => {
//     const metaFsPath = item.uri.replace(/\.m4a$/i, '.json');
//     Alert.alert('Delete recording?', item.name, [
//       { text: 'Cancel', style: 'cancel' },
//       {
//         text: 'Delete', style: 'destructive',
//         onPress: async () => {
//           if (currentUri === item.uri) await stopCurrentSound();
//           await FileSystem.deleteAsync(item.uri, { idempotent: true }).catch(()=>{});
//           await FileSystem.deleteAsync(metaFsPath, { idempotent: true }).catch(()=>{});
//           load();
//         }
//       }
//     ]);
//   };

//   const renderItem = ({ item }: { item: Item }) => {
//     const dt = item.createdAt ? new Date(item.createdAt) : undefined;
//     const when = dt ? dt.toLocaleString() : '';
//     const isCurrent = currentUri === item.uri;

//     return (
//       <Pressable
//         onPress={() => onOpen?.({ name: item.name, uri: item.uri })}
//         android_ripple={{ color: 'rgba(255,255,255,0.08)' }}
//         accessibilityRole="button"
//         accessibilityLabel={`Open ${item.name}`}
//         style={({ pressed }) => [
//           {
//             backgroundColor: isCurrent ? colors.gradientA_end : colors.border,
//             borderRadius: vs(15),
//             padding: vs(15),
//             marginBottom: vs(15),
//             borderWidth: vs(1),
//             borderColor: isCurrent ? colors.gradientA_end : colors.border,
//             opacity: pressed ? 0.92 : 1,
//           },
//         ]}
//       >
//         <View style={{ flexDirection: 'row', alignItems: 'center' }}>
//           <View style={{ flex: 1 }}>
//             <Text style={{ color: colors.textSecondary, fontSize: vs(16) }} numberOfLines={1}>
//               {item.name}
//             </Text>
//             <Text style={{ color: colors.textTertiary, marginTop: vs(8) }}>
//               {when}  •  {formatDuration(item.durationMs)}  •  {formatBytes(item.size)}
//             </Text>
//           </View>
//           <Feather name="chevron-right" size={vs(20)} color={colors.textTertiary} />
//         </View>
//       </Pressable>
//     );
//   };

//   return (
//     <View style={{ flex: 1, backgroundColor: colors.background }}>
//       <FlatList
//         data={items}
//         keyExtractor={(it) => it.uri}
//         renderItem={renderItem}
//         contentContainerStyle={contentContainerStyle}
//         style={styles.flatListContainer}
//         ListEmptyComponent={
//           <View style={{ padding: vs(16) }}>
//             <Text style={{ color: colors.textTertiary }}>{loading ? 'Loading…' : emptyText}</Text>
//           </View>
//         }
//         //ListHeaderComponent={<View style={{ height: topSpacer ?? 0 }} />}
//         refreshing={loading}
//         onRefresh={load}
//         showsVerticalScrollIndicator={false}
//       />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   flatListContainer: {
//     flex: 1,
//     backgroundColor: colors.background,
//   },
// });


// src/screens/Conversation.tsx
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  FlatList,
  Alert,
  StyleProp,
  ViewStyle,
  StyleSheet,
  Platform,
  Modal,
  TextInput,
  ActionSheetIOS,
} from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Audio } from 'expo-av';
import { useFocusEffect } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { s, vs } from '../theme/layout';
import { Feather } from '@expo/vector-icons';

type Item = {
  name: string;
  uri: string;
  size?: number | null;
  createdAt?: string;
  durationMs?: number | null;
};

type Props = {
  showHeader?: boolean;                            // default: true
  allowDelete?: boolean;                           // default: true
  emptyText?: string;                              // default: 'No recordings yet. Make one on the Record tab.'
  contentContainerStyle?: StyleProp<ViewStyle>;    // for embedding padding
  onOpen?: (row: { name: string; uri: string }) => void;
  //topSpacer?: number;
};

const DIR = FileSystem.documentDirectory + 'recordings/';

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

export default function Conversation({
  showHeader = true,
  allowDelete = true,
  emptyText = 'No recordings yet. Make one on the Record tab.',
  contentContainerStyle,
  //topSpacer = 0,
  onOpen,
}: Props) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  // playback state
  const soundRef = useRef<Audio.Sound | null>(null);
  const [currentUri, setCurrentUri] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // rename modal state
  const [renameTarget, setRenameTarget] = useState<Item | null>(null);
  const [renameText, setRenameText] = useState('');

  useEffect(() => {
    (async () => {
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
          // @ts-ignore - depending on expo-av version, use constant if available
          interruptionModeIOS: Audio.InterruptionModeIOS?.Duck ?? 1,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });
      } catch {}
    })();
  }, []);

  const stopCurrentSound = useCallback(async () => {
    if (soundRef.current) {
      try { await soundRef.current.unloadAsync(); } catch {}
      soundRef.current = null;
    }
    setCurrentUri(null);
    setIsPlaying(false);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const dirInfo = await FileSystem.getInfoAsync(DIR);
      if (!dirInfo.exists) { setItems([]); return; }
      const names = await FileSystem.readDirectoryAsync(DIR);
      const m4a = names.filter(n => n.toLowerCase().endsWith('.m4a'));

      const list: Item[] = [];
      for (const name of m4a) {
        const full = DIR + name;
        const info = await FileSystem.getInfoAsync(full, { size: true });
        if (!info.exists) continue;

        const metaPath = full.replace(/\.m4a$/i, '.json');
        let createdAt: string | undefined;
        let durationMs: number | undefined | null;

        const metaInfo = await FileSystem.getInfoAsync(metaPath);
        if (metaInfo.exists) {
          try {
            const raw = await FileSystem.readAsStringAsync(metaPath);
            const meta = JSON.parse(raw);
            createdAt = meta.createdAt;
            durationMs = meta.durationMs;
          } catch {}
        }
        if (!createdAt && (info as any).modificationTime) {
          createdAt = new Date((info as any).modificationTime * 1000).toISOString();
        }

        list.push({
          name,
          uri: info.uri,
          size: (info as any).size ?? null,
          createdAt,
          durationMs: durationMs ?? null,
        });
      }
      list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '') || b.name.localeCompare(a.name));
      setItems(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    load();
    return () => { stopCurrentSound(); };
  }, [load, stopCurrentSound]));

  useEffect(() => {
    return () => { stopCurrentSound(); };
  }, [stopCurrentSound]);

  const play = async (uri: string) => {
    try {
      if (soundRef.current && currentUri === uri) {
        const status = await soundRef.current.getStatusAsync();
        if (status.isLoaded) {
          if (status.isPlaying) { await soundRef.current.pauseAsync(); setIsPlaying(false); }
          else { await soundRef.current.playAsync(); setIsPlaying(true); }
        }
        return;
      }
      await stopCurrentSound();
      const { sound } = await Audio.Sound.createAsync({ uri }, { shouldPlay: true, progressUpdateIntervalMillis: 250 });
      soundRef.current = sound;
      setCurrentUri(uri);
      setIsPlaying(true);
      sound.setOnPlaybackStatusUpdate((s: any) => {
        if (!s || !('isLoaded' in s) || !s.isLoaded) return;
        if ('isPlaying' in s) setIsPlaying(!!s.isPlaying);
        if (s.didJustFinish) stopCurrentSound();
      });
    } catch {
      await stopCurrentSound();
    }
  };

  const del = (item: Item) => {
    const metaFsPath = item.uri.replace(/\.m4a$/i, '.json');
    Alert.alert('Delete recording?', item.name, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          if (currentUri === item.uri) await stopCurrentSound();
          await FileSystem.deleteAsync(item.uri, { idempotent: true }).catch(()=>{});
          await FileSystem.deleteAsync(metaFsPath, { idempotent: true }).catch(()=>{});
          load();
        }
      }
    ]);
  };

  // --- New: share/export ---
  const shareItem = async (item: Item) => {
    try {
      await Sharing.shareAsync(item.uri);
    } catch {
      Alert.alert('Share failed', 'Could not share this recording.');
    }
  };

  // --- New: rename (audio + metadata) ---
  const renameItem = async (item: Item, newBaseName: string) => {
    const safe = newBaseName.replace(/[^\w\-._ ]+/g, '').trim();
    if (!safe) {
      Alert.alert('Invalid name', 'Please enter a valid name.');
      return;
    }
    const newM4A = `${DIR}${safe}.m4a`;
    const oldM4A = item.uri;
    const oldJSON = oldM4A.replace(/\.m4a$/i, '.json');
    const newJSON = newM4A.replace(/\.m4a$/i, '.json');

    const exists = await FileSystem.getInfoAsync(newM4A);
    if (exists.exists) {
      Alert.alert('Name taken', 'A recording with that name already exists.');
      return;
    }

    try {
      await FileSystem.moveAsync({ from: oldM4A, to: newM4A }).catch(() => { throw new Error('audio'); });
      const metaInfo = await FileSystem.getInfoAsync(oldJSON);
      if (metaInfo.exists) {
        try {
          await FileSystem.moveAsync({ from: oldJSON, to: newJSON });
        } catch {/* ignore */}
      }
      await load();
    } catch {
      Alert.alert('Rename failed', 'Unable to rename this recording.');
    }
  };

  // --- New: context menu on long-press ---
  const openContextMenu = (item: Item) => {
    const doDelete = () => del(item);
    const doRename = () => {
      const base = item.name.replace(/\.m4a$/i, '');
      setRenameText(base);
      setRenameTarget(item);
    };
    const doShare = () => shareItem(item);

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', 'Rename', 'Share/Download', 'Delete'],
          destructiveButtonIndex: 3,
          cancelButtonIndex: 0,
          userInterfaceStyle: 'dark',
        },
        (i) => {
          if (i === 1) doRename();
          else if (i === 2) doShare();
          else if (i === 3) doDelete();
        }
      );
    } else {
      Alert.alert(
        item.name,
        undefined,
        [
          { text: 'Rename', onPress: doRename },
          { text: 'Share/Download', onPress: doShare },
          { text: 'Delete', style: 'destructive', onPress: doDelete },
          { text: 'Cancel', style: 'cancel' },
        ],
        { cancelable: true }
      );
    }
  };

  const renderItem = ({ item }: { item: Item }) => {
    const dt = item.createdAt ? new Date(item.createdAt) : undefined;
    const when = dt ? dt.toLocaleString() : '';
    const isCurrent = currentUri === item.uri;

    return (
      <Pressable
        onPress={() => onOpen?.({ name: item.name, uri: item.uri })}
        onLongPress={() => openContextMenu(item)}
        delayLongPress={300}
        android_ripple={{ color: 'rgba(255,255,255,0.08)' }}
        accessibilityRole="button"
        accessibilityLabel={`Open ${item.name}`}
        style={({ pressed }) => [
          {
            backgroundColor: isCurrent ? colors.border1 : colors.border,
            borderRadius: vs(15),
            padding: vs(15),
            marginBottom: vs(15),
            borderWidth: vs(1),
            borderColor: isCurrent ? colors.border1 : colors.border,
            opacity: pressed ? 0.92 : 1,
          },
        ]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.textSecondary, fontSize: vs(16) }} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={{ color: colors.textTertiary ?? 'rgba(255,255,255,0.6)', marginTop: vs(8) }}>
              {when}  •  {formatDuration(item.durationMs)}  •  {formatBytes(item.size)}
            </Text>
          </View>
          <Pressable
    onPress={() => play(item.uri)}
    hitSlop={s(8)}
    accessibilityRole="button"
    accessibilityLabel={
      isCurrent && isPlaying ? `Pause ${item.name}` : `Play ${item.name}`
    }
    style={{ padding: vs(8), marginLeft: vs(12) }}
  >
    <Feather
      name={isCurrent && isPlaying ? 'pause' : 'play'}
      size={vs(20)}
      color={colors.textTertiary}
    />
  </Pressable>
</View>
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Rename modal */}
      <Modal
        visible={!!renameTarget}
        transparent
        animationType="fade"
        onRequestClose={() => setRenameTarget(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Rename recording</Text>
            <TextInput
              value={renameText}
              onChangeText={setRenameText}
              placeholder="New name (without .m4a)"
              placeholderTextColor={colors.textTertiary ?? 'rgba(255,255,255,0.6)'}
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.modalInput}
            />
            <View style={styles.modalActions}>
              <Pressable onPress={() => setRenameTarget(null)} style={styles.modalBtnGhost}>
                <Text style={{ color: colors.textSecondary }}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={async () => {
                  if (renameTarget) {
                    const base = renameText.replace(/\.m4a$/i, '');
                    await renameItem(renameTarget, base);
                  }
                  setRenameTarget(null);
                }}
                style={styles.modalBtnPrimary}
              >
                <Text style={{ color: '#fff', fontWeight: '600' }}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <FlatList
        data={items}
        keyExtractor={(it) => it.uri}
        renderItem={renderItem}
        contentContainerStyle={contentContainerStyle}
        style={styles.flatListContainer}
        ListEmptyComponent={
          <View style={{ padding: vs(16) }}>
            <Text style={{ color: colors.textTertiary ?? 'rgba(255,255,255,0.6)' }}>
              {loading ? 'Loading…' : emptyText}
            </Text>
          </View>
        }
        //ListHeaderComponent={<View style={{ height: topSpacer ?? 0 }} />}
        refreshing={loading}
        onRefresh={load}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flatListContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: vs(20),
  },
  modalCard: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: colors.background,
    borderRadius: vs(16),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: vs(16),
  },
  modalTitle: {
    color: colors.textPrimary,
    fontSize: vs(16),
    marginBottom: vs(12),
  },
  modalInput: {
    color: colors.textPrimary,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: vs(10),
    paddingHorizontal: vs(12),
    paddingVertical: vs(10),
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: vs(14),
    gap: vs(12),
  },
  modalBtnGhost: { padding: vs(10) },
  modalBtnPrimary: {
    paddingVertical: vs(10),
    paddingHorizontal: vs(14),
    borderRadius: vs(10),
    backgroundColor: colors.background,
  },
});
