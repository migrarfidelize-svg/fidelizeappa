import { LedBio, safeBioHref, type LedLink, type LedSection, type LedVariant } from "@/components/bio-led/LedBio";
import { useRonneiBioCatalog, withBioAttribution } from "@/components/bio-led/ronnei-catalog";
import { trackChannelEvent } from "@/lib/tracking";
import type { BioCommerceLandingData } from "./BioCommerceLandingV4";

const regular = new Set(["custom","site","whatsapp","instagram","facebook","tiktok","youtube","email","phone","google","maps","cartao","cardapio"]);
type Props = { data: BioCommerceLandingData; slug: string; variant: LedVariant; embedded?: boolean; interactive?: boolean };
function activeLinks(data: BioCommerceLandingData) {
 return (data.links ?? []).filter(l => l?.enabled !== false);
}
function hrefOf(link: any): string | null {
 const raw = String(link.url ?? "").trim();
 if (!raw) return null;
 if (safeBioHref(raw)) return safeBioHref(raw);
 if (link.kind === "whatsapp") { const n = raw.replace(/\D/g,""); return n ? "https://wa.me/" + n : null; }
 if (link.kind === "instagram") return "https://instagram.com/" + raw.replace(/^@/,"");
 if (link.kind === "tiktok") return "https://tiktok.com/@" + raw.replace(/^@/,"");
 if (link.kind === "email" && raw.includes("@")) return "mailto:" + raw;
 if (link.kind === "phone") return "tel:" + raw.replace(/\s/g,"");
 if (/^[a-z0-9.-]+\.[a-z]{2,}(?:[/?#]|$)/i.test(raw)) return "https://" + raw;
 return null;
}
function toLink(link: any): LedLink {
 return { id:String(link.id),title:String(link.label ?? "Acessar"),href:hrefOf(link),icon:link.kind === "site" ? "site" : "link" };
}
export function ledVariant(data: BioCommerceLandingData): LedVariant | null {
 // Do not discard rich blocks (menu, catalog, pix, gallery, video, etc.).
 if (activeLinks(data).some(l => !regular.has(String(l.kind)) || !hrefOf(l))) return null;
 const theme = data.page?.theme ?? {};
 const preset = String(theme.preset_id ?? "");
 if (preset === "bio-led") return "led";
 if (preset === "bio-led-cinematic") return "cinematic";
 if (String(data.establishment?.slug ?? "").toLowerCase() === "ronnei-na-veia" && preset === "creator-ember") return "cinematic";
 return null;
}
function profile(props: Props) {
 const { data } = props;
 const e = data.establishment ?? {};
 const p = data.page ?? {};
 const theme = p.theme ?? {};
 return {
   title: String(p.title || e.name || "Perfil"),
   description: p.description ?? e.description ?? null,
   avatar: p.logo_url ?? e.logo_url ?? null,
   cover: p.cover_url ?? e.cover_url ?? null,
   variant: props.variant, primary: theme.primary ?? e.primary_color, accent: theme.accent ?? e.accent_color,
   motion: theme.motion !== "none", embedded: props.embedded,
   interactive: !props.embedded && props.interactive !== false,
 };
}
function click(props: Props, item: LedLink) {
 if (!props.embedded && props.interactive !== false) {
   trackChannelEvent({slug:props.slug,channel:"linktree",event_type:"link_click",ref_id:item.id,ref_label:item.title});
 }
}
function RonneiLed(props: Props) {
 const links = activeLinks(props.data);
 const community = links.find(l => /comunidade gratuita/i.test(String(l.label ?? "")));
 const catalog = useRonneiBioCatalog(community ? hrefOf(community) : null);
 const listed = catalog.sections.flatMap(s => s.items);
 // Retain existing links while the catalog loads or is unavailable.
 const hasEbook = listed.some(l => l.id === "ee1a776c-6c7d-4a88-a980-7e671ad8d4fb" && l.href);
 const hasCommunity = listed.some(l => l.id === "2e84a32b-a391-4310-a784-68b286c6460e" && l.href);
 const existing = links.filter(l => {
   if (hasCommunity && community?.id === l.id) return false;
   if (hasEbook && /e.?book/i.test(String(l.label ?? "")) && /^https:\/\/ronneinaveia\.com\.br\/?$/i.test(String(l.url ?? ""))) return false;
   return true;
 }).map(toLink);
 const details: LedLink[] = [
   { id:"ronnei-fvp-details",title:"Conheça o FreePass",icon:"infinity",href:"https://ronneinaveia.com.br/fvp" },
   { id:"ronnei-site",title:"Site oficial",icon:"site",href:"https://ronneinaveia.com.br/" },
 ];
 const sections: LedSection[] = [...catalog.sections,{title:"Links oficiais",items:[...details,...existing]}];
 const p = profile(props);
 return <LedBio {...p} verified title={p.title}
   cover={p.cover || "https://ronneinaveia.com.br/media/espeto-imparavel-hero.webp"}
   featured={catalog.featured} sections={sections} status={catalog.status}
   note="Pagamento único. Acesso ao acervo e aos futuros conteúdos incluídos."
   onLink={(item,event) => { click(props,item); if(item.href) event.currentTarget.href = withBioAttribution(item.href); }}
 />;
}
export function BioCommerceLedAdapter(props: Props) {
 const isRonnei = String(props.data.establishment?.slug ?? "").toLowerCase() === "ronnei-na-veia";
 if (isRonnei) return <RonneiLed {...props}/>;
 return <LedBio {...profile(props)}
   sections={[{title:"Links",items:activeLinks(props.data).map(toLink)}]}
   onLink={item=>click(props,item)}
 />;
}
