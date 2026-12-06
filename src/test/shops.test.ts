import { describe, expect, it } from "vitest";
import { shops, filterShops, quickAccess, recommend, isOpen, directionsUrl } from "@/lib/shops";
describe("Shop discovery rules", () => {
  it("searches by shop name, category and service name", () => {
    expect(filterShops(shops, { q: "chill zone" }, null).map((s) => s.id)).toEqual(["chill-zone-ac"]);
    expect(filterShops(shops, { q: "plumbing" }, null).every((s) => s.category === "Plumbing")).toBe(true);
    expect(filterShops(shops, { q: "gas refill" }, null).map((s) => s.id)).toEqual(["chill-zone-ac"]);
  });
  it("filters by category, radius, open now and rating", () => {
    expect(filterShops(shops, { radius: 2 }, null).every((s) => s.distanceKm <= 2)).toBe(true);
    expect(filterShops(shops, { openNow: true }, 7)).toEqual([]);
    expect(filterShops(shops, { minRating: 4.5 }, null).every((s) => (s.rating ?? 0) >= 4.5)).toBe(true);
  });
  it("treats closing hour as closed", () => {
    expect(isOpen({ opens: 9, closes: 21 }, 20)).toBe(true);
    expect(isOpen({ opens: 9, closes: 21 }, 21)).toBe(false);
  });
  it("quick access only shows shops the customer interacted with, most engaged first", () => {
    expect(quickAccess(shops, [])).toEqual([]);
    const q = quickAccess(shops, [
      { type: "view", shopId: "laptop-lab", at: 1 },
      { type: "call", shopId: "capital-plumbers", at: 2 },
    ]);
    expect(q.map((s) => s.id)).toEqual(["capital-plumbers", "laptop-lab"]);
  });
  it("recommends hot-weather AC shops and activity-based shops, never randomly", () => {
    const hot = recommend(shops, [], "hot");
    expect(hot[0]?.shop.category).toBe("AC and Refrigerator");
    expect(hot[0]?.reason).toBe("Relevant for today's weather");
    const interest = recommend(shops, [{ type: "category", category: "Mobile Repair", at: 1 }], "clear");
    expect(interest[0]?.shop.id).toBe("mobile-doctor-g11");
    expect(recommend(shops, [], "hot")).toEqual(hot);
  });
  it("opens Google Maps directions to the shop coordinates", () =>
    expect(directionsUrl({ lat: 33.1, lng: 73.2 })).toBe("https://www.google.com/maps/dir/?api=1&destination=33.1,73.2"));
});
