export type Coordinate = {
  lat: number;
  lon: number;
};

export type UserLocation = Coordinate & {
  accuracy: number;
};

export type RouteProgress = {
  nearestRouteDistanceMeters: number;
  remainingDistanceMeters: number;
  distanceToNextWaypointMeters: number | null;
  offRoute: boolean;
};

const EARTH_RADIUS_METERS = 6371000;
export const WAYPOINT_REACHED_THRESHOLD_METERS = 35;
export const OFF_ROUTE_THRESHOLD_METERS = 70;
export const POOR_ACCURACY_THRESHOLD_METERS = 80;
export const WALKING_SPEED_METERS_PER_MINUTE = 80;

export function distanceMeters(a: Coordinate, b: Coordinate): number {
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);
  const deltaLat = toRadians(b.lat - a.lat);
  const deltaLon = toRadians(b.lon - a.lon);
  const sinLat = Math.sin(deltaLat / 2);
  const sinLon = Math.sin(deltaLon / 2);
  const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLon * sinLon;
  return 2 * EARTH_RADIUS_METERS * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function routeProgress(
  location: Coordinate,
  route: Coordinate[],
  waypoints: Coordinate[],
  currentWaypointIndex: number
): RouteProgress {
  const nearest = nearestRouteSegment(location, route);
  const remainingDistanceMeters = estimateRemainingDistance(location, route, nearest.segmentEndIndex);
  const nextWaypoint = waypoints[currentWaypointIndex] ?? null;
  const distanceToNextWaypointMeters = nextWaypoint ? distanceMeters(location, nextWaypoint) : null;

  return {
    nearestRouteDistanceMeters: nearest.distanceMeters,
    remainingDistanceMeters,
    distanceToNextWaypointMeters,
    offRoute: nearest.distanceMeters > OFF_ROUTE_THRESHOLD_METERS
  };
}

export function estimateRemainingDurationMinutes(distanceMetersValue: number): number {
  return Math.max(1, Math.round(distanceMetersValue / WALKING_SPEED_METERS_PER_MINUTE));
}

export function nearestRouteSegment(location: Coordinate, route: Coordinate[]) {
  if (route.length < 2) {
    const fallback = route[0] ? distanceMeters(location, route[0]) : 0;
    return { distanceMeters: fallback, segmentEndIndex: 0 };
  }

  let bestDistance = Number.POSITIVE_INFINITY;
  let bestSegmentEndIndex = 1;

  for (let index = 0; index < route.length - 1; index += 1) {
    const distance = distanceToSegmentMeters(location, route[index], route[index + 1]);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestSegmentEndIndex = index + 1;
    }
  }

  return {
    distanceMeters: bestDistance,
    segmentEndIndex: bestSegmentEndIndex
  };
}

export function estimateRemainingDistance(location: Coordinate, route: Coordinate[], segmentEndIndex: number): number {
  if (!route.length) return 0;
  const clampedIndex = Math.min(Math.max(segmentEndIndex, 0), route.length - 1);
  let total = distanceMeters(location, route[clampedIndex]);

  for (let index = clampedIndex; index < route.length - 1; index += 1) {
    total += distanceMeters(route[index], route[index + 1]);
  }

  return total;
}

export function formatDistance(meters: number): string {
  if (meters >= 1000) return `${(meters / 1000).toFixed(meters >= 10000 ? 0 : 1)} km`;
  return `${Math.max(5, Math.round(meters / 5) * 5)} m`;
}

function distanceToSegmentMeters(point: Coordinate, start: Coordinate, end: Coordinate): number {
  const averageLat = toRadians((start.lat + end.lat) / 2);
  const x = (point.lon - start.lon) * Math.cos(averageLat) * 111320;
  const y = (point.lat - start.lat) * 110540;
  const dx = (end.lon - start.lon) * Math.cos(averageLat) * 111320;
  const dy = (end.lat - start.lat) * 110540;
  const lengthSquared = dx * dx + dy * dy;

  if (lengthSquared === 0) return distanceMeters(point, start);

  const t = Math.max(0, Math.min(1, (x * dx + y * dy) / lengthSquared));
  const projectedX = t * dx;
  const projectedY = t * dy;
  const deltaX = x - projectedX;
  const deltaY = y - projectedY;
  return Math.sqrt(deltaX * deltaX + deltaY * deltaY);
}

function toRadians(value: number): number {
  return (value * Math.PI) / 180;
}
