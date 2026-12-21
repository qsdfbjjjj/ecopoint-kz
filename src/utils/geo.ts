import { Coordinates, EcoPoint } from '../types';

const EARTH_RADIUS_KM = 6371;

const toRad = (deg: number): number => (deg * Math.PI) / 180;

/** Расстояние между двумя точками по формуле гаверсинусов, км */
export const distanceKm = (a: Coordinates, b: Coordinates): number => {
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
};

export interface PointWithDistance extends EcoPoint {
  distanceKm?: number;
}

/** Добавляет расстояние до пользователя и сортирует по возрастанию */
export const sortByDistance = (
  points: EcoPoint[],
  user: Coordinates | null,
): PointWithDistance[] => {
  if (!user) return points;
  return points
    .map((p) => ({ ...p, distanceKm: distanceKm(user, p) }))
    .sort((x, y) => (x.distanceKm ?? 0) - (y.distanceKm ?? 0));
};

/** Ближайший пункт к пользователю или null, если список пуст */
export const findNearest = (points: EcoPoint[], user: Coordinates): PointWithDistance | null =>
  sortByDistance(points, user)[0] ?? null;

export const formatDistance = (km: number): string =>
  km < 1 ? `${Math.round(km * 1000)} м` : `${km.toFixed(1)} км`;
