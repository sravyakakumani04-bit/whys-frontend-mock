import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, FlatList, Alert, useWindowDimensions } from 'react-native';
import * as FileSystem from 'expo-file-system';
import { Audio } from 'expo-av';
import { useFocusEffect } from '@react-navigation/native';

type Item = {
  name: string;              // rec-....m4a
  uri: string;               // file://...
  size?: number | null;      // bytes
  createdAt?: string;        // ISO
  durationMs?: number | null;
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

export default function HistoryScreen() {
  const { width } = useWindowDimensions();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUri, setCurrentUri] = useState<string | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);

  const t = useMemo(() => {
    const isWide = width >= 420;
    return {
      gap: isWide ? 16 : 12, pad: isWide ? 16 : 12, radius: 12,
      border: 'rgba(255,255,255,0.08)', bg: '#0B0B0F', surface: 'rgba(255,255,255,0.06)',
      text: '#fff', primary: '#6C5CE7', danger: '#FF3B30', subtle: 'rgba(255,255,255,0.6)',
    };
  }, [width]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const dirInfo = await FileSystem.getInfoAsync(DIR);
      if (!dirInfo.exists) {
        setItems([]); setLoading(false); return;
      }
      const names = await FileSystem.readDirectoryAsync(DIR);
      const m4a = names.filter(n => n.toLowerCase().endsWith('.m4a'));

      const list: Item[] = [];
      for (const name of m4a) {
        const full = DIR + name;
        const info = await FileSystem.getInfoAsync(full, { size: true });
        if (!info.exists) continue;

        // try sidecar meta (rec-xxx.json)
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
          size: info.size ?? null,
          createdAt,
          durationMs: durationMs ?? null,
        });
      }
      // newest first by createdAt (fallback name)
      list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '') || b.name.localeCompare(a.name));
      setItems(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));
  useEffect(() => () => { if (soundRef.current) soundRef.current.unloadAsync().catch(()=>{}); }, []);

  const play = async (uri: string) => {
    try {
      if (soundRef.current) { await soundRef.current.unloadAsync().catch(()=>{}); soundRef.current = null; }
      const { sound } = await Audio.Sound.createAsync({ uri }, { shouldPlay: true });
      soundRef.current = sound;
      setCurrentUri(uri);
      sound.setOnPlaybackStatusUpdate((s: any) => {
        if (s.didJustFinish) {
          sound.unloadAsync().catch(()=>{});
          soundRef.current = null;
          setCurrentUri(null);
        }
      });
    } catch (e) { /* no-op */ }
  };

  const del = (item: Item) => {
    const meta = item.uri.replace(/\.m4a$/i, '.json');
    const metaFsPath = meta; // same URI scheme for FileSystem
    Alert.alert('Delete recording?', item.name, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive',
        onPress: async () => {
          if (soundRef.current) { await soundRef.current.unloadAsync().catch(()=>{}); soundRef.current = null; }
          await FileSystem.deleteAsync(item.uri, { idempotent: true }).catch(()=>{});
          await FileSystem.deleteAsync(metaFsPath, { idempotent: true }).catch(()=>{});
          load();
        }
      }
    ]);
  };

  const renderItem = ({ item }: { item: Item }) => {
    const dt = item.createdAt ? new Date(item.createdAt) : undefined;
    const when = dt ? dt.toLocaleString() : '';
    return (
      <View style={{ backgroundColor: t.surface, borderRadius: t.radius, padding: t.pad, marginBottom: t.gap, borderWidth: 1, borderColor: t.border }}>
        <Text style={{ color: t.text, fontWeight: '600' }}>{item.name}</Text>
        <Text style={{ color: t.subtle, marginTop: 4 }}>
          {when}  •  {formatDuration(item.durationMs)}  •  {formatBytes(item.size)}
        </Text>
        <View style={{ flexDirection: 'row', gap: t.gap, marginTop: t.pad }}>
          <Pressable onPress={() => play(item.uri)} style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: t.border }}>
            <Text style={{ color: t.text }}>{currentUri === item.uri ? 'Playing…' : 'Play'}</Text>
          </Pressable>
          <Pressable onPress={() => del(item)} style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: t.border }}>
            <Text style={{ color: '#FF3B30' }}>Delete</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, padding: t.pad }}>
      <Text style={{ color: t.text, fontSize: 20, fontWeight: '700', marginBottom: t.pad }}>History</Text>
      {loading ? (
        <Text style={{ color: t.subtle }}>Loading…</Text>
      ) : items.length === 0 ? (
        <Text style={{ color: t.subtle }}>No recordings yet. Make one on the Record tab.</Text>
      ) : (
        <FlatList data={items} keyExtractor={(it) => it.uri} renderItem={renderItem} contentContainerStyle={{ paddingBottom: 40 }} />
      )}
    </View>
  );
}
