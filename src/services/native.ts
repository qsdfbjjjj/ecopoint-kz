import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Coordinates } from '../types';

/** Запрос разрешения и получение текущих координат (GPS) */
export async function getUserLocation(): Promise<Coordinates> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Доступ к геолокации запрещён. Разрешите его в настройках телефона');
  }
  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  return { latitude: position.coords.latitude, longitude: position.coords.longitude };
}

/** Запрос разрешения и съёмка фотоотчёта камерой. null — пользователь отменил съёмку */
export async function takeReportPhoto(): Promise<string | null> {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Доступ к камере запрещён. Разрешите его в настройках телефона');
  }
  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    quality: 0.6,
    allowsEditing: true,
    aspect: [4, 3],
  });
  if (result.canceled || result.assets.length === 0) return null;
  return result.assets[0].uri;
}

/** Альтернатива: выбор фото из галереи */
export async function pickReportPhoto(): Promise<string | null> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Доступ к галерее запрещён. Разрешите его в настройках телефона');
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.6,
  });
  if (result.canceled || result.assets.length === 0) return null;
  return result.assets[0].uri;
}
