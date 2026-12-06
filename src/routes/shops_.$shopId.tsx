import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowLeft, Phone, MessageCircle, Navigation, MapPin, Clock3, Star, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePronto } from "@/components/prontogo/store";
import { pageHead } from "@/components/prontogo/shared";
import { FavButton, OpenBadge, ShopImage, useHour } from "@/components/prontogo/shop-ui";
import { shops, formatHours, directionsUrl } from "@/lib/shops";
export const Route = createFileRoute("/shops_/$shopId")({
  loader: ({ params }) => {
    const shop = shops.find((s) => s.id === params.shopId);
    if (!shop) throw notFound();
    return { shop };
  },
  head: ({ loaderData }) =>
    loaderData ? pageHead(loaderData.shop.name, loaderData.shop.description) : { meta: [{ title: "Shop not found | ProntoGo" }, { name: "robots", content: "noindex" }] },
  notFoundComponent: () => (
    <div className="empty-state"><h2>Shop not found</h2><Button asChild><Link to="/shops">Back to shops</Link></Button></div>
  ),
  errorComponent: () => <div className="empty-state"><h2>Something went wrong</h2></div>,
  component: ShopDetail,
});
function ShopDetail() {
  const { shop } = Route.useLoaderData();
  const { trackShop } = usePronto();
  const hour = useHour();
  useEffect(() => { trackShop({ type: "view", shopId: shop.id }); }, [shop.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="content-narrow">
      <Button asChild variant="ghost" className="back-link"><Link to="/shops"><ArrowLeft /> All shops</Link></Button>
      <div className="shop-cover">
        <ShopImage shop={shop} />
      </div>
      <div className="shop-head">
        <ShopImage shop={shop} className="shop-head-logo" />
        <div className="min-w-0">
          <p className="eyebrow">{shop.category}</p>
          <h1>{shop.name}</h1>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <OpenBadge shop={shop} hour={hour} />
            {shop.rating !== undefined ? <span className="rating"><Star /> {shop.rating} ({shop.reviews} reviews)</span> : <span className="text-muted-foreground">No ratings yet</span>}
            {shop.verified && <span className="flex items-center gap-1 text-success"><BadgeCheck size={13} /> Verified (sample)</span>}
          </div>
        </div>
      </div>
      <p className="mt-4">{shop.description}</p>
      <div className="shop-actions">
        <Button asChild><a href={`tel:${shop.phone.replace(/\s/g, "")}`} onClick={() => trackShop({ type: "call", shopId: shop.id })}><Phone /> Call Shop</a></Button>
        {shop.whatsapp ? (
          <Button asChild variant="outline"><a href={`https://wa.me/${shop.whatsapp}`} target="_blank" rel="noreferrer" onClick={() => trackShop({ type: "whatsapp", shopId: shop.id })}><MessageCircle /> WhatsApp</a></Button>
        ) : <Button variant="outline" disabled><MessageCircle /> No WhatsApp listed</Button>}
        <Button asChild variant="outline"><a href={directionsUrl(shop)} target="_blank" rel="noreferrer" onClick={() => trackShop({ type: "directions", shopId: shop.id })}><Navigation /> Get Directions</a></Button>
        <FavButton shop={shop} withLabel />
      </div>
      <p className="reduced-note">Sample contact details · calls and messages go to placeholder numbers</p>
      <section className="shop-info">
        <div><MapPin /><span><strong>Address</strong>{shop.address} · {shop.distanceKm} km away</span></div>
        <div><Phone /><span><strong>Contact</strong>{shop.phone}</span></div>
        <div><Clock3 /><span><strong>Hours</strong>{formatHours(shop)}, daily</span></div>
      </section>
      <section className="shop-info">
        <h2>Services offered</h2>
        {shop.services.map((s) => (
          <div key={s.name} className="service-row"><span>{s.name}</span><strong>{s.price ? `Rs ${s.price.toLocaleString("en-US")}` : "Price on request"}</strong></div>
        ))}
      </section>
    </div>
  );
}
