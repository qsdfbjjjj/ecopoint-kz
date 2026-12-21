import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PointCard } from '../components/PointCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import { WasteChip } from '../components/WasteChip';
import { useTheme } from '../context/ThemeContext';
import { getUserLocation } from '../services/native';
import { useAppDispatch, useAppSelector } from '../store';
import { fetchEcoData, selectFilteredPoints, setFilter, setSearch } from '../store/ecoSlice';
import { radius, spacing } from '../theme/colors';
import { Coordinates, RootStackParamList, WasteFilter } from '../types';
import { formatDistance, PointWithDistance, sortByDistance } from '../utils/geo';
import { WASTE_FILTERS } from '../utils/waste';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function CatalogScreen() {
  const navigation = useNavigation<Nav>();
  const dispatch = useAppDispatch();
  const { colors } = useTheme();

  const { status, error, filter, search } = useAppSelector((s) => s.eco);
  const filtered = useAppSelector(selectFilteredPoints);

  const [userCoords, setUserCoords] = useState<Coordinates | null>(null);
  const [locating, setLocating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (status === 'idle') void dispatch(fetchEcoData());
  }, [dispatch, status]);

  const points = useMemo(() => sortByDistance(filtered, userCoords), [filtered, userCoords]);
  const nearestId = userCoords && points.length > 0 ? points[0].id : null;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await dispatch(fetchEcoData());
    setRefreshing(false);
  }, [dispatch]);

  const onFindNearest = useCallback(async () => {
    setLocating(true);
    try {
      const coords = await getUserLocation();
      setUserCoords(coords);
    } catch (e: unknown) {
      Alert.alert('Геолокация', e instanceof Error ? e.message : 'Не удалось определить местоположение');
    } finally {
      setLocating(false);
    }
  }, []);

  const onSelectFilter = useCallback((value: WasteFilter) => dispatch(setFilter(value)), [dispatch]);

  const openPoint = useCallback(
    (point: PointWithDistance) =>
      navigation.navigate('PointDetails', { pointId: point.id, distanceKm: point.distanceKm }),
    [navigation],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: PointWithDistance; index: number }) => (
      <PointCard point={item} index={index} isNearest={item.id === nearestId} onPress={openPoint} />
    ),
    [nearestId, openPoint],
  );

  if (status === 'loading' && !refreshing && points.length === 0) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <LoadingView text="Загружаем пункты приёма…" />
      </View>
    );
  }

  if (status === 'failed' && points.length === 0) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <ErrorView message={error ?? ''} onRetry={() => void dispatch(fetchEcoData())} />
      </View>
    );
  }

  const nearest = nearestId ? points[0] : null;

  const header = (
    <View>
      <TextInput
        value={search}
        onChangeText={(t) => dispatch(setSearch(t))}
        placeholder="Поиск по названию или адресу"
        placeholderTextColor={colors.textMuted}
        style={[
          styles.search,
          { backgroundColor: colors.card, color: colors.text, borderColor: colors.border },
        ]}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chips}
        contentContainerStyle={styles.chipsContent}
      >
        {WASTE_FILTERS.map((f) => (
          <WasteChip key={f} value={f} selected={filter === f} onPress={onSelectFilter} />
        ))}
      </ScrollView>
      <PrimaryButton
        title={userCoords ? '📍 Обновить моё местоположение' : '📍 Найти ближайший пункт (GPS)'}
        variant="outline"
        loading={locating}
        onPress={onFindNearest}
      />
      {nearest?.distanceKm !== undefined ? (
        <View style={[styles.banner, { backgroundColor: colors.primarySoft }]}>
          <Text style={[styles.bannerText, { color: colors.text }]}>
            Ближайший пункт: <Text style={styles.bold}>{nearest.name}</Text> —{' '}
            {formatDistance(nearest.distanceKm)}
          </Text>
        </View>
      ) : null}
      {status === 'failed' ? (
        <Text style={[styles.warn, { color: colors.danger }]}>
          ⚠️ {error} Показаны ранее загруженные данные.
        </Text>
      ) : null}
      <Text style={[styles.count, { color: colors.textMuted }]}>Найдено пунктов: {points.length}</Text>
    </View>
  );

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <FlatList
        data={points}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <EmptyView
            emoji="🔍"
            title="Пункты не найдены"
            subtitle="Измените фильтр по типу отходов или строку поиска"
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={8}
        windowSize={7}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  search: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: 15,
  },
  chips: { marginVertical: spacing.md },
  chipsContent: { paddingRight: spacing.lg },
  banner: { borderRadius: radius.md, padding: spacing.md, marginTop: spacing.md },
  bannerText: { fontSize: 14 },
  bold: { fontWeight: '700' },
  warn: { marginTop: spacing.md, fontSize: 13 },
  count: { marginVertical: spacing.md, fontSize: 13 },
});
