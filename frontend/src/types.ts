export type Poi = {
  id: string;
  name: string;
  category: POICategory;
  description: string;
  imageUrl: string;
  location: { lat: number; lon: number };
  priority: number;
};

export type POICategory =
  | "museum"
  | "gallery"
  | "landmark"
  | "viewpoint"
  | "monument"
  | "memorial"
  | "castle"
  | "church"
  | "square"
  | "park"
  | "architecture"
  | string;

export type ImmersiveInfoCard = {
  poi: Poi;
  title: string;
  category: POICategory;
  description: string;
  distanceMeters: number;
  routeDistanceMeters: number;
  imageUrl?: string;
  funFact?: string;
  shownAt: number;
};

export type SeenPOI = {
  id: string;
  seenAt: number;
};

export type GuideModeState = {
  guideModeEnabled: boolean;
  currentNearbyPOI: ImmersiveInfoCard | null;
  seenPOIs: SeenPOI[];
  skippedPOIs: string[];
  savedPOIs: string[];
  lastInfoCardShownAt: number;
  infoCardExpanded: boolean;
};

export type PoiEnhancement = "open-data" | "llm" | "llm-fallback" | "llm-unauthorized";

export type PoiResult = {
  pois: Poi[];
  enhancement: PoiEnhancement;
  message?: string;
  model?: string;
};

export type CitySuggestion = {
  id: string;
  name: string;
  displayName: string;
  country?: string;
  location: { lat: number; lon: number };
  osmType: "relation" | "way" | "node";
  osmId: number;
};

export type AddressSuggestion = {
  label: string;
  location: { lat: number; lon: number };
};

export type RouteStop = {
  poi: Poi;
  distanceFromPrevKm: number;
  walkMinutesFromPrev: number;
  etaMinutesFromStart: number;
};

export type PlanResult = {
  ordered_stops: RouteStop[];
  polyline: [number, number][];
  totals: {
    walk_minutes: number;
    distance_km: number;
    estimated_total_minutes: number;
  };
  dropped_pois: Poi[];
  explanation: string;
};

export type RoutePreference = "fastest" | "beautiful" | "manual";
