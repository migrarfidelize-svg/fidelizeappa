import { createServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import type { LedLink, LedSection } from "./LedBio";

const ORIGIN = "https://ronneinaveia.com.br";
const CATALOG_URL = "https://wlkzwfcxxtfkpipyovrg.supabase.co/rest/v1/rpc/fvp_public_catalog";
// Publishable key only; this request runs under anon and never reads customer data.
const PUBLIC_KEY = "sb_publishable_BHlX-IzsFFMZM-35R2tT9w_QoqQaYuB";
const COMMUNITY_ID = "2e84a32b-a391-4310-a784-68b286c6460e";
const ASSETS = "/media/ronnei-bio/";
type Product = { id: string; title: string; description?: string | null; price?: number | string | null; status: string; kind?: string };
type Catalog = { pass: Product | null; courses: Product[]; ebooks: Product[]; upcoming: Product[] };
const empty: Catalog = { pass: null, courses: [], ebooks: [], upcoming: [] };
const price = (v: Product["price"]) => v == null || v === "" || !Number.isFinite(Number(v)) || Number(v) < 0 ? null : Number(v);
const money = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);
function products(v: unknown, status: "active" | "coming_soon"): Product[] {
  return Array.isArray(v) ? v.filter((i): i is Product => !!i && typeof i.id === "string" && typeof i.title === "string" && i.status === status).map(i => ({
    id: i.id, title: i.title, description: typeof i.description === "string" ? i.description : null, price: price(i.price), status: i.status, kind: i.kind === "course" ? "course" : "ebook",
  })) : [];
}
function normalize(raw: any): Catalog {
  if (!raw || typeof raw !== "object" || Array.isArray(raw) || !Array.isArray(raw.courses) || !Array.isArray(raw.ebooks)) throw new Error("Invalid public catalog");
  const pass = products([raw.pass], "active")[0] || null;
  return { pass, courses: products(raw.courses, "active").filter(p => p.id !== pass?.id), ebooks: products(raw.ebooks, "active"), upcoming: products(raw.upcoming, "coming_soon") };
}
async function readPublicCatalog(): Promise<Catalog> {
  const response = await fetch(CATALOG_URL, {
    method:"POST", headers:{ apikey:PUBLIC_KEY, "Content-Type":"application/json", Accept:"application/json" },
    body:"{}", signal:AbortSignal.timeout(8000), cache:"no-store", credentials:"omit",
  });
  if (!response.ok) throw new Error("Public catalog HTTP " + response.status);
  return normalize(await response.json());
}
// Same-origin server function avoids browser cross-origin restrictions.
// The fallback below uses exactly the same anonymous read-only request.
export const getRonneiPublicCatalog = createServerFn({ method:"GET" })
  .handler(async () => {
    try { return await readPublicCatalog(); }
    catch(e) { console.warn("[Ronnei bio] public catalog:", e instanceof Error ? e.message : "unavailable"); throw new Error("Catalog unavailable"); }
  });

// Enable only the six provisioned products. New catalog items retain the
// existing authenticated checkout until their hosted links are registered.
const hostedProducts = new Set([
  "course:1fdd2ab6-0e0a-4c09-b854-60f5a2c69a6c",
  "course:1dc0c18e-da9d-4bf9-a245-a10bfd621a6d",
  "course:a804aae0-baaf-42f5-97cf-15a79b4eb45f",
  "ebook:ee1a776c-6c7d-4a88-a980-7e671ad8d4fb",
  "ebook:ecc09456-2d60-4431-bf55-4d60ce769844",
  "ebook:0b16130a-3da0-4016-a5e5-ecfa0ac38117",
]);
function purchase(id: string, kind: "course" | "ebook") {
  if (hostedProducts.has(kind + ":" + id)) {
    return ORIGIN + "/checkout?product=" + encodeURIComponent(id) + "&type=" + kind;
  }
  const intent = "/app?buy=" + encodeURIComponent(id) + "&type=" + kind;
  return ORIGIN + "/login?redirectTo=" + encodeURIComponent(intent);
}
export function withBioAttribution(href: string) {
  if (typeof window === "undefined") return href;
  try {
    const u = new URL(href, window.location.origin);
    if (u.origin !== ORIGIN) return href;
    const incoming = new URLSearchParams(window.location.search);
    for (const key of ["utm_source","utm_medium","utm_campaign","utm_content","utm_term","fbclid","ref"]) {
      const value = incoming.get(key)?.slice(0,300);
      if (value) u.searchParams.set(key,value);
    }
    if (!u.searchParams.has("utm_source")) u.searchParams.set("utm_source","bio");
    if (!u.searchParams.has("utm_medium")) u.searchParams.set("utm_medium","link");
    u.searchParams.set("rnv_landing",window.location.pathname);
    return u.toString();
  } catch { return href; }
}

const approved = [
  {id:"1dc0c18e-da9d-4bf9-a245-a10bfd621a6d",kind:"course",image:"corte.webp"},
  {id:"a804aae0-baaf-42f5-97cf-15a79b4eb45f",kind:"course",image:"temperos.webp"},
  {id:"ee1a776c-6c7d-4a88-a980-7e671ad8d4fb",kind:"ebook",image:"brasa.webp"},
  {id:"ecc09456-2d60-4431-bf55-4d60ce769844",kind:"ebook",image:"receitas.webp"},
  {id:"0b16130a-3da0-4016-a5e5-ecfa0ac38117",kind:"ebook",image:"grupo.webp"},
  {id:COMMUNITY_ID,kind:"ebook",image:"perfil.webp"},
];
const order = new Map(approved.map((p,i)=>[p.id,i]));
const thumbnails = new Map(approved.map(p=>[p.id,ASSETS+p.image]));
export function useRonneiBioCatalog(communityHref?: string | null) {
  const [data,setData] = useState<Catalog>(empty);
  const [state,setState] = useState<"loading"|"ready"|"error">("loading");
  const [attempt,retry] = useState(0);
  useEffect(() => {
    let alive = true;
    setState("loading");
    async function load() {
      try {
        let next: Catalog;
        try { next = await getRonneiPublicCatalog(); }
        catch { next = await readPublicCatalog(); }
        if (!alive) return;
        setData(next); setState("ready");
      } catch { if (alive) setState("error"); }
    }
    void load();
    return () => { alive = false; };
  }, [attempt]);
  const amount = price(data.pass?.price);
  const featured: LedLink | null = state === "ready" && data.pass && amount !== null && amount > 0 ? {
    id:data.pass.id,title:"FreePass Vitalício",description:"Todos os cursos e e-books, atuais e futuros.",price:money(amount),icon:"infinity",href:purchase(data.pass.id,"course"),
  } : null;
  const contents: LedLink[] = state === "ready" ? [...data.courses.map(p=>({...p,kind:"course" as const})),...data.ebooks.map(p=>({...p,kind:"ebook" as const}))].sort((a,b)=>(order.get(a.id)??999)-(order.get(b.id)??999)).map(p=>{
    const amount=price(p.price);
    const community=p.id===COMMUNITY_ID;
    const group=p.id==="0b16130a-3da0-4016-a5e5-ecfa0ac38117";
    return {
      id:p.id,title:p.title,
      description:community?"Comunidade · Conhecer":(group?"Comunidade":p.kind==="course"?"Curso":"E-book")+" · Comprar",
      price:community?"Gratuito":amount!==null?money(amount):null,
      image:thumbnails.get(p.id),
      icon:community||group?"community":p.kind==="course"?"course":"book",
      href:community?communityHref||null:amount!==null&&amount>0?purchase(p.id,p.kind):null,
      status:amount===null&&!community?"Consulte":undefined,
    };
  }) : [];
  const upcoming: LedLink[] = state === "ready" ? data.upcoming.map(p=>({id:p.id,title:p.title.split(":")[0],description:p.title.includes(":")?p.title.slice(p.title.indexOf(":")+1).trim():"Próximo lançamento",status:"Em breve",icon:"clock"})) : [];
  const sections: LedSection[] = [{title:"Cursos e conteúdos",items:contents},{title:"Próximo lançamento",items:upcoming}];
  return {featured,sections,state,retry:()=>retry(n=>n+1),status:state==="loading"?"Carregando os conteúdos…":state==="error"?"Não foi possível atualizar o catálogo. Tente novamente.":null};
}
