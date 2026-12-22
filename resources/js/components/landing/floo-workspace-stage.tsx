// @ts-nocheck
import { useEffect, useRef } from "react";
import { Link } from "@inertiajs/react";

interface FlooWorkspaceStageProps {
  isId: boolean;
}

const W = 1440;
const H = 1036;
const STORY = 3200;

const CSS = `
.fld-s6{--ink:#141414;--btn:#1e1e1e;--olive:#8fa17f;--olive-d:#627e4a;--green:#7d8954;--red:#9b4a4a;--blue:#91ace9;--blue-bg:#e7f0fc;position:relative;width:100%;overflow:clip;border-radius:28px;background:#f6f4ee}
.fld-s6 *{box-sizing:border-box;margin:0;padding:0}
.fld-s6-body{width:1440px;font-family:var(--font-dm-sans),Inter,system-ui,sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased;letter-spacing:-.01em;margin:0 auto;position:relative;height:4236px}
.fld-s6 .stage{position:sticky;top:var(--st,0px);width:1440px;height:1036px;overflow:hidden}
.fld-s6 .serif{font-family:var(--font-playfair-display),Georgia,serif;font-weight:400;letter-spacing:-.04em}
.fld-s6 .sky{position:absolute;left:-2px;top:0;width:1412px;height:1001px;background:url(https://cdn.21st.dev/assets/mirror/11/11c45a6d4420c8c16a29142d3752c02cb4036f56744dcbbbd028bbae1dbed0b1.jpg) no-repeat 0 0/1412px 1001px;pointer-events:none}
.fld-s6 .msg{position:absolute;background:#f4f4f4;border-radius:9px;padding:9px 11px}
.fld-s6 .msg .t{display:flex;align-items:center;gap:6px;font-size:10px;font-weight:600}
.fld-s6 .msg .t span{font-weight:400;color:#bdbdbd;font-size:8px}
.fld-s6 .msg p{font-size:10px;margin-top:5px;color:#262626}
.fld-s6 .msg p b{font-weight:500;color:#3b55f0}
.fld-s6 .lookup{position:absolute;display:flex;align-items:center;gap:4px;height:19px;padding:0 7px;border-radius:9px;background:#fbfdfb;color:#7f9a57;font-size:8.5px;box-shadow:0 0 0 1px #f0f3ec;white-space:nowrap}
.fld-s6 .found{position:absolute;font-size:10px;color:#4a4a4a;background:#fff;border-radius:9px;padding:9px 11px;line-height:1.35}
.fld-s6 .found p{overflow:hidden}
.fld-s6 .found p+p{margin-top:12px}
.fld-s6 .hero{position:absolute;left:16px;top:16px;width:1408px;height:1000px;border-radius:38px;overflow:hidden;background:#a7cbe0;z-index:2}
.fld-s6 .scene{position:absolute;left:0;top:0;width:1408px;height:1000px;transform-origin:50% 100%}
.fld-s6 .grass{position:absolute;left:-2px;top:600px;width:1412px;height:401px;background:url(https://cdn.21st.dev/assets/mirror/f0/f0a14beb1df62be62358a7bbc2d92f0f96c1d00acf14fe52683dcebd3fd3e7d0.png) no-repeat 0 0/1412px 401px;z-index:3;pointer-events:none}
.fld-s6 .badge{position:absolute;left:0;right:0;margin:0 auto;width:max-content;top:135px;height:29px;padding:0 10px;display:flex;align-items:center;gap:6px;background:#fff;border-radius:4px;font-size:10.5px;color:#161616;white-space:nowrap;z-index:4}
.fld-s6 .badge .mk{width:14px;height:14px;background:#111110;color:#fff;display:grid;place-items:center;border-radius:3px;font-size:9px;font-weight:700}
.fld-s6 .mono{font-family:var(--font-jetbrains-mono),monospace;font-size:10px;color:#3d4450;letter-spacing:0}
.fld-s6 .h1{position:absolute;left:0;right:0;top:196px;text-align:center;font-size:70px;line-height:74px;color:#111;z-index:4}
.fld-s6 .h1 span,.fld-s6 .h2 span{display:block}
.fld-s6 .cta{position:absolute;left:0;right:0;margin:0 auto;top:448px;width:196px;height:56px;border-radius:9px;background:var(--btn);color:#fff;display:grid;place-items:center;font-size:14px;z-index:4;cursor:pointer;text-decoration:none}
.fld-s6 .h2{position:absolute;left:0;right:0;top:148px;text-align:center;font-size:52px;line-height:54px;color:#121212;z-index:4;opacity:0}
.fld-s6 .crm{position:absolute;left:358px;top:590px;width:686px;height:380px;border-radius:27px;background:rgba(244,245,245,.97);z-index:2;box-shadow:0 20px 50px -30px rgba(30,50,70,.35)}
.fld-s6 .who{position:absolute;left:27px;top:26px;height:40px;border-radius:22px;background:#fff;display:flex;align-items:center;gap:8px;padding:0 16px 0 7px}
.fld-s6 .who svg{width:25px;height:25px;border-radius:7px}
.fld-s6 .who b{display:block;font-size:9.5px;font-weight:600;letter-spacing:-.01em;line-height:1.15}
.fld-s6 .who small{display:block;font-size:8.5px;color:#9a9a9a;line-height:1.15}
.fld-s6 .board{position:absolute;right:42px;top:40px;display:flex;align-items:center;gap:7px;font-size:25px;letter-spacing:-.03em}
.fld-s6 .board em{font-style:normal;color:#b9b9b9}
.fld-s6 .sc{position:absolute;background:#fdfdfd;border-radius:12px}
.fld-s6 .s1{left:27px;top:98px;width:235px;height:97px}
.fld-s6 .s2{left:27px;top:199px;width:235px;height:140px}
.fld-s6 .sc .lb{position:absolute;left:11px;top:11px;font-size:12px;color:#b8b8b8}
.fld-s6 .sc .ct{position:absolute;right:11px;top:11px;font-size:12px;color:#a8a8a8}
.fld-s6 .num{position:absolute;top:46px;font-size:31px;line-height:1;letter-spacing:-.04em}
.fld-s6 .num small{display:block;font-size:8.5px;letter-spacing:0;margin-top:3px}
.fld-s6 .n1{left:11px;color:var(--green)}
.fld-s6 .n2{left:88px;color:#141414}
.fld-s6 .n3{left:166px;color:var(--red)}
.fld-s6 .big{position:absolute;left:11px;top:48px;font-size:31px;color:var(--green);letter-spacing:-.04em}
.fld-s6 .avs{position:absolute;left:276px;top:98px;width:57px;height:240px;background:#fdfdfd;border-radius:12px}
.fld-s6 .avs i{position:absolute;left:16px;width:25px;height:25px;border-radius:50%;background:#262626 center/cover;display:grid;place-items:center;font-size:10px;font-weight:700;color:#fff;font-style:normal}
.fld-s6 .chat{position:absolute;left:344px;top:98px;width:299px;height:240px;background:#fdfdfd;border-radius:12px}
.fld-s6 .cur{position:absolute;left:0;top:0;z-index:6;pointer-events:none;opacity:0}
.fld-s6 .cur svg{width:16px;height:16px;display:block;filter:drop-shadow(0 1px 1px rgba(0,0,0,.18))}
.fld-s6 .cur span{position:absolute;left:13px;top:13px;height:19px;padding:0 7px;border-radius:6px;background:#111110;color:#fff;font-size:9.5px;font-weight:500;display:flex;align-items:center;white-space:nowrap}
.fld-s6 .panel{position:absolute;left:16px;top:415px;width:697px;height:601px;border-radius:34px;background:#fafafa;z-index:1;opacity:0;border:1px solid #ece9e1}
.fld-s6 .tabs{position:absolute;left:0;right:0;top:0;height:92px;border-bottom:1.5px solid #ececec}
.fld-s6 .tab{position:absolute;top:36px;cursor:pointer}
.fld-s6 .tab b{display:block;font-size:12px;font-weight:500;color:#1a1a1a;transition:color .25s}
.fld-s6 .tab small{display:block;margin-top:6px;font-size:10.5px;color:#8d8d8d}
.fld-s6 .tab.off b{color:#9c9c9c}
.fld-s6 .bar{position:absolute;bottom:-1.5px;height:1.5px;overflow:hidden}
.fld-s6 .bar i{position:absolute;inset:0 auto 0 0;width:0;background:var(--olive-d)}
.fld-s6 .copy{position:absolute;left:33px;top:325px}
.fld-s6 .copy h3{position:relative;top:9px;font-size:48px;line-height:1.05;color:#111}
.fld-s6 .copy p{margin-top:26px;font-size:14px;line-height:19px;color:#3c3c3c;letter-spacing:-.005em;max-width:440px}
.fld-s6 .copy a{position:absolute;left:0;top:172px;height:54px;padding:0 28px;border-radius:9px;background:var(--btn);color:#fff;display:grid;place-items:center;font-size:14px;white-space:nowrap;cursor:pointer;text-decoration:none}
.fld-s6 .pic{position:absolute;left:727px;top:415px;width:697px;height:601px;border-radius:38px;overflow:hidden;z-index:1;background:#b8d4e2;opacity:0}
.fld-s6 .rock,.fld-s6 .rockfg{position:absolute;left:0;width:698px;background-repeat:no-repeat;transform-origin:50% 100%}
.fld-s6 .rock{top:0;height:601px;background-image:url(https://cdn.21st.dev/assets/mirror/eb/ebbd2f311e36e48571c9f30f9933d22ba17cca7a3b5f6d3c1a4b52462fc58ccb.jpg);background-size:698px 601px}
.fld-s6 .rockfg{top:300px;height:301px;background-image:url(https://cdn.21st.dev/assets/mirror/92/92138436e33b5d007103fb5d96f1c0d53a7634b625d8ca85f5f52bc48a7afe7c.png);background-size:698px 301px;z-index:3;pointer-events:none}
.fld-s6 .glass{position:absolute;left:187px;top:85px;width:351px;height:345px;border-radius:24px;background:rgba(246,248,248,.86);backdrop-filter:blur(14px);z-index:2;box-shadow:0 20px 50px -30px rgba(30,50,70,.35)}
.fld-s6 .ch{position:absolute;left:20px;top:23px;height:41px;padding:0 10px;display:flex;align-items:center;gap:8px;background:#f9f9f9;border-radius:9px;box-shadow:0 0 0 1px #f1f1f1}
.fld-s6 .ch span{padding:4px 8px;border-radius:6px;font-size:10px;font-weight:600;color:#161616}
.fld-s6 .ch span.on{background:#1b1b1b;color:#fff}
.fld-s6 .gav{position:absolute;left:22px;top:89px;width:31px;height:31px;border-radius:50%;background:#ddd center/cover;box-shadow:0 0 0 2px #fff}
.fld-s6 .gav::after{content:"";position:absolute;right:-1px;top:1px;width:7px;height:7px;border-radius:50%;background:#7cc36a;box-shadow:0 0 0 1.5px #fff}
.fld-s6 .ints{position:absolute;left:140px;top:92px;width:416px;display:grid;grid-template-columns:1fr 1fr;gap:6px;z-index:2}
.fld-s6 .int{height:68px;border-radius:5px;background:rgba(255,255,255,.94);display:flex;align-items:center;gap:12px;padding:0 13px;box-shadow:0 1px 2px rgba(30,50,80,.05)}
.fld-s6 .int .ic{width:40px;height:40px;border-radius:8px;background:var(--blue-bg);color:#254b8c;display:grid;place-items:center;font-size:13px;font-weight:700}
.fld-s6 .int b{display:block;font-size:13px;font-weight:600;letter-spacing:-.02em}
.fld-s6 .int small{display:block;font-size:11.5px;color:#8a8a8a;margin-top:2px}
.fld-s6 .wire{position:absolute;left:347px;top:316px;width:1px;height:35px;background:linear-gradient(#c9d6ef,#e9d6c9);z-index:2;transform-origin:50% 0}
.fld-s6 .ai{position:absolute;left:220px;top:351px;width:255px;height:53px;border-radius:11px;padding:2px;background:linear-gradient(90deg,#b9cdf5,#f3cdb4);z-index:2}
.fld-s6 .ai div{height:100%;border-radius:9px;background:#fff;display:flex;align-items:center;justify-content:center;gap:14px;font-size:11.5px;font-weight:600;color:#151515}
.fld-s6 .val-card{position:absolute;left:162px;top:76px;width:374px;border-radius:24px;background:rgba(246,248,248,.92);backdrop-filter:blur(14px);z-index:2;padding:22px;box-shadow:0 20px 50px -30px rgba(30,50,70,.35);border:1px solid rgba(255,255,255,.7);opacity:0;pointer-events:none}
.fld-s6 .val-top{display:flex;align-items:center;justify-content:space-between;font-size:11px;color:#6e6e6a}
.fld-s6 .val-tag{padding:4px 9px;border-radius:6px;background:#1b1b1b;color:#fff;font-size:10px;font-weight:600}
.fld-s6 .val-scores{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;margin-top:16px;padding:14px;border-radius:14px;background:#fff;border:1px solid #eceae3}
.fld-s6 .val-score small{display:block;font-size:10px;color:#8a8a85}
.fld-s6 .val-score strong{display:block;margin-top:4px;font-size:28px;font-weight:600;letter-spacing:-.04em;color:#141414}
.fld-s6 .val-score.final strong{color:var(--olive-d)}
.fld-s6 .val-arrow{font-size:12px;font-weight:600;color:var(--olive-d);background:#eff3ea;padding:4px 8px;border-radius:999px}
.fld-s6 .val-note{margin-top:12px;padding:12px 14px;border-radius:12px;background:#fff;font-size:11.5px;line-height:1.45;color:#3d3d3a;border:1px solid #eceae3}
.fld-s6 .val-ok{margin-top:14px;display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:#eef3e8;color:var(--olive-d);font-size:11px;font-weight:600}
.fld-s6 .exps{position:absolute;left:156px;top:90px;width:386px;display:flex;flex-direction:column;gap:10px;z-index:2;pointer-events:none}
.fld-s6 .exp{height:66px;border-radius:12px;background:rgba(255,255,255,.94);display:flex;align-items:center;justify-content:space-between;padding:0 16px;box-shadow:0 10px 26px -18px rgba(30,50,80,.3);opacity:0}
.fld-s6 .exp-l{display:flex;align-items:center;gap:12px}
.fld-s6 .exp-ic{width:38px;height:38px;border-radius:9px;background:#eef3e8;color:var(--olive-d);display:grid;place-items:center;font-size:11px;font-weight:700;font-family:var(--font-jetbrains-mono),monospace}
.fld-s6 .exp b{display:block;font-size:13px;font-weight:600;color:#141414}
.fld-s6 .exp small{display:block;font-size:11px;color:#82827c;margin-top:2px}
.fld-s6 .exp-badge{font-size:10.5px;font-weight:600;color:var(--olive-d);background:#eef3e8;padding:4px 9px;border-radius:999px}
.fld-s6 .exp-wire{position:absolute;left:349px;top:308px;width:1px;height:32px;background:linear-gradient(#c9d6ef,#d7e3cb);z-index:2;transform-origin:50% 0;opacity:0}
.fld-s6 .exp-pill{position:absolute;left:212px;top:340px;width:274px;height:50px;border-radius:11px;padding:2px;background:linear-gradient(90deg,#c9d8be,#e9d6c9);z-index:2;opacity:0}
.fld-s6 .exp-pill div{height:100%;border-radius:9px;background:#fff;display:flex;align-items:center;justify-content:center;gap:10px;font-size:11.5px;font-weight:600;color:#151515}
`;

export function FlooWorkspaceStage({ isId }: FlooWorkspaceStageProps) {
  const box = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);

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

    const hero = $("s6-hero");
    const scene = $("s6-scene");
    const badge = $("s6-badge");
    const h1 = $("s6-h1");
    const h1s = h1 ? (Array.from(h1.children) as HTMLElement[]) : [];
    const cta = $("s6-cta");
    const crm = $("s6-crm");
    const cur = $("s6-cur");
    const spin = $("s6-spin");
    const found = $("s6-found");
    const fps = found ? (Array.from(found.children) as HTMLElement[]) : [];
    const h2 = $("s6-h2");
    const h2s = h2 ? (Array.from(h2.children) as HTMLElement[]) : [];
    const panel = $("s6-panel");
    const tabs = $("s6-tabs");
    const tabEls = [0, 1, 2, 3].map((i) => $(`s6-tab${i}`));
    const barEls = [0, 1, 2, 3].map(
      (i) => $(`s6-bar${i}`)?.firstElementChild as HTMLElement | null
    );
    const copyEls = [
      $("s6-copyA"),
      $("s6-copyB"),
      $("s6-copyC"),
      $("s6-copyD"),
    ];
    const pic = $("s6-pic");
    const rock = $("s6-rock");
    const rockfg = $("s6-rockfg");
    const glass = $("s6-glass");
    const gmsg = $("s6-gmsg");
    const glook = $("s6-glook");
    const spin2 = $("s6-spin2");
    const gfound = $("s6-gfound");
    const gfs = gfound ? (Array.from(gfound.children) as HTMLElement[]) : [];
    const ints = all(".int");
    const wire = $("s6-wire");
    const ai = $("s6-ai");
    const valCard = $("s6-val");
    const exps = all(".exp");
    const expWire = $("s6-exp-wire");
    const expPill = $("s6-exp-pill");

    if (
      !hero ||
      !scene ||
      !badge ||
      !cta ||
      !crm ||
      !cur ||
      !h2 ||
      !panel ||
      !tabs ||
      tabEls.some((el) => !el) ||
      barEls.some((el) => !el) ||
      copyEls.some((el) => !el) ||
      !pic ||
      !rock ||
      !rockfg ||
      !glass ||
      !gmsg ||
      !glook ||
      !gfound ||
      !wire ||
      !ai ||
      !valCard ||
      !expWire ||
      !expPill
    ) {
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

    const BOUNDS = [0.36, 0.52, 0.68, 0.84, 1.0];
    const TARGETS = [0.46, 0.62, 0.78, 0.96];

    const render = (s: number) => {
      const collapse = eio(p(s, 0.2, 0.32));
      hero.style.height = `${(1000 - 636 * collapse).toFixed(1)}px`;

      const out = 1 - eio(p(s, 0.015, 0.1));
      const lift = -110 * eio(p(s, 0, 0.12));
      blur(badge, 1, 14, lift * 1.2, out);
      if (h1s[0]) blur(h1s[0], 1, 14, lift, out);
      if (h1s[1]) blur(h1s[1], 1, 14, lift * 0.9, out);
      if (h1s[2]) blur(h1s[2], 1, 14, lift * 0.8, out);
      blur(cta, 1, 14, lift * 0.7, out);

      const climb = eio(p(s, 0.02, 0.13));
      const sink = eio(p(s, 0.17, 0.24));
      crm.style.transform = `translateY(${(-250 * climb + 330 * sink).toFixed(1)}px) scale(${(1 + climb * 0.04).toFixed(4)})`;
      crm.style.opacity = (1 - p(s, 0.2, 0.25)).toFixed(3);
      scene.style.transform = `scale(${(1 + 0.045 * climb * (1 - collapse)).toFixed(4)})`;

      reveal(fps[1], eo(p(s, 0.07, 0.1)));
      reveal(fps[2], eo(p(s, 0.1, 0.13)));
      if (spin) spin.style.transform = `rotate(${(s * 2400).toFixed(0)}deg)`;

      const ck = eio(p(s, 0.05, 0.16));
      cur.style.opacity = (eo(p(s, 0.04, 0.07)) * (1 - p(s, 0.17, 0.2))).toFixed(3);
      cur.style.transform = `translate(${(612 - 92 * ck).toFixed(1)}px,${(40 + 266 * ck).toFixed(1)}px)`;

      h2.style.opacity = s > 0.27 ? "1" : "0";
      if (h2s[0]) blur(h2s[0], eo(p(s, 0.28, 0.33)));
      if (h2s[1]) blur(h2s[1], eo(p(s, 0.3, 0.35)));

      const pk = eo(p(s, 0.32, 0.4));
      pic.style.opacity = pk.toFixed(3);
      pic.style.filter = `blur(${((1 - pk) * 10).toFixed(2)}px) brightness(${(1 + (1 - pk) * 0.25).toFixed(3)})`;
      panel.style.opacity = eo(p(s, 0.34, 0.4)).toFixed(3);
      tabs.style.opacity = eo(p(s, 0.35, 0.41)).toFixed(3);

      const sw01 = eio(p(s, BOUNDS[1] - 0.025, BOUNDS[1] + 0.025));
      const sw12 = eio(p(s, BOUNDS[2] - 0.025, BOUNDS[2] + 0.025));
      const sw23 = eio(p(s, BOUNDS[3] - 0.025, BOUNDS[3] + 0.025));
      const ak = eo(p(s, 0.36, 0.42));
      const vis = [ak * (1 - sw01), sw01 * (1 - sw12), sw12 * (1 - sw23), sw23];
      const activeIdx = s < BOUNDS[1] ? 0 : s < BOUNDS[2] ? 1 : s < BOUNDS[3] ? 2 : 3;

      copyEls.forEach((el, i) => {
        if (!el) return;
        const v = vis[i];
        el.style.opacity = v.toFixed(3);
        el.style.transform = `translateY(${((1 - v) * 12).toFixed(1)}px)`;
        el.style.filter = `blur(${((1 - v) * 7).toFixed(2)}px)`;
        el.style.pointerEvents = v > 0.4 ? "auto" : "none";
      });

      tabEls.forEach((el, i) => el?.classList.toggle("off", i !== activeIdx));
      barEls.forEach((el, i) => {
        if (!el) return;
        el.style.width = `${(p(s, BOUNDS[i], BOUNDS[i + 1]) * 100).toFixed(2)}%`;
        el.style.background = i === activeIdx ? "var(--olive-d)" : "var(--olive)";
      });

      const gk = eo(p(s, 0.38, 0.44));
      glass.style.opacity = (gk * (1 - sw01)).toFixed(3);
      glass.style.transform = `translateY(${((1 - gk) * 16).toFixed(1)}px) scale(${(0.97 + gk * 0.03 - sw01 * 0.03).toFixed(4)})`;
      glass.style.filter = `blur(${((1 - gk) * 8 + sw01 * 8).toFixed(2)}px)`;
      blur(gmsg, eo(p(s, 0.4, 0.44)), 6, -2);
      blur(glook, eo(p(s, 0.43, 0.46)), 6, -4);

      const fk = eo(p(s, 0.45, 0.48));
      gfound.style.opacity = fk.toFixed(3);
      gfound.style.transform = `translateY(${((1 - fk) * 8).toFixed(1)}px)`;
      reveal(gfs[1], eo(p(s, 0.46, 0.49)));
      reveal(gfs[2], eo(p(s, 0.48, 0.51)));
      if (spin2) spin2.style.transform = `rotate(${(s * 2400).toFixed(0)}deg)`;

      ints.forEach((el, i) => {
        const k = eo(p(s, BOUNDS[1] + 0.01 + i * 0.012, BOUNDS[1] + 0.05 + i * 0.012)) * (1 - sw12);
        el.style.opacity = k.toFixed(3);
        el.style.transform = `translateY(${((1 - k) * 14).toFixed(1)}px) scale(${(0.96 + k * 0.04).toFixed(4)})`;
        el.style.filter = `blur(${((1 - k) * 6).toFixed(2)}px)`;
      });
      const wk = eo(p(s, BOUNDS[1] + 0.07, BOUNDS[1] + 0.1)) * (1 - sw12);
      wire.style.opacity = wk.toFixed(3);
      wire.style.transform = `scaleY(${wk.toFixed(3)})`;
      const mk = eo(p(s, BOUNDS[1] + 0.09, BOUNDS[1] + 0.13)) * (1 - sw12);
      ai.style.opacity = mk.toFixed(3);
      ai.style.transform = `translateY(${((1 - mk) * 10).toFixed(1)}px)`;
      ai.style.filter = `blur(${((1 - mk) * 6).toFixed(2)}px)`;

      const vk = vis[2];
      valCard.style.opacity = vk.toFixed(3);
      valCard.style.transform = `translateY(${((1 - vk) * 16).toFixed(1)}px) scale(${(0.97 + vk * 0.03).toFixed(4)})`;
      valCard.style.filter = `blur(${((1 - vk) * 7).toFixed(2)}px)`;

      exps.forEach((el, i) => {
        const k = eo(p(s, BOUNDS[3] + 0.01 + i * 0.02, BOUNDS[3] + 0.055 + i * 0.02)) * sw23;
        el.style.opacity = k.toFixed(3);
        el.style.transform = `translateY(${((1 - k) * 14).toFixed(1)}px) scale(${(0.96 + k * 0.04).toFixed(4)})`;
        el.style.filter = `blur(${((1 - k) * 6).toFixed(2)}px)`;
      });
      const ewk = eo(p(s, BOUNDS[3] + 0.07, BOUNDS[3] + 0.1)) * sw23;
      expWire.style.opacity = ewk.toFixed(3);
      expWire.style.transform = `scaleY(${ewk.toFixed(3)})`;
      const epk = eo(p(s, BOUNDS[3] + 0.09, BOUNDS[3] + 0.13)) * sw23;
      expPill.style.opacity = epk.toFixed(3);
      expPill.style.transform = `translateY(${((1 - epk) * 10).toFixed(1)}px)`;
      expPill.style.filter = `blur(${((1 - epk) * 6).toFixed(2)}px)`;

      const rz = `scale(${(1 + 0.04 * p(s, 0.36, 1)).toFixed(4)})`;
      rock.style.transform = rz;
      rockfg.style.transform = rz;
    };

    let sT = 0;
    let sC = 0;
    let raf = 0;

    const getMaxScroll = () => Math.max(1, root.offsetHeight - window.innerHeight);

    const tick = () => {
      const rect = root.getBoundingClientRect();
      sT = cl(-rect.top / getMaxScroll());
      sC += (sT - sC) * 0.16;
      if (Math.abs(sT - sC) < 0.0004) sC = sT;
      render(sC);
      raf = sC !== sT ? requestAnimationFrame(tick) : 0;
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

    tabEls.forEach((el, i) => {
      if (el) el.onclick = () => goToStory(TARGETS[i]);
    });

    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake, { passive: true });
    render(0);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      ro.disconnect();
      window.removeEventListener("resize", fit);
      tabEls.forEach((el) => {
        if (el) el.onclick = null;
      });
    };
  }, []);

  return (
    <div ref={box} className="fld-s6">
      <style>{CSS}</style>
      <div ref={page} className="fld-s6-body">
        <div className="stage">
          <section className="hero" id="s6-hero">
            <div className="scene" id="s6-scene">
              <div className="sky" />
              <div className="crm" id="s6-crm">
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
                    <b>{isId ? "Studio Evaluasi" : "Evaluation Studio"}</b>
                    <small>{isId ? "Workspace Pengajar" : "Educator Studio"}</small>
                  </div>
                </div>
                <div className="board">
                  <em>{isId ? "Kelas:" : "Class:"}</em>
                  {isId ? "Ekonomi & Data" : "Case & Logic"}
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
                      Rina K. <span>#evaluasi-uts</span>
                    </div>
                    <p>
                      <b>@evaliene</b>{" "}
                      {isId
                        ? "cek langkah logika yang benar tapi salah notasi."
                        : "check valid reasoning with minor notation slips."}
                    </p>
                  </div>
                  <div className="lookup" style={{ right: "17px", top: "72px" }}>
                    <span id="s6-spin">◌</span>{" "}
                    {isId ? "Menilai sesuai rubrik" : "Checking against rubric"}
                  </div>
                  <div
                    className="found"
                    id="s6-found"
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
                <div className="cur" id="s6-cur">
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

            <div className="badge" id="s6-badge">
              {isId ? "Ruang Kerja" : "Workspace"}{" "}
              <span className="mk">E</span>
              <span className="mono">
                {isId ? "Guru & Dosen" : "Educators"}
              </span>
            </div>

            <h3 className="h1 serif" id="s6-h1">
              <span>{isId ? "Satu Ruang Kerja." : "One Workspace."}</span>
              <span>{isId ? "Semua Evaluasi." : "Every Evaluation."}</span>
              <span>{isId ? "Dalam Kendali Anda." : "In Your Hands."}</span>
            </h3>

            <Link className="cta" id="s6-cta" href={isId ? "/dosen" : "/en/login"}>
              {isId ? "Buka Workspace Pengajar" : "Open Educator Studio"}
            </Link>

            <h3 className="h2 serif" id="s6-h2">
              <span>{isId ? "Asisten koreksi Anda," : "Your grading assistant,"}</span>
              <span>{isId ? "menilai sesuai rubrik." : "following your rubric."}</span>
            </h3>
          </section>

          <section className="panel" id="s6-panel">
            <div className="tabs" id="s6-tabs">
              <div className="tab" id="s6-tab0" style={{ left: "33px" }}>
                <b>{isId ? "Rubrik & Kredit" : "Rubric & Credit"}</b>
                <small>{isId ? "Esai, Sains, Koding" : "Essays, STEM, Code"}</small>
              </div>
              <div className="tab off" id="s6-tab1" style={{ left: "215px" }}>
                <b>{isId ? "Ruang Kerja" : "Workspace"}</b>
                <small>{isId ? "Review, Rekap, Audit" : "Review, Ledger, Audit"}</small>
              </div>
              <div className="tab off" id="s6-tab2" style={{ left: "396px" }}>
                <b>{isId ? "Validasi" : "Sign-off"}</b>
                <small>{isId ? "Override pengajar" : "Educator override"}</small>
              </div>
              <div className="tab off" id="s6-tab3" style={{ left: "548px" }}>
                <b>{isId ? "Ekspor" : "Export"}</b>
                <small>{isId ? "CSV, LMS, PDF" : "CSV, LMS, PDF"}</small>
              </div>
              <div className="bar" id="s6-bar0" style={{ left: 0, width: "198px" }}>
                <i />
              </div>
              <div className="bar" id="s6-bar1" style={{ left: "198px", width: "182px" }}>
                <i />
              </div>
              <div className="bar" id="s6-bar2" style={{ left: "380px", width: "152px" }}>
                <i />
              </div>
              <div className="bar" id="s6-bar3" style={{ left: "532px", width: "165px" }}>
                <i />
              </div>
            </div>

            <div className="copy" id="s6-copyA">
              <h3 className="serif">{isId ? "Rubrik & Kredit" : "Rubric & Credit"}</h3>
              <p>
                {isId
                  ? "Nilai ratusan esai, uraian, dan koding sesuai kunci jawaban Anda. Logika yang benar tetap mendapat kredit parsial."
                  : "Assess hundreds of essays, derivations, and scripts against your answer key. Sound reasoning still earns fair partial credit."}
              </p>
              <Link href={isId ? "/dosen" : "/en/login"}>{isId ? "Coba Sekarang" : "Try Studio"}</Link>
            </div>

            <div className="copy" id="s6-copyB">
              <h3 className="serif">{isId ? "Ruang Kerja" : "Workspace"}</h3>
              <p>
                {isId
                  ? "Pantau antrean review, periksa log penalaran tiap aspek, dan setujui nilai akhir kelas sebelum dirilis."
                  : "Monitor your review queue, inspect per-criterion reasoning logs, and approve final grades before release."}
              </p>
              <Link href={isId ? "/dosen" : "/en/login"} style={{ padding: "0 36px" }}>
                {isId ? "Buka Dashboard" : "Open Dashboard"}
              </Link>
            </div>

            <div className="copy" id="s6-copyC">
              <h3 className="serif">{isId ? "Validasi" : "Sign-off"}</h3>
              <p>
                {isId
                  ? "Tinjau kasus batas, sesuaikan bobot parsial, atau override skor dengan satu klik—lengkap dengan catatan alasan."
                  : "Review edge cases, fine-tune partial credit, or override any score in one click—with a logged rationale."}
              </p>
              <Link href={isId ? "/dosen" : "/en/login"} style={{ padding: "0 36px" }}>
                {isId ? "Validasi Nilai" : "Review Sign-off"}
              </Link>
            </div>

            <div className="copy" id="s6-copyD">
              <h3 className="serif">{isId ? "Ekspor" : "Export"}</h3>
              <p>
                {isId
                  ? "Unduh rekap nilai kelas ke CSV, format siap-unggah LMS & SIAKAD, atau laporan PDF beserta umpan balik tiap pelajar."
                  : "Download class ledgers as CSV, LMS-ready sheets, or PDF reports complete with per-student feedback."}
              </p>
              <Link href={isId ? "/dosen" : "/en/login"} style={{ padding: "0 36px" }}>
                {isId ? "Lihat Rekap" : "Export Ledger"}
              </Link>
            </div>
          </section>

          <section className="pic" id="s6-pic">
            <div className="rock" id="s6-rock" />
            <div className="glass" id="s6-glass">
              <div className="ch">
                <span className="on">Rubrik</span>
                <span>Esai</span>
                <span>Sains</span>
                <span>Kode</span>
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
                id="s6-gmsg"
                style={{ left: "58px", top: "89px", width: "269px", background: "#fff" }}
              >
                <div className="t">
                  Rina K. <span>#evaluasi-kelas</span>
                </div>
                <p>
                  <b>@evaliene</b>{" "}
                  {isId ? "cek aspek penalaran submisi #24081." : "check reasoning criterion #24081."}
                </p>
              </div>
              <div className="lookup" id="s6-glook" style={{ right: "24px", top: "145px" }}>
                <span id="s6-spin2">◌</span>{" "}
                {isId ? "Mencocokkan 3 aspek" : "Matching 3 criteria"}
              </div>
              <div
                className="found"
                id="s6-gfound"
                style={{ left: "103px", top: "174px", width: "224px" }}
              >
                <p>{isId ? "Selesai ✅" : "Done ✅"}</p>
                <p>
                  {isId
                    ? "Alur argumen tepat (40/40). Penalti parsial pada ketepatan istilah."
                    : "Core reasoning valid (40/40). Partial deduction on terminology slip."}
                </p>
                <p>{isId ? "Siap disetujui pengajar." : "Ready for educator sign-off."}</p>
              </div>
            </div>

            <div id="s6-intg">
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
              <div className="wire" id="s6-wire" />
              <div className="ai" id="s6-ai">
                <div>
                  <span>Evaliene Engine</span>
                  <span>·</span>
                  <span>{isId ? "Rubrik Pengajar" : "Educator Key"}</span>
                </div>
              </div>
            </div>

            <div className="val-card" id="s6-val">
              <div className="val-top">
                <span className="val-tag">{isId ? "Override Pengajar" : "Educator Sign-off"}</span>
                <span>#24081 · Ekonomi</span>
              </div>
              <div className="val-scores">
                <div className="val-score">
                  <small>{isId ? "Draf AI" : "AI Draft"}</small>
                  <strong>82</strong>
                </div>
                <span className="val-arrow">+6</span>
                <div className="val-score final">
                  <small>{isId ? "Final Pengajar" : "Final Score"}</small>
                  <strong>88</strong>
                </div>
              </div>
              <div className="val-note">
                {isId
                  ? "Alur argumen & data benar; pengurangan terminologi disesuaikan dari -18 menjadi -12."
                  : "Core reasoning & data valid; minor terminology deduction adjusted from -18 to -12."}
              </div>
              <span className="val-ok">
                ✓ {isId ? "Disetujui · Rina K." : "Approved · Rina K."}
              </span>
            </div>

            <div id="s6-export">
              <div className="exps">
                <div className="exp">
                  <div className="exp-l">
                    <span className="exp-ic">CSV</span>
                    <div>
                      <b>{isId ? "Rekap Nilai Kelas" : "Class Grade Sheet"}</b>
                      <small>{isId ? "342 baris · UTF-8" : "342 rows · UTF-8"}</small>
                    </div>
                  </div>
                  <span className="exp-badge">{isId ? "Siap" : "Ready"}</span>
                </div>
                <div className="exp">
                  <div className="exp-l">
                    <span className="exp-ic">LMS</span>
                    <div>
                      <b>{isId ? "Template LMS & SIAKAD" : "LMS / SIS Import"}</b>
                      <small>{isId ? "ID & bobot terpetakan" : "ID & weights mapped"}</small>
                    </div>
                  </div>
                  <span className="exp-badge">{isId ? "Terformat" : "Mapped"}</span>
                </div>
                <div className="exp">
                  <div className="exp-l">
                    <span className="exp-ic">PDF</span>
                    <div>
                      <b>{isId ? "Laporan Umpan Balik" : "Feedback Dossier"}</b>
                      <small>{isId ? "Alasan per aspek rubrik" : "Per-criterion notes"}</small>
                    </div>
                  </div>
                  <span className="exp-badge">{isId ? "Siap unduh" : "Download"}</span>
                </div>
              </div>
              <div className="exp-wire" id="s6-exp-wire" />
              <div className="exp-pill" id="s6-exp-pill">
                <div>
                  <span>{isId ? "Siap Rilis" : "Ready to Publish"}</span>
                  <span>·</span>
                  <span>{isId ? "342 Dinilai" : "342 Graded"}</span>
                </div>
              </div>
            </div>

            <div className="rockfg" id="s6-rockfg" />
          </section>
        </div>
      </div>
    </div>
  );
}
