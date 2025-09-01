// src/components/PillNavBar.tsx
import React from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  Platform,
  Alert,
  Modal,
  TextInput,
  Text,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import { s, vs } from '../theme/layout';
import { colors } from '../theme/colors';
import RecordingOverlay from './RecordingOverlay';

type Props = {
  onLeftPress?: () => void;
  onRightPress?: () => void;
  active?: 'left' | 'center' | 'right';
  onRecordingComplete?: (recordingUri: string) => void;
};

export default function NavBar({
  onLeftPress,
  onRightPress,
  active = 'center',
  onRecordingComplete,
}: Props) {
  const insets = useSafeAreaInsets();

  // ----- Recording state -----
  const [showRecorder, setShowRecorder] = React.useState(false);//initially overlay not shown
  const [isPaused, setIsPaused] = React.useState(false);
  const [elapsedMs, setElapsedMs] = React.useState(0);
  const [recording, setRecording] = React.useState<Audio.Recording | null>(null);
  const recordingRef = React.useRef<Audio.Recording | null>(null); // for cleanup stability
  const tickRef = React.useRef<ReturnType<typeof setInterval> | null>(null); //setIntervals returns different tyoes so generalise

  // ----- Save As state -----
  const [saveAsVisible, setSaveAsVisible] = React.useState(false);
  const [saveName, setSaveName] = React.useState('');
  const [pendingTempUri, setPendingTempUri] = React.useState<string | null>(null);

  // Keep ref in sync.when recording values changes anywhere it is assigned 
  React.useEffect(() => {
    recordingRef.current = recording;
  }, [recording]);

  // Timer label
  const elapsedLabel = React.useMemo(() => {
    const sTotal = Math.floor(elapsedMs / 1000);
    const mm = String(Math.floor(sTotal / 60)).padStart(2, '0');
    const ss = String(sTotal % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }, [elapsedMs]);

  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      stopTimer();
      // best effort stop/unload if still alive
      try {
        recordingRef.current?.stopAndUnloadAsync();
      } catch {}
    };
  }, []);

  // ---- Permission ----
  const requestPermission = async (): Promise<boolean> => {
    try {
      const { status } = await Audio.requestPermissionsAsync();//Pops the system permission dialog (if not already decided) and waits for the user to Allow / Don’t Allow.
      const granted = status === 'granted';
      if (!granted) {
        Alert.alert(
          'Permission Required',
          'Please allow microphone access to record audio.',
          [{ text: 'OK' }],
        );
      }
      return granted;
    } catch (error) {
      console.error('Error requesting audio permission:', error);
      return false;
    }
  };//returns boolean if granted true else false

  // ---- Timer helpers ----
  const startTimer = () => {
    if (tickRef.current) clearInterval(tickRef.current);//if a timer is already running clear it
    tickRef.current = setInterval(() => setElapsedMs((t) => t + 1000), 1000);// timer run evert 1s and added to rlsasped ms 
  };
  const stopTimer = () => {
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = null;
  };

  // ---- Start / Pause / Stop / Cancel ----
  const startRecording = async () => {
    const ok = await requestPermission();//calls this function true if granted
    if (!ok) return;

    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
        staysActiveInBackground: true, // background recording
      });//how. should tge audio recorded
//this function returns recording and status ,newrecording is the instance
      const { recording: newRecording } = await Audio.Recording.createAsync({
        android: {
          extension: '.m4a',
          outputFormat: Audio.AndroidOutputFormat.MPEG_4,
          audioEncoder: Audio.AndroidAudioEncoder.AAC,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
        },
        ios: {
          extension: '.m4a',
          outputFormat: Audio.IOSOutputFormat.MPEG4AAC,
          audioQuality: Audio.IOSAudioQuality.HIGH,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
        web: {
          mimeType: 'audio/webm',
          bitsPerSecond: 128000,
        },
      });

      setRecording(newRecording);//letting know that recording is active
      setElapsedMs(0);//set time to 0
      setIsPaused(false);//
      setShowRecorder(true);//show the overlay
      startTimer();//

      console.log('Recording started');
    } catch (error) {
      console.error('Failed to start recording:', error);
      Alert.alert('Error', 'Failed to start recording. Please try again.');
    }
  };
  // in expo startAsynce and pauseAsync and similar functon are methods of Audio.Recording class 
  const pauseRecording = async () => {
    if (!recording) return;
    try {
      if (isPaused) {
        await recording.startAsync(); // resume
        setIsPaused(false);
        startTimer();
        console.log('Recording resumed');
      } else {
        await recording.pauseAsync();
        setIsPaused(true);
        stopTimer();
        console.log('Recording paused');
      }
    } catch (error) {
      console.error('Failed to pause/resume recording:', error);
    }
  };

  const stopRecording = async () => {
    if (!recording) return;

    try {
      stopTimer();
      await recording.stopAndUnloadAsync();//Stop recording and finalize the file, releasing the recorder’s resources. After this, you can’t resume; create a new recorder for the next take.
      const uri = recording.getURI();//Returns the local file URI for the recording. Most useful after

      if (uri) {
        // Store temp and show Save As modal
        setPendingTempUri(uri);
        setSaveName(''); // optional: prefill with something
        setSaveAsVisible(true);//modal pop up to save file name
      }

      // Hide overlay & reset UI state
      setRecording(null);
      setShowRecorder(false);
      setElapsedMs(0);
      setIsPaused(false);

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: false,
        shouldDuckAndroid: false,
        playThroughEarpieceAndroid: false,
        staysActiveInBackground: false,
      });
    } catch (error) {
      console.error('Failed to stop recording:', error);
      Alert.alert('Error', 'Failed to stop recording.');
    }
  };

  const cancelRecording = async () => {
    if (!recording) return;

    try {
      stopTimer();
      await recording.stopAndUnloadAsync();

      const uri = recording.getURI();
      if (uri) {
        await FileSystem.deleteAsync(uri, { idempotent: true });//delete the uri 
      }

      setRecording(null);
      setShowRecorder(false);
      setElapsedMs(0);
      setIsPaused(false);

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: false,
        shouldDuckAndroid: false,
        playThroughEarpieceAndroid: false,
        staysActiveInBackground: false,
      });

      console.log('Recording cancelled');
    } catch (error) {
      console.error('Failed to cancel recording:', error);
    }
  };

  /**
 * sanitizeFileName
 * ----------------
 * Turn any user-provided text into a filesystem-friendly base name.
 *
 * Steps:
 * 1) Strip any character that is NOT a letter, digit, underscore, space, or hyphen.
 * 2) Trim leading/trailing spaces.
 * 3) Replace any run of spaces with a single underscore.
 * 4) If nothing remains, fall back to "recording_<timestamp>" so the name is never empty.
 */

  // ---- Save As flow ----
  const sanitizeFileName = (raw: string) => {
    const cleaned = raw.replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '_');
    return cleaned || `recording_${Date.now()}`;
  };
/**
 * uniquifyPath
 * ------------
 * Ensures a file path is unique by appending an incrementing suffix
 * like " (2)", " (3)", ... before the extension.
 *
 * Steps:
 * 1) Find the last dot to split the incoming `basePath` into:
 *    - `stem` (everything before the dot)
 *    - `ext`  (the dot and everything after it, or empty if none)
 * 2) Start with `attempt = basePath`.
 * 3) Check if a file already exists at `attempt` via `FileSystem.getInfoAsync`.
 *    - If it does NOT exist, return `attempt` (we found a free path).
 *    - If it DOES exist, set `attempt = "<stem> (i)<ext>"` and increment `i`.
 * 4) Safety valve: if `i` exceeds 99, fall back to a timestamped name
 *    (`<stem>_<Date.now()><ext>`) and return that.
 */
  const uniquifyPath = async (basePath: string) => {
    const dot = basePath.lastIndexOf('.');
    const stem = dot > -1 ? basePath.slice(0, dot) : basePath;
    const ext = dot > -1 ? basePath.slice(dot) : '';
    let attempt = basePath;
    let i = 2;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const info = await FileSystem.getInfoAsync(attempt);
      if (!info.exists) return attempt;
      attempt = `${stem} (${i})${ext}`;
      i++;
      if (i > 99) return `${stem}_${Date.now()}${ext}`; // fallback
    }
  };

  const confirmSave = async () => {
    try {
      if (!pendingTempUri) return;

      const dir = `${FileSystem.documentDirectory}recordings/`;
      await FileSystem.makeDirectoryAsync(dir, { intermediates: true });

      let base = sanitizeFileName(saveName || '');
      if (!base.toLowerCase().endsWith('.m4a')) base += '.m4a';
      const dest = await uniquifyPath(dir + base);

      await FileSystem.copyAsync({ from: pendingTempUri, to: dest });
      // Best-effort clean temp
      await FileSystem.deleteAsync(pendingTempUri, { idempotent: true }).catch(() => {});

      setSaveAsVisible(false);
      setSaveName('');
      setPendingTempUri(null);

      console.log('Recording saved to:', dest);
      onRecordingComplete?.(dest);
    } catch (e) {
      console.error('Save failed:', e);
      Alert.alert('Error', 'Could not save the recording.');
    }
  };

  const discardSave = async () => {
    try {
      if (pendingTempUri) {
        await FileSystem.deleteAsync(pendingTempUri, { idempotent: true });
      }
    } catch {}
    setSaveAsVisible(false);
    setSaveName('');
    setPendingTempUri(null);
    console.log('Recording discarded');
  };

  // ---- UI bits ----
  const handleCenterPress = () => {
    if (showRecorder) stopRecording();
    else startRecording();
  };//when mic pressed and overlay is lready present then sto[p recording]

  const leftColor = active === 'left' ? colors.navIconActive : colors.navIconInactive;
  const rightColor = active === 'right' ? colors.navIconActive : colors.navIconInactive;
  const micIcon = showRecorder ? 'stop-circle' : 'mic';
  const micColor = showRecorder ? '#ff4444' : colors.navMicIcon;

  return (
    <>
      <View style={[styles.wrap, { bottom: Math.max(insets.bottom, vs(5)) }]}>
        <View style={styles.pill}>
          {/* Left */}
          <Pressable onPress={onLeftPress} style={styles.sideBtn} hitSlop={s(10)}>
            <Feather name="home" size={s(24)} color={leftColor} />
          </Pressable>

          {/* Center mic */}
          <Pressable onPress={handleCenterPress} style={styles.centerBtnWrap} hitSlop={s(12)}>
            <LinearGradient
              colors={[colors.gradientA_start, colors.gradientA_end]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.centerBtn}
            >
              <Feather name={micIcon} size={s(26)} color={micColor} />
            </LinearGradient>
          </Pressable>

          {/* Right */}
          <Pressable onPress={onRightPress} style={styles.sideBtn} hitSlop={s(10)}>
            <Feather name="user" size={s(24)} color={rightColor} />
          </Pressable>
        </View>
      </View>

      {/* his line connects your overlay UI to the parent’s current state (showRecorder, isPaused, elapsedLabel) and the parent’s actions (pauseRecording, cancelRecording, stopRecording). When those state values change, React re-renders and the child gets updated props. */}
      {/* Recording Overlay */}
      <RecordingOverlay
        visible={showRecorder}
        isPaused={isPaused}
        elapsedLabel={elapsedLabel}
        onPauseToggle={pauseRecording}
        onCancel={cancelRecording}
        onStop={stopRecording}
      />
 
      {/* Save As Modal */}
      <Modal visible={saveAsVisible} transparent animationType="fade" onRequestClose={discardSave}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Save recording as</Text>

            <TextInput
              value={saveName}
              onChangeText={setSaveName}
              placeholder="e.g., Standup_2025-08-28"
              placeholderTextColor={colors.textSecondary}
              style={styles.modalInput}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={confirmSave}
            />

            <View style={styles.modalBtns}>
              <Pressable style={[styles.btn, styles.btnGhost]} onPress={discardSave}>
                <Text style={styles.btnGhostText}>Discard</Text>
              </Pressable>
              <Pressable style={[styles.btn, styles.btnPrimary]} onPress={confirmSave}>
                <Text style={styles.btnPrimaryText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    borderRadius: 9999,
    paddingHorizontal: s(20),
    height: vs(60),
    minWidth: s(260),
    ...Platform.select({
      ios: {
        shadowColor: colors.navGlow,
        shadowOpacity: 0.35,
        shadowRadius: vs(5),
        shadowOffset: { width: 0, height: 0 },
      },
      android: { elevation: 12 },
    }),
  },
  sideBtn: {
    paddingHorizontal: s(16),
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerBtnWrap: {
    transform: [{ translateY: -vs(1) }],
    borderRadius: 9999,
  },
  centerBtn: {
    width: s(70),
    height: s(70),
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: colors.navGlow,
        shadowOpacity: 1,
        shadowRadius: vs(0),
        shadowOffset: { width: 0, height: 0 },
      },
      android: { elevation: 14 },
    }),
  },

  // Modal styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCard: {
    width: '86%',
    borderRadius: 16,
    padding: s(16),
    backgroundColor: colors.background,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 8 },
      },
      android: { elevation: 8 },
    }),
  },
  modalTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: vs(10),
  },
  modalInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: s(12),
    paddingVertical: vs(10),
    color: colors.textPrimary,
    fontSize: 16,
  },
  modalBtns: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: s(12),
    marginTop: vs(14),
  },
  btn: {
    borderRadius: 10,
    paddingHorizontal: s(14),
    paddingVertical: vs(10),
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: s(96),
  },
  btnGhost: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  btnGhostText: {
    color: colors.textSecondary,
    fontWeight: '600',
  },
  btnPrimary: {
    backgroundColor: colors.gradientA_end,
  },
  btnPrimaryText: {
    color: '#fff',
    fontWeight: '700',
  },
});
