import type { PlanResult, Poi } from "./types";
import type { UserLocation } from "./navigation";
import { distanceMeters } from "./navigation";

export const MOCK_GUIDE_SPEEDS = [1, 2, 5] as const;
export type MockGuideSpeed = (typeof MOCK_GUIDE_SPEEDS)[number];

export const MOCK_GUIDE_CITY = {
  id: "relation/62422",
  name: "Berlin",
  displayName: "Berlin, Deutschland",
  country: "Deutschland",
  location: { lat: 52.51628, lon: 13.3777 },
  osmType: "relation" as const,
  osmId: 62422
};

export const MOCK_GUIDE_POIS: Poi[] = [
  {
    id: "mock/brandenburg-gate",
    name: "Brandenburg Gate",
    category: "monument",
    description: "Berlin's neoclassical city gate has become one of Germany's most recognizable symbols.",
    imageUrl: "https://placehold.co/360x220/e0f2fe/075985?text=Brandenburg+Gate",
    location: { lat: 52.51627, lon: 13.3777 },
    priority: 5
  },
  {
    id: "mock/pariser-platz",
    name: "Pariser Platz",
    category: "square",
    description: "This formal square frames the Brandenburg Gate and has long been a ceremonial entrance to the city.",
    imageUrl: "https://placehold.co/360x220/ecfdf5/166534?text=Pariser+Platz",
    location: { lat: 52.51586, lon: 13.37865 },
    priority: 4
  },
  {
    id: "mock/holocaust-memorial",
    name: "Memorial to the Murdered Jews of Europe",
    category: "memorial",
    description: "A field of concrete stelae creates a stark, reflective space in the heart of Berlin.",
    imageUrl: "https://placehold.co/360x220/f1f5f9/334155?text=Memorial",
    location: { lat: 52.51382, lon: 13.37869 },
    priority: 5
  },
  {
    id: "mock/tiergarten-edge",
    name: "Tiergarten Edge",
    category: "park",
    description: "The edge of Tiergarten hints at Berlin's largest inner-city park, once a royal hunting ground.",
    imageUrl: "https://placehold.co/360x220/dcfce7/166534?text=Tiergarten",
    location: { lat: 52.51469, lon: 13.37252 },
    priority: 3
  },
  {
    id: "mock/reichstag",
    name: "Reichstag Building",
    category: "architecture",
    description: "The Reichstag combines imperial history with a modern glass dome that symbolizes democratic transparency.",
    imageUrl: "https://placehold.co/360x220/ede9fe/5b21b6?text=Reichstag",
    location: { lat: 52.51862, lon: 13.37619 },
    priority: 5
  },
  {
    id: "mock/spreebogen",
    name: "Spreebogen",
    category: "viewpoint",
    description: "This bend of the River Spree opens views toward Berlin's government quarter.",
    imageUrl: "https://placehold.co/360x220/dbeafe/1d4ed8?text=Spreebogen",
    location: { lat: 52.52049, lon: 13.37347 },
    priority: 3
  }
];

export const MOCK_GUIDE_ROUTE: [number, number][] = [
  [52.51627, 13.3777],
  [52.51586, 13.37865],
  [52.51462, 13.37892],
  [52.51382, 13.37869],
  [52.51469, 13.37252],
  [52.51645, 13.37322],
  [52.51862, 13.37619],
  [52.52049, 13.37347]
];

export const MOCK_GUIDE_PLAN: PlanResult = {
  ordered_stops: MOCK_GUIDE_POIS.map((poi, index) => ({
    poi,
    distanceFromPrevKm: index === 0 ? 0 : distanceMeters(MOCK_GUIDE_POIS[index - 1].location, poi.location) / 1000,
    walkMinutesFromPrev: index === 0 ? 0 : Math.max(1, Math.round(distanceMeters(MOCK_GUIDE_POIS[index - 1].location, poi.location) / 80)),
    etaMinutesFromStart: Math.max(0, Math.round(totalDistanceUntil(index) / 80))
  })),
  polyline: MOCK_GUIDE_ROUTE,
  totals: {
    distance_km: Math.round(totalRouteDistance(MOCK_GUIDE_ROUTE) / 10) / 100,
    walk_minutes: Math.max(1, Math.round(totalRouteDistance(MOCK_GUIDE_ROUTE) / 80)),
    estimated_total_minutes: Math.max(1, Math.round(totalRouteDistance(MOCK_GUIDE_ROUTE) / 80))
  },
  dropped_pois: [],
  explanation: "Demo route through central Berlin for testing immersive guide navigation without GPS."
};

export function mockGuideEnabledFromUrl(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get("mockGuide") === "1" || params.get("demoGuide") === "1";
  } catch {
    return false;
  }
}

export function mockUserLocationAt(index: number): UserLocation {
  const [lat, lon] = MOCK_GUIDE_ROUTE[Math.min(Math.max(index, 0), MOCK_GUIDE_ROUTE.length - 1)];
  return { lat, lon, accuracy: 8 };
}

export function nextMockPositionIndex(index: number, speed: MockGuideSpeed): number {
  return Math.min(index + speed, MOCK_GUIDE_ROUTE.length - 1);
}

export function nextMockPoiPositionIndex(index: number): number {
  return Math.min(index + 1, MOCK_GUIDE_ROUTE.length - 1);
}

export function totalRouteDistance(route: [number, number][]): number {
  return route.reduce((total, point, index) => {
    if (index === 0) return total;
    const previous = route[index - 1];
    return total + distanceMeters({ lat: previous[0], lon: previous[1] }, { lat: point[0], lon: point[1] });
  }, 0);
}

function totalDistanceUntil(poiIndex: number): number {
  return MOCK_GUIDE_POIS.slice(0, poiIndex + 1).reduce((total, poi, index, items) => {
    if (index === 0) return total;
    return total + distanceMeters(items[index - 1].location, poi.location);
  }, 0);
}
