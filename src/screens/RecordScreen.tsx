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