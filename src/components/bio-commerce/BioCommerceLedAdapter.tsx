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
 const student = links.find(l => /área de membros|sou aluno|acessar minha conta/i.test(String(l.label ?? "")));
 const catalog = useRonneiBioCatalog(community ? hrefOf(community) : null);
 // The approved page deliberately has only two secondary links. Original
 // saved social links remain in the database and are not deleted.
 const sections: LedSection[] = [...catalog.sections,{title:"Acesse também",items:[
  {id:"ronnei-site",title:"Site oficial",description:"Conheça o Ronnei na Veia",icon:"site",href:"https://ronneinaveia.com.br/"},
  {id:student?.id || "ronnei-student",title:"Já sou aluno",description:"Acessar minha conta",icon:"account",href:(student && hrefOf(student)) || "https://ronneinaveia.com.br/login"},
 ]}];
 const p = profile(props);
 return <LedBio {...p} verified title="Ronnei na Veia"
   description="Cursos, receitas e negócios na brasa."
   avatar="/media/ronnei-bio/perfil.webp"
   cover="/media/ronnei-bio/brasa.webp"
   featured={catalog.featured} sections={sections} status={catalog.status}
   onRetry={catalog.state==="error"?catalog.retry:undefined}
   note="Pagamento único. Acesso vitalício, sem mensalidade."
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
