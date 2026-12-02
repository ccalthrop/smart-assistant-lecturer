// @ts-nocheck
"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/i18n/landing";

export interface FlooLandingScrollProps {
  locale?: Locale;
  className?: string;
}

const W = 1440;
const H = 1036;
const STORY = 2600;

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Newsreader:opsz,wght@6..72,400..500&display=swap');
.fld{--ink:#141414;--btn:#1e1e1e;--olive:#8fa17f;--olive-d:#627e4a;--green:#7d8954;--red:#9b4a4a;--blue:#91ace9;--blue-bg:#e7f0fc;--claude:#d97757;position:relative;width:100%;overflow:clip;background:#fdfdfd}
.fld *{box-sizing:border-box;margin:0;padding:0}
.fld-body{width:1440px;font-family:Inter,system-ui,sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased;letter-spacing:-.01em;background:#fdfdfd;margin:0 auto;position:relative;height:3636px}
.fld .stage{position:sticky;top:var(--st,0px);width:1440px;height:1036px;overflow:hidden}
.fld svg.i{width:1em;height:1em;fill:currentColor;display:block}
.fld .serif{font-family:Newsreader,'Times New Roman',serif;font-variation-settings:'opsz' 72;font-weight:450;letter-spacing:-.05em}
.fld .sky{position:absolute;left:-2px;top:0;width:1412px;height:1001px;background:url(https://cdn.21st.dev/assets/mirror/11/11c45a6d4420c8c16a29142d3752c02cb4036f56744dcbbbd028bbae1dbed0b1.jpg) no-repeat 0 0/1412px 1001px;pointer-events:none}
.fld .nav{position:absolute;inset:0 0 auto 0;height:110px;z-index:5}
.fld .logo{position:absolute;left:44px;top:39px;display:flex;align-items:center;gap:10px;color:#121212;text-decoration:none}
.fld .logo .tile{width:28px;height:28px;display:block;border-radius:7px;box-shadow:0 1px 2px rgba(10,20,30,.12)}
.fld .logo .wm{display:flex;align-items:baseline;gap:1px}
.fld .logo .wm span{font-size:20px;font-weight:600;letter-spacing:-.04em;color:#121212;line-height:1}
.fld .pill{position:absolute;left:575px;top:26px;height:56px;padding:4px;display:flex;gap:5px;background:#fff;border-radius:13px;box-shadow:0 1px 2px rgba(20,30,40,.06)}
.fld .pb{width:46px;height:48px;border-radius:10px;display:grid;place-items:center;font-size:12px;font-weight:600;color:#151515;cursor:pointer;transition:background .2s;text-decoration:none}
.fld .pb:hover{background:#f3f3ef}
.fld .pb.on{background:#1b1b1b;color:#fff}
.fld .pb.soft{background:#f6f6f1}
.fld .wl{position:absolute;left:1230px;top:30px;width:138px;height:48px;border-radius:7px;background:#fff;display:grid;place-items:center;font-size:12.5px;font-weight:500;color:#151515;box-shadow:0 1px 2px rgba(20,30,40,.05);cursor:pointer;text-decoration:none}
.fld .msg{position:absolute;background:#f4f4f4;border-radius:9px;padding:9px 11px}
.fld .msg .t{display:flex;align-items:center;gap:6px;font-size:10px;font-weight:600}
.fld .msg .t span{font-weight:400;color:#bdbdbd;font-size:8px}
.fld .msg .t svg{margin-left:auto;width:11px;height:11px;color:#9aa3b5}
.fld .msg p{font-size:10px;margin-top:5px;color:#262626}
.fld .msg p b{font-weight:500;color:#3b55f0}
.fld .lookup{position:absolute;display:flex;align-items:center;gap:4px;height:19px;padding:0 7px;border-radius:9px;background:#fbfdfb;color:#7f9a57;font-size:8.5px;box-shadow:0 0 0 1px #f0f3ec;white-space:nowrap}
.fld .lookup svg{width:9px;height:9px;color:#b9c9a6}
.fld .found{position:absolute;font-size:10px;color:#4a4a4a;background:#fff;border-radius:9px;padding:9px 11px;line-height:1.35}
.fld .found p{overflow:hidden}
.fld .found p+p{margin-top:12px}
.fld .hero{position:absolute;left:16px;top:16px;width:1408px;height:1000px;border-radius:38px;overflow:hidden;background:#a7cbe0;z-index:2}
.fld .scene{position:absolute;left:0;top:0;width:1408px;height:1000px;transform-origin:50% 100%}
.fld .grass{position:absolute;left:-2px;top:600px;width:1412px;height:401px;background:url(https://cdn.21st.dev/assets/mirror/f0/f0a14beb1df62be62358a7bbc2d92f0f96c1d00acf14fe52683dcebd3fd3e7d0.png) no-repeat 0 0/1412px 401px;z-index:3;pointer-events:none}
.fld .badge{position:absolute;left:0;right:0;margin:0 auto;width:max-content;top:177px;height:29px;padding:0 10px;display:flex;align-items:center;gap:6px;background:#fff;border-radius:4px;font-size:10.5px;color:#161616;white-space:nowrap;z-index:4}
.fld .badge .mk{width:14px;height:14px;background:#111110;color:#fff;display:grid;place-items:center;border-radius:3px;font-size:9px;font-weight:700}
.fld .mono{font-family:'JetBrains Mono',monospace;font-size:10px;color:#3d4450;letter-spacing:0}
.fld .h1{position:absolute;left:0;right:0;top:239px;text-align:center;font-size:74px;line-height:78px;color:#111;z-index:4}
.fld .h1 span,.fld .h2 span{display:block}
.fld .cta{position:absolute;left:0;right:0;margin:0 auto;top:496px;width:186px;height:58px;border-radius:9px;background:var(--btn);color:#fff;display:grid;place-items:center;font-size:14px;z-index:4;cursor:pointer;text-decoration:none}
.fld .h2{position:absolute;left:0;right:0;top:198px;text-align:center;font-size:50px;line-height:51px;color:#121212;z-index:4;opacity:0}
.fld .crm{position:absolute;left:358px;top:629px;width:686px;height:380px;border-radius:27px;background:rgba(244,245,245,.97);z-index:2;box-shadow:0 20px 50px -30px rgba(30,50,70,.35)}
.fld .who{position:absolute;left:27px;top:26px;height:40px;border-radius:22px;background:#fff;display:flex;align-items:center;gap:8px;padding:0 16px 0 7px}
.fld .who svg{width:25px;height:25px;border-radius:7px}
.fld .who b{display:block;font-size:9.5px;font-weight:600;letter-spacing:-.01em;line-height:1.15}
.fld .who small{display:block;font-size:8.5px;color:#9a9a9a;line-height:1.15}
.fld .board{position:absolute;right:42px;top:40px;display:flex;align-items:center;gap:7px;font-size:25px;letter-spacing:-.03em}
.fld .board em{font-style:normal;color:#b9b9b9}
.fld .sc{position:absolute;background:#fdfdfd;border-radius:12px}
.fld .s1{left:27px;top:98px;width:235px;height:97px}
.fld .s2{left:27px;top:199px;width:235px;height:140px}
.fld .sc .lb{position:absolute;left:11px;top:11px;font-size:12px;color:#b8b8b8}
.fld .sc .ct{position:absolute;right:11px;top:11px;font-size:12px;color:#a8a8a8}
.fld .num{position:absolute;top:46px;font-size:31px;line-height:1;letter-spacing:-.04em}
.fld .num small{display:block;font-size:8.5px;letter-spacing:0;margin-top:3px}
.fld .n1{left:11px;color:var(--green)}
.fld .n2{left:88px;color:#141414}
.fld .n3{left:166px;color:var(--red)}
.fld .big{position:absolute;left:11px;top:48px;font-size:31px;color:var(--green);letter-spacing:-.04em}
.fld .avs{position:absolute;left:276px;top:98px;width:57px;height:240px;background:#fdfdfd;border-radius:12px}
.fld .avs i{position:absolute;left:16px;width:25px;height:25px;border-radius:50%;background:#262626 center/cover;display:grid;place-items:center;font-size:10px;font-weight:700;color:#fff;font-style:normal}
.fld .chat{position:absolute;left:344px;top:98px;width:299px;height:240px;background:#fdfdfd;border-radius:12px}
.fld .cur{position:absolute;left:0;top:0;z-index:6;pointer-events:none;opacity:0}
.fld .cur svg{width:16px;height:16px;display:block;filter:drop-shadow(0 1px 1px rgba(0,0,0,.18))}
.fld .cur span{position:absolute;left:13px;top:13px;height:19px;padding:0 7px;border-radius:6px;background:#111110;color:#fff;font-size:9.5px;font-weight:500;display:flex;align-items:center;white-space:nowrap}
.fld .hint{position:absolute;left:0;right:0;margin:0 auto;top:930px;width:22px;height:34px;border:2px solid rgba(255,255,255,.9);border-radius:12px;z-index:5;opacity:0}
.fld .hint i{position:absolute;left:50%;top:7px;width:3px;height:7px;margin-left:-1.5px;border-radius:2px;background:#fff;animation:wheel 1.6s cubic-bezier(.5,0,.3,1) infinite}
@keyframes wheel{0%{transform:translateY(0);opacity:0}25%{opacity:1}70%{transform:translateY(9px);opacity:0}100%{opacity:0}}
.fld .panel{position:absolute;left:16px;top:415px;width:697px;height:601px;border-radius:34px;background:#fafafa;z-index:1;opacity:0}
.fld .tabs{position:absolute;left:0;right:0;top:0;height:92px;border-bottom:1.5px solid #ececec}
.fld .tab{position:absolute;top:36px;cursor:pointer}
.fld .tab b{display:block;font-size:12px;font-weight:500;color:#1a1a1a;transition:color .25s}
.fld .tab small{display:block;margin-top:6px;font-size:10.5px;color:#8d8d8d}
.fld .tab.off b{color:#9c9c9c}
.fld .bar{position:absolute;bottom:-1.5px;height:1.5px;overflow:hidden}
.fld .bar i{position:absolute;inset:0 auto 0 0;width:0;background:var(--olive-d)}
.fld .copy{position:absolute;left:33px;top:325px}
.fld .copy h3{position:relative;top:9px;font-size:48px;line-height:1.05;color:#111}
.fld .copy p{margin-top:26px;font-size:14px;line-height:19px;color:#3c3c3c;letter-spacing:-.005em;max-width:440px}
.fld .copy a{position:absolute;left:0;top:172px;height:54px;padding:0 28px;border-radius:9px;background:var(--btn);color:#fff;display:grid;place-items:center;font-size:14px;white-space:nowrap;cursor:pointer;text-decoration:none}
.fld .pic{position:absolute;left:727px;top:415px;width:697px;height:601px;border-radius:38px;overflow:hidden;z-index:1;background:#b8d4e2;opacity:0}
.fld .rock,.fld .rockfg{position:absolute;left:0;width:698px;background-repeat:no-repeat;transform-origin:50% 100%}
.fld .rock{top:0;height:601px;background-image:url(https://cdn.21st.dev/assets/mirror/eb/ebbd2f311e36e48571c9f30f9933d22ba17cca7a3b5f6d3c1a4b52462fc58ccb.jpg);background-size:698px 601px}
.fld .rockfg{top:300px;height:301px;background-image:url(https://cdn.21st.dev/assets/mirror/92/92138436e33b5d007103fb5d96f1c0d53a7634b625d8ca85f5f52bc48a7afe7c.png);background-size:698px 301px;z-index:3;pointer-events:none}
.fld .glass{position:absolute;left:187px;top:85px;width:351px;height:345px;border-radius:24px;background:rgba(246,248,248,.86);backdrop-filter:blur(14px);z-index:2;box-shadow:0 20px 50px -30px rgba(30,50,70,.35)}
.fld .ch{position:absolute;left:20px;top:23px;height:41px;padding:0 10px;display:flex;align-items:center;gap:8px;background:#f9f9f9;border-radius:9px;box-shadow:0 0 0 1px #f1f1f1}
.fld .ch span{padding:4px 8px;border-radius:6px;font-size:10px;font-weight:600;color:#161616}
.fld .ch span.on{background:#1b1b1b;color:#fff}
.fld .gav{position:absolute;left:22px;top:89px;width:31px;height:31px;border-radius:50%;background:#ddd center/cover;box-shadow:0 0 0 2px #fff}
.fld .gav::after{content:"";position:absolute;right:-1px;top:1px;width:7px;height:7px;border-radius:50%;background:#7cc36a;box-shadow:0 0 0 1.5px #fff}
.fld .ints{position:absolute;left:140px;top:92px;width:416px;display:grid;grid-template-columns:1fr 1fr;gap:6px;z-index:2}
.fld .int{height:68px;border-radius:5px;background:rgba(255,255,255,.94);display:flex;align-items:center;gap:12px;padding:0 13px;box-shadow:0 1px 2px rgba(30,50,80,.05)}
.fld .int .ic{width:40px;height:40px;border-radius:8px;background:var(--blue-bg);color:#254b8c;display:grid;place-items:center;font-size:13px;font-weight:700}
.fld .int b{display:block;font-size:13px;font-weight:600;letter-spacing:-.02em}
.fld .int small{display:block;font-size:11.5px;color:#8a8a8a;margin-top:2px}
.fld .wire{position:absolute;left:347px;top:316px;width:1px;height:35px;background:linear-gradient(#c9d6ef,#e9d6c9);z-index:2;transform-origin:50% 0}
.fld .ai{position:absolute;left:220px;top:351px;width:255px;height:53px;border-radius:11px;padding:2px;background:linear-gradient(90deg,#b9cdf5,#f3cdb4);z-index:2}
.fld .ai div{height:100%;border-radius:9px;background:#fff;display:flex;align-items:center;justify-content:center;gap:14px;font-size:11.5px;font-weight:600;color:#151515}
`;

export function FlooLandingScroll({
  locale = "id",
  className = "",
}: FlooLandingScrollProps) {
  const box = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const isId = locale === "id";

  useEffect(() => {
    const root = box.current;
    const pg = page.current;
    if (!root || !pg) return;

    const fit = () => {
      const z = Math.min(root.clientWidth / W, window.innerHeight / H) || 1;
      const vh = window.innerHeight / z;
      pg.style.zoom = String(z);
      pg.style.height = STORY + Math.max(vh, H) + "px";
      pg.style.setProperty("--st", Math.max(0, (vh - H) / 2) + "px");
    };

    const ro = new ResizeObserver(fit);
    ro.observe(root);
    window.addEventListener("resize", fit, { passive: true });
    fit();

    const $ = (id: string) => root.querySelector(`#${id}`) as HTMLElement | null;
    const all = (q: string) => Array.from(root.querySelectorAll<HTMLElement>(q));

    const hero = $("floo-hero");
    const scene = $("floo-scene");
    const nav = $("floo-nav");
    const logo = $("floo-logo");
    const badge = $("floo-badge");
    const h1 = $("floo-h1");
    const h1s = h1 ? (Array.from(h1.children) as HTMLElement[]) : [];
    const cta = $("floo-cta");
    const hint = $("floo-hint");
    const crm = $("floo-crm");
    const cur = $("floo-cur");
    const spin = $("floo-spin");
    const found = $("floo-found");
    const fps = found ? (Array.from(found.children) as HTMLElement[]) : [];
    const h2 = $("floo-h2");
    const h2s = h2 ? (Array.from(h2.children) as HTMLElement[]) : [];
    const panel = $("floo-panel");
    const tabs = $("floo-tabs");
    const tab0 = $("floo-tab0");
    const tab1 = $("floo-tab1");
    const bar0 = $("floo-bar0")?.firstElementChild as HTMLElement | null;
    const bar1 = $("floo-bar1")?.firstElementChild as HTMLElement | null;
    const copyA = $("floo-copyA");
    const copyB = $("floo-copyB");
    const pic = $("floo-pic");
    const rock = $("floo-rock");
    const rockfg = $("floo-rockfg");
    const glass = $("floo-glass");
    const gmsg = $("floo-gmsg");
    const glook = $("floo-glook");
    const spin2 = $("floo-spin2");
    const gfound = $("floo-gfound");
    const gfs = gfound ? (Array.from(gfound.children) as HTMLElement[]) : [];
    const ints = all(".int");
    const wire = $("floo-wire");
    const ai = $("floo-ai");

    if (!hero || !scene || !nav || !logo || !badge || !cta || !hint || !crm || !cur || !h2 || !panel || !tabs || !tab0 || !tab1 || !bar0 || !bar1 || !copyA || !copyB || !pic || !rock || !rockfg || !glass || !gmsg || !glook || !gfound || !wire || !ai) {
      return () => {
        ro.disconnect();
        window.removeEventListener("resize", fit);
      };
    }

    const cl = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
    const p = (t: number, a: number, b: number) => cl((t - a) / (b - a));
    const eo = (x: number) => 1 - Math.pow(1 - x, 3);
    const eio = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const blur = (el: HTMLElement, k: number, amt?: number, dy?: number, o?: number) => {
      el.style.opacity = (o == null ? k : k * o).toFixed(3);
      el.style.filter = `blur(${((1 - k) * (amt || 14)).toFixed(2)}px)`;
      el.style.transform = `translateY(${((1 - k) * 10 + (dy || 0)).toFixed(2)}px)`;
    };
    const reveal = (el: HTMLElement | undefined, k: number) => {
      if (!el) return;
      el.style.opacity = k.toFixed(3);
      el.style.maxHeight = `${(k * 44).toFixed(1)}px`;
      el.style.marginTop = el.previousElementSibling ? `${(k * 12).toFixed(1)}px` : "0";
      el.style.filter = `blur(${((1 - k) * 4).toFixed(2)}px)`;
    };

    const INTRO = 2.4;
    const SPLIT = 0.74;

    const render = (t: number, s: number) => {
      const grow = eo(p(t, 0.1, 0.9));
      const collapse = eio(p(s, 0.2, 0.32));
      hero.style.height = `${(1000 * grow - 636 * collapse).toFixed(1)}px`;
      nav.style.opacity = eo(p(t, 0.65, 0.95)).toFixed(3);
      logo.style.transform = `scale(${(0.86 + 0.14 * eo(p(t, 0.65, 1.05))).toFixed(3)})`;

      const out = 1 - eio(p(s, 0.015, 0.1));
      const lift = -110 * eio(p(s, 0, 0.12));
      blur(badge, eo(p(t, 0.85, 1.2)), 14, lift * 1.2, out);
      if (h1s[0]) blur(h1s[0], eo(p(t, 1.0, 1.5)), 14, lift, out);
      if (h1s[1]) blur(h1s[1], eo(p(t, 1.2, 1.7)), 14, lift * 0.9, out);
      if (h1s[2]) blur(h1s[2], eo(p(t, 1.4, 1.9)), 14, lift * 0.8, out);
      blur(cta, eo(p(t, 1.65, 2.05)), 14, lift * 0.7, out);

      const up = eo(p(t, 1.15, 1.85));
      const climb = eio(p(s, 0.02, 0.13));
      const sink = eio(p(s, 0.17, 0.24));
      crm.style.transform = `translateY(${(150 * (1 - up) - 250 * climb + 330 * sink).toFixed(1)}px) scale(${(1 + climb * 0.04).toFixed(4)})`;
      crm.style.opacity = (up * (1 - p(s, 0.2, 0.25))).toFixed(3);
      scene.style.transform = `scale(${(1 + 0.045 * climb * (1 - collapse)).toFixed(4)})`;

      reveal(fps[1], eo(p(s, 0.07, 0.1)));
      reveal(fps[2], eo(p(s, 0.1, 0.13)));
      if (spin) spin.style.transform = `rotate(${(s * 2400).toFixed(0)}deg)`;

      const ck = eio(p(s, 0.05, 0.16));
      cur.style.opacity = (eo(p(s, 0.04, 0.07)) * (1 - p(s, 0.17, 0.2))).toFixed(3);
      cur.style.transform = `translate(${(612 - 92 * ck).toFixed(1)}px,${(40 + 266 * ck).toFixed(1)}px)`;
      hint.style.opacity = (p(t, 2.0, 2.4) * (1 - p(s, 0, 0.015))).toFixed(3);

      h2.style.opacity = s > 0.27 ? "1" : "0";
      if (h2s[0]) blur(h2s[0], eo(p(s, 0.28, 0.33)));
      if (h2s[1]) blur(h2s[1], eo(p(s, 0.3, 0.35)));

      const pk = eo(p(s, 0.32, 0.4));
      pic.style.opacity = pk.toFixed(3);
      pic.style.filter = `blur(${((1 - pk) * 10).toFixed(2)}px) brightness(${(1 + (1 - pk) * 0.25).toFixed(3)})`;
      panel.style.opacity = eo(p(s, 0.34, 0.4)).toFixed(3);
      tabs.style.opacity = eo(p(s, 0.36, 0.42)).toFixed(3);

      const sw = eio(p(s, SPLIT - 0.035, SPLIT + 0.035));
      const ak = eo(p(s, 0.38, 0.44));
      copyA.style.opacity = (ak * (1 - sw)).toFixed(3);
      copyA.style.transform = `translateY(${((1 - ak) * 10 - sw * 14).toFixed(1)}px)`;
      copyA.style.filter = `blur(${((1 - ak) * 6 + sw * 8).toFixed(2)}px)`;
      copyB.style.opacity = sw.toFixed(3);
      copyB.style.transform = `translateY(${((1 - sw) * 14).toFixed(1)}px)`;
      copyB.style.filter = `blur(${((1 - sw) * 8).toFixed(2)}px)`;
      tab0.classList.toggle("off", sw > 0.5);
      tab1.classList.toggle("off", sw <= 0.5);

      const gk = eo(p(s, 0.4, 0.47));
      const go = 1 - sw;
      glass.style.opacity = (gk * go).toFixed(3);
      glass.style.transform = `translateY(${((1 - gk) * 16).toFixed(1)}px) scale(${(0.97 + gk * 0.03 - sw * 0.03).toFixed(4)})`;
      glass.style.filter = `blur(${((1 - gk) * 8 + sw * 8).toFixed(2)}px)`;
      blur(gmsg, eo(p(s, 0.45, 0.49)), 6, -2);
      blur(glook, eo(p(s, 0.5, 0.53)), 6, -4);

      const fk = eo(p(s, 0.54, 0.58));
      gfound.style.opacity = fk.toFixed(3);
      gfound.style.transform = `translateY(${((1 - fk) * 8).toFixed(1)}px)`;
      reveal(gfs[1], eo(p(s, 0.59, 0.63)));
      reveal(gfs[2], eo(p(s, 0.64, 0.68)));
      if (spin2) spin2.style.transform = `rotate(${(s * 2400).toFixed(0)}deg)`;

      ints.forEach((el, i) => {
        const k = eo(p(s, SPLIT + 0.02 + i * 0.022, SPLIT + 0.09 + i * 0.022));
        el.style.opacity = k.toFixed(3);
        el.style.transform = `translateY(${((1 - k) * 14).toFixed(1)}px) scale(${(0.96 + k * 0.04).toFixed(4)})`;
        el.style.filter = `blur(${((1 - k) * 6).toFixed(2)}px)`;
      });
      const wk = eo(p(s, 0.9, 0.94));
      wire.style.opacity = wk.toFixed(3);
      wire.style.transform = `scaleY(${wk.toFixed(3)})`;
      const mk = eo(p(s, 0.92, 0.98));
      ai.style.opacity = mk.toFixed(3);
      ai.style.transform = `translateY(${((1 - mk) * 10).toFixed(1)}px)`;
      ai.style.filter = `blur(${((1 - mk) * 6).toFixed(2)}px)`;

      bar0.style.width = `${(p(s, 0.4, SPLIT) * 100).toFixed(2)}%`;
      bar0.style.background = sw > 0.5 ? "var(--olive)" : "var(--olive-d)";
      bar1.style.width = `${(p(s, SPLIT, 1) * 100).toFixed(2)}%`;

      const rz = `scale(${(1 + 0.04 * p(s, 0.4, 1)).toFixed(4)})`;
      rock.style.transform = rz;
      rockfg.style.transform = rz;
    };

    const t0 = performance.now();
    let sT = 0;
    let sC = 0;
    let raf = 0;

    const getMaxScroll = () => Math.max(1, root.offsetHeight - window.innerHeight);

    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      const rect = root.getBoundingClientRect();
      sT = cl(-rect.top / getMaxScroll());
      sC += (sT - sC) * 0.14;
      if (Math.abs(sT - sC) < 0.0004) sC = sT;
      render(t, sC);
      raf = t < INTRO || sC !== sT ? requestAnimationFrame(tick) : 0;
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const goToStory = (progress: number) => {
      const top = root.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: top + progress * getMaxScroll(),
        behavior: "smooth",
      });
    };

    tab0.onclick = () => goToStory(0.66);
    tab1.onclick = () => goToStory(1);

    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      ro.disconnect();
      window.removeEventListener("resize", fit);
      tab0.onclick = null;
      tab1.onclick = null;
    };
  }, []);

  return (
    <div ref={box} className={`fld ${className}`}>
      <style>{CSS}</style>
      <div ref={page} className="fld-body">
        <div className="stage">
          <section className="hero" id="floo-hero">
            <div className="scene" id="floo-scene">
              <div className="sky" />
              <div className="crm" id="floo-crm">
                <div className="who">
                  <svg viewBox="0 0 28 28" fill="none">
                    <rect width="28" height="28" rx="7" fill="#111110" />
                    <path
                      d="M8.5 9.5H19.5M8.5 14H16M8.5 18.5H19.5"
                      stroke="#ffffff"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div>
                    <b>{isId ? "Lab Informatika" : "CS Department"}</b>
                    <small>{isId ? "Workspace Dosen" : "Lecturer Studio"}</small>
                  </div>
                </div>
                <div className="board">
                  <em>{isId ? "Kelas:" : "Course:"}</em>
                  {isId ? "Basis Data" : "Database Lab"}
                </div>
                <div className="sc s1">
                  <span className="lb">{isId ? "Submisi" : "Scripts"}</span>
                  <span className="ct">356</span>
                  <div className="num n1">
                    342<small>{isId ? "selesai" : "graded"}</small>
                  </div>
                  <div className="num n2">
                    14<small>{isId ? "ditinjau" : "in review"}</small>
                  </div>
                  <div className="num n3">
                    0<small>{isId ? "terlewat" : "missed"}</small>
                  </div>
                </div>
                <div className="sc s2">
                  <span className="lb">{isId ? "Akurasi rubrik" : "Rubric match"}</span>
                  <span className="ct">{isId ? "semester ini" : "this term"}</span>
                  <div className="big">94.2%</div>
                </div>
                <div className="avs">
                  <i
                    style={{
                      top: "15px",
                      backgroundImage:
                        "url(https://cdn.21st.dev/assets/mirror/d7/d7688bfc40ae67da07b7207e664088272bf37f3040721dbd5aeb7b053a782905.jpg)",
                    }}
                  />
                  <i style={{ top: "53px", background: "#111110" }}>E</i>
                  <i style={{ top: "91px", background: "#627e4a" }}>R</i>
                  <i
                    style={{
                      top: "129px",
                      backgroundImage:
                        "url(https://cdn.21st.dev/assets/mirror/04/048c808c9e170731ef446bfddeb50783e17163766956cdebbc189c4bef287e7a.jpg)",
                    }}
                  />
                </div>
                <div className="chat">
                  <div className="msg" style={{ left: "14px", top: "15px", width: "268px" }}>
                    <div className="t">
                      Dr. Rina <span>#if204-uts</span>
                    </div>
                    <p>
                      <b>@evaliene</b>{" "}
                      {isId
                        ? "cek query dengan salah kutip NIM."
                        : "check queries with unquoted ID."}
                    </p>
                  </div>
                  <div className="lookup" style={{ right: "17px", top: "72px" }}>
                    <span id="floo-spin">◌</span>{" "}
                    {isId ? "Menilai sesuai rubrik" : "Checking against rubric"}
                  </div>
                  <div
                    className="found"
                    id="floo-found"
                    style={{ left: "56px", top: "100px", width: "226px" }}
                  >
                    <p>{isId ? "Selesai ✅" : "Done ✅"}</p>
                    <p>
                      {isId
                        ? "Kredit parsial 85/100 diterapkan."
                        : "Partial credit 85/100 applied."}
                    </p>
                    <p>
                      {isId
                        ? "Log penalaran siap ditinjau dosen."
                        : "Reasoning log ready for sign-off."}
                    </p>
                  </div>
                </div>
                <div className="cur" id="floo-cur">
                  <svg viewBox="0 0 16 16">
                    <path
                      d="M2 1.5l11.5 6.2-5.2 1.3-2.4 4.9z"
                      fill="#111110"
                      stroke="#fff"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>Evaliene</span>
                </div>
              </div>
              <div className="grass" />
            </div>

            <nav className="nav" id="floo-nav">
              <Link className="logo" id="floo-logo" href={isId ? "/" : "/en"}>
                <svg className="tile" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                  <rect width="28" height="28" rx="7" fill="#111110" />
                  <path
                    d="M8.5 9.5H19.5M8.5 14H16M8.5 18.5H19.5"
                    stroke="#ffffff"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="wm">
                  <span>evaliene</span>
                </span>
              </Link>

              <div className="pill">
                <a className="pb on" href="#product" title="Problem">
                  01
                </a>
                <a className="pb" href="#solutions" title="Approach">
                  02
                </a>
                <a className="pb" href="#intelligence" title="Intelligence">
                  03
                </a>
                <Link className={`pb ${isId ? "on" : "soft"}`} href="/">
                  ID
                </Link>
                <Link className={`pb ${!isId ? "on" : "soft"}`} href="/en">
                  EN
                </Link>
              </div>

              <Link className="wl" href="/dosen">
                {isId ? "Mulai Gratis" : "Get started"}
              </Link>
            </nav>

            <div className="badge" id="floo-badge">
              {isId ? "Berbasis" : "Grounded in"}{" "}
              <span className="mk">E</span>
              <span className="mono">
                {isId ? "Rubrik Dosen" : "Your Rubric"}
              </span>
            </div>

            <h1 className="h1 serif" id="floo-h1">
              <span>{isId ? "Koreksi Cerdas." : "Grade Smarter."}</span>
              <span>{isId ? "Nilai Tetap Adil." : "Stay Strictly Fair."}</span>
              <span>{isId ? "Untuk Dosen & Pengajar." : "Built for Educators."}</span>
            </h1>

            <Link className="cta" id="floo-cta" href="/dosen">
              {isId ? "Coba Workspace Dosen" : "Open Lecturer Studio"}
            </Link>

            <div className="hint" id="floo-hint">
              <i />
            </div>

            <h2 className="h2 serif" id="floo-h2">
              <span>{isId ? "Asisten koreksi Anda," : "Your grading assistant,"}</span>
              <span>{isId ? "menilai sesuai rubrik." : "following your rubric."}</span>
            </h2>
          </section>

          <section className="panel" id="floo-panel">
            <div className="tabs" id="floo-tabs">
              <div className="tab" id="floo-tab0" style={{ left: "33px" }}>
                <b>{isId ? "Rubrik & Kredit" : "Rubric & Credit"}</b>
                <small>{isId ? "Esai, SQL, Koding" : "Essays, SQL, Code"}</small>
              </div>
              <div className="tab off" id="floo-tab1" style={{ left: "215px" }}>
                <b>{isId ? "Ruang Kerja" : "Workspace"}</b>
                <small>{isId ? "Review, Rekap, Audit" : "Review, Ledger, Audit"}</small>
              </div>
              <div className="tab off" style={{ left: "396px" }}>
                <b>{isId ? "Validasi" : "Sign-off"}</b>
                <small>{isId ? "Override dosen" : "Instructor override"}</small>
              </div>
              <div className="tab off" style={{ left: "548px" }}>
                <b>{isId ? "Ekspor" : "Export"}</b>
                <small>{isId ? "CSV, SIAKAD, PDF" : "CSV, LMS, PDF"}</small>
              </div>
              <div className="bar" id="floo-bar0" style={{ left: 0, width: "198px" }}>
                <i />
              </div>
              <div className="bar" id="floo-bar1" style={{ left: "198px", width: "182px" }}>
                <i />
              </div>
              <div className="bar" style={{ left: "380px", width: "152px" }}>
                <i />
              </div>
              <div className="bar" style={{ left: "532px", width: "165px" }}>
                <i />
              </div>
            </div>

            <div className="copy" id="floo-copyA">
              <h3 className="serif">{isId ? "Rubrik & Kredit" : "Rubric & Credit"}</h3>
              <p>
                {isId
                  ? "Nilai ratusan esai dan kodingan mahasiswa sesuai kunci jawaban Anda. Logika yang benar tetap mendapat kredit parsial yang adil."
                  : "Assess hundreds of essays and scripts against your answer key. Sound reasoning still earns fair partial credit."}
              </p>
              <Link href="/dosen">{isId ? "Coba Sekarang" : "Try Studio"}</Link>
            </div>

            <div className="copy" id="floo-copyB">
              <h3 className="serif">{isId ? "Ruang Kerja" : "Workspace"}</h3>
              <p>
                {isId
                  ? "Pantau antrean review, periksa log penalaran tiap aspek, dan setujui nilai akhir kelas sebelum dirilis ke mahasiswa."
                  : "Monitor your review queue, inspect per-criterion reasoning logs, and approve final grades before release."}
              </p>
              <Link href="/dosen" style={{ padding: "0 36px" }}>
                {isId ? "Buka Dashboard" : "Open Dashboard"}
              </Link>
            </div>
          </section>

          <section className="pic" id="floo-pic">
            <div className="rock" id="floo-rock" />
            <div className="glass" id="floo-glass">
              <div className="ch">
                <span className="on">Rubrik</span>
                <span>SQL</span>
                <span>Esai</span>
                <span>Log</span>
              </div>
              <span
                className="gav"
                style={{
                  backgroundImage:
                    "url(https://cdn.21st.dev/assets/mirror/93/93a1ee3f10b9da51ac1432f03a0680fa3016b4a2eb6659aef46c25df091ab930.jpg)",
                }}
              />
              <div
                className="msg"
                id="floo-gmsg"
                style={{ left: "58px", top: "89px", width: "269px", background: "#fff" }}
              >
                <div className="t">
                  Dr. Rina <span>#basis-data</span>
                </div>
                <p>
                  <b>@evaliene</b>{" "}
                  {isId ? "cek aspek INSERT NIM #230102004." : "check INSERT criterion #230102004."}
                </p>
              </div>
              <div className="lookup" id="floo-glook" style={{ right: "24px", top: "145px" }}>
                <span id="floo-spin2">◌</span>{" "}
                {isId ? "Mencocokkan 3 aspek" : "Matching 3 criteria"}
              </div>
              <div
                className="found"
                id="floo-gfound"
                style={{ left: "103px", top: "174px", width: "224px" }}
              >
                <p>{isId ? "Selesai ✅" : "Done ✅"}</p>
                <p>
                  {isId
                    ? "Struktur JOIN tepat (40/40). Penalti parsial (-50) pada kutip NIM."
                    : "JOIN structure valid (40/40). Partial deduction (-50) on ID quotes."}
                </p>
                <p>{isId ? "Siap disetujui dosen." : "Ready for instructor sign-off."}</p>
              </div>
            </div>

            <div id="floo-intg">
              <div className="ints">
                <div className="int">
                  <span className="ic">01</span>
                  <div>
                    <b>{isId ? "Ringkasan Kelas" : "Class Overview"}</b>
                    <small>{isId ? "342 submisi" : "342 scripts"}</small>
                  </div>
                </div>
                <div className="int">
                  <span className="ic">02</span>
                  <div>
                    <b>{isId ? "Antrean Review" : "Review Queue"}</b>
                    <small>{isId ? "14 kasus batas" : "14 edge cases"}</small>
                  </div>
                </div>
                <div className="int">
                  <span className="ic">03</span>
                  <div>
                    <b>{isId ? "Rubrik 3-Poin" : "3-Point Rubric"}</b>
                    <small>{isId ? "Kredit parsial" : "Partial credit"}</small>
                  </div>
                </div>
                <div className="int">
                  <span className="ic">04</span>
                  <div>
                    <b>{isId ? "Override Manual" : "Manual Override"}</b>
                    <small>{isId ? "Kendali penuh" : "Full control"}</small>
                  </div>
                </div>
                <div className="int">
                  <span className="ic">05</span>
                  <div>
                    <b>{isId ? "Jejak Audit" : "Audit Trail"}</b>
                    <small>{isId ? "Tercatat rapi" : "Fully logged"}</small>
                  </div>
                </div>
                <div className="int">
                  <span className="ic">06</span>
                  <div>
                    <b>{isId ? "Rekap Nilai" : "Grade Ledger"}</b>
                    <small>{isId ? "Siap ekspor" : "Export ready"}</small>
                  </div>
                </div>
              </div>
              <div className="wire" id="floo-wire" />
              <div className="ai" id="floo-ai">
                <div>
                  <span>Evaliene Engine</span>
                  <span>·</span>
                  <span>{isId ? "Rubrik Dosen" : "Instructor Key"}</span>
                </div>
              </div>
            </div>

            <div className="rockfg" id="floo-rockfg" />
          </section>
        </div>
      </div>
    </div>
  );
}

export default FlooLandingScroll;
