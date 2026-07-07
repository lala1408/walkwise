import { describe, expect, it } from "vitest";
import {
  findNearbyPOIs,
  markPOIAsSeen,
  rankPOIsForGuideMode,
  selectGuidePOI
} from "./guide";
import type { Poi, SeenPOI } from "./types";

const location = { lat: 52.51627, lon: 13.3777 };
const route = [
  { lat: 52.51627, lon: 13.3777 },
  { lat: 52.51586, lon: 13.37865 },
  { lat: 52.51382, lon: 13.37869 }
];

const nearbyPoi: Poi = {
  id: "near",
  name: "Nearby Monument",
  category: "monument",
  description: "A useful test monument.",
  imageUrl: "",
  location: { lat: 52.5163, lon: 13.37775 },
  priority: 4
};

const farPoi: Poi = {
  id: "far",
  name: "Far Museum",
  category: "museum",
  description: "Too far for the guide card.",
  imageUrl: "",
  location: { lat: 52.5263, lon: 13.39775 },
  priority: 5
};

const offRoutePoi: Poi = {
  id: "off-route",
  name: "Off Route Park",
  category: "park",
  description: "Nearby but not close enough to the route.",
  imageUrl: "",
  location: { lat: 52.5169, lon: 13.3795 },
  priority: 5
};

describe("guide utilities", () => {
  it("finds nearby POIs within the guide radius", () => {
    const nearby = findNearbyPOIs(location, [nearbyPoi, farPoi]);

    expect(nearby.map((candidate) => candidate.poi.id)).toEqual(["near"]);
  });

  it("ranks route-aware and relevant POIs first", () => {
    const [first] = rankPOIsForGuideMode({
      location,
      pois: [farPoi, nearbyPoi],
      route,
      routePois: [nearbyPoi],
      currentWaypointIndex: 0,
      seenPOIs: [],
      skippedPOIs: new Set()
    });

    expect(first.poi.id).toBe("near");
  });

  it("marks a POI as seen after it is shown", () => {
    const seen = markPOIAsSeen([], nearbyPoi.id, 1234);

    expect(seen).toEqual([{ id: "near", seenAt: 1234 }]);
  });

  it("does not show seen POIs again", () => {
    const seenPOIs: SeenPOI[] = [{ id: nearbyPoi.id, seenAt: 1234 }];
    const selected = selectGuidePOI({
      location,
      pois: [nearbyPoi],
      route,
      routePois: [nearbyPoi],
      currentWaypointIndex: 0,
      seenPOIs,
      skippedPOIs: new Set(),
      currentCard: null,
      lastInfoCardShownAt: 0,
      cityName: "Berlin",
      force: true
    });

    expect(selected).toBeNull();
  });

  it("does not show skipped POIs immediately", () => {
    const selected = selectGuidePOI({
      location,
      pois: [nearbyPoi],
      route,
      routePois: [nearbyPoi],
      currentWaypointIndex: 0,
      seenPOIs: [],
      skippedPOIs: new Set([nearbyPoi.id]),
      currentCard: null,
      lastInfoCardShownAt: 0,
      cityName: "Berlin",
      force: true
    });

    expect(selected).toBeNull();
  });

  it("falls back to no card when no eligible POI is nearby", () => {
    const selected = selectGuidePOI({
      location,
      pois: [farPoi, offRoutePoi],
      route,
      routePois: [],
      currentWaypointIndex: 0,
      seenPOIs: [],
      skippedPOIs: new Set(),
      currentCard: null,
      lastInfoCardShownAt: 0,
      cityName: "Berlin",
      force: true
    });

    expect(selected).toBeNull();
  });
});
