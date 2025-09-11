// 
import React from 'react';
import { View, Text, FlatList, StyleSheet, Platform } from 'react-native';
import HeaderBar from '../components/HeaderBar';
import NavBar from '../components/NavigationBar'; // or PillNavBar
import { colors } from '../theme/colors';
import { s, vs } from '../theme/layout';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Conversation from '../components/Conversation';
import type { RootStackParamList } from '../navigation/types';
import type { AppStackParamList } from '../navigation/types';
type Nav = NativeStackNavigationProp<AppStackParamList>

export default function HomeScreen() {
  const navigation = useNavigation<Nav>(); 
  const [headerH, setHeaderH] = React.useState(56);//headerH initial 56 .thrn functions keeps updating it after evry render
  const [active, setActive] = React.useState<'convo' | 'todo'>('convo'); //takes teo values .initially convo is made active
  const [refreshToken, setRefreshToken] = React.useState(0);

  return (
    <View style={styles.screen}>
      {/* FIXED HEADER */}
      <View
        style={styles.headerWrap}
        onLayout={(e) => setHeaderH(e.nativeEvent.layout.height)}//only rerendes after changer in orientation
        pointerEvents="box-none" //only children can receive touches
      >
        <HeaderBar
          active={active}
          onTabChange={setActive} //when called render when new value
          onSearchPress={() => console.log('search')}
          onBellPress={() => console.log('bell')}
        />
      </View>

      {/* CONTENT */}
      {active === 'convo' ? (
        
        <Conversation
          //topSpacer={headerH + vs(0)}
          key={refreshToken} 
          showHeader={false}
          allowDelete={true}
          emptyText="No recordings yet. Tap the mic to start."
          contentContainerStyle={[styles.content, { paddingTop: headerH + vs(10) }]}
          onOpen={(row) => {
          navigation.navigate('Detail', {
            name: row.name,
            uri: row.uri,
          });
        }}
        />
      ) : (
        <FlatList
          data={Array.from({ length: 12 }, (_, i) => `• To-Do item placeholder ${i + 1}`)}
          keyExtractor={(_, i) => `todo-${i}`}
          renderItem={({ item }) => <Text style={styles.line}>{item}</Text>}
          contentContainerStyle={[styles.content, { paddingTop: headerH + vs(8) }]}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* BOTTOM NAV - now handles recording globally */}
      <NavBar
        //onLeftPress={() => navigation.navigate('Record' as never)}
        //onRightPress={() => navigation.navigate('History' as never)}
        onLeftPress={()=>console.log('Home')}
        onRightPress={()=>console.log('person')}
        active="center"
        onRecordingComplete={(recordingUri: string) => {
        console.log('New recording saved:', recordingUri); // Optional: log the URI
        setRefreshToken(x => x + 1); // refresh conversations
  }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },

  headerWrap: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    zIndex: 20,
    elevation: 12,
    backgroundColor: colors.background,
    ...(Platform.OS === 'ios'
      ? { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } }
      : {}),
  },

  content: {
    paddingHorizontal: s(10),
    paddingBottom: vs(100), // space for bottom nav
    backgroundColor:colors.background
  },

  // ✅ readable on dark bg
  line: { color: colors.textPrimary, fontSize: 16, marginBottom: vs(8) },
});

