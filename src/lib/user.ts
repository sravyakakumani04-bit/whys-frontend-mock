import AsyncStorage from '@react-native-async-storage/async-storage';
import { lookupUserByEmail, lookupUserByUsername } from './backend';
const KEY = 'whys.userId';

export async function getOrFailUserId({ email, username }:{ email?:string; username?:string }) {
  const cached = await AsyncStorage.getItem(KEY);
  if (cached) return cached;
  const { user } = email
    ? await lookupUserByEmail(email)
    : await lookupUserByUsername(String(username));
  await AsyncStorage.setItem(KEY, user.id);
  return user.id;
}
