// Shop Discovery domain logic (browser-safe). All shops are Islamabad-area demonstration data.
export type Weather = "rainy" | "hot" | "cold" | "clear";
export type ShopCategory =
  | "Motorcycle Repair" | "Car Repair" | "Electrical Shops" | "Plumbing" | "AC and Refrigerator"
  | "Mobile Repair" | "Computer and Laptop Repair" | "Hardware Shops" | "Solar and Inverter"
  | "Generator Services" | "Home Appliances" | "Cleaning Services" | "Other Local Services";
export const shopCategories: ShopCategory[] = [
  "Motorcycle Repair", "Car Repair", "Electrical Shops", "Plumbing", "AC and Refrigerator",
  "Mobile Repair", "Computer and Laptop Repair", "Hardware Shops", "Solar and Inverter",
  "Generator Services", "Home Appliances", "Cleaning Services", "Other Local Services",
];
export type Shop = {
  id: string; name: string; category: ShopCategory; description: string; address: string;
  distanceKm: number; lat: number; lng: number; phone: string; whatsapp?: string;
  opens: number; closes: number; // hours, 24h clock
  rating?: number; reviews?: number; verified: boolean;
  services: { name: string; price?: number }[];
  image?: "mechanic" | "ac" | "plumber";
};
export type ShopEventType = "view" | "search" | "category" | "favourite" | "unfavourite" | "call" | "whatsapp" | "directions";
export type ShopEvent = { type: ShopEventType; shopId?: string; category?: ShopCategory; at: number };

export const shops: Shop[] = [
  { id: "f10-bike-clinic", name: "F-10 Bike Clinic", category: "Motorcycle Repair", description: "Tuning, brakes, punctures and electrical work for all 70cc–150cc bikes.", address: "Shop 4, F-10 Markaz, Islamabad", distanceKm: 1.4, lat: 33.6953, lng: 73.0129, phone: "+92 300 5550101", whatsapp: "923005550101", opens: 9, closes: 21, rating: 4.7, reviews: 38, verified: true, image: "mechanic", services: [{ name: "Engine tuning", price: 800 }, { name: "Puncture repair", price: 200 }, { name: "Brake service", price: 600 }] },
  { id: "blue-area-autos", name: "Blue Area Autos", category: "Car Repair", description: "General car servicing, diagnostics and suspension repair.", address: "Plot 12, Jinnah Avenue, Blue Area, Islamabad", distanceKm: 3.2, lat: 33.7104, lng: 73.0587, phone: "+92 301 5550102", opens: 9, closes: 19, rating: 4.5, reviews: 51, verified: true, services: [{ name: "Oil change", price: 1500 }, { name: "Computer diagnostics", price: 2000 }, { name: "Suspension check" }] },
  { id: "g9-electric-house", name: "G-9 Electric House", category: "Electrical Shops", description: "Wiring supplies, breakers and on-call electricians.", address: "Karachi Company, G-9 Markaz, Islamabad", distanceKm: 2.1, lat: 33.6938, lng: 73.0333, phone: "+92 302 5550103", whatsapp: "923025550103", opens: 10, closes: 22, verified: false, services: [{ name: "Breaker replacement", price: 700 }, { name: "House wiring inspection", price: 1500 }] },
  { id: "capital-plumbers", name: "Capital Plumbers", category: "Plumbing", description: "Leaks, blocked drains, geysers and roof-tank fittings.", address: "Street 7, I-8/3, Islamabad", distanceKm: 4.0, lat: 33.6686, lng: 73.0756, phone: "+92 303 5550104", whatsapp: "923035550104", opens: 8, closes: 20, rating: 4.6, reviews: 27, verified: true, image: "plumber", services: [{ name: "Leak repair", price: 600 }, { name: "Drain unblocking", price: 900 }, { name: "Geyser service", price: 1500 }] },
  { id: "chill-zone-ac", name: "Chill Zone AC & Fridge", category: "AC and Refrigerator", description: "AC servicing, gas refilling and fridge cooling repairs.", address: "Shop 22, F-8 Markaz, Islamabad", distanceKm: 2.7, lat: 33.7091, lng: 73.0377, phone: "+92 304 5550105", whatsapp: "923045550105", opens: 9, closes: 21, rating: 4.8, reviews: 64, verified: true, image: "ac", services: [{ name: "AC general service", price: 2500 }, { name: "Gas refill", price: 4500 }, { name: "Fridge repair", price: 1800 }] },
  { id: "mobile-doctor-g11", name: "Mobile Doctor G-11", category: "Mobile Repair", description: "Screens, batteries and charging ports for most phones.", address: "G-11 Markaz, Islamabad", distanceKm: 1.9, lat: 33.6693, lng: 72.9968, phone: "+92 305 5550106", whatsapp: "923055550106", opens: 11, closes: 22, verified: false, services: [{ name: "Screen replacement" }, { name: "Battery replacement", price: 2500 }] },
  { id: "laptop-lab", name: "Laptop Lab", category: "Computer and Laptop Repair", description: "Laptop repair, upgrades and data recovery.", address: "Beverly Centre, Blue Area, Islamabad", distanceKm: 3.5, lat: 33.7117, lng: 73.0612, phone: "+92 306 5550107", opens: 11, closes: 20, rating: 4.4, reviews: 19, verified: true, services: [{ name: "SSD upgrade", price: 1500 }, { name: "Keyboard replacement", price: 3500 }] },
  { id: "markaz-hardware", name: "Markaz Hardware Store", category: "Hardware Shops", description: "Tools, paint, fittings and waterproofing supplies.", address: "I-8 Markaz, Islamabad", distanceKm: 4.3, lat: 33.6667, lng: 73.0763, phone: "+92 307 5550108", opens: 9, closes: 21, verified: false, services: [{ name: "Roof waterproofing kit", price: 3200 }, { name: "Tool rental" }] },
  { id: "sunpower-solutions", name: "SunPower Solutions", category: "Solar and Inverter", description: "Solar panel installation, inverter repair and batteries.", address: "E-11/2 Commercial, Islamabad", distanceKm: 5.6, lat: 33.6993, lng: 72.9772, phone: "+92 308 5550109", whatsapp: "923085550109", opens: 10, closes: 19, rating: 4.6, reviews: 22, verified: true, services: [{ name: "Inverter repair", price: 2000 }, { name: "Panel cleaning", price: 1200 }] },
  { id: "powerline-generators", name: "Powerline Generators", category: "Generator Services", description: "Generator servicing, repairs and changeover setup.", address: "Sector H-9 Industrial Area, Islamabad", distanceKm: 6.8, lat: 33.6501, lng: 73.0445, phone: "+92 309 5550110", opens: 8, closes: 18, verified: true, services: [{ name: "Generator service", price: 3000 }, { name: "Changeover installation", price: 2500 }] },
  { id: "home-fix-appliances", name: "HomeFix Appliances", category: "Home Appliances", description: "Washing machines, microwaves and water dispensers.", address: "F-7 Jinnah Super, Islamabad", distanceKm: 2.9, lat: 33.7215, lng: 73.0560, phone: "+92 310 5550111", whatsapp: "923105550111", opens: 10, closes: 21, rating: 4.3, reviews: 15, verified: false, services: [{ name: "Washing machine repair", price: 1500 }, { name: "Heater repair", price: 1000 }] },
  { id: "sparkle-cleaners", name: "Sparkle Cleaners", category: "Cleaning Services", description: "Home deep cleaning, sofa and carpet washing.", address: "G-10 Markaz, Islamabad", distanceKm: 1.7, lat: 33.6847, lng: 73.0151, phone: "+92 311 5550112", whatsapp: "923115550112", opens: 8, closes: 20, verified: true, services: [{ name: "Sofa cleaning (per seat)", price: 500 }, { name: "Home deep clean", price: 8000 }] },
  { id: "key-and-lock-f6", name: "Key & Lock F-6", category: "Other Local Services", description: "Key cutting, lock repair and emergency door opening.", address: "Super Market, F-6, Islamabad", distanceKm: 3.8, lat: 33.7294, lng: 73.0757, phone: "+92 312 5550113", opens: 10, closes: 23, verified: false, services: [{ name: "Key cutting", price: 300 }, { name: "Lock repair" }] },
];

export function isOpen(shop: Pick<Shop, "opens" | "closes">, hour: number): boolean {
  return hour >= shop.opens && hour < shop.closes;
}
export function formatHours(s: Pick<Shop, "opens" | "closes">) {
  const f = (h: number) => `${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? "AM" : "PM"}`;
  return `${f(s.opens)} – ${f(s.closes)}`;
}
export function directionsUrl(s: Pick<Shop, "lat" | "lng">) {
  return `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`;
}

export type ShopFilters = { q?: string; category?: string; radius?: number; openNow?: boolean; minRating?: number };
export function filterShops(list: Shop[], f: ShopFilters, hour: number | null): Shop[] {
  const q = (f.q ?? "").trim().toLowerCase();
  return list.filter((s) => {
    if (q && !`${s.name} ${s.category} ${s.services.map((x) => x.name).join(" ")}`.toLowerCase().includes(q)) return false;
    if (f.category && s.category !== f.category) return false;
    if (f.radius && s.distanceKm > f.radius) return false;
    if (f.openNow && hour !== null && !isOpen(s, hour)) return false;
    if (f.minRating && (s.rating === undefined || s.rating < f.minRating)) return false;
    return true;
  });
}

const interactionWeight: Record<ShopEventType, number> = { view: 1, search: 0, category: 0, favourite: 3, unfavourite: -3, call: 4, whatsapp: 4, directions: 3 };
/** Shops ranked by the customer's own interactions (most engaged first). */
export function quickAccess(list: Shop[], events: ShopEvent[], limit = 6): Shop[] {
  const score = new Map<string, { s: number; last: number }>();
  for (const e of events) {
    if (!e.shopId) continue;
    const cur = score.get(e.shopId) ?? { s: 0, last: 0 };
    score.set(e.shopId, { s: cur.s + interactionWeight[e.type], last: Math.max(cur.last, e.at) });
  }
  return list
    .filter((s) => (score.get(s.id)?.s ?? 0) > 0)
    .sort((a, b) => {
      const A = score.get(a.id)!, B = score.get(b.id)!;
      return B.s - A.s || B.last - A.last;
    })
    .slice(0, limit);
}

export const weatherCategories: Record<Weather, ShopCategory[]> = {
  rainy: ["Motorcycle Repair", "Plumbing", "Hardware Shops", "Electrical Shops"],
  hot: ["AC and Refrigerator", "Solar and Inverter"],
  cold: ["Generator Services", "Electrical Shops", "Home Appliances"],
  clear: [],
};
export type Recommendation = { shop: Shop; reason: "Based on your interests" | "Relevant for today's weather" | "Popular near you" };
/** Activity first, then weather relevance, then nearby well-rated shops. Never random. */
export function recommend(list: Shop[], events: ShopEvent[], weather: Weather, limit = 6): Recommendation[] {
  const interest = new Map<ShopCategory, number>();
  for (const e of events) {
    const cat = e.category ?? list.find((s) => s.id === e.shopId)?.category;
    if (cat && e.type !== "unfavourite") interest.set(cat, (interest.get(cat) ?? 0) + 1);
  }
  const engaged = new Set(events.filter((e) => e.shopId).map((e) => e.shopId));
  const wx = weatherCategories[weather];
  const out: Recommendation[] = [];
  const add = (s: Shop, reason: Recommendation["reason"]) => {
    if (out.length < limit && !out.some((r) => r.shop.id === s.id)) out.push({ shop: s, reason });
  };
  const byDistance = [...list].sort((a, b) => a.distanceKm - b.distanceKm);
  [...interest.entries()].sort((a, b) => b[1] - a[1]).forEach(([cat]) =>
    byDistance.filter((s) => s.category === cat && !engaged.has(s.id)).forEach((s) => add(s, "Based on your interests")));
  byDistance.filter((s) => wx.includes(s.category)).forEach((s) => add(s, "Relevant for today's weather"));
  byDistance.filter((s) => s.distanceKm <= 5 && (s.rating ?? 0) >= 4.5).forEach((s) => add(s, "Popular near you"));
  return out;
}
