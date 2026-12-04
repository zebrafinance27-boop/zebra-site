/* Zebra cookie consent — shared by the Astro site (Base.astro) and /check/.
   - Shows a banner until the visitor chooses "accept" or "necessary only".
   - Meta Pixel (and anything registered with zbConsent.onGrant) runs ONLY after "accept".
   - "necessary only" removes Meta's _fbp / _fbc cookies and nothing is loaded.
   - Any element with [data-cookie-settings] reopens the banner so the choice can be changed.
   Leads still reach Meta server-side (CAPI) under the lead form's own consent text — not through cookies.
   The text is a reasonable default; have the exact legal wording checked by a qualified advisor. */
(function () {
  "use strict";
  if (window.zbConsent) return;

  var KEY = "zebra_cookie_consent_v3"; // v3: every visitor chooses again (accept / necessary only)
  var PIXEL_ID = "3921297834677512";
  var waiting = [];

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function write(v) {
    try {
      localStorage.setItem(KEY, v);
      ["zebra_cookie_consent", "zebra_cookie_consent_v2", "zebra_cookie_notice_v2"].forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
  }

  function loadPixel() {
    if (window.fbq) return;
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
  }

  function clearTrackingCookies() {
    var host = location.hostname.replace(/^www\./, "");
    ["_fbp", "_fbc"].forEach(function (n) {
      ["", "; domain=" + host, "; domain=." + host].forEach(function (d) {
        document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d;
      });
    });
  }

  function runGranted() {
    var list = waiting; waiting = [];
    list.forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } });
  }

  var api = {
    get: read,                                   // "granted" | "denied" | null
    granted: function () { return read() === "granted"; },
    pixelId: PIXEL_ID,
    loadPixel: loadPixel,
    // run fn now if the visitor already agreed, otherwise once they click "accept"
    onGrant: function (fn) { if (api.granted()) fn(); else waiting.push(fn); },
    open: function () { show(); },
  };
  window.zbConsent = api;

  /* ---------------- banner ---------------- */
  var css =
    ".zbc{position:fixed;inset:auto 0 0 0;z-index:2147483000;display:flex;justify-content:center;padding:0 14px 16px;pointer-events:none;font-family:inherit}" +
    ".zbc[hidden]{display:none}" +
    ".zbc-card{pointer-events:auto;direction:rtl;text-align:right;width:min(580px,100%);background:#fff;color:#14181b;border:1px solid #e8e7df;border-top:4px solid #5fa833;border-radius:20px;box-shadow:0 24px 60px -24px rgba(20,24,27,.45);padding:20px 22px;display:flex;gap:16px;align-items:flex-start;transform:translateY(24px);opacity:0;transition:transform .42s cubic-bezier(.16,1,.3,1),opacity .42s}" +
    ".zbc.show .zbc-card{transform:none;opacity:1}" +
    ".zbc-ico{flex:none;width:52px;height:52px;border-radius:14px;background:#eef4e7;display:grid;place-items:center;font-size:26px}" +
    ".zbc h2{font-size:1.1rem;font-weight:800;margin:0 0 4px;line-height:1.3;color:#14181b}" +
    ".zbc p{font-size:.92rem;color:#5c6660;line-height:1.55;margin:0}" +
    ".zbc a{color:#2f5a13;font-weight:600;text-decoration:underline}" +
    ".zbc-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}" +
    ".zbc button{font:inherit;font-weight:700;font-size:.95rem;cursor:pointer;border-radius:12px;padding:11px 22px;transition:transform .15s,background .18s,border-color .18s}" +
    ".zbc-yes{background:#437d20;color:#fff;border:1.6px solid #437d20;padding-inline:30px!important}" +
    ".zbc-yes:hover{background:#2f5a13;border-color:#2f5a13;transform:translateY(-1px)}" +
    ".zbc-no{background:#fff;color:#2f5a13;border:1.6px solid #cfd8c6}" +
    ".zbc-no:hover{border-color:#5fa833;background:#f6faf1}" +
    ".zbc button:focus-visible{outline:3px solid #14181b;outline-offset:2px}" +
    "@media (max-width:520px){.zbc-card{flex-direction:column;gap:10px;padding:18px}.zbc-ico{display:none}.zbc-actions button{flex:1}}" +
    "@media (prefers-reduced-motion:reduce){.zbc-card{transition:opacity .2s;transform:none}}" +
    "html.a11y-contrast .zbc-card{background:#111!important;color:#fff!important}html.a11y-contrast .zbc p,html.a11y-contrast .zbc h2{color:#fff!important}";

  var el = null;

  function build() {
    if (el) return el;
    var st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);

    el = document.createElement("div");
    el.className = "zbc";
    el.hidden = true;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-labelledby", "zbcTitle");
    el.setAttribute("aria-describedby", "zbcText");
    el.innerHTML =
      '<div class="zbc-card">' +
        '<div class="zbc-ico" aria-hidden="true">🍪</div>' +
        "<div>" +
          '<h2 id="zbcTitle">האתר משתמש בעוגיות</h2>' +
          '<p id="zbcText">אנחנו משתמשים בעוגיות הכרחיות כדי שהאתר יעבוד, ובאישורך גם בעוגיות מדידה ופרסום (כמו Meta Pixel) ' +
          'שעוזרות לנו לשפר את האתר ולהציג פרסום רלוונטי. אפשר לשנות את הבחירה בכל עת דרך "הגדרות עוגיות" בתחתית העמוד. ' +
          '<a href="/privacy/">למדיניות הפרטיות</a></p>' +
          '<div class="zbc-actions">' +
            '<button type="button" class="zbc-yes" data-zbc="granted">אישור</button>' +
            '<button type="button" class="zbc-no" data-zbc="denied">רק הכרחיות</button>' +
          "</div>" +
        "</div>" +
      "</div>";
    el.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-zbc]");
      if (b) choose(b.getAttribute("data-zbc"));
    });
    document.body.appendChild(el);
    return el;
  }

  function show() {
    build();
    el.hidden = false;
    void el.offsetWidth;            // commit the start state so the slide-in transition runs
    el.classList.add("show");
  }

  function hide() {
    if (!el) return;
    el.classList.remove("show");
    setTimeout(function () { el.hidden = true; }, 380);
  }

  function choose(v) {
    write(v);
    hide();
    if (v === "granted") runGranted();
    else {
      clearTrackingCookies();
      if (window.fbq) location.reload(); // pixel was running this page view — reload so it stops
    }
  }

  function init() {
    document.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest("[data-cookie-settings]");
      if (t) { e.preventDefault(); show(); }
    });
    var s = read();
    if (s === "denied") clearTrackingCookies();
    if (s !== "granted" && s !== "denied") show();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
