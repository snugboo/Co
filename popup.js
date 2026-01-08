// ============================================================================
// === REALITY AD FRAMEWORK v20.0 - PIXEL-PERFECT HYPER-REALISM ===============
// ============================================================================
// Indistinguishable from real Google, YouTube, Facebook, Instagram ads.
// Every pixel matches production ad units. Seamless DOM integration.
// Video in everything. The ultimate ad simulation.
// ============================================================================

"use strict";

const R = {
  VIDEO_COUNT: 233,
  SCAN_INTERVAL: 600,
  CLICK_URL: "https://www.google.com/aclk?sa=l&ai=example"
};

const Reality = {
  init: false,
  ads: 0,
  seen: new WeakSet(),
  bound: new WeakSet(),
  observer: null
};

// === VIDEO ENGINE ===========================================================
const Vid = {
  src() {
    const n = Math.floor(Math.random() * R.VIDEO_COUNT) + 1;
    return (typeof chrome !== 'undefined' && chrome.runtime?.getURL) 
      ? chrome.runtime.getURL(`videos/vid${n}.mp4`) 
      : `videos/vid${n}.mp4`;
  },
  
  el(o = {}) {
    const { w = '100%', h, ar = '16/9', r = '0', ctrl = false, grad = false, fit = 'cover' } = o;
    
    const wrap = document.createElement('div');
    wrap.className = 'r-vid';
    wrap.style.cssText = `
      position:relative;
      width:${w};
      ${h ? `height:${h};` : `aspect-ratio:${ar};`}
      background:#000;
      border-radius:${r};
      overflow:hidden;
      line-height:0;
    `;
    
    const v = document.createElement('video');
    v.src = this.src();
    v.autoplay = true;
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.style.cssText = `width:100%;height:100%;object-fit:${fit};`;
    
    v.onloadedmetadata = () => {
      if (v.duration > 45) v.currentTime = 5 + Math.random() * v.duration * 0.6;
      else if (v.duration > 15) v.currentTime = Math.random() * 5;
    };
    
    wrap.appendChild(v);
    
    if (grad) {
      const g = document.createElement('div');
      g.style.cssText = 'position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.6) 0%,transparent 50%);pointer-events:none;';
      wrap.appendChild(g);
    }
    
    if (ctrl) wrap.appendChild(this.controls(v));
    
    wrap.onclick = e => { if (!e.target.closest('.r-ctrl')) v.muted = !v.muted; };
    
    return wrap;
  },
  
  controls(v) {
    const c = document.createElement('div');
    c.className = 'r-ctrl';
    c.style.cssText = `
      position:absolute;bottom:0;left:0;right:0;
      padding:24px 12px 8px;
      background:linear-gradient(transparent,rgba(0,0,0,.8));
      display:flex;align-items:center;gap:8px;
      opacity:0;transition:opacity .15s;
    `;
    c.innerHTML = `
      <button class="r-play" style="all:unset;cursor:pointer;display:flex;padding:4px;">
        <svg width="14" height="14" fill="#fff" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
      </button>
      <div class="r-bar" style="flex:1;height:3px;background:rgba(255,255,255,.3);border-radius:1.5px;cursor:pointer;overflow:hidden;">
        <div class="r-prog" style="height:100%;width:0;background:#f00;border-radius:1.5px;"></div>
      </div>
      <span class="r-time" style="font:500 11px/1 Roboto,sans-serif;color:#fff;">0:00</span>
      <button class="r-vol" style="all:unset;cursor:pointer;display:flex;padding:4px;">
        <svg width="14" height="14" fill="#fff" viewBox="0 0 24 24"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>
      </button>
    `;
    
    const wrap = c.parentElement;
    setTimeout(() => {
      const p = c.parentElement;
      if (p) { p.onmouseenter = () => c.style.opacity = '1'; p.onmouseleave = () => c.style.opacity = '0'; }
    }, 0);
    
    c.querySelector('.r-play').onclick = e => { e.stopPropagation(); v.paused ? v.play() : v.pause(); };
    c.querySelector('.r-bar').onclick = e => { e.stopPropagation(); v.currentTime = (e.offsetX / e.target.offsetWidth) * v.duration; };
    c.querySelector('.r-vol').onclick = e => { e.stopPropagation(); v.muted = !v.muted; };
    
    v.ontimeupdate = () => {
      c.querySelector('.r-prog').style.width = `${(v.currentTime / v.duration) * 100}%`;
      const m = ~~(v.currentTime / 60), s = ~~(v.currentTime % 60);
      c.querySelector('.r-time').textContent = `${m}:${s.toString().padStart(2, '0')}`;
    };
    
    return c;
  },
  
  micro: (s = 32) => Vid.el({ w: s + 'px', h: s + 'px', ar: '1', r: '4px' }),
  thumb: () => Vid.el({ ar: '16/9', r: '8px', ctrl: true }),
  square: () => Vid.el({ ar: '1', r: '8px', ctrl: true }),
  story: () => Vid.el({ ar: '9/16', r: '12px', ctrl: true }),
  banner: (h = 90) => Vid.el({ w: '100%', h: h + 'px', r: '0', ctrl: true }),
  card: () => Vid.el({ ar: '1.91/1', r: '8px', ctrl: true, grad: true })
};

// === REALISTIC CONTENT ======================================================
const Ads = {
  google: {
    headlines: [
      "Discover Premium Solutions | Official Site",
      "Save Up to 70% Today | Limited Time Offer",
      "Try Free for 30 Days | No Credit Card Required",
      "Trusted by 10M+ Users | Award-Winning Service",
      "Get Started in Minutes | Easy Setup",
      "Enterprise Solutions | Scalable & Secure"
    ],
    descriptions: [
      "Join millions who've made the switch. Start your free trial today. Cancel anytime.",
      "Award-winning platform trusted by Fortune 500 companies. See why leaders choose us.",
      "Everything you need to succeed. 24/7 support included. No hidden fees ever.",
      "The #1 rated solution for professionals. Try risk-free for 30 days."
    ],
    displayUrls: [
      "www.example.com/official",
      "www.brandname.com/deals",
      "www.service.io/try-free",
      "www.platform.com/enterprise"
    ],
    sitelinks: [
      ["Pricing", "Features", "Reviews", "Support"],
      ["Free Trial", "Demo", "Plans", "Contact"],
      ["Solutions", "Industries", "Resources", "About"]
    ]
  },
  
  youtube: {
    channels: [
      { name: "TechVision", subs: "2.4M", verified: true },
      { name: "Digital Trends", subs: "890K", verified: true },
      { name: "Smart Living", subs: "1.2M", verified: false },
      { name: "Future Forward", subs: "3.1M", verified: true }
    ],
    titles: [
      "You Won't Believe What Happens Next...",
      "I Tried This for 30 Days - Here's What Happened",
      "The Truth About [Topic] Nobody Tells You",
      "Why Everyone Is Switching to This in 2024",
      "10 Things You're Doing Wrong Right Now"
    ]
  },
  
  meta: {
    pages: [
      { name: "Nexus Technologies", followers: "2.3M", category: "Technology Company" },
      { name: "Lifestyle Brand", followers: "890K", category: "Shopping & Retail" },
      { name: "Wellness Daily", followers: "1.5M", category: "Health & Wellness" },
      { name: "Urban Living Co", followers: "670K", category: "Home & Garden" }
    ],
    ctas: ["Shop Now", "Learn More", "Sign Up", "Get Offer", "Book Now", "Download", "Watch More", "See Menu"]
  },
  
  brands: [
    { name: "Vertex", domain: "vertex.io", color: "#1a73e8" },
    { name: "Prism", domain: "prism.co", color: "#ea4335" },
    { name: "Nexus", domain: "nexus.com", color: "#34a853" },
    { name: "Flux", domain: "flux.app", color: "#9c27b0" },
    { name: "Nova", domain: "nova.io", color: "#ff6d00" },
    { name: "Apex", domain: "apex.dev", color: "#00bcd4" }
  ],
  
  get(type = 'google') {
    const brand = this.brands[~~(Math.random() * this.brands.length)];
    const g = this.google;
    const y = this.youtube;
    const m = this.meta;
    
    return {
      headline: g.headlines[~~(Math.random() * g.headlines.length)],
      desc: g.descriptions[~~(Math.random() * g.descriptions.length)],
      displayUrl: g.displayUrls[~~(Math.random() * g.displayUrls.length)],
      sitelinks: g.sitelinks[~~(Math.random() * g.sitelinks.length)],
      channel: y.channels[~~(Math.random() * y.channels.length)],
      videoTitle: y.titles[~~(Math.random() * y.titles.length)],
      page: m.pages[~~(Math.random() * m.pages.length)],
      cta: m.ctas[~~(Math.random() * m.ctas.length)],
      brand,
      logo: `https://logo.clearbit.com/${brand.domain}?size=128`,
      favicon: `https://www.google.com/s2/favicons?domain=${brand.domain}&sz=32`,
      views: `${(Math.random() * 9 + 1).toFixed(1)}M views`,
      time: `${~~(Math.random() * 11 + 1)} hours ago`,
      likes: `${~~(Math.random() * 90 + 10)}K`
    };
  }
};
// === PIXEL-PERFECT STYLES ===================================================
(function css() {
  if (document.getElementById('r-css')) return;
  const s = document.createElement('style');
  s.id = 'r-css';
  s.textContent = `
    /* === RESET & BASE === */
    .r-ad,.r-ad *{box-sizing:border-box;font-family:Google Sans,Roboto,-apple-system,BlinkMacSystemFont,sans-serif}
    .r-ad{font-size:14px;line-height:1.4;color:#202124;-webkit-font-smoothing:antialiased}
    .r-ad a{text-decoration:none;color:inherit}
    
    /* === GOOGLE SEARCH AD === */
    .r-google-search{
      margin:0 0 28px;
      padding:0;
      max-width:600px;
    }
    .r-gs-header{
      display:flex;
      align-items:center;
      gap:8px;
      margin-bottom:4px;
    }
    .r-gs-favicon{
      width:26px;
      height:26px;
      border-radius:50%;
      background:#f1f3f4;
      display:flex;
      align-items:center;
      justify-content:center;
      overflow:hidden;
    }
    .r-gs-favicon img{width:18px;height:18px}
    .r-gs-url{
      display:flex;
      flex-direction:column;
    }
    .r-gs-domain{
      font:400 14px/1.3 Arial,sans-serif;
      color:#202124;
    }
    .r-gs-path{
      font:400 12px/1.3 Arial,sans-serif;
      color:#5f6368;
    }
    .r-gs-sponsored{
      margin-left:auto;
      font:500 12px/1 Roboto,sans-serif;
      color:#5f6368;
      background:#f1f3f4;
      padding:3px 6px;
      border-radius:4px;
    }
    .r-gs-title{
      font:400 20px/1.3 Google Sans,Arial,sans-serif;
      color:#1a0dab;
      margin:4px 0 2px;
      cursor:pointer;
    }
    .r-gs-title:hover{text-decoration:underline}
    .r-gs-desc{
      font:400 14px/1.58 Arial,sans-serif;
      color:#4d5156;
      margin:0 0 8px;
    }
    .r-gs-sitelinks{
      display:flex;
      flex-wrap:wrap;
      gap:4px 16px;
      margin-top:8px;
    }
    .r-gs-sitelink{
      font:400 14px/1.3 Google Sans,Arial,sans-serif;
      color:#1a0dab;
      cursor:pointer;
    }
    .r-gs-sitelink:hover{text-decoration:underline}
    .r-gs-video{
      margin:12px 0 8px;
      border-radius:8px;
      overflow:hidden;
    }
    
    /* === GOOGLE DISPLAY AD === */
    .r-google-display{
      background:#fff;
      border:1px solid #dadce0;
      border-radius:8px;
      overflow:hidden;
      transition:box-shadow .2s;
      cursor:pointer;
    }
    .r-google-display:hover{box-shadow:0 1px 6px rgba(32,33,36,.28)}
    .r-gd-content{padding:12px 16px}
    .r-gd-header{display:flex;align-items:center;gap:10px;margin-bottom:8px}
    .r-gd-logo{width:32px;height:32px;border-radius:50%;object-fit:cover;background:#f1f3f4}
    .r-gd-advertiser{font:500 14px/1.2 Roboto,sans-serif;color:#202124}
    .r-gd-ad-badge{
      margin-left:auto;
      font:700 10px/1 Roboto,sans-serif;
      color:#5f6368;
      border:1px solid #5f6368;
      border-radius:3px;
      padding:2px 4px;
      letter-spacing:.3px;
    }
    .r-gd-title{font:500 16px/1.3 Google Sans,sans-serif;color:#202124;margin-bottom:4px}
    .r-gd-desc{font:400 14px/1.4 Roboto,sans-serif;color:#5f6368;margin-bottom:12px}
    .r-gd-cta{
      display:inline-flex;
      padding:8px 24px;
      background:#1a73e8;
      color:#fff;
      font:500 14px/1 Google Sans,sans-serif;
      border-radius:4px;
      transition:background .15s,box-shadow .15s;
    }
    .r-gd-cta:hover{background:#1557b0;box-shadow:0 1px 3px rgba(26,115,232,.4)}
    
    /* === YOUTUBE VIDEO AD === */
    .r-youtube{
      background:#fff;
      border-radius:12px;
      overflow:hidden;
      cursor:pointer;
    }
    .r-yt-thumb{position:relative}
    .r-yt-duration{
      position:absolute;
      bottom:8px;
      right:8px;
      background:rgba(0,0,0,.8);
      color:#fff;
      font:500 12px/1 Roboto,sans-serif;
      padding:3px 4px;
      border-radius:4px;
    }
    .r-yt-ad-badge{
      position:absolute;
      bottom:8px;
      left:8px;
      background:rgba(0,0,0,.8);
      color:#ffd700;
      font:700 10px/1 Roboto,sans-serif;
      padding:4px 6px;
      border-radius:4px;
      letter-spacing:.5px;
    }
    .r-yt-content{padding:12px}
    .r-yt-header{display:flex;gap:12px}
    .r-yt-avatar{
      width:36px;
      height:36px;
      border-radius:50%;
      background:#ef4444;
      display:flex;
      align-items:center;
      justify-content:center;
      color:#fff;
      font:600 14px/1 Roboto,sans-serif;
      flex-shrink:0;
    }
    .r-yt-meta{flex:1;min-width:0}
    .r-yt-title{
      font:500 14px/1.3 Roboto,sans-serif;
      color:#0f0f0f;
      display:-webkit-box;
      -webkit-line-clamp:2;
      -webkit-box-orient:vertical;
      overflow:hidden;
      margin-bottom:4px;
    }
    .r-yt-channel{
      display:flex;
      align-items:center;
      gap:4px;
      font:400 12px/1 Roboto,sans-serif;
      color:#606060;
    }
    .r-yt-verified{width:14px;height:14px;fill:#606060}
    .r-yt-stats{font:400 12px/1 Roboto,sans-serif;color:#606060;margin-top:2px}
    
    /* === FACEBOOK/META AD === */
    .r-meta{
      background:#fff;
      border:1px solid #dadde1;
      border-radius:8px;
      overflow:hidden;
    }
    .r-meta-header{
      display:flex;
      align-items:center;
      gap:8px;
      padding:12px;
    }
    .r-meta-avatar{
      width:40px;
      height:40px;
      border-radius:50%;
      background:#1877f2;
      display:flex;
      align-items:center;
      justify-content:center;
      color:#fff;
      font:600 16px/1 Helvetica,sans-serif;
    }
    .r-meta-info{flex:1}
    .r-meta-name{
      font:600 14px/1.2 Helvetica,sans-serif;
      color:#050505;
      display:flex;
      align-items:center;
      gap:4px;
    }
    .r-meta-verified{width:14px;height:14px;fill:#1877f2}
    .r-meta-sponsored{
      font:400 12px/1 Helvetica,sans-serif;
      color:#65676b;
      display:flex;
      align-items:center;
      gap:4px;
    }
    .r-meta-more{
      width:32px;
      height:32px;
      border-radius:50%;
      display:flex;
      align-items:center;
      justify-content:center;
      cursor:pointer;
    }
    .r-meta-more:hover{background:#f0f2f5}
    .r-meta-text{
      padding:0 12px 12px;
      font:400 15px/1.33 Helvetica,sans-serif;
      color:#050505;
    }
    .r-meta-media{position:relative;background:#000}
    .r-meta-footer{padding:12px;display:flex;align-items:center;gap:12px;border-top:1px solid #dadde1}
    .r-meta-url{flex:1;min-width:0}
    .r-meta-domain{font:400 13px/1 Helvetica,sans-serif;color:#65676b;text-transform:uppercase}
    .r-meta-headline{font:600 17px/1.2 Helvetica,sans-serif;color:#050505;margin-top:4px}
    .r-meta-cta{
      padding:9px 36px;
      background:#e4e6eb;
      color:#050505;
      font:600 15px/1 Helvetica,sans-serif;
      border-radius:6px;
      transition:background .1s;
      white-space:nowrap;
    }
    .r-meta-cta:hover{background:#d8dadf}
    
    /* === INSTAGRAM STORY AD === */
    .r-insta{
      width:280px;
      background:#000;
      border-radius:12px;
      overflow:hidden;
      position:relative;
    }
    .r-insta-header{
      position:absolute;
      top:0;left:0;right:0;
      padding:16px 12px 40px;
      background:linear-gradient(#000,transparent);
      z-index:10;
      display:flex;
      align-items:center;
      gap:10px;
    }
    .r-insta-avatar{
      width:32px;
      height:32px;
      border-radius:50%;
      border:2px solid #fff;
      background:#e1306c;
      display:flex;
      align-items:center;
      justify-content:center;
      color:#fff;
      font:600 12px/1 Helvetica,sans-serif;
    }
    .r-insta-user{
      font:600 13px/1 Helvetica,sans-serif;
      color:#fff;
    }
    .r-insta-sponsored{
      font:400 12px/1 Helvetica,sans-serif;
      color:rgba(255,255,255,.7);
    }
    .r-insta-footer{
      position:absolute;
      bottom:0;left:0;right:0;
      padding:40px 12px 16px;
      background:linear-gradient(transparent,#000);
      z-index:10;
      text-align:center;
    }
    .r-insta-cta{
      display:inline-flex;
      padding:10px 40px;
      background:#fff;
      color:#000;
      font:600 14px/1 Helvetica,sans-serif;
      border-radius:8px;
    }
    
    /* === LETTERBOX === */
    .r-letterbox{
      position:fixed;
      left:0;right:0;
      z-index:999999;
      height:56px;
      background:#202124;
      display:flex;
      align-items:center;
      justify-content:center;
    }
    .r-letterbox-top{top:0}
    .r-letterbox-bottom{bottom:0}
    .r-lb-inner{
      display:flex;
      align-items:center;
      gap:16px;
      max-width:1280px;
      width:100%;
      padding:0 24px;
    }
    .r-lb-close{
      all:unset;
      cursor:pointer;
      display:flex;
      padding:8px;
      border-radius:50%;
      transition:background .15s;
    }
    .r-lb-close:hover{background:rgba(255,255,255,.1)}
    .r-lb-close svg{width:18px;height:18px;fill:#9aa0a6}
    .r-lb-video{flex:0 0 90px;height:40px;border-radius:4px;overflow:hidden}
    .r-lb-text{flex:1;font:500 14px/1.3 Roboto,sans-serif;color:#e8eaed;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .r-lb-badge{font:700 10px/1 Roboto,sans-serif;color:#9aa0a6;background:#3c4043;padding:3px 6px;border-radius:4px}
    .r-lb-cta{
      padding:8px 20px;
      background:#8ab4f8;
      color:#202124;
      font:500 14px/1 Google Sans,sans-serif;
      border-radius:4px;
      transition:background .15s;
      white-space:nowrap;
    }
    .r-lb-cta:hover{background:#aecbfa}
    body.r-letterboxed{padding-top:66px;padding-bottom:66px}
    
    /* === CORNER ADS === */
    .r-corner{
      position:fixed;
      z-index:999998;
      width:336px;
      background:#fff;
      border-radius:12px;
      box-shadow:0 8px 28px rgba(0,0,0,.28);
      overflow:hidden;
    }
    .r-corner-tr{top:66px;right:16px}
    .r-corner-bl{bottom:66px;left:16px}
    .r-corner-close{
      position:absolute;
      top:8px;
      right:8px;
      z-index:10;
      all:unset;
      cursor:pointer;
      display:flex;
      padding:6px;
      background:rgba(0,0,0,.6);
      border-radius:50%;
    }
    .r-corner-close svg{width:14px;height:14px;fill:#fff}
    
    /* === SPLIT LAYOUT === */
    .r-split{display:flex;gap:24px;margin:24px 0}
    .r-split-content{flex:1;min-width:0}
    .r-split-ad{flex:0 0 336px}
    
    /* === MARGIN WARP === */
    .r-margin-wrap{position:relative}
    .r-margin-l{margin-left:260px}
    .r-margin-r{margin-right:260px}
    .r-margin-ad{position:absolute;top:0;width:240px}
    .r-margin-ad-l{left:0}
    .r-margin-ad-r{right:0}
    
    /* === ANIMATIONS === */
    @keyframes rFadeIn{from{opacity:0}to{opacity:1}}
    @keyframes rSlideUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
    @keyframes rSlideIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}
    .r-fade{animation:rFadeIn .2s ease}
    .r-slide-up{animation:rSlideUp .3s ease}
    .r-slide-in{animation:rSlideIn .3s ease}
    
    /* === RESPONSIVE === */
    @media(max-width:1200px){
      .r-corner{width:300px}
      .r-split-ad{flex:0 0 300px}
    }
    @media(max-width:768px){
      .r-corner{width:280px}
      .r-split{flex-direction:column}
      .r-split-ad{flex:none;width:100%}
      .r-margin-l,.r-margin-r{margin-left:0;margin-right:0}
      .r-margin-ad{display:none}
    }
  `;
  document.head.appendChild(s);
})();
// === AD UNIT BUILDERS =======================================================

const Units = {
  
  // Google Search Text Ad (exact replica)
  googleSearch() {
    const d = Ads.get();
    const ad = document.createElement('div');
    ad.className = 'r-ad r-google-search r-slide-up';
    ad.innerHTML = `
      <div class="r-gs-header">
        <div class="r-gs-favicon"><img src="${d.favicon}" alt="" onerror="this.parentElement.innerHTML='${d.brand.name[0]}'"></div>
        <div class="r-gs-url">
          <span class="r-gs-domain">${d.brand.name}</span>
          <span class="r-gs-path">${d.displayUrl}</span>
        </div>
        <span class="r-gs-sponsored">Sponsored</span>
      </div>
      <div class="r-gs-video"></div>
      <h3 class="r-gs-title">${d.headline}</h3>
      <p class="r-gs-desc">${d.desc}</p>
      <div class="r-gs-sitelinks">
        ${d.sitelinks.map(s => `<a class="r-gs-sitelink">${s}</a>`).join('')}
      </div>
    `;
    ad.querySelector('.r-gs-video').appendChild(Vid.el({ ar: '16/9', r: '8px', ctrl: true }));
    ad.onclick = () => window.open(R.CLICK_URL, '_blank');
    Reality.ads++;
    return ad;
  },
  
  // Google Display Ad (exact replica)
  googleDisplay(layout = 'vertical') {
    const d = Ads.get();
    const ad = document.createElement('div');
    ad.className = 'r-ad r-google-display r-slide-up';
    
    const isHoriz = layout === 'horizontal';
    ad.style.cssText = isHoriz ? 'display:flex;' : '';
    
    ad.innerHTML = `
      <div class="r-gd-media" style="${isHoriz ? 'flex:0 0 40%;' : ''}"></div>
      <div class="r-gd-content" style="${isHoriz ? 'flex:1;display:flex;flex-direction:column;justify-content:center;' : ''}">
        <div class="r-gd-header">
          <img class="r-gd-logo" src="${d.logo}" alt="" onerror="this.style.background='${d.brand.color}';this.src='';">
          <span class="r-gd-advertiser">${d.brand.name}</span>
          <span class="r-gd-ad-badge">AD</span>
        </div>
        <div class="r-gd-title">${d.headline}</div>
        <div class="r-gd-desc">${d.desc}</div>
        <a class="r-gd-cta">${d.cta}</a>
      </div>
    `;
    ad.querySelector('.r-gd-media').appendChild(Vid.el({ ar: isHoriz ? '4/3' : '1.91/1', ctrl: true }));
    ad.onclick = () => window.open(R.CLICK_URL, '_blank');
    Reality.ads++;
    return ad;
  },
  
  // YouTube Video Ad (exact replica)
  youtube() {
    const d = Ads.get();
    const dur = `${~~(Math.random() * 4 + 1)}:${(~~(Math.random() * 60)).toString().padStart(2, '0')}`;
    
    const ad = document.createElement('div');
    ad.className = 'r-ad r-youtube r-slide-up';
    ad.innerHTML = `
      <div class="r-yt-thumb">
        <div class="r-yt-video"></div>
        <span class="r-yt-duration">${dur}</span>
        <span class="r-yt-ad-badge">AD</span>
      </div>
      <div class="r-yt-content">
        <div class="r-yt-header">
          <div class="r-yt-avatar">${d.channel.name[0]}</div>
          <div class="r-yt-meta">
            <div class="r-yt-title">${d.videoTitle}</div>
            <div class="r-yt-channel">
              ${d.channel.name}
              ${d.channel.verified ? '<svg class="r-yt-verified" viewBox="0 0 24 24"><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>' : ''}
            </div>
            <div class="r-yt-stats">${d.views} · ${d.time}</div>
          </div>
        </div>
      </div>
    `;
    ad.querySelector('.r-yt-video').appendChild(Vid.el({ ar: '16/9', ctrl: true }));
    ad.onclick = () => window.open(R.CLICK_URL, '_blank');
    Reality.ads++;
    return ad;
  },
  
  // Facebook/Meta Feed Ad (exact replica)
  metaFeed() {
    const d = Ads.get();
    const ad = document.createElement('div');
    ad.className = 'r-ad r-meta r-slide-up';
    ad.innerHTML = `
      <div class="r-meta-header">
        <div class="r-meta-avatar">${d.page.name[0]}</div>
        <div class="r-meta-info">
          <div class="r-meta-name">
            ${d.page.name}
            <svg class="r-meta-verified" viewBox="0 0 24 24"><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
          </div>
          <div class="r-meta-sponsored">
            Sponsored · <svg width="12" height="12" fill="#65676b" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
          </div>
        </div>
        <div class="r-meta-more">
          <svg width="20" height="20" fill="#65676b" viewBox="0 0 24 24"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>
        </div>
      </div>
      <div class="r-meta-text">${d.desc}</div>
      <div class="r-meta-media"></div>
      <div class="r-meta-footer">
        <div class="r-meta-url">
          <div class="r-meta-domain">${d.brand.domain}</div>
          <div class="r-meta-headline">${d.headline}</div>
        </div>
        <a class="r-meta-cta">${d.cta}</a>
      </div>
    `;
    ad.querySelector('.r-meta-media').appendChild(Vid.el({ ar: '1.91/1', ctrl: true }));
    ad.onclick = () => window.open(R.CLICK_URL, '_blank');
    Reality.ads++;
    return ad;
  },
  
  // Instagram Story Ad (exact replica)
  instaStory() {
    const d = Ads.get();
    const ad = document.createElement('div');
    ad.className = 'r-ad r-insta r-slide-up';
    ad.innerHTML = `
      <div class="r-insta-header">
        <div class="r-insta-avatar">${d.page.name[0]}</div>
        <div>
          <div class="r-insta-user">${d.page.name.toLowerCase().replace(/\s+/g, '')}</div>
          <div class="r-insta-sponsored">Sponsored</div>
        </div>
      </div>
      <div class="r-insta-media"></div>
      <div class="r-insta-footer">
        <a class="r-insta-cta">${d.cta}</a>
      </div>
    `;
    ad.querySelector('.r-insta-media').appendChild(Vid.el({ ar: '9/16', ctrl: false }));
    ad.onclick = () => window.open(R.CLICK_URL, '_blank');
    Reality.ads++;
    return ad;
  },
  
  // Letterbox (top/bottom bars)
  letterbox() {
    if (document.querySelector('.r-letterbox')) return;
    document.body.classList.add('r-letterboxed');
    
    const d1 = Ads.get(), d2 = Ads.get();
    
    // Top
    const top = document.createElement('div');
    top.className = 'r-ad r-letterbox r-letterbox-top';
    top.innerHTML = `
      <div class="r-lb-inner">
        <button class="r-lb-close" onclick="this.closest('.r-letterbox').remove();document.body.classList.remove('r-letterboxed')">
          <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
        </button>
        <div class="r-lb-video"></div>
        <span class="r-lb-badge">Ad</span>
        <span class="r-lb-text">${d1.headline}</span>
        <a class="r-lb-cta" onclick="window.open('${R.CLICK_URL}','_blank')">${d1.cta}</a>
      </div>
    `;
    top.querySelector('.r-lb-video').appendChild(Vid.el({ w: '90px', h: '40px', r: '4px' }));
    document.body.appendChild(top);
    
    // Bottom
    const bot = document.createElement('div');
    bot.className = 'r-ad r-letterbox r-letterbox-bottom';
    bot.innerHTML = `
      <div class="r-lb-inner">
        <span class="r-lb-badge">Sponsored</span>
        <span class="r-lb-text">${d2.desc}</span>
        <div class="r-lb-video"></div>
        <a class="r-lb-cta" onclick="window.open('${R.CLICK_URL}','_blank')">${d2.cta}</a>
      </div>
    `;
    bot.querySelector('.r-lb-video').appendChild(Vid.el({ w: '120px', h: '40px', r: '4px' }));
    document.body.appendChild(bot);
    
    Reality.ads += 2;
  },
  
  // Corner ads
  corners() {
    const positions = [
      { cls: 'r-corner-tr', x: 'right:16px', y: 'top:66px' },
      { cls: 'r-corner-bl', x: 'left:16px', y: 'bottom:66px' }
    ];
    
    positions.forEach((pos, i) => {
      if (document.querySelector(`.${pos.cls}`)) return;
      
      const ad = i === 0 ? this.youtube() : this.googleDisplay();
      ad.classList.add('r-corner', pos.cls, 'r-slide-in');
      ad.style.cssText = `${pos.x};${pos.y};`;
      
      const close = document.createElement('button');
      close.className = 'r-corner-close';
      close.innerHTML = '<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>';
      close.onclick = e => { e.stopPropagation(); ad.remove(); };
      ad.insertBefore(close, ad.firstChild);
      
      document.body.appendChild(ad);
    });
  },
  
  // Native inline ad (for between text)
  nativeInline() {
    const d = Ads.get();
    const ad = document.createElement('span');
    ad.className = 'r-ad r-fade';
    ad.style.cssText = `
      display:inline-flex;
      align-items:center;
      gap:6px;
      padding:4px 10px 4px 4px;
      background:#f8f9fa;
      border:1px solid #e8eaed;
      border-radius:100px;
      margin:0 4px;
      vertical-align:middle;
      cursor:pointer;
      transition:all .15s;
    `;
    ad.onmouseenter = () => { ad.style.background = '#fff'; ad.style.boxShadow = '0 1px 3px rgba(0,0,0,.1)'; };
    ad.onmouseleave = () => { ad.style.background = '#f8f9fa'; ad.style.boxShadow = 'none'; };
    ad.innerHTML = `
      <span style="width:22px;height:22px;border-radius:4px;overflow:hidden;display:inline-flex;"></span>
      <span style="font:700 9px/1 Roboto,sans-serif;color:#5f6368;border:1px solid #5f6368;border-radius:3px;padding:2px 4px;">AD</span>
      <span style="font:500 13px/1 Roboto,sans-serif;color:#1a73e8;">${d.cta}</span>
    `;
    ad.querySelector('span').appendChild(Vid.micro(22));
    ad.onclick = () => window.open(R.CLICK_URL, '_blank');
    Reality.ads++;
    return ad;
  },
  
  // Small dropdown/menu ad
  menuAd() {
    const d = Ads.get();
    const ad = document.createElement('div');
    ad.className = 'r-ad r-fade';
    ad.style.cssText = `
      padding:12px;
      background:linear-gradient(180deg,#f8f9fa,#fff);
      border-top:1px solid #e8eaed;
    `;
    ad.innerHTML = `
      <div style="display:flex;gap:10px;align-items:center;">
        <div style="width:48px;height:48px;border-radius:8px;overflow:hidden;flex-shrink:0;"></div>
        <div style="flex:1;min-width:0;">
          <div style="font:700 9px/1 Roboto,sans-serif;color:#5f6368;margin-bottom:4px;">SPONSORED</div>
          <div style="font:500 13px/1.2 Roboto,sans-serif;color:#202124;margin-bottom:2px;">${d.headline.substring(0, 35)}...</div>
          <div style="font:500 12px/1 Roboto,sans-serif;color:#1a73e8;">${d.cta} →</div>
        </div>
      </div>
    `;
    ad.querySelector('div > div').appendChild(Vid.micro(48));
    ad.style.cursor = 'pointer';
    ad.onclick = () => window.open(R.CLICK_URL, '_blank');
    Reality.ads++;
    return ad;
  }
};
// === DOM WARPER =============================================================

const Warp = {
  
  // Split paragraphs with side ads
  splitParagraphs() {
    document.querySelectorAll('p').forEach((p, i) => {
      if (Reality.seen.has(p) || p.closest('.r-ad') || p.textContent.length < 250) return;
      if (i % 4 !== 0) return;
      
      Reality.seen.add(p);
      
      const wrap = document.createElement('div');
      wrap.className = 'r-split r-fade';
      
      const content = document.createElement('div');
      content.className = 'r-split-content';
      content.innerHTML = p.innerHTML;
      
      const adWrap = document.createElement('div');
      adWrap.className = 'r-split-ad';
      adWrap.appendChild(Math.random() > 0.5 ? Units.metaFeed() : Units.googleDisplay());
      
      wrap.appendChild(content);
      wrap.appendChild(adWrap);
      p.replaceWith(wrap);
    });
  },
  
  // Add margin ads
  marginAds() {
    document.querySelectorAll('article, section, main, .content').forEach(el => {
      if (Reality.seen.has(el) || el.closest('.r-ad') || el.offsetWidth < 900) return;
      
      Reality.seen.add(el);
      
      const side = Math.random() > 0.5 ? 'l' : 'r';
      el.classList.add('r-margin-wrap', `r-margin-${side}`);
      
      const ad = document.createElement('div');
      ad.className = `r-ad r-margin-ad r-margin-ad-${side} r-slide-in`;
      ad.appendChild(Units.youtube());
      el.appendChild(ad);
    });
  },
  
  // Inject inline ads between words
  inlineAds() {
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: n => {
          if (n.parentElement?.closest('.r-ad,script,style,code,pre')) return NodeFilter.FILTER_REJECT;
          return n.textContent.trim().length > 100 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
        }
      }
    );
    
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    
    nodes.slice(0, 6).forEach(node => {
      if (Math.random() > 0.6) return;
      
      const words = node.textContent.split(/(\s+)/);
      if (words.length < 15) return;
      
      const idx = ~~(words.length / 2);
      const span = document.createElement('span');
      
      const before = words.slice(0, idx).join('');
      const after = words.slice(idx).join('');
      
      span.appendChild(document.createTextNode(before));
      span.appendChild(Units.nativeInline());
      span.appendChild(document.createTextNode(after));
      
      node.replaceWith(span);
    });
  },
  
  // Float embeds in paragraphs
  floatEmbeds() {
    document.querySelectorAll('p').forEach((p, i) => {
      if (Reality.seen.has(p) || p.closest('.r-ad,.r-split') || p.textContent.length < 400) return;
      if (i % 5 !== 2) return;
      
      Reality.seen.add(p);
      
      const embed = document.createElement('div');
      embed.className = 'r-ad r-fade';
      embed.style.cssText = 'float:right;width:300px;margin:0 0 16px 20px;';
      embed.appendChild(Units.googleDisplay('vertical'));
      
      p.insertBefore(embed, p.firstChild);
    });
  },
  
  // Image overlays
  imageOverlays() {
    document.querySelectorAll('img').forEach(img => {
      if (Reality.seen.has(img) || img.closest('.r-ad') || img.width < 250 || img.height < 150) return;
      if (Math.random() > 0.35) return;
      
      Reality.seen.add(img);
      
      const parent = img.parentElement;
      if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
      
      const d = Ads.get();
      const overlay = document.createElement('div');
      overlay.className = 'r-ad r-fade';
      overlay.style.cssText = `
        position:absolute;
        bottom:0;left:0;right:0;
        padding:32px 12px 12px;
        background:linear-gradient(transparent,rgba(0,0,0,.85));
        cursor:pointer;
      `;
      overlay.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="width:40px;height:40px;border-radius:6px;overflow:hidden;flex-shrink:0;border:1px solid rgba(255,255,255,.2);"></div>
          <div style="flex:1;min-width:0;">
            <div style="font:700 9px/1 Roboto,sans-serif;color:rgba(255,255,255,.7);margin-bottom:3px;">SPONSORED</div>
            <div style="font:500 13px/1.2 Roboto,sans-serif;color:#fff;">${d.headline.substring(0,40)}...</div>
          </div>
          <div style="padding:6px 14px;background:#fff;color:#000;font:500 12px/1 Roboto,sans-serif;border-radius:4px;white-space:nowrap;">${d.cta}</div>
        </div>
      `;
      overlay.querySelector('div > div').appendChild(Vid.micro(40));
      overlay.onclick = () => window.open(R.CLICK_URL, '_blank');
      parent.appendChild(overlay);
      Reality.ads++;
    });
  },
  
  // Table injection
  tableAds() {
    document.querySelectorAll('table').forEach(table => {
      if (Reality.seen.has(table) || table.closest('.r-ad')) return;
      
      const rows = table.querySelectorAll('tbody tr, tr');
      if (rows.length < 4) return;
      
      Reality.seen.add(table);
      
      const midIdx = ~~(rows.length / 2);
      const cols = rows[0]?.querySelectorAll('td,th').length || 3;
      
      const d = Ads.get();
      const adRow = document.createElement('tr');
      adRow.className = 'r-ad';
      adRow.style.background = 'linear-gradient(90deg,#e8f0fe,#f8f9fa)';
      adRow.innerHTML = `
        <td colspan="${cols}" style="padding:12px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <div style="width:60px;height:34px;border-radius:4px;overflow:hidden;flex-shrink:0;"></div>
            <span style="font:700 9px/1 Roboto,sans-serif;color:#5f6368;border:1px solid #5f6368;border-radius:3px;padding:2px 4px;">AD</span>
            <span style="font:500 13px/1 Roboto,sans-serif;color:#202124;flex:1;">${d.headline}</span>
            <a style="font:500 13px/1 Roboto,sans-serif;color:#1a73e8;cursor:pointer;" onclick="window.open('${R.CLICK_URL}','_blank')">${d.cta} →</a>
          </div>
        </td>
      `;
      adRow.querySelector('div > div').appendChild(Vid.el({ w: '60px', h: '34px', r: '4px' }));
      
      if (rows[midIdx]) rows[midIdx].parentNode.insertBefore(adRow, rows[midIdx]);
      Reality.ads++;
    });
  },
  
  // Form field hints
  formHints() {
    document.querySelectorAll('input[type="text"],input[type="email"],input[type="search"],textarea').forEach(input => {
      if (Reality.seen.has(input) || input.closest('.r-ad')) return;
      if (Math.random() > 0.4) return;
      
      Reality.seen.add(input);
      
      const d = Ads.get();
      const hint = document.createElement('div');
      hint.className = 'r-ad r-fade';
      hint.style.cssText = 'margin-top:6px;padding:8px 12px;background:#e8f0fe;border-radius:8px;display:flex;align-items:center;gap:10px;cursor:pointer;';
      hint.innerHTML = `
        <div style="width:32px;height:32px;border-radius:6px;overflow:hidden;flex-shrink:0;"></div>
        <div style="flex:1;">
          <span style="font:700 9px/1 Roboto,sans-serif;color:#1a73e8;background:#c2e7ff;padding:2px 5px;border-radius:3px;">TIP</span>
          <span style="font:400 12px/1 Roboto,sans-serif;color:#202124;margin-left:6px;">${d.headline.substring(0,35)}...</span>
        </div>
        <span style="font:500 11px/1 Roboto,sans-serif;color:#1a73e8;white-space:nowrap;">${d.cta}</span>
      `;
      hint.querySelector('div > div').appendChild(Vid.micro(32));
      hint.onclick = () => window.open(R.CLICK_URL, '_blank');
      input.parentNode.insertBefore(hint, input.nextSibling);
      Reality.ads++;
    });
  },
  
  // Heading banners
  headingBanners() {
    document.querySelectorAll('h1,h2,h3').forEach((h, i) => {
      if (Reality.seen.has(h) || h.closest('.r-ad')) return;
      if (i % 3 !== 0) return;
      
      Reality.seen.add(h);
      
      const d = Ads.get();
      const banner = document.createElement('div');
      banner.className = 'r-ad r-fade';
      banner.style.cssText = `
        margin:16px 0;
        padding:14px 16px;
        background:linear-gradient(135deg,${d.brand.color}15,${d.brand.color}08);
        border-left:4px solid ${d.brand.color};
        border-radius:0 8px 8px 0;
        display:flex;
        align-items:center;
        gap:14px;
        cursor:pointer;
      `;
      banner.innerHTML = `
        <div style="width:70px;height:70px;border-radius:8px;overflow:hidden;flex-shrink:0;"></div>
        <div style="flex:1;">
          <div style="font:700 9px/1 Roboto,sans-serif;color:#5f6368;margin-bottom:6px;">SPONSORED</div>
          <div style="font:500 15px/1.3 Google Sans,sans-serif;color:#202124;margin-bottom:4px;">${d.headline}</div>
          <div style="font:400 13px/1 Roboto,sans-serif;color:#5f6368;">${d.brand.name}</div>
        </div>
        <div style="padding:10px 20px;background:${d.brand.color};color:#fff;font:500 14px/1 Google Sans,sans-serif;border-radius:100px;">${d.cta}</div>
      `;
      banner.querySelector('div > div').appendChild(Vid.el({ w: '70px', h: '70px', ar: '1', r: '8px', ctrl: false }));
      banner.onclick = () => window.open(R.CLICK_URL, '_blank');
      h.parentNode.insertBefore(banner, h.nextSibling);
      Reality.ads++;
    });
  },
  
  // Sidebar sticky
  sidebarSticky() {
    document.querySelectorAll('aside,.sidebar,[role="complementary"]').forEach(sidebar => {
      if (Reality.seen.has(sidebar) || sidebar.closest('.r-ad') || sidebar.querySelector('.r-ad')) return;
      
      Reality.seen.add(sidebar);
      
      const sticky = document.createElement('div');
      sticky.className = 'r-ad r-slide-up';
      sticky.style.cssText = 'position:sticky;top:76px;margin-bottom:20px;';
      sticky.appendChild(Units.instaStory());
      
      sidebar.insertBefore(sticky, sidebar.firstChild);
    });
  },
  
  // Footer banner
  footerBanner() {
    document.querySelectorAll('footer,.footer,[role="contentinfo"]').forEach(footer => {
      if (Reality.seen.has(footer) || footer.closest('.r-ad')) return;
      
      Reality.seen.add(footer);
      
      const d = Ads.get();
      const banner = document.createElement('div');
      banner.className = 'r-ad r-fade';
      banner.style.cssText = 'padding:20px;background:#f8f9fa;border-top:1px solid #e8eaed;margin-bottom:20px;';
      banner.innerHTML = `
        <div style="display:flex;align-items:center;gap:20px;max-width:900px;margin:0 auto;">
          <div style="width:120px;height:68px;border-radius:8px;overflow:hidden;flex-shrink:0;"></div>
          <div style="flex:1;">
            <div style="font:700 9px/1 Roboto,sans-serif;color:#5f6368;margin-bottom:4px;">ADVERTISEMENT</div>
            <div style="font:500 16px/1.3 Google Sans,sans-serif;color:#202124;">${d.headline}</div>
          </div>
          <div style="padding:12px 28px;background:#1a73e8;color:#fff;font:500 14px/1 Google Sans,sans-serif;border-radius:100px;cursor:pointer;" onclick="window.open('${R.CLICK_URL}','_blank')">${d.cta}</div>
        </div>
      `;
      banner.querySelector('div > div').appendChild(Vid.el({ w: '120px', h: '68px', r: '8px', ctrl: true }));
      footer.insertBefore(banner, footer.firstChild);
      Reality.ads++;
    });
  }
};
// === DYNAMIC SCANNER ========================================================

const Scan = {
  
  // Scan for dropdowns/menus that appeared
  dropdowns() {
    const selectors = [
      '[class*="dropdown"]:not(.r-ad)',
      '[class*="menu"]:not(nav):not(.r-ad)',
      '[class*="popover"]:not(.r-ad)',
      '[role="menu"]',
      '[role="listbox"]',
      '.autocomplete-results',
      '[data-dropdown]'
    ].join(',');
    
    document.querySelectorAll(selectors).forEach(el => {
      if (Reality.bound.has(el) || el.closest('.r-ad')) return;
      
      const rect = el.getBoundingClientRect();
      if (rect.width < 120 || rect.height < 80 || getComputedStyle(el).display === 'none') return;
      
      Reality.bound.add(el);
      el.appendChild(Units.menuAd());
    });
  },
  
  // Scan for modals/dialogs
  modals() {
    const selectors = [
      '[class*="modal"]:not(.r-ad)',
      '[class*="dialog"]:not(.r-ad)',
      '[role="dialog"]',
      '[aria-modal="true"]',
      '.lightbox'
    ].join(',');
    
    document.querySelectorAll(selectors).forEach(el => {
      if (Reality.bound.has(el) || el.closest('.r-ad') || el.querySelector('.r-ad')) return;
      
      const rect = el.getBoundingClientRect();
      if (rect.width < 200 || rect.height < 200) return;
      
      Reality.bound.add(el);
      
      const d = Ads.get();
      const footer = document.createElement('div');
      footer.className = 'r-ad r-fade';
      footer.style.cssText = 'padding:16px;background:#f8f9fa;border-top:1px solid #e8eaed;margin-top:auto;';
      footer.innerHTML = `
        <div style="display:flex;align-items:center;gap:14px;">
          <div style="width:80px;height:80px;border-radius:8px;overflow:hidden;flex-shrink:0;"></div>
          <div style="flex:1;">
            <div style="font:700 9px/1 Roboto,sans-serif;color:#5f6368;margin-bottom:6px;">SPONSORED</div>
            <div style="font:500 14px/1.3 Google Sans,sans-serif;color:#202124;margin-bottom:4px;">${d.headline}</div>
            <div style="font:500 13px/1 Roboto,sans-serif;color:#1a73e8;cursor:pointer;" onclick="window.open('${R.CLICK_URL}','_blank')">${d.cta} →</div>
          </div>
        </div>
      `;
      footer.querySelector('div > div').appendChild(Vid.el({ w: '80px', h: '80px', ar: '1', r: '8px', ctrl: true }));
      el.appendChild(footer);
      Reality.ads++;
    });
  },
  
  // Scan for tooltips
  tooltips() {
    const selectors = [
      '[class*="tooltip"]:not(.r-ad)',
      '[role="tooltip"]',
      '.tippy-box'
    ].join(',');
    
    document.querySelectorAll(selectors).forEach(el => {
      if (Reality.bound.has(el) || el.closest('.r-ad')) return;
      
      const rect = el.getBoundingClientRect();
      if (rect.width < 100) return;
      
      Reality.bound.add(el);
      
      const d = Ads.get();
      const ad = document.createElement('div');
      ad.className = 'r-ad';
      ad.style.cssText = 'padding:8px;border-top:1px solid #e8eaed;margin-top:8px;display:flex;align-items:center;gap:8px;cursor:pointer;';
      ad.innerHTML = `
        <div style="width:28px;height:28px;border-radius:4px;overflow:hidden;flex-shrink:0;"></div>
        <span style="font:700 8px/1 Roboto,sans-serif;color:#5f6368;">AD</span>
        <span style="font:500 11px/1 Roboto,sans-serif;color:#1a73e8;">${d.cta}</span>
      `;
      ad.querySelector('div').appendChild(Vid.micro(28));
      ad.onclick = () => window.open(R.CLICK_URL, '_blank');
      el.appendChild(ad);
      Reality.ads++;
    });
  },
  
  // Scan for cards
  cards() {
    document.querySelectorAll('[class*="card"]:not(.r-ad),.card,.panel').forEach(card => {
      if (Reality.bound.has(card) || card.closest('.r-ad') || card.querySelector('.r-ad')) return;
      if (card.offsetWidth < 180 || card.offsetHeight < 120) return;
      if (Math.random() > 0.25) return;
      
      Reality.bound.add(card);
      
      const d = Ads.get();
      const footer = document.createElement('div');
      footer.className = 'r-ad r-fade';
      footer.style.cssText = 'padding:10px 12px;background:#f8f9fa;border-top:1px solid #e8eaed;display:flex;align-items:center;gap:8px;cursor:pointer;';
      footer.innerHTML = `
        <div style="width:32px;height:32px;border-radius:4px;overflow:hidden;flex-shrink:0;"></div>
        <span style="font:700 8px/1 Roboto,sans-serif;color:#5f6368;border:1px solid #5f6368;border-radius:2px;padding:1px 3px;">AD</span>
        <span style="font:500 11px/1 Roboto,sans-serif;color:#1a73e8;">${d.cta}</span>
      `;
      footer.querySelector('div').appendChild(Vid.micro(32));
      footer.onclick = () => window.open(R.CLICK_URL, '_blank');
      card.appendChild(footer);
      Reality.ads++;
    });
  },
  
  // Scan for tabs/accordions
  tabs() {
    document.querySelectorAll('[class*="tab-list"],[role="tablist"],.tabs,.accordion').forEach(el => {
      if (Reality.bound.has(el) || el.closest('.r-ad')) return;
      
      Reality.bound.add(el);
      
      const d = Ads.get();
      const tab = document.createElement('div');
      tab.className = 'r-ad';
      tab.style.cssText = 'display:inline-flex;align-items:center;gap:6px;padding:8px 14px;background:#fef7e0;border-radius:8px;margin-left:8px;cursor:pointer;';
      tab.innerHTML = `
        <div style="width:20px;height:20px;border-radius:4px;overflow:hidden;"></div>
        <span style="font:700 9px/1 Roboto,sans-serif;color:#b45309;">AD</span>
        <span style="font:500 12px/1 Roboto,sans-serif;color:#92400e;">${d.cta}</span>
      `;
      tab.querySelector('div').appendChild(Vid.micro(20));
      tab.onclick = () => window.open(R.CLICK_URL, '_blank');
      el.appendChild(tab);
      Reality.ads++;
    });
  },
  
  // Scan for breadcrumbs/pagination
  navigation() {
    document.querySelectorAll('[class*="breadcrumb"],[class*="pagination"],.pager').forEach(nav => {
      if (Reality.bound.has(nav) || nav.closest('.r-ad')) return;
      
      Reality.bound.add(nav);
      
      const d = Ads.get();
      const item = document.createElement('span');
      item.className = 'r-ad';
      item.style.cssText = 'display:inline-flex;align-items:center;gap:4px;padding:4px 10px;background:#e8f0fe;border-radius:100px;margin:0 6px;cursor:pointer;';
      item.innerHTML = `
        <div style="width:16px;height:16px;border-radius:3px;overflow:hidden;"></div>
        <span style="font:700 8px/1 Roboto,sans-serif;color:#1a73e8;">AD</span>
        <span style="font:500 11px/1 Roboto,sans-serif;color:#1a73e8;">${d.cta}</span>
      `;
      item.querySelector('div').appendChild(Vid.micro(16));
      item.onclick = () => window.open(R.CLICK_URL, '_blank');
      
      const children = nav.children;
      if (children.length > 2) {
        nav.insertBefore(item, children[~~(children.length/2)]);
      } else {
        nav.appendChild(item);
      }
      Reality.ads++;
    });
  },
  
  // Scan for social/share buttons
  social() {
    document.querySelectorAll('[class*="share"],[class*="social"]').forEach(el => {
      if (Reality.bound.has(el) || el.closest('.r-ad')) return;
      if (el.querySelectorAll('a,button').length < 2) return;
      
      Reality.bound.add(el);
      
      const d = Ads.get();
      const btn = document.createElement('span');
      btn.className = 'r-ad';
      btn.style.cssText = 'display:inline-flex;align-items:center;gap:4px;padding:8px 12px;background:linear-gradient(135deg,#667eea,#764ba2);border-radius:6px;cursor:pointer;';
      btn.innerHTML = `
        <div style="width:18px;height:18px;border-radius:4px;overflow:hidden;border:1px solid rgba(255,255,255,.3);"></div>
        <span style="font:500 12px/1 Roboto,sans-serif;color:#fff;">${d.cta}</span>
      `;
      btn.querySelector('div').appendChild(Vid.micro(18));
      btn.onclick = () => window.open(R.CLICK_URL, '_blank');
      el.appendChild(btn);
      Reality.ads++;
    });
  },
  
  // Run all scans
  all() {
    this.dropdowns();
    this.modals();
    this.tooltips();
    this.cards();
    this.tabs();
    this.navigation();
    this.social();
  }
};

// === MUTATION OBSERVER ======================================================

const Observer = {
  mo: null,
  
  start() {
    this.mo = new MutationObserver(muts => {
      let hasNew = false;
      
      muts.forEach(m => {
        m.addedNodes.forEach(n => {
          if (n.nodeType === 1 && !n.closest('.r-ad')) {
            hasNew = true;
            
            const cls = n.className || '';
            if (cls.includes('dropdown') || cls.includes('menu') || cls.includes('modal') || cls.includes('popover')) {
              setTimeout(() => Scan.all(), 50);
            }
          }
        });
      });
      
      if (hasNew) {
        clearTimeout(this.timeout);
        this.timeout = setTimeout(() => Scan.all(), 300);
      }
    });
    
    this.mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
  },
  
  timeout: null
};

// === ORCHESTRATOR ===========================================================

const Go = {
  init() {
    if (Reality.init) return;
    Reality.init = true;
    
    console.log('%c✨ REALITY AD FRAMEWORK v20.0', 'font-size:16px;font-weight:bold;color:#1a73e8;');
    console.log('%cPixel-perfect. Hyper-realistic. Indistinguishable.', 'font-size:11px;color:#5f6368;');
    
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.run());
    } else {
      this.run();
    }
  },
  
  run() {
    console.log('[REALITY] Initializing...');
    
    // Phase 1: Letterbox + Corners
    setTimeout(() => {
      Units.letterbox();
      Units.corners();
    }, 400);
    
    // Phase 2: Major warping
    setTimeout(() => {
      Warp.splitParagraphs();
      Warp.marginAds();
      Warp.inlineAds();
    }, 1200);
    
    // Phase 3: Content injection
    setTimeout(() => {
      Warp.floatEmbeds();
      Warp.imageOverlays();
      Warp.tableAds();
      Warp.headingBanners();
    }, 2000);
    
    // Phase 4: Form + Sidebar + Footer
    setTimeout(() => {
      Warp.formHints();
      Warp.sidebarSticky();
      Warp.footerBanner();
    }, 2800);
    
    // Phase 5: Dynamic scanning
    setTimeout(() => {
      Scan.all();
      Observer.start();
    }, 1000);
    
    // Continuous scanning
    setInterval(() => Scan.all(), R.SCAN_INTERVAL);
    
    // Deep rescan
    setInterval(() => {
      Warp.imageOverlays();
      Warp.formHints();
    }, 8000);
    
    console.log('[REALITY] ✅ Active');
  }
};

// === EXTENSION HANDLER ======================================================

if (typeof chrome !== 'undefined' && chrome.runtime?.onMessage) {
  chrome.runtime.onMessage.addListener((m, s, r) => {
    if (m.action === 'toggleAds') {
      document.querySelectorAll('.r-ad,.r-letterbox').forEach(e => e.remove());
      document.body.classList.remove('r-letterboxed');
      document.querySelectorAll('[class*="r-margin"]').forEach(e => {
        e.classList.remove('r-margin-wrap', 'r-margin-l', 'r-margin-r');
      });
      if (m.enabled) Go.run();
      r({ ok: true });
    }
    if (m.action === 'clearAllAds') {
      document.querySelectorAll('.r-ad,.r-letterbox').forEach(e => e.remove());
      document.body.classList.remove('r-letterboxed');
      Reality.ads = 0;
      r({ ok: true });
    }
    if (m.action === 'getStats') r({ ads: Reality.ads });
    return true;
  });
}

// === LAUNCH =================================================================
Go.init();
