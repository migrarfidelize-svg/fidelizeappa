import type { CSSProperties, MouseEvent } from "react";

export type LedVariant = "led" | "cinematic";
export type LedLink = { id: string; title: string; description?: string | null; href?: string | null; price?: string | null; image?: string | null; icon?: "infinity" | "course" | "book" | "community" | "site" | "account" | "clock" | "link"; featured?: boolean; status?: string; };
export type LedSection = { title: string; items: LedLink[] };
type Props = {
  title: string; description?: string | null; avatar?: string | null; cover?: string | null;
  variant: LedVariant; verified?: boolean; primary?: string; accent?: string; motion?: boolean;
  sections: LedSection[]; featured?: LedLink | null; note?: string; interactive?: boolean; embedded?: boolean;
  onLink?: (item: LedLink, event: MouseEvent<HTMLAnchorElement>) => void;
  status?: string | null; onRetry?: () => void;
};

const css = `
.bioled{--led-primary:#ff6500;--led-accent:#f04424;color:#fdf7f2;background:radial-gradient(ellipse at 50% 0,#48241a 0,#19110e 28rem,#0b0908 60rem);min-height:100vh;min-height:100svh;font:400 14px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;padding:22px 13px 34px;box-sizing:border-box;isolation:isolate;color-scheme:dark}
.bioled *,.bioled *:before,.bioled *:after{box-sizing:border-box}
.bioled--embedded{min-height:0;padding:9px}
.bioled a{text-decoration:none;color:inherit;-webkit-tap-highlight-color:transparent}
.bioled a:focus-visible{outline:2px solid #ffbd86;outline-offset:3px}
.bioled .bl-frame{max-width:452px;margin:auto;padding:1.5px;position:relative;isolation:isolate;overflow:hidden;border-radius:27px;background:#63402a;box-shadow:0 0 25px #ff6a2017,0 15px 50px #0005}
.bioled .bl-edge{position:absolute;inset:-60%;z-index:-1;background:conic-gradient(from 0deg,#57301e 0%,#57301e 30%,var(--led-primary) 40%,#ffe0a8 45%,var(--led-primary) 50%,#57301e 61%,#57301e 80%,var(--led-accent) 91%,#57301e 100%);animation:bl-edge 11s linear infinite;pointer-events:none}
@keyframes bl-edge{to{transform:rotate(360deg)}}
.bioled .bl-inside{background:#141210;border-radius:25.5px;padding:20px 15px 16px;position:relative;overflow:hidden}
.bioled--cinematic .bl-inside{padding-top:0;background:linear-gradient(180deg,#18120f,#141210 31%,#13110f)}
.bioled .bl-profile{text-align:center;padding:6px 0 20px;position:relative}
.bioled--cinematic .bl-profile{padding:0 0 22px}
.bioled .bl-cover{position:relative;height:154px;margin:0 -15px;overflow:hidden;isolation:isolate;background:radial-gradient(ellipse at 40% 75%,#a94120,#381a0e 40%,#100a08 80%);pointer-events:none}
.bioled .bl-cover img{position:absolute;inset:-5%;width:110%;height:110%;object-fit:cover;object-position:center 52%;filter:brightness(.88) saturate(1.18);animation:bl-drift 16s ease-in-out infinite alternate;z-index:-4}
.bioled .bl-cover:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#110b0855,transparent 30%,#1a0c0810 55%,#18120f 100%),radial-gradient(ellipse at 15% 80%,#ff6a343f,transparent 48%);z-index:-3}
.bioled .bl-cover:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 48%,#18120f 100%);z-index:2}
.bioled .bl-smoke{position:absolute;inset:0;z-index:-2;overflow:hidden}
.bioled .bl-smoke i{position:absolute;display:block;width:85%;height:80%;bottom:-40%;left:-22%;border-radius:50%;background:radial-gradient(ellipse,#ffcba038 0%,#f88a4726 30%,#ed6f2c14 46%,transparent 70%);filter:blur(14px);animation:bl-smoke 11s ease-in-out infinite;opacity:.6}
.bioled .bl-smoke i:nth-child(2){left:35%;bottom:-48%;animation-duration:14s;animation-delay:-6s}.bioled .bl-smoke i:nth-child(3){left:13%;bottom:-55%;animation-duration:13s;animation-delay:-3s}
.bioled .bl-cover-light{position:absolute;inset:-30%;background:linear-gradient(115deg,transparent 38%,#ffd09a0b 47%,#ffac602c 50%,#fff2ce15 53%,transparent 61%);animation:bl-cover-light 10s ease-in-out infinite;z-index:1}
.bioled .bl-cover-mark{position:absolute;top:17px;left:18px;color:#fff5e9;font-size:10px;letter-spacing:2px;font-weight:750;text-shadow:0 1px 7px #000;z-index:3}
.bioled .bl-cover-mark:before{content:"";display:inline-block;width:5px;height:5px;border-radius:50%;background:#ffb170;box-shadow:0 0 8px #ff7933;margin-right:6px;vertical-align:1px}
@keyframes bl-drift{from{transform:scale(1.01) translate(-1%,0)}to{transform:scale(1.09) translate(1%,-1%)}}
@keyframes bl-smoke{0%{transform:translate(0,15%) scale(.75);opacity:0}25%{opacity:.72}70%{opacity:.45}100%{transform:translate(16%,-100%) scale(1.4);opacity:0}}
@keyframes bl-cover-light{0%,22%{transform:translateX(-75%);opacity:0}28%{opacity:1}63%{transform:translateX(75%);opacity:1}70%,100%{transform:translateX(75%);opacity:0}}
.bioled .bl-avatar{width:72px;height:72px;margin:auto;display:block;text-align:center;line-height:68px;border-radius:50%;padding:2px;background:#e88e52;box-shadow:0 0 0 5px #f78b4412;position:relative;font-size:25px;font-weight:800;overflow:hidden;color:#251205}
.bioled--cinematic .bl-avatar{width:90px;height:90px;margin:-46px auto 0;z-index:4;padding:3px;line-height:84px;background:linear-gradient(140deg,#ffdab2,var(--led-primary) 40%,#61301c 70%,#ffb276);box-shadow:0 0 0 4px #18120f,0 0 22px #f9843e48,0 5px 13px #0008}
.bioled .bl-avatar img{display:block;width:100%;height:100%;min-width:0;min-height:0;max-width:100%;max-height:100%;aspect-ratio:1/1;object-fit:cover;object-position:center 37%;border:2px solid #17110d;border-radius:50%}
.bioled .bl-profile h1{display:flex;align-items:center;justify-content:center;gap:7px;font-size:24px;line-height:1.2;margin:12px 0 5px;letter-spacing:-.85px;font-weight:800;overflow-wrap:anywhere}
.bioled .bl-profile p{color:#c4b7ac;font-size:13px;padding:0 4px;margin:0}
.bioled .bl-verify{width:22px;height:22px;display:inline-flex;position:relative;flex:none;align-items:center;justify-content:center;isolation:isolate}
.bioled .bl-ring{position:absolute;inset:3px;border:1.5px solid #6ecaff;border-radius:50%;box-shadow:0 0 7px #35a8ff;opacity:0}
.bioled .bl-badge{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 0 4px #199dff60)}
.bioled--cinematic .bl-ring{animation:bl-ring 4.6s ease-in-out infinite}
.bioled--cinematic .bl-badge{animation:bl-badge 4.6s ease-in-out infinite}
.bioled--cinematic .bl-check{stroke-dasharray:18;animation:bl-check 4.6s ease-in-out infinite}
@keyframes bl-ring{0%,5%{opacity:0;transform:scale(.35)}10%{opacity:1;transform:scale(.72)}19%{opacity:1;transform:scale(1.1)}28%,100%{opacity:0;transform:scale(1.65)}}
@keyframes bl-badge{0%,7%{opacity:0;transform:scale(.45)}20%{opacity:1;transform:scale(1.08)}27%{transform:scale(1)}34%{filter:drop-shadow(0 0 9px #9be1ff)}42%,92%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.72)}}
@keyframes bl-check{0%,17%{stroke-dashoffset:18}30%,100%{stroke-dashoffset:0}}
.bioled .bl-links{display:grid;gap:8px}
.bioled .bl-section{display:flex;align-items:center;gap:9px;margin:20px 0 10px;color:#b7a79a;font-size:10px;font-weight:750;letter-spacing:1.5px;text-transform:uppercase}
.bioled .bl-section:after{content:"";height:1px;flex:1;background:#342b24}
.bioled .bl-row{display:flex;align-items:center;gap:11px;width:100%;padding:10px;border:1px solid #51382b;border-radius:12px;background:linear-gradient(110deg,#27211b,#211c18 56%,#2a2019);min-height:62px;text-align:left;color:#fbf4ed;position:relative;overflow:hidden;isolation:isolate;transition:transform .18s,border-color .18s;touch-action:manipulation}
.bioled .bl-row:is(a):active{transform:scale(.98);border-color:#f7a26a}
.bioled .bl-row:after{content:"";position:absolute;inset:-45% auto -45% -65%;width:38%;background:linear-gradient(90deg,transparent,#fff4dd24 50%,transparent);transform:translateX(0) skewX(-20deg);animation:bl-sheen 8.4s ease-in-out infinite;pointer-events:none;z-index:2}
.bioled .bl-row:nth-child(2n):after{animation-delay:-2.1s}.bioled .bl-row:nth-child(3n):after{animation-delay:-4.2s}
@keyframes bl-sheen{0%,63%{transform:translateX(0) skewX(-20deg)}94%,100%{transform:translateX(560%) skewX(-20deg)}}
.bioled .bl-feature{padding:14px 13px;min-height:72px;border-color:#ffc58e;background:linear-gradient(110deg,#ffbd86,#ff914b 54%,#ff7135);color:#251205;box-shadow:0 3px 23px #ff783337,inset 0 1px 0 #fff2c3a8}
.bioled .bl-feature:after{background:linear-gradient(90deg,transparent,#fff2d86e,transparent);animation-duration:5.6s}
.bioled .bl-mini,.bioled .bl-thumb{width:40px;height:40px;flex:0 0 40px;border-radius:8px;border:1px solid #ba7548}
.bioled .bl-thumb{object-fit:cover;background:#31261f;box-shadow:0 0 7px #ff884a14}
.bioled .bl-mini{display:grid;place-items:center;color:#ffc18f;background:radial-gradient(ellipse at 50% 80%,#55311e,#2b2018 70%);box-shadow:inset 0 0 9px #fba25a18,0 0 9px #f58d3b22}
.bioled .bl-mini svg{width:20px;height:20px;filter:drop-shadow(0 0 2px #ffa35b) drop-shadow(0 0 4px #ff8d3b80)}
.bioled .bl-feature .bl-mini{width:43px;height:43px;flex-basis:43px;color:#ffd39b}
.bioled .bl-feature .bl-mini svg{width:28px;height:28px}
.bioled .bl-copy{min-width:0;flex:1}
.bioled .bl-copy strong{display:block;font-size:13px;font-weight:700;line-height:1.28;overflow-wrap:anywhere}
.bioled .bl-copy small{display:block;color:#b6a79a;font-size:10px;margin-top:3px;line-height:1.4;overflow-wrap:anywhere}
.bioled .bl-feature .bl-copy strong{font-size:16px;font-weight:850}
.bioled .bl-feature .bl-copy small{color:#51280e;font-weight:550}
.bioled .bl-trailing{display:flex;align-items:center;gap:5px;flex:none;font-size:12px;font-weight:700;color:#ffad72;white-space:nowrap}
.bioled .bl-feature .bl-trailing{font-size:14px;color:#251205}
.bioled .bl-trailing svg{width:14px;height:14px;filter:drop-shadow(0 0 3px #ff914d95)}
.bioled .bl-upcoming{border-style:dashed;background:#1c1714}
.bioled .bl-upcoming:after{display:none}
.bioled .bl-note{text-align:center;color:#bfb0a3;font-size:11px;padding:9px 2px 2px}
.bioled .bl-status{color:#f8c7a3;padding:9px 0;font-size:12px;line-height:1.5;text-align:center}
.bioled .bl-footer{text-align:center;margin-top:19px;color:#aa998e;font-size:10px}
.bioled .bl-footer b{color:#d9c5b4}
@media(hover:hover){.bioled .bl-row:is(a):hover{border-color:#d58a52;transform:translateY(-1px)}}
@media(min-width:600px){.bioled{padding-top:36px}.bioled--embedded{padding-top:9px}.bioled .bl-inside{padding-inline:19px}.bioled .bl-cover{margin-inline:-19px;height:174px}}
@media(max-width:350px){.bioled--cinematic .bl-avatar{width:82px;height:82px;margin-top:-42px;line-height:76px}.bioled{padding:12px 8px 24px}.bioled .bl-inside{padding-inline:10px}.bioled .bl-cover{margin-inline:-10px;height:140px}.bioled .bl-row{gap:7px;padding:9px 7px}.bioled .bl-mini,.bioled .bl-thumb{width:35px;height:35px;flex-basis:35px}.bioled .bl-copy strong{font-size:12px}.bioled .bl-feature .bl-copy strong{font-size:14px}.bioled .bl-feature .bl-mini{width:35px;height:35px;flex-basis:35px}.bioled .bl-feature .bl-trailing{font-size:12px}.bioled .bl-trailing{gap:3px}.bioled .bl-profile h1{font-size:22px}}
.bioled--still *,.bioled--still *:before,.bioled--still *:after{animation:none!important;transition:none!important}
.bioled--still .bl-ring,.bioled--still .bl-cover-light,.bioled--still .bl-row:after{display:none}
@media(prefers-reduced-motion:reduce){.bioled *,.bioled *:before,.bioled *:after{animation:none!important;transition:none!important}.bioled .bl-ring,.bioled .bl-cover-light,.bioled .bl-row:after{display:none}}
`;

const paths: Record<NonNullable<LedLink["icon"]>, string> = {
 infinity:"M12 12c-2-3.6-3.5-5-6-5a5 5 0 1 0 0 10c2.5 0 4-1.4 6-5s3.5-5 6-5a5 5 0 1 1 0 10c-2.5 0-4-1.4-6-5",
 course:"M2 9l10-5 10 5-10 5-10-5Zm4 2v5c3 3 9 3 12 0v-5M22 9v6",
 book:"M4 4h6a2 2 0 0 1 2 2v15a5 5 0 0 0-4-2H4V4Zm16 0h-6a2 2 0 0 0-2 2v15a5 5 0 0 1 4-2h4V4Z",
 community:"M8 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-6 9v-2a6 6 0 0 1 12 0v2M16 5a4 4 0 0 1 0 7m6 9v-2a6 6 0 0 0-5-6",
 site:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20Z",
 account:"M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21v-2a8 8 0 0 1 16 0v2",
 clock:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 5v5l4 2",
 link:"M10 13a4 4 0 0 0 6 .5l4-4a4 4 0 0 0-6-6l-2 2m2 5a4 4 0 0 0-6-.5l-4 4a4 4 0 0 0 6 6l2-2",
};
function Icon({ kind = "link" }: { kind?: LedLink["icon"] }) {
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[kind]} /></svg>;
}
function Verified() {
 return <span className="bl-verify" role="img" aria-label="Selo visual de perfil Ronnei na Veia"><span className="bl-ring" aria-hidden="true"/><svg className="bl-badge" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.6 14.8 4l3.7-.1.9 3.6 2.9 2.5-1.4 3.5.3 3.7-3.5 1.3-2.1 3-3.6-1.1-3.6 1.1-2.1-3-3.5-1.3.3-3.7L1.7 10l2.9-2.5.9-3.6L9.2 4Z" fill="#259bff" stroke="#87d0ff" strokeWidth=".7"/><path className="bl-check" d="m7.4 12.2 3.1 3.1 6-6.1" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.1"/></svg></span>;
}
export function safeBioHref(value?: string | null): string | null {
 const v = String(value ?? "").trim();
 if (/^\/(?!\/)/.test(v)) return v;
 if (/^(https?:\/\/|mailto:|tel:)/i.test(v)) return v;
 return null;
}
function Row({ item, onLink, interactive, featured }: { item: LedLink; onLink?: Props["onLink"]; interactive?: boolean; featured?: boolean }) {
 const href = safeBioHref(item.href);
 const content = <>{item.image ? <img src={item.image} loading="lazy" decoding="async" alt="" className="bl-thumb" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} /> : <span className="bl-mini"><Icon kind={item.icon}/></span>}<span className="bl-copy"><strong>{item.title}</strong>{item.description ? <small>{item.description}</small> : null}</span><span className="bl-trailing">{item.price || item.status || ""}{href ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg> : null}</span></>;
 const cls = "bl-row" + (featured ? " bl-feature" : "") + (!href ? " bl-upcoming" : "");
 return href ? <a className={cls} href={href} onClick={(e) => { if (interactive === false) { e.preventDefault(); return; } onLink?.(item, e); }}>{content}</a> : <div className={cls}>{content}</div>;
}
const color = (value: string | undefined, fallback: string) => /^#[0-9a-f]{6}$/i.test(value || "") ? value! : fallback;
export function LedBio(props: Props) {
 const style = { "--led-primary": color(props.primary,"#ff6500"), "--led-accent": color(props.accent,"#f04424") } as CSSProperties;
 const cls = "bioled bioled--" + props.variant + (props.embedded ? " bioled--embedded" : "") + (props.motion === false ? " bioled--still" : "");
 return <div className={cls} style={style}><style>{css}</style><div className="bl-frame"><div className="bl-edge" aria-hidden="true"/><div className="bl-inside">
 <header className="bl-profile">{props.variant === "cinematic" ? <div className="bl-cover" aria-hidden="true">{props.cover ? <img src={props.cover} alt="" decoding="async" /> : null}<div className="bl-smoke"><i/><i/><i/></div><div className="bl-cover-light"/><span className="bl-cover-mark">{props.title.toUpperCase()}</span></div> : null}<span className="bl-avatar">{props.avatar ? <img src={props.avatar} alt={props.title} decoding="async"/> : props.title.slice(0,1)}</span><h1>{props.title}{props.verified ? <Verified/> : null}</h1>{props.description ? <p>{props.description}</p> : null}</header>
 {props.featured ? <Row item={props.featured} featured onLink={props.onLink} interactive={props.interactive}/> : null}
 {props.note && props.featured ? <div className="bl-note">{props.note}</div> : null}
 {props.status ? <div className="bl-status" role="status">{props.status}{props.onRetry ? <button type="button" onClick={props.onRetry} style={{display:"block",margin:"8px auto 0",padding:"7px 12px",border:"1px solid #b7784a",borderRadius:8,background:"#352219",color:"#ffb77b",cursor:"pointer"}}>Tentar novamente</button> : null}</div> : null}
 {props.sections.filter(s => s.items.length).map(section => <section key={section.title}><h2 className="bl-section">{section.title}</h2><div className="bl-links">{section.items.map(item => <Row key={item.id} item={item} onLink={props.onLink} interactive={props.interactive}/>)}</div></section>)}
 <footer className="bl-footer">Powered by <b>Fidelize</b></footer></div></div></div>;
}
