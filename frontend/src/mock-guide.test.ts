import { describe, expect, it } from "vitest";
import {
  MOCK_GUIDE_PLAN,
  MOCK_GUIDE_ROUTE,
  mockUserLocationAt,
  nextMockPoiPositionIndex,
  nextMockPositionIndex,
  totalRouteDistance
} from "./mock-guide";
import { routeProgress } from "./navigation";

describe("mock guide route", () => {
  it("progresses the mock user position along the route", () => {
    expect(nextMockPositionIndex(0, 1)).toBe(1);
    expect(nextMockPositionIndex(0, 5)).toBe(5);
    expect(nextMockPositionIndex(MOCK_GUIDE_ROUTE.length - 1, 5)).toBe(MOCK_GUIDE_ROUTE.length - 1);
  });

  it("jumps to the next demo POI position without passing the end", () => {
    expect(nextMockPoiPositionIndex(0)).toBe(1);
    expect(nextMockPoiPositionIndex(MOCK_GUIDE_ROUTE.length - 1)).toBe(MOCK_GUIDE_ROUTE.length - 1);
  });

  it("creates a location from the mock route", () => {
    const location = mockUserLocationAt(0);

    expect(location.lat).toBe(MOCK_GUIDE_ROUTE[0][0]);
    expect(location.lon).toBe(MOCK_GUIDE_ROUTE[0][1]);
    expect(location.accuracy).toBeLessThan(20);
  });

  it("calculates remaining route progress for mock movement", () => {
    const startLocation = mockUserLocationAt(0);
    const laterLocation = mockUserLocationAt(2);
    const route = MOCK_GUIDE_PLAN.polyline.map(([lat, lon]) => ({ lat, lon }));
    const waypoints = MOCK_GUIDE_PLAN.ordered_stops.map((stop) => stop.poi.location);

    const startProgress = routeProgress(startLocation, route, waypoints, 0);
    const laterProgress = routeProgress(laterLocation, route, waypoints, 1);

    expect(laterProgress.remainingDistanceMeters).toBeLessThan(startProgress.remainingDistanceMeters);
    expect(totalRouteDistance(MOCK_GUIDE_ROUTE)).toBeGreaterThan(500);
  });
});
