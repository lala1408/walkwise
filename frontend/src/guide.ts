import { distanceMeters, nearestRouteSegment } from "./navigation";
import type { Coordinate } from "./navigation";
import type { ImmersiveInfoCard, POICategory, Poi, SeenPOI } from "./types";

export const GUIDE_NEARBY_RADIUS_METERS = 150;
export const GUIDE_ROUTE_RADIUS_METERS = 90;
export const GUIDE_CARD_COOLDOWN_MS = 45000;

type GuideCandidate = {
  poi: Poi;
  distanceMeters: number;
  routeDistanceMeters: number;
  routeIndex: number | null;
  score: number;
};

export function calculateDistanceBetweenCoordinates(a: Coordinate, b: Coordinate): number {
  return distanceMeters(a, b);
}

export function findNearbyPOIs(location: Coordinate, pois: Poi[], radiusMeters = GUIDE_NEARBY_RADIUS_METERS): GuideCandidate[] {
  return pois
    .map((poi) => ({
      poi,
      distanceMeters: calculateDistanceBetweenCoordinates(location, poi.location),
      routeDistanceMeters: Number.POSITIVE_INFINITY,
      routeIndex: null,
      score: 0
    }))
    .filter((candidate) => candidate.distanceMeters <= radiusMeters);
}

export function checkIfPOIIsOnOrNearRoute(poi: Poi, route: Coordinate[], routeRadiusMeters = GUIDE_ROUTE_RADIUS_METERS): boolean {
  if (!route.length) return true;
  return nearestRouteSegment(poi.location, route).distanceMeters <= routeRadiusMeters;
}

export function rankPOIsForGuideMode({
  location,
  pois,
  route,
  routePois,
  currentWaypointIndex,
  seenPOIs,
  skippedPOIs
}: {
  location: Coordinate;
  pois: Poi[];
  route: Coordinate[];
  routePois: Poi[];
  currentWaypointIndex: number;
  seenPOIs: SeenPOI[];
  skippedPOIs: Set<string>;
}): GuideCandidate[] {
  const seenIds = new Set(seenPOIs.map((seen) => seen.id));
  const routeIndexById = new Map(routePois.map((poi, index) => [poi.id, index]));

  return findNearbyPOIs(location, pois)
    .filter((candidate) => !seenIds.has(candidate.poi.id) && !skippedPOIs.has(candidate.poi.id))
    .map((candidate) => {
      const routeDistanceMeters = route.length ? nearestRouteSegment(candidate.poi.location, route).distanceMeters : 0;
      const routeIndex = routeIndexById.get(candidate.poi.id) ?? null;
      const upcomingBonus = routeIndex !== null && routeIndex >= currentWaypointIndex ? 45 : 0;
      const routeStopBonus = routeIndex !== null ? 35 : 0;
      const relevanceBonus = relevanceForCategory(candidate.poi.category) + candidate.poi.priority * 6;
      const routePenalty = Math.min(routeDistanceMeters, 240) * 0.55;
      const distancePenalty = candidate.distanceMeters;

      return {
        ...candidate,
        routeDistanceMeters,
        routeIndex,
        score: relevanceBonus + routeStopBonus + upcomingBonus - distancePenalty - routePenalty
      };
    })
    .filter((candidate) => candidate.routeIndex !== null || checkIfPOIIsOnOrNearRoute(candidate.poi, route))
    .sort((a, b) => b.score - a.score);
}

export function buildImmersiveInfoCard({
  poi,
  distanceMeters: poiDistanceMeters,
  routeDistanceMeters,
  cityName,
  shownAt = Date.now()
}: {
  poi: Poi;
  distanceMeters: number;
  routeDistanceMeters: number;
  cityName: string;
  shownAt?: number;
}): ImmersiveInfoCard {
  return {
    poi,
    title: poi.name,
    category: poi.category,
    description: conciseDescription(poi.description) || generateFallbackPOIDescription(poi, cityName),
    distanceMeters: poiDistanceMeters,
    routeDistanceMeters,
    imageUrl: poi.imageUrl,
    funFact: generateFallbackFunFact(poi),
    shownAt
  };
}

export function shouldShowNewInfoCard({
  candidateId,
  currentCard,
  lastInfoCardShownAt,
  now = Date.now()
}: {
  candidateId: string;
  currentCard: ImmersiveInfoCard | null;
  lastInfoCardShownAt: number;
  now?: number;
}): boolean {
  if (!currentCard) return true;
  if (currentCard.poi.id === candidateId) return false;
  return now - lastInfoCardShownAt >= GUIDE_CARD_COOLDOWN_MS;
}

export function markPOIAsSeen(seenPOIs: SeenPOI[], poiId: string, seenAt = Date.now()): SeenPOI[] {
  if (seenPOIs.some((seen) => seen.id === poiId)) return seenPOIs;
  return [...seenPOIs, { id: poiId, seenAt }];
}

export function selectGuidePOI({
  location,
  pois,
  route,
  routePois,
  currentWaypointIndex,
  seenPOIs,
  skippedPOIs,
  currentCard,
  lastInfoCardShownAt,
  cityName,
  force = false
}: {
  location: Coordinate;
  pois: Poi[];
  route: Coordinate[];
  routePois: Poi[];
  currentWaypointIndex: number;
  seenPOIs: SeenPOI[];
  skippedPOIs: Set<string>;
  currentCard: ImmersiveInfoCard | null;
  lastInfoCardShownAt: number;
  cityName: string;
  force?: boolean;
}): ImmersiveInfoCard | null {
  const [candidate] = rankPOIsForGuideMode({
    location,
    pois,
    route,
    routePois,
    currentWaypointIndex,
    seenPOIs,
    skippedPOIs
  });

  if (!candidate) return null;
  if (
    !force &&
    !shouldShowNewInfoCard({
      candidateId: candidate.poi.id,
      currentCard,
      lastInfoCardShownAt
    })
  ) {
    return null;
  }

  return buildImmersiveInfoCard({
    poi: candidate.poi,
    distanceMeters: candidate.distanceMeters,
    routeDistanceMeters: candidate.routeDistanceMeters,
    cityName
  });
}

export function generateFallbackPOIDescription(poi: Poi, cityName: string): string {
  const place = categoryLabel(poi.category).toLowerCase();
  if (poi.category === "park") return `${poi.name} is a nearby green pause on your walk through ${cityName}.`;
  if (poi.category === "square") return `${poi.name} is a public square that often reflects the rhythm of local city life.`;
  if (poi.category === "church") return `${poi.name} adds a historic architectural note to this part of ${cityName}.`;
  if (poi.category === "museum" || poi.category === "gallery") return `${poi.name} points to the cultural side of this route.`;
  return `${poi.name} is a nearby ${place} worth noticing as you continue along the route.`;
}

function conciseDescription(description: string): string {
  const cleaned = description.replace(/\s+/g, " ").trim();
  if (!cleaned || /^interesting stop/i.test(cleaned)) return "";
  return cleaned.length <= 170 ? cleaned : `${cleaned.slice(0, 167).trim()}...`;
}

function generateFallbackFunFact(poi: Poi): string | undefined {
  if (poi.category === "square") return "Squares often began as markets, meeting places, or civic stages.";
  if (poi.category === "park") return "City parks are often shaped by how locals use them every day, not just by their original design.";
  if (poi.category === "church") return "Church towers and facades were once practical landmarks for wayfinding.";
  if (poi.category === "monument" || poi.category === "memorial") return "Public monuments usually reveal what a city chooses to remember.";
  if (poi.category === "architecture") return "Look at the windows, roofline, and materials; they often give away the building's era.";
  return undefined;
}

function relevanceForCategory(category: POICategory): number {
  if (category === "landmark" || category === "monument" || category === "memorial") return 35;
  if (category === "architecture" || category === "church" || category === "castle") return 30;
  if (category === "square" || category === "viewpoint") return 25;
  if (category === "museum" || category === "gallery" || category === "park") return 20;
  return 12;
}

function categoryLabel(category: POICategory): string {
  return category.charAt(0).toUpperCase() + category.slice(1);
}
