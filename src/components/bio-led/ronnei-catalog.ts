import { createClient } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import type { LedLink, LedSection } from "./LedBio";

// Only the public Ronnei catalog is accessed. No customer or payment data.
const ORIGIN = "https://ronneinaveia.com.br";
const COMMUNITY_ID = "2e84a32b-a391-4310-a784-68b286c6460e";
const catalogClient = createClient("https://wlkzwfcxxtfkpipyovrg.supabase.co", "sb_publishable_BHlX-IzsFFMZM-35R2t9w_QoqQaYuB", {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "rnv-bio-public-catalog" },
});
type Product = { id: string; title: string; description?: string | null; price?: number | string | null; status: string; kind?: string; cover_path?: string | null };
type Catalog = { pass: Product | null; courses: Product[]; ebooks: Product[]; upcoming: Product[] };
const empty: Catalog = { pass: null, courses: [], ebooks: [], upcoming: [] };
const price = (v: Product["price"]) => v == null || v === "" || !Number.isFinite(Number(v)) || Number(v) < 0 ? null : Number(v);
const money = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);
function active(v: unknown): Product[] {
  return Array.isArray(v) ? v.filter((i): i is Product => !!i && typeof i.id === "string" && typeof i.title === "string" && i.status === "active") : [];
}
function purchase(id: string, kind: "course" | "ebook") {
  // Existing production login/checkout intent; the authenticated payment flow is unchanged.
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
const descriptions: Record<string,string> = {
  "1dc0c18e-da9d-4bf9-a245-a10bfd621a6d": "Método completo em vídeo",
  "a804aae0-baaf-42f5-97cf-15a79b4eb45f": "Mais sabor e técnica na prática",
  "ee1a776c-6c7d-4a88-a980-7e671ad8d4fb": "E-book para começar seu negócio",
  "ecc09456-2d60-4431-bf55-4d60ce769844": "Receitas e cardápios práticos",
  "0b16130a-3da0-4016-a5e5-ecfa0ac38117": "Comunidade exclusiva",
};
export function useRonneiBioCatalog(communityHref?: string | null) {
  const [data,setData] = useState<Catalog>(empty);
  const [state,setState] = useState<"loading"|"ready"|"error">("loading");
  const [covers,setCovers] = useState<Record<string,string>>({});
  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const { data: raw, error } = await catalogClient.rpc("fvp_public_catalog");
        if (error || !raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Catálogo indisponível");
        const pass = active([raw.pass])[0] || null;
        const next: Catalog = {
          pass, courses: active(raw.courses).filter(p => p.id !== pass?.id), ebooks: active(raw.ebooks),
          upcoming: Array.isArray(raw.upcoming) ? raw.upcoming.filter((p: Product) => p && typeof p.id === "string" && typeof p.title === "string" && p.status === "coming_soon") : [],
        };
        if (!alive) return;
        setData(next);
        setState("ready");
        const results = await Promise.allSettled([...next.courses, ...next.ebooks].map(async p => {
          if (!p.cover_path || !/^optimized\/(courses|ebooks)\/[a-z0-9._/-]+\.webp$/i.test(p.cover_path)) return null;
          const bucket = p.kind === "course" ? "course-assets" : "content-covers";
          const { data: signed, error: signError } = await catalogClient.storage.from(bucket).createSignedUrl(p.cover_path,3600);
          return !signError && signed?.signedUrl ? [p.id,signed.signedUrl] as const : null;
        }));
        if (!alive) return;
        const nextCovers: Record<string,string> = {};
        results.forEach(r => { if (r.status === "fulfilled" && r.value) nextCovers[r.value[0]] = r.value[1]; });
        setCovers(nextCovers);
      } catch { if (alive) setState("error"); }
    }
    void load();
    return () => { alive = false; };
  }, []);
  const passPrice = price(data.pass?.price);
  const featured: LedLink | null = data.pass && passPrice !== null && passPrice > 0 ? {
    id: data.pass.id, title: "FreePass Vitalício", description: "Todos os cursos e e-books, atuais e futuros.", price: money(passPrice), icon: "infinity", href: purchase(data.pass.id,"course"),
  } : null;
  const courseFirst = [...data.courses].sort((a,b) => Number(b.id === "1dc0c18e-da9d-4bf9-a245-a10bfd621a6d") - Number(a.id === "1dc0c18e-da9d-4bf9-a245-a10bfd621a6d"));
  const contents: LedLink[] = [...courseFirst.map(p => ({...p,kind:"course" as const})), ...data.ebooks.map(p=>({...p,kind:"ebook" as const}))].map(p => {
    const amount = price(p.price);
    const community = p.id === COMMUNITY_ID;
    return {
      id:p.id,title:p.title,description:descriptions[p.id] || (community ? "Entre na comunidade" : p.kind === "course" ? "Curso em vídeo" : "Conteúdo digital"),
      price: amount !== null ? money(amount) : community ? "Gratuito" : null,
      image: covers[p.id], icon: community || p.title.toLowerCase().includes("grupo") ? "community" : p.kind === "course" ? "course" : "book",
      href: community ? communityHref || "https://ronneinaveia.com.br/login" : amount !== null && amount > 0 ? purchase(p.id,p.kind) : null,
      status: amount === null && !community ? "Consulte" : undefined,
    };
  });
  const upcoming: LedLink[] = data.upcoming.map(p => ({id:p.id,title:p.title,description:"Próximo lançamento",status:"Em breve",icon:"clock"}));
  const sections: LedSection[] = [{title:"Cursos e conteúdos",items:contents},{title:"Próximos lançamentos",items:upcoming}];
  return { featured, sections, status: state === "loading" ? "Carregando os conteúdos…" : state === "error" ? "Catálogo temporariamente indisponível. Consulte o site oficial." : null };
}
