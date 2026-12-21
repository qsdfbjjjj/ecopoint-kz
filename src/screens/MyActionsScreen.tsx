import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { EmptyView } from '../components/StateViews';
import { useTheme } from '../context/ThemeContext';
import { useAppDispatch, useAppSelector } from '../store';
import { fetchEcoData, removeParticipation, toggleEventRegistration } from '../store/ecoSlice';
import { radius, spacing } from '../theme/colors';
import { EcoEvent, Participation, RootStackParamList } from '../types';
import { POINTS_PER_KG, WASTE_COLORS, WASTE_ICONS, WASTE_LABELS } from '../utils/waste';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Segment = 'events' | 'history';

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });

export default function MyActionsScreen() {
  const navigation = useNavigation<Nav>();
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const { events, registeredEventIds, history, points } = useAppSelector((s) => s.eco);

  const [segment, setSegment] = useState<Segment>('events');
  const [refreshing, setRefreshing] = useState(false);

  // Сначала акции, на которые пользователь записан, затем по дате
  const sortedEvents = useMemo(
    () =>
      [...events].sort((a, b) => {
        const ra = registeredEventIds.includes(a.id) ? 0 : 1;
        const rb = registeredEventIds.includes(b.id) ? 0 : 1;
        return ra - rb || a.date.localeCompare(b.date);
      }),
    [events, registeredEventIds],
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await dispatch(fetchEcoData());
    setRefreshing(false);
  }, [dispatch]);

  const pointName = useCallback(
    (id: string) => points.find((p) => p.id === id)?.name ?? 'Пункт приёма',
    [points],
  );

  const renderEvent = useCallback(
    ({ item }: { item: EcoEvent }) => {
      const isReg = registeredEventIds.includes(item.id);
      return (
        <Pressable
          onPress={() => navigation.navigate('PointDetails', { pointId: item.pointId })}
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: isReg ? colors.primary : colors.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
              {WASTE_ICONS[item.wasteType]} {item.title}
            </Text>
          </View>
          <Text style={[styles.meta, { color: colors.textMuted }]}>
            📅 {formatDate(item.date)} · 📍 {pointName(item.pointId)}
          </Text>
          <Pressable
            onPress={() => dispatch(toggleEventRegistration(item.id))}
            style={[
              styles.badge,
              { backgroundColor: isReg ? colors.primary : colors.primarySoft },
            ]}
          >
            <Text style={{ color: isReg ? colors.onPrimary : colors.primary, fontWeight: '700' }}>
              {isReg ? '✓ Я участвую' : '+ Записаться'}
            </Text>
          </Pressable>
        </Pressable>
      );
    },
    [colors, dispatch, navigation, pointName, registeredEventIds],
  );

  const confirmDelete = useCallback(
    (item: Participation) =>
      Alert.alert('Удалить запись?', `${item.pointName}, ${item.weightKg} кг`, [
        { text: 'Отмена', style: 'cancel' },
        { text: 'Удалить', style: 'destructive', onPress: () => dispatch(removeParticipation(item.id)) },
      ]),
    [dispatch],
  );

  const renderHistory = useCallback(
    ({ item }: { item: Participation }) => (
      <Pressable
        onLongPress={() => confirmDelete(item)}
        style={[styles.card, styles.historyRow, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        {item.photoUri ? (
          <Image source={{ uri: item.photoUri }} style={styles.thumb} />
        ) : (
          <View style={[styles.thumb, styles.thumbEmpty, { backgroundColor: WASTE_COLORS[item.wasteType] }]}>
            <Text style={styles.thumbIcon}>{WASTE_ICONS[item.wasteType]}</Text>
          </View>
        )}
        <View style={styles.flex}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {WASTE_LABELS[item.wasteType]} · {item.weightKg} кг
          </Text>
          <Text style={[styles.meta, { color: colors.textMuted }]} numberOfLines={1}>
            {item.pointName}
          </Text>
          <Text style={[styles.meta, { color: colors.textMuted }]}>{formatDate(item.createdAt)}</Text>
        </View>
        <Text style={[styles.points, { color: colors.primary }]}>
          +{Math.round(item.weightKg * POINTS_PER_KG[item.wasteType])}
        </Text>
      </Pressable>
    ),
    [colors, confirmDelete],
  );

  const segments: { key: Segment; label: string }[] = [
    { key: 'events', label: `Эко-акции (${registeredEventIds.length})` },
    { key: 'history', label: `Мои сдачи (${history.length})` },
  ];

  const header = (
    <View style={[styles.segment, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {segments.map((s) => {
        const active = s.key === segment;
        return (
          <Pressable
            key={s.key}
            onPress={() => setSegment(s.key)}
            style={[styles.segmentItem, active && { backgroundColor: colors.primary }]}
          >
            <Text style={{ color: active ? colors.onPrimary : colors.text, fontWeight: '700' }}>
              {s.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  const refresh = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      colors={[colors.primary]}
      tintColor={colors.primary}
    />
  );

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      {segment === 'events' ? (
        <FlatList
          key="events"
          data={sortedEvents}
          keyExtractor={(item) => item.id}
          renderItem={renderEvent}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <EmptyView emoji="📅" title="Акций пока нет" subtitle="Потяните вниз, чтобы обновить список" />
          }
          refreshControl={refresh}
          contentContainerStyle={styles.list}
        />
      ) : (
        <FlatList
          key="history"
          data={history}
          keyExtractor={(item) => item.id}
          renderItem={renderHistory}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <EmptyView
              emoji="♻️"
              title="Вы ещё не сдавали вторсырьё"
              subtitle="Откройте пункт приёма в каталоге и отправьте фотоотчёт"
            />
          }
          ListFooterComponent={
            history.length > 0 ? (
              <Text style={[styles.hint, { color: colors.textMuted }]}>
                Удерживайте запись, чтобы удалить её
              </Text>
            ) : undefined
          }
          refreshControl={refresh}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  segment: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: radius.pill,
    padding: 4,
    marginBottom: spacing.lg,
  },
  segmentItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  card: { borderWidth: 1, borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.md },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between' },
  title: { fontSize: 15, fontWeight: '700', flexShrink: 1 },
  meta: { fontSize: 13, marginTop: 4 },
  badge: {
    alignSelf: 'flex-start',
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  historyRow: { flexDirection: 'row', alignItems: 'center' },
  thumb: { width: 56, height: 56, borderRadius: radius.sm, marginRight: spacing.md },
  thumbEmpty: { alignItems: 'center', justifyContent: 'center' },
  thumbIcon: { fontSize: 26 },
  points: { fontSize: 16, fontWeight: '800', marginLeft: spacing.sm },
  hint: { textAlign: 'center', fontSize: 12, marginTop: spacing.sm },
});
