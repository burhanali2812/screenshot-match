import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import mechanic from "@/assets/mechanic.asset.json";
import ac from "@/assets/ac.asset.json";
import plumber from "@/assets/plumber.asset.json";
import { Button } from "@/components/ui/button";
import { isOpen, type Shop } from "@/lib/shops";
import { usePronto } from "./store";
const images = { mechanic: mechanic.url, ac: ac.url, plumber: plumber.url };
/** Current hour, read only after hydration to avoid server/client mismatches. */
export function useHour() {
  const [hour, setHour] = useState<number | null>(null);
  useEffect(() => setHour(new Date().getHours()), []);
  return hour;
}
export function ShopImage({ shop, className = "" }: { shop: Shop; className?: string }) {
  if (shop.image) return <img className={className} src={images[shop.image]} alt={`${shop.name}`} loading="lazy" />;
  const initials = shop.name.split(" ").filter((w) => /[A-Za-z]/.test(w[0] ?? "")).map((w) => w[0]).join("").slice(0, 2);
  return <span className={`shop-logo ${className}`} aria-hidden="true">{initials}</span>;
}
export function OpenBadge({ shop, hour }: { shop: Shop; hour: number | null }) {
  if (hour === null) return <span className="open-badge">Hours listed</span>;
  const open = isOpen(shop, hour);
  return <span className={`open-badge ${open ? "open" : "closed"}`}>{open ? "Open now" : "Closed"}</span>;
}
export function FavButton({ shop, withLabel = false }: { shop: Shop; withLabel?: boolean }) {
  const { favouriteShops, toggleFavourite } = usePronto();
  const fav = favouriteShops.includes(shop.id);
  const label = fav ? `Remove ${shop.name} from favourites` : `Add ${shop.name} to favourites`;
  return (
    <Button
      variant={withLabel ? "outline" : "ghost"}
      size={withLabel ? "default" : "icon"}
      aria-label={label}
      aria-pressed={fav}
      className={`fav-button ${fav ? "is-fav" : ""}`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavourite(shop.id); }}
    >
      <Heart />
      {withLabel && (fav ? "Saved to favourites" : "Add to Favourites")}
    </Button>
  );
}
