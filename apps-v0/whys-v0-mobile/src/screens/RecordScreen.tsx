// import { useEffect, useMemo, useRef, useState } from 'react';
// import { View, Text, Pressable, useWindowDimensions, ActivityIndicator, Platform, Alert } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import { Audio } from 'expo-av';
// import * as FileSystem from 'expo-file-system';
// import type { PermissionStatus } from 'expo-modules-core';
// import { uploadRecordingAsync, getJobAsync } from '../services/test';

// export default function RecordScreen() {
//   const [permission, setPermission] = useState<PermissionStatus | null>(null);
//   const [recording, setRecording] = useState<Audio.Recording | null>(null);
//   const [isRecording, setIsRecording] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [jobId, setJobId] = useState<string | null>(null);
//   const [status, setStatus] = useState<'idle'|'uploading'|'queued'|'processing'|'done'|'failed'>('idle');
//   const [transcript, setTranscript] = useState('');
//   const [summary, setSummary] = useState('');
//   const [lastSavedUri, setLastSavedUri] = useState<string | null>(null);
//   const [lastSavedSize, setLastSavedSize] = useState<number | null>(null);
//   const pollRef = useRef<ReturnType<typeof setTimeout> | null>(null);
//   const jobIdRef = useRef<string | null>(null);
//   const { width } = useWindowDimensions();
//   const isBusy = isRecording || ['uploading','queued','processing'].includes(status);

//   const t = useMemo(() => {
//     const isWide = width >= 420;
//     return {
//       gap: isWide ? 16 : 12, pad: isWide ? 16 : 12, radius: 12,
//       border: 'rgba(255,255,255,0.08)', bg: '#0B0B0F', surface: 'rgba(255,255,255,0.06)',
//       text: '#fff', primary: '#6C5CE7', danger: '#FF3B30', subtle: 'rgba(255,255,255,0.6)',
//     };
//   }, [width]);

//   useEffect(() => {
//     (async () => {
//       const resp = await Audio.requestPermissionsAsync();
//       setPermission(resp.status);
//       if (resp.status !== 'granted') setError('Microphone permission is required.');

//       await Audio.setAudioModeAsync({
//         allowsRecordingIOS: true,
//         playsInSilentModeIOS: true,
//         staysActiveInBackground: false,
//         interruptionModeIOS: 1,
//         shouldDuckAndroid: true,
//         playThroughEarpieceAndroid: false,
//       });
//     })();
//     return () => { if (pollRef.current) clearTimeout(pollRef.current); };
//   }, []);

//   const start = async () => {
//     setError(null); setTranscript(''); setSummary(''); setJobId(null); setStatus('idle');
//     try {
//       if (permission !== 'granted') { setError('Microphone permission is required.'); return; }
//       const rec = new Audio.Recording();
//       await rec.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
//       await rec.startAsync();
//       setRecording(rec); setIsRecording(true);
//     } catch (e: any) { setError(e?.message || 'Failed to start recording.'); }
//   };

//   // helper: persist copy inside app documents/
//   const persistCopy = async (tempUri: string) => {
//     const DIR = FileSystem.documentDirectory + 'recordings/';
//     const info = await FileSystem.getInfoAsync(DIR);
//     if (!info.exists) await FileSystem.makeDirectoryAsync(DIR, { intermediates: true });

//     const name = `rec-${new Date().toISOString().replace(/[:.]/g, '-')}.m4a`;
//     const dst = DIR + name;

//     await FileSystem.copyAsync({ from: tempUri, to: dst });

//     // 🔧 FIX: request size and narrow by exists before reading size
//     const finfo = await FileSystem.getInfoAsync(dst, { size: true });
//     setLastSavedUri(dst);
//     if (finfo.exists) {
//       setLastSavedSize(finfo.size ?? null);
//       console.log('Saved copy at:', dst, 'size:', finfo.size);
//     } else {
//       setLastSavedSize(null);
//       console.log('Saved copy at:', dst);
//     }
//     return dst;
//   };

//   const stop = async () => {
//     try {
//       if (!recording) return;
//       await recording.stopAndUnloadAsync();
//       setIsRecording(false);
//       const uri = recording.getURI() || '';
//       setRecording(null);

//       // persist a local copy (no server needed for the self-test)
//       try {
//         await persistCopy(uri);
//         Alert.alert('Recorded!', 'Saved a local copy in app storage.');
//       } catch (e) {
//         console.warn('Save copy failed:', e);
//       }

//       // --- End-to-end upload (optional; requires your API running) ---
//       // setStatus('uploading');
//       // const { jobId: newJobId } = await uploadRecordingAsync(uri);
//       // jobIdRef.current = newJobId; setJobId(newJobId); setStatus('queued');
//       // (start your poller here if you want to test upload now)
//       // ---------------------------------------------------------------

//     } catch (e: any) {
//       setError(e?.message || 'Failed to stop recording.');
//       setIsRecording(false); setRecording(null);
//     }
//   };

//   // one-tap self-test: record 3 seconds then stop
//   const selfTest = async () => {
//     try {
//       await start();
//       setTimeout(() => stop(), 3000);
//     } catch {}
//   };

//   // quick local playback of the last saved file
//   const playLast = async () => {
//     try {
//       if (!lastSavedUri) { Alert.alert('Nothing to play', 'Make a test recording first.'); return; }
//       const { sound } = await Audio.Sound.createAsync({ uri: lastSavedUri });
//       await sound.playAsync();
//     } catch (e) {
//       Alert.alert('Playback error', String(e));
//     }
//   };

//   const onToggle = () => (isRecording ? stop() : start());

//   const headerText =
//     isRecording ? 'Recording…' :
//     status === 'uploading' ? 'Uploading…' :
//     status === 'queued' ? 'Queued…' :
//     status === 'processing' ? 'Transcribing…' :
//     status === 'done' ? 'Done' : 'Tap to Record';

//   return (
//     <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
//       <View style={{ padding: t.pad }}>
//         <Text style={{ color: t.text, fontSize: 20, fontWeight: '700' }}>Record</Text>
//         {!!error && <Text style={{ color: t.danger, marginTop: 8 }}>{error}</Text>}

//         <View style={{ marginTop: t.pad, backgroundColor: t.surface, borderRadius: t.radius, padding: t.pad, borderWidth: 1, borderColor: t.border }}>
//           <Text style={{ color: t.subtle, marginBottom: 8 }}>{headerText}</Text>
//           <Pressable
//             onPress={onToggle}
//             disabled={isBusy}
//             style={{ backgroundColor: isRecording ? t.danger : t.primary, paddingVertical: 14, borderRadius: 999, alignItems: 'center' }}>
//             <Text style={{ color: '#fff', fontWeight: '700' }}>{isRecording ? 'Stop' : 'Start'}</Text>
//           </Pressable>

//           {/* self-test controls */}
//           <View style={{ flexDirection: 'row', gap: t.gap, marginTop: t.pad }}>
//             <Pressable onPress={selfTest} style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: t.border }}>
//               <Text style={{ color: t.text }}>Test 3s</Text>
//             </Pressable>
//             <Pressable onPress={playLast} style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: t.border }}>
//               <Text style={{ color: t.text }}>Play Last</Text>
//             </Pressable>
//           </View>

//           {!!lastSavedUri && (
//             <View style={{ marginTop: t.pad }}>
//               <Text style={{ color: t.subtle }}>Saved: {lastSavedUri.replace(/^file:\/\//,'')}</Text>
//               {lastSavedSize != null && <Text style={{ color: t.subtle }}>Size: {Math.round(lastSavedSize/1024)} KB</Text>}
//             </View>
//           )}
//         </View>
//       </View>
//     </SafeAreaView>
//   );
// }

import { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, useWindowDimensions, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import type { PermissionStatus } from 'expo-modules-core';

export default function RecordScreen() {
  const [permission, setPermission] = useState<PermissionStatus | null>(null);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSavedUri, setLastSavedUri] = useState<string | null>(null);
  const [lastSavedSize, setLastSavedSize] = useState<number | null>(null);
  const startAtRef = useRef<number | null>(null);
  const { width } = useWindowDimensions();

  const t = useMemo(() => {
    const isWide = width >= 420;
    return {
      gap: isWide ? 16 : 12, pad: isWide ? 16 : 12, radius: 12,
      border: 'rgba(255,255,255,0.08)', bg: '#0B0B0F', surface: 'rgba(255,255,255,0.06)',
      text: '#fff', primary: '#6C5CE7', danger: '#FF3B30', subtle: 'rgba(255,255,255,0.6)',
    };
  }, [width]);

  useEffect(() => {
    (async () => {
      const resp = await Audio.requestPermissionsAsync();
      setPermission(resp.status);
      if (resp.status !== 'granted') setError('Microphone permission is required.');

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
        interruptionModeIOS: 1,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
    })();
  }, []);

  const start = async () => {
    setError(null);
    try {
      if (permission !== 'granted') { setError('Microphone permission is required.'); return; }
      const rec = new Audio.Recording();
      await rec.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await rec.startAsync();
      startAtRef.current = Date.now();
      setRecording(rec);
      setIsRecording(true);
    } catch (e: any) {
      setError(e?.message || 'Failed to start recording.');
    }
  };

  const persistCopyWithMeta = async (tempUri: string, durationMs: number) => {
    const DIR = FileSystem.documentDirectory + 'recordings/';
    const info = await FileSystem.getInfoAsync(DIR);
    if (!info.exists) await FileSystem.makeDirectoryAsync(DIR, { intermediates: true });

    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const base = `rec-${stamp}`;
    const audioDst = DIR + `${base}.m4a`;
    const metaDst  = DIR + `${base}.json`;

    await FileSystem.copyAsync({ from: tempUri, to: audioDst });

    const finfo = await FileSystem.getInfoAsync(audioDst, { size: true });
    const size = finfo.exists ? finfo.size ?? null : null;

    // sidecar metadata file (size, duration, createdAt)
    const meta = {
      filename: `${base}.m4a`,
      createdAt: new Date().toISOString(),
      durationMs,
      size,
    };
    await FileSystem.writeAsStringAsync(metaDst, JSON.stringify(meta, null, 2), { encoding: FileSystem.EncodingType.UTF8 });

    setLastSavedUri(audioDst);
    setLastSavedSize(size);
    return { audioDst, metaDst };
  };

  const stop = async () => {
    try {
      if (!recording) return;
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI() || '';
      setIsRecording(false);
      setRecording(null);

      const durationMs = startAtRef.current ? (Date.now() - startAtRef.current) : 0;
      startAtRef.current = null;

      try {
        await persistCopyWithMeta(uri, durationMs);
        Alert.alert('Recorded!', 'Saved to History tab.');
      } catch (e) {
        console.warn('Save failed:', e);
      }
    } catch (e: any) {
      setError(e?.message || 'Failed to stop recording.');
      setIsRecording(false);
      setRecording(null);
      startAtRef.current = null;
    }
  };

  const toggle = () => (isRecording ? stop() : start());

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ padding: t.pad }}>
        <Text style={{ color: t.text, fontSize: 20, fontWeight: '700' }}>
          {isRecording ? 'Recording…' : 'Tap to Record'}
        </Text>
        {!!error && <Text style={{ color: t.danger, marginTop: 8 }}>{error}</Text>}

        <View style={{ marginTop: t.pad, backgroundColor: t.surface, borderRadius: t.radius, padding: t.pad, borderWidth: 1, borderColor: t.border }}>
          <Pressable
            onPress={toggle}
            style={{ backgroundColor: isRecording ? t.danger : t.primary, paddingVertical: 16, borderRadius: 999, alignItems: 'center' }}>
            <Text style={{ color: '#fff', fontWeight: '700' }}>
              {isRecording ? 'Stop' : 'Start'}
            </Text>
          </Pressable>

          
        </View>
      </View>
    </SafeAreaView>
  );
}
