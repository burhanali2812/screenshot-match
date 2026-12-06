import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search, SlidersHorizontal, Map as MapIcon, List, MapPin, Star, ArrowRight, Heart, CloudRain, Sun, Snowflake, CloudSun, RotateCcw, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePronto } from "@/components/prontogo/store";
import { Modal, pageHead } from "@/components/prontogo/shared";
import { FavButton, OpenBadge, ShopImage, useHour } from "@/components/prontogo/shop-ui";
import { shops, shopCategories, filterShops, quickAccess, recommend, formatHours, type Shop, type Weather } from "@/lib/shops";
type S = { q?: string; category?: string; radius?: number; open?: boolean; rating?: number; view?: "list" | "map" };
export const Route = createFileRoute("/shops")({
  validateSearch: (s: Record<string, unknown>): S => {
    const num = (v: unknown) => (typeof v === "number" ? v : typeof v === "string" && v !== "" && !isNaN(Number(v)) ? Number(v) : undefined);
    const radius = num(s["radius"]);
    const rating = num(s["rating"]);
    return {
      ...(typeof s["q"] === "string" && s["q"] ? { q: s["q"] } : {}),
      ...(typeof s["category"] === "string" && s["category"] ? { category: s["category"] } : {}),
      ...(radius ? { radius } : {}),
      ...(s["open"] === true || s["open"] === "true" ? { open: true } : {}),
      ...(rating ? { rating } : {}),
      ...(s["view"] === "map" ? { view: "map" as const } : {}),
    };
  },
  head: () => pageHead("Find Shops Near You", "Discover nearby local repair and service shops, save favourites and contact them directly."),
  component: Shops,
});
const areas = ["F-10, Islamabad", "G-9, Islamabad", "Blue Area, Islamabad", "I-8, Islamabad", "E-11, Islamabad"];
const weatherInfo: Record<Weather, { label: string; icon: typeof Sun }> = {
  hot: { label: "Hot · 38°C", icon: Sun },
  rainy: { label: "Rainy · 24°C", icon: CloudRain },
  cold: { label: "Cold · 6°C", icon: Snowflake },
  clear: { label: "Clear · 22°C", icon: CloudSun },
};
function Shops() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { shopEvents, trackShop, favouriteShops, shopArea, setShopArea, weather, setWeather } = usePronto();
  const hour = useHour();
  const [text, setText] = useState(search.q ?? "");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [areaOpen, setAreaOpen] = useState(false);
  const set = (p: { [K in keyof S]?: S[K] | undefined }) => navigate({ to: ".", search: (prev) => { const n: Record<string, unknown> = { ...prev, ...p }; Object.keys(n).forEach((k) => n[k] === undefined && delete n[k]); return n as S; } });
  const filtering = Boolean(search.q || search.category || search.radius || search.open || search.rating);
  const results = filterShops(shops, { ...(search.q ? { q: search.q } : {}), ...(search.category ? { category: search.category } : {}), ...(search.radius ? { radius: search.radius } : {}), ...(search.open ? { openNow: true } : {}), ...(search.rating ? { minRating: search.rating } : {}) }, hour).sort((a, b) => a.distanceKm - b.distanceKm);
  const quick = quickAccess(shops, shopEvents);
  const recs = recommend(shops, shopEvents, weather);
  const favs = shops.filter((s) => favouriteShops.includes(s.id));
  const W = weatherInfo[weather];
  const reset = () => { setText(""); navigate({ to: ".", search: search.view ? { view: search.view } : {} }); };
  return (
    <>
      <div className="page-heading">
        <p className="eyebrow">LOCAL SHOPS, CLOSE TO HOME</p>
        <h1>Find Shops Near You</h1>
      </div>
      <Button variant="outline" className="shop-area" onClick={() => setAreaOpen(true)}>
        <MapPin /> <span>Showing shops near <strong>{shopArea}</strong></span> <span className="text-primary">Change</span>
      </Button>
      <div className="shop-toolbar">
        <form className="searchbox" onSubmit={(e) => { e.preventDefault(); if (text.trim()) trackShop({ type: "search" }); set({ q: text.trim() || undefined }); }}>
          <Search />
          <input aria-label="Search shops" placeholder="Search shops or services..." value={text} onChange={(e) => setText(e.target.value)} />
          <Button type="submit" className="search-submit">Search</Button>
        </form>
        <Button variant="outline" className="h-12 bg-card" onClick={() => setFiltersOpen(true)}>
          <SlidersHorizontal /> Filters{filtering ? " •" : ""}
        </Button>
        <div className="view-toggle" role="group" aria-label="View">
          <Button variant={search.view === "map" ? "ghost" : "default"} aria-pressed={search.view !== "map"} onClick={() => set({ view: undefined })}><List /> List</Button>
          <Button variant={search.view === "map" ? "default" : "ghost"} aria-pressed={search.view === "map"} onClick={() => set({ view: "map" })}><MapIcon /> Map</Button>
        </div>
      </div>
      <div className="chip-row" aria-label="Shop categories">
        {shopCategories.map((c) => (
          <button key={c} className={`chip ${search.category === c ? "active" : ""}`} aria-pressed={search.category === c}
            onClick={() => { if (search.category !== c) trackShop({ type: "category", category: c }); set({ category: search.category === c ? undefined : c }); }}>
            {c}
          </button>
        ))}
      </div>
      {!filtering && (
        <>
          <section className="shop-section">
            <div className="section-heading"><h2>Quick Access</h2></div>
            <p className="section-note">Shops you viewed, contacted or saved · includes sample activity</p>
            {quick.length ? (
              <div className="shop-scroll">
                {quick.map((s) => <MiniCard key={s.id} shop={s} hour={hour} />)}
              </div>
            ) : <p className="section-note">Shops you view or contact will appear here.</p>}
          </section>
          <section className="shop-section">
            <div className="section-heading"><h2>Recommended for You</h2></div>
            <div className="weather-demo">
              <W.icon size={16} />
              <span><strong>Today: {W.label}</strong> · Demonstration weather, not live data</span>
              <label className="ml-auto">Try weather
                <select aria-label="Demonstration weather" value={weather} onChange={(e) => setWeather(e.target.value as Weather)}>
                  <option value="hot">Hot</option><option value="rainy">Rainy</option><option value="cold">Cold</option><option value="clear">Clear</option>
                </select>
              </label>
            </div>
            <div className="shop-scroll">
              {recs.map((r) => <MiniCard key={r.shop.id} shop={r.shop} hour={hour} reason={r.reason} />)}
            </div>
          </section>
          <section className="shop-section">
            <div className="section-heading"><h2>Favourite Shops</h2></div>
            {favs.length ? (
              <div className="shop-scroll">
                {favs.map((s) => <MiniCard key={s.id} shop={s} hour={hour} fav />)}
              </div>
            ) : (
              <div className="empty-state compact">
                <Heart />
                <p>You haven't added any favourite shops yet.</p>
                <Button onClick={() => document.getElementById("all-shops")?.scrollIntoView({ behavior: "smooth" })}>Explore Nearby Shops</Button>
              </div>
            )}
          </section>
        </>
      )}
      <section className="shop-section" id="all-shops">
        <div className="section-heading">
          <h2>{filtering ? `${results.length} matching shop${results.length === 1 ? "" : "s"}` : "All Shops Near You"}</h2>
          {filtering && <Button variant="link" onClick={reset}><RotateCcw /> Reset Filters</Button>}
        </div>
        <p className="section-note">Sample Islamabad shops · ratings, hours and contact numbers are prototype data</p>
        {results.length === 0 ? (
          <div className="empty-state">
            <Store />
            <h2>No shops match</h2>
            <p>Try another search, a wider distance or a different category.</p>
            <Button onClick={reset}>Reset Filters</Button>
          </div>
        ) : search.view === "map" ? (
          <ShopMap list={results} />
        ) : (
          <div className="provider-grid">
            {results.map((s) => <ShopCard key={s.id} shop={s} hour={hour} />)}
          </div>
        )}
      </section>
      {filtersOpen && (
        <Modal title="Filter shops" onClose={() => setFiltersOpen(false)}>
          <div className="field">
            <label htmlFor="f-cat">Category</label>
            <select id="f-cat" value={search.category ?? ""} onChange={(e) => set({ category: e.target.value || undefined })}>
              <option value="">All categories</option>
              {shopCategories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="f-radius">Distance</label>
            <select id="f-radius" value={search.radius ?? ""} onChange={(e) => set({ radius: e.target.value ? Number(e.target.value) : undefined })}>
              <option value="">Any distance</option><option value="2">Within 2 km</option><option value="5">Within 5 km</option><option value="10">Within 10 km</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="f-rating">Rating</label>
            <select id="f-rating" value={search.rating ?? ""} onChange={(e) => set({ rating: e.target.value ? Number(e.target.value) : undefined })}>
              <option value="">Any rating</option><option value="4.5">4.5 and above</option><option value="4">4.0 and above</option>
            </select>
          </div>
          <label className="check-row"><input type="checkbox" checked={Boolean(search.open)} onChange={(e) => set({ open: e.target.checked || undefined })} /> Open now (based on listed hours)</label>
          <div className="flex gap-2 mt-5">
            <Button variant="outline" className="flex-1" onClick={reset}>Reset Filters</Button>
            <Button className="flex-1" onClick={() => setFiltersOpen(false)}>Show {results.length} shops</Button>
          </div>
        </Modal>
      )}
      {areaOpen && (
        <Modal title="Shop search area" onClose={() => setAreaOpen(false)}>
          <p>Sample shops are in Islamabad. Choose the area to search around.</p>
          {areas.map((a) => (
            <Button key={a} variant={a === shopArea ? "default" : "outline"} className="w-full mb-2 justify-start" onClick={() => { setShopArea(a); setAreaOpen(false); }}>
              <MapPin /> {a}
            </Button>
          ))}
          <p className="reduced-note">Distances stay fixed in this prototype</p>
        </Modal>
      )}
    </>
  );
}
function MiniCard({ shop, hour, reason, fav }: { shop: Shop; hour: number | null; reason?: string; fav?: boolean }) {
  return (
    <article className="mini-shop">
      <div className="mini-shop-top">
        <ShopImage shop={shop} className="mini-shop-img" />
        {fav && <FavButton shop={shop} />}
      </div>
      {reason && <span className="reason-tag">{reason}</span>}
      <h3>{shop.name}</h3>
      <p>{shop.category}</p>
      <div className="mini-shop-meta"><span><MapPin size={10} /> {shop.distanceKm} km</span><OpenBadge shop={shop} hour={hour} /></div>
      <Button asChild variant="outline" size="sm" className="w-full mt-2">
        <Link to="/shops/$shopId" params={{ shopId: shop.id }} aria-label={`View ${shop.name}`}>View Shop</Link>
      </Button>
    </article>
  );
}
function ShopCard({ shop, hour }: { shop: Shop; hour: number | null }) {
  return (
    <article className="provider-card">
      <div className="provider-photo">
        <ShopImage shop={shop} />
        <span className="provider-tag">{shop.category}</span>
        <span className="shop-fav-corner"><FavButton shop={shop} /></span>
      </div>
      <div className="provider-info">
        <h3>{shop.name}</h3>
        <div className="provider-meta">
          {shop.rating !== undefined ? (
            <span className="rating"><Star />{shop.rating} <span className="text-muted-foreground">({shop.reviews})</span></span>
          ) : <span className="text-muted-foreground">No ratings yet</span>}
          <OpenBadge shop={shop} hour={hour} />
        </div>
        <p>{shop.description}</p>
        <p><MapPin size={10} className="inline" /> {shop.address} · {shop.distanceKm} km</p>
        <p>Hours: {formatHours(shop)}</p>
        <div className="provider-footer">
          <span>{shop.verified ? "Verified (sample)" : "Not verified"}</span>
          <Button asChild variant="link">
            <Link to="/shops/$shopId" params={{ shopId: shop.id }} aria-label={`View details for ${shop.name}`}>View Details <ArrowRight /></Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
function ShopMap({ list }: { list: Shop[] }) {
  const lats = list.map((s) => s.lat), lngs = list.map((s) => s.lng);
  const [minLat, maxLat, minLng, maxLng] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)];
  const pos = (v: number, a: number, b: number) => (b === a ? 50 : 8 + ((v - a) / (b - a)) * 84);
  return (
    <div className="shop-map" aria-label="Illustrative map of nearby shops">
      {list.map((s) => (
        <Link key={s.id} to="/shops/$shopId" params={{ shopId: s.id }} className="shop-pin" style={{ left: `${pos(s.lng, minLng, maxLng)}%`, top: `${100 - pos(s.lat, minLat, maxLat)}%` }}>
          <MapPin /><span>{s.name}</span>
        </Link>
      ))}
      <span className="map-caption">Illustrative map · positions approximate, not live</span>
    </div>
  );
}
