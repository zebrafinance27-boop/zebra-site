/* Zebra cookie notice — shared by the Astro site (Base.astro) and /check/.
   - Shows an informational banner (one "got it" button) until the visitor dismisses it.
   - Meta Pixel and measurement run for every visitor; the banner and /privacy/ say so.
   The text is a reasonable default; have the exact legal wording checked by a qualified advisor. */
(function () {
  "use strict";
  if (window.zbConsent) return;

  var KEY = "zebra_cookie_notice_v2";
  var PIXEL_ID = "3921297834677512";

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, v); localStorage.removeItem("zebra_cookie_consent"); } catch (e) {} }

  function loadPixel() {
    if (window.fbq) return;
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
  }

  var api = {
    get: read,
    granted: function () { return true; },  // measurement runs for every visitor
    pixelId: PIXEL_ID,
    loadPixel: loadPixel,
    onGrant: function (fn) { fn(); },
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
    ".zbc button{font:inherit;font-weight:700;font-size:.95rem;cursor:pointer;border-radius:12px;padding:11px 26px;transition:transform .15s,background .18s,border-color .18s}" +
    ".zbc-yes{background:#437d20;color:#fff;border:1.6px solid #437d20}" +
    ".zbc-yes:hover{background:#2f5a13;border-color:#2f5a13;transform:translateY(-1px)}" +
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
          '<p id="zbcText">אנחנו משתמשים בעוגיות כדי שהאתר יעבוד, וגם בעוגיות מדידה ופרסום של צדדים שלישיים (כמו Meta Pixel) ' +
          'כדי להבין איך משתמשים באתר ולשפר את הפרסום. ' +
          '<a href="/privacy/">פרטים נוספים במדיניות הפרטיות</a></p>' +
          '<div class="zbc-actions">' +
            '<button type="button" class="zbc-yes" data-zbc="ok">הבנתי</button>' +
          "</div>" +
        "</div>" +
      "</div>";
    el.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-zbc]");
      if (b) { write("seen"); hide(); }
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

  function init() { if (read() !== "seen") show(); }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
