import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'carnet:sessions:v1';

// Tout tient dans une seule clé : les séances sont peu nombreuses et
// toujours lues d'un bloc.
export async function loadSessions() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch (e) {
    console.warn('Lecture des séances impossible', e);
    return [];
  }
}

export async function saveSessions(list) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(list));
    return true;
  } catch (e) {
    console.warn('Enregistrement impossible', e);
    return false;
  }
}
