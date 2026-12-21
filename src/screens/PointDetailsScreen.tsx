import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useLayoutEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import { EmptyView } from '../components/StateViews';
import { useTheme } from '../context/ThemeContext';
import { pickReportPhoto, takeReportPhoto } from '../services/native';
import { useAppDispatch, useAppSelector } from '../store';
import {
  addParticipation,
  selectEventsByPoint,
  selectPointById,
  toggleEventRegistration,
} from '../store/ecoSlice';
import { radius, spacing } from '../theme/colors';
import { RootStackParamList, WasteType } from '../types';
import { formatDistance } from '../utils/geo';
import { POINTS_PER_KG, WASTE_COLORS, WASTE_ICONS, WASTE_LABELS } from '../utils/waste';

type Props = NativeStackScreenProps<RootStackParamList, 'PointDetails'>;

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

export default function PointDetailsScreen({ route, navigation }: Props) {
  const { pointId, distanceKm } = route.params;
  const dispatch = useAppDispatch();
  const { colors } = useTheme();

  const point = useAppSelector((s) => selectPointById(s, pointId));
  const events = useAppSelector((s) => selectEventsByPoint(s, pointId));
  const registered = useAppSelector((s) => s.eco.registeredEventIds);

  const [wasteType, setWasteType] = useState<WasteType | null>(point?.wasteTypes[0] ?? null);
  const [weight, setWeight] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  useLayoutEffect(() => {
    if (point) navigation.setOptions({ title: point.name });
  }, [navigation, point]);

  const weightKg = useMemo(() => Number(weight.replace(',', '.')), [weight]);
  const weightValid = Number.isFinite(weightKg) && weightKg > 0 && weightKg <= 500;

  if (!point) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <EmptyView emoji="❓" title="Пункт не найден" subtitle="Вернитесь в каталог и обновите список" />
      </View>
    );
  }

  const handlePhoto = async (source: 'camera' | 'gallery') => {
    try {
      const uri = source === 'camera' ? await takeReportPhoto() : await pickReportPhoto();
      if (uri) setPhotoUri(uri);
    } catch (e: unknown) {
      Alert.alert('Фотоотчёт', e instanceof Error ? e.message : 'Не удалось получить фото');
    }
  };

  const submitReport = () => {
    if (!wasteType || !weightValid) {
      Alert.alert('Проверьте данные', 'Выберите тип вторсырья и укажите вес от 0,1 до 500 кг');
      return;
    }
    dispatch(
      addParticipation({
        id: `${Date.now()}`,
        pointId: point.id,
        pointName: point.name,
        wasteType,
        weightKg: Math.round(weightKg * 10) / 10,
        photoUri,
        createdAt: new Date().toISOString(),
      }),
    );
    const earned = Math.round(weightKg * POINTS_PER_KG[wasteType]);
    setWeight('');
    setPhotoUri(null);
    Alert.alert('Спасибо! 🌿', `Фотоотчёт сохранён. Начислено эко-баллов: ${earned}`, [
      { text: 'Остаться' },
      { text: 'К моим акциям', onPress: () => navigation.navigate('Tabs', { screen: 'MyActions' }) },
    ]);
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* Информация о пункте */}
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>{point.name}</Text>
        <Text style={[styles.row, { color: colors.textMuted }]}>
          📍 {point.city}, {point.address}
        </Text>
        <Text style={[styles.row, { color: colors.textMuted }]}>🕒 {point.workingHours}</Text>
        <Pressable onPress={() => void Linking.openURL(`tel:${point.phone}`)}>
          <Text style={[styles.row, { color: colors.primary }]}>📞 {point.phone}</Text>
        </Pressable>
        <Text style={[styles.row, { color: colors.textMuted }]}>★ Рейтинг: {point.rating.toFixed(1)}</Text>
        {distanceKm !== undefined ? (
          <Text style={[styles.row, { color: colors.primary, fontWeight: '700' }]}>
            🚶 До пункта: {formatDistance(distanceKm)}
          </Text>
        ) : null}
        <View style={styles.tags}>
          {point.wasteTypes.map((t) => (
            <View key={t} style={[styles.tag, { backgroundColor: WASTE_COLORS[t] }]}>
              <Text style={styles.tagText}>
                {WASTE_ICONS[t]} {WASTE_LABELS[t]}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Эко-акции пункта */}
      <Text style={[styles.section, { color: colors.text }]}>Эко-акции пункта</Text>
      {events.length === 0 ? (
        <Text style={{ color: colors.textMuted }}>Запланированных акций пока нет</Text>
      ) : (
        events.map((ev) => {
          const isReg = registered.includes(ev.id);
          return (
            <View
              key={ev.id}
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Text style={[styles.eventTitle, { color: colors.text }]}>{ev.title}</Text>
              <Text style={[styles.row, { color: colors.textMuted }]}>
                📅 {formatDate(ev.date)} · {WASTE_LABELS[ev.wasteType]}
              </Text>
              <Text style={[styles.row, { color: colors.text }]}>{ev.description}</Text>
              <PrimaryButton
                title={isReg ? '✓ Вы записаны — отменить' : 'Записаться на акцию'}
                variant={isReg ? 'outline' : 'filled'}
                onPress={() => dispatch(toggleEventRegistration(ev.id))}
                style={styles.mt}
              />
            </View>
          );
        })
      )}

      {/* Фотоотчёт о сдаче вторсырья */}
      <Text style={[styles.section, { color: colors.text }]}>Сдать вторсырьё (фотоотчёт)</Text>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.textMuted }]}>Тип вторсырья</Text>
        <View style={styles.tags}>
          {point.wasteTypes.map((t) => {
            const active = t === wasteType;
            return (
              <Pressable
                key={t}
                onPress={() => setWasteType(t)}
                style={[
                  styles.option,
                  {
                    borderColor: active ? colors.primary : colors.border,
                    backgroundColor: active ? colors.primarySoft : 'transparent',
                  },
                ]}
              >
                <Text style={{ color: colors.text }}>
                  {WASTE_ICONS[t]} {WASTE_LABELS[t]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: colors.textMuted }]}>Вес, кг</Text>
        <TextInput
          value={weight}
          onChangeText={setWeight}
          keyboardType="decimal-pad"
          placeholder="Например, 2.5"
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { color: colors.text, borderColor: colors.border }]}
        />

        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.photo} accessibilityLabel="Фотоотчёт" />
        ) : null}
        <View style={styles.photoRow}>
          <PrimaryButton
            title="📷 Камера"
            variant="outline"
            onPress={() => void handlePhoto('camera')}
            style={styles.half}
          />
          <PrimaryButton
            title="🖼 Галерея"
            variant="outline"
            onPress={() => void handlePhoto('gallery')}
            style={styles.half}
          />
        </View>
        <PrimaryButton
          title="Отправить фотоотчёт"
          onPress={submitReport}
          disabled={!weightValid || !wasteType}
          style={styles.mt}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  card: { borderWidth: 1, borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.md },
  title: { fontSize: 20, fontWeight: '800', marginBottom: spacing.sm },
  row: { fontSize: 14, marginTop: spacing.xs },
  tags: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.sm },
  tag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    marginRight: spacing.xs,
    marginBottom: spacing.xs,
  },
  tagText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  section: { fontSize: 17, fontWeight: '700', marginTop: spacing.md, marginBottom: spacing.sm },
  eventTitle: { fontSize: 16, fontWeight: '700' },
  label: { fontSize: 13, marginTop: spacing.md, marginBottom: spacing.xs },
  option: {
    borderWidth: 1.5,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 15,
  },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: radius.md, marginTop: spacing.md },
  photoRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.md },
  half: { flex: 1, marginHorizontal: spacing.xs },
  mt: { marginTop: spacing.md },
});
