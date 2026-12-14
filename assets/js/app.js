/* =====================================================================
   مسار أكتيف — منطق المتجر (مشروع أكاديمي افتراضي)
   البيانات: assets/data/products.js · الإعدادات: assets/data/config.js
   الدفع والشحن: assets/js/commerce.js
   ===================================================================== */
(function () {
  "use strict";
  const D = window.MASAR_DATA, CFG = window.MASAR_CONFIG, COM = window.MASAR_COMMERCE;
  const COLORS = D.colors, CATS = D.categories, PRODUCTS = D.products;

  // ===== أدوات =====
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => `<span class="num">${Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 })}</span> ر.س`;
  const byId = (id) => PRODUCTS.find((p) => p.id === id);
  const catName = (id) => (CATS.find((c) => c.id === id) || {}).name || "";
  const params = () => new URLSearchParams(window.__Q || location.search);
  const norm = (s) => String(s).toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[ً-ْ]/g, "");

  // ===== الصور =====
  const imgPath = (p, color, role) => (role.includes("/") ? role : `assets/img/products/${p.id}/${p.id}-${color}-${role}.webp`);
  const variant = (p, color) => p.variants.find((v) => v.color === color) || p.variants[0];
  /** صور اللون المختار، وإذا ما لها صور: صور أول لون متوفر */
  function galleryOf(p, color) {
    const v = variant(p, color);
    if (v.images.length) return { list: v.images.map((r) => imgPath(p, v.color, r)), own: true, color: v.color };
    const f = p.variants.find((x) => x.images.length);
    return f ? { list: f.images.map((r) => imgPath(p, f.color, r)), own: false, color: f.color } : { list: [], own: false, color: null };
  }
  const hasImg = (p) => p.variants.some((v) => v.images.length);
  const sizesOf = (p) => (p.sizes === "apparel" ? D.apparelSizes : ["مقاس واحد"]);

  // ===== رسومات الهوية =====
  const MOTIF = (m = "#F5F0E8", a = "#B0694C") => `<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M45 140 L80 90 L105 120 L130 90 L165 140" stroke="${m}" stroke-width="13"/><path d="M45 165 L165 165" stroke="${a}" stroke-width="8" stroke-dasharray="14 12"/></g><path d="M105 42 l14 14 -14 14 -14 -14z" fill="${a}"/>`;
  const MARK = (bg = "#211D1A", m = "#F5F0E8", a = "#B0694C") => `<svg viewBox="0 0 210 210" aria-hidden="true"><rect x="5" y="5" width="200" height="200" rx="46" fill="${bg}"/>${MOTIF(m, a)}</svg>`;
  /** بطاقة الهوية للمنتج اللي صوره قيد الإنتاج */
  const brandTile = (p, color) => {
    const c = COLORS[color || p.variants[0].color].hex;
    const dark = ["majaheem", "humr", "sufr", "brown"].includes(color || p.variants[0].color);
    return `<div class="brand-tile" style="background:${c};color:${dark ? "#F5F0E8" : "#211D1A"}"><div class="bt-mark">${MARK(dark ? "#F5F0E8" : "#211D1A", dark ? "#211D1A" : "#F5F0E8")}</div><b>${esc(p.name)}</b><small>الصورة قيد الإنتاج</small></div>`;
  };
  const img = (src, alt, cls = "", eager = false) => `<img src="${src}" alt="${esc(alt)}" class="${cls}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  const ICON = {
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.5 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.5 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>'
  };

  // ===== التخزين: السلة والمفضلة =====
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const validItem = (i) => { const p = byId(i.id); return p && p.variants.some((v) => v.sku === i.sku); };
  let cart = store.get("masar_cart_v3", []).filter(validItem);
  let favs = store.get("masar_favs", []).filter(byId);
  const saveCart = () => { store.set("masar_cart_v3", cart); counts(); };
  const saveFavs = () => { store.set("masar_favs", favs); counts(); };
  const isFav = (id) => favs.includes(id);
  function toggleFav(id) {
    favs = isFav(id) ? favs.filter((x) => x !== id) : [...favs, id];
    saveFavs();
    $$(`[data-fav="${id}"]`).forEach((b) => { b.classList.toggle("on", isFav(id)); b.setAttribute("aria-pressed", isFav(id)); });
    toast(isFav(id) ? "أُضيفت إلى المفضلة" : "أُزيلت من المفضلة");
  }
  function addToCart(p, color, size, qty) {
    const v = variant(p, color);
    const ex = cart.find((i) => i.sku === v.sku && i.size === size);
    if (ex) ex.qty = Math.min(10, ex.qty + qty); else cart.push({ id: p.id, sku: v.sku, color: v.color, size, qty });
    saveCart();
  }
  const subtotal = () => cart.reduce((a, i) => a + byId(i.id).price * i.qty, 0);
  function counts() {
    const q = cart.reduce((a, i) => a + i.qty, 0);
    $$("[data-count=cart]").forEach((e) => { e.textContent = q; e.hidden = !q; });
    $$("[data-count=fav]").forEach((e) => { e.textContent = favs.length; e.hidden = !favs.length; });
  }

  // ===== الهيدر والفوتر =====
  const page = document.body.dataset.page;
  function header() {
    const links = [["index.html", "الرئيسية", "home"], ["shop.html", "المتجر", "shop"], ["shop.html?cat=club", "مجموعة النادي", "club"], ["story.html", "قصتنا", "story"], ["guide.html", "المقاسات", "guide"]];
    const cur = page === "shop" && params().get("cat") === "club" ? "club" : page;
    return `<a class="skip" href="#main">تخطَّ إلى المحتوى</a>
    <div class="topbar">شحن مجاني للطلبات فوق <b class="num">${CFG.freeShippingOver}</b> ر.س · خصم <b class="num">5%</b> لأول طلب بالكود <b class="lat">${esc(CFG.firstOrderCode)}</b></div>
    <header class="site-header"><div class="wrap">
      <button class="menu-toggle" id="menuBtn" aria-label="القائمة" aria-expanded="false" aria-controls="nav"><span></span><span></span></button>
      <a class="brand" href="index.html" aria-label="مسار أكتيف، الرئيسية">${MARK()}<span class="word">MASAR</span></a>
      <nav class="nav" id="nav" aria-label="القائمة الرئيسية">${links.map(([h, t, k]) => `<a href="${h}"${k === cur ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
      <div class="actions">
        <a class="icon-btn" href="shop.html?focus=1" aria-label="البحث">${ICON.search}</a>
        <a class="icon-btn" href="favorites.html" aria-label="المفضلة">${ICON.heart}<span class="badge" data-count="fav" hidden></span></a>
        <a class="icon-btn" href="cart.html" aria-label="السلة">${ICON.bag}<span class="badge" data-count="cart" hidden></span></a>
      </div>
    </div></header>`;
  }
  function footer() {
    const contact = [
      CFG.instagram && `<a href="https://instagram.com/${encodeURIComponent(CFG.instagram)}" target="_blank" rel="noopener">إنستغرام <span class="lat">@${esc(CFG.instagram)}</span></a>`,
      CFG.whatsapp && `<a href="https://wa.me/${encodeURIComponent(CFG.whatsapp)}" target="_blank" rel="noopener">واتساب</a>`,
      CFG.email && `<a href="mailto:${esc(CFG.email)}">${esc(CFG.email)}</a>`
    ].filter(Boolean).join("");
    return `<div class="sadu"></div><footer class="site-footer"><div class="wrap">
      <div><a class="brand" href="index.html" style="color:var(--wadh)">${MARK("#F5F0E8", "#211D1A")}<span class="word">MASAR</span></a>
        <p style="margin-top:14px">راحتك تبدأ من مسارك. ملابس وإكسسوارات رياضية نسائية بروح سعودية، ولمسة من جلد الإبل ونقش السدو.</p></div>
      <div><h4>تسوّقي</h4><a href="shop.html">كل المنتجات</a>${CATS.map((c) => `<a href="shop.html?cat=${c.id}">${c.name}</a>`).join("")}</div>
      <div><h4>مسار</h4><a href="story.html">قصتنا</a><a href="guide.html#sizes">دليل المقاسات</a><a href="guide.html#exchange">الاستبدال</a><a href="favorites.html">المفضلة</a>${contact}<p style="margin-top:8px">#راحتك_تبدأ_من_مسارك</p></div>
    </div>
    <div class="copy">© <span class="num">${new Date().getFullYear()}</span> مسار أكتيف</div></footer>
    <div class="toast" id="toast" role="status" aria-live="polite"></div>`;
  }
  function toast(t) { const el = $("#toast"); if (!el) return; el.textContent = t; el.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove("show"), 2200); }

  // ===== بطاقة المنتج =====
  function card(p) {
    const g = galleryOf(p, p.variants[0].color);
    const media = g.list.length ? img(g.list[0], p.name) + (g.list[1] ? img(g.list[1], "", "alt") : "") : brandTile(p);
    return `<article class="card">
      <a class="pic" href="product.html?id=${p.id}" tabindex="-1" aria-hidden="true">${media}</a>
      ${p.tag ? `<span class="tag">${esc(p.tag)}</span>` : ""}
      <button class="fav${isFav(p.id) ? " on" : ""}" data-fav="${p.id}" aria-pressed="${isFav(p.id)}" aria-label="إضافة ${esc(p.name)} للمفضلة">${ICON.heart}</button>
      <div class="body"><span class="line">${catName(p.category)}</span>
        <a class="name" href="product.html?id=${p.id}">${esc(p.name)}</a>
        <span class="price">${money(p.price)}</span>
        <div class="swatches">${p.variants.map((v) => `<span class="sw" title="${COLORS[v.color].name}" style="background:${COLORS[v.color].hex}"></span>`).join("")}</div></div>
    </article>`;
  }
  const grid = (list) => list.map(card).join("");

  // ===== الصفحات =====
  function heroSlides() {
    const box = $("#heroSlides"); if (!box) return;
    const slides = $$(".slide", box), dots = $$(".hdot", box);
    let i = 0, timer = null;
    const show = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => { s.classList.toggle("on", k === i); s.setAttribute("aria-hidden", k !== i); });
      dots.forEach((d, k) => { d.classList.toggle("on", k === i); d.setAttribute("aria-pressed", k === i); });
    };
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = () => { if (!reduce) { clearInterval(timer); timer = setInterval(() => show(i + 1), 5000); } };
    const stop = () => clearInterval(timer);
    box.addEventListener("click", (e) => { const d = e.target.closest("[data-slide]"); if (d) { show(+d.dataset.slide); start(); } });
    box.addEventListener("mouseenter", stop); box.addEventListener("mouseleave", start);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    start();
  }

  function home() {
    heroSlides();
    const f = $("#featured"); if (f) f.innerHTML = grid(PRODUCTS.filter((p) => p.featured && p.category !== "club"));
    const c = $("#clubGrid"); if (c) c.innerHTML = grid(PRODUCTS.filter((p) => p.category === "club" && hasImg(p)).slice(0, 4));
    const cats = $("#cats");
    if (cats) cats.innerHTML = CATS.map((c) => `<a class="cat" href="shop.html?cat=${c.id}">${c.image ? img(c.image, c.name) : ""}<span>${c.name}</span></a>`).join("");
  }

  function shop() {
    const q0 = params();
    const st = { q: q0.get("q") || "", cat: q0.get("cat") || "", color: q0.get("color") || "", sort: q0.get("sort") || "featured" };
    const box = $("#shopControls"), g = $("#shopGrid"), count = $("#resultCount"), title = $("#shopTitle");
    box.innerHTML = `
      <div class="search"><span>${ICON.search}</span><input id="q" type="search" placeholder="ابحثي: جاكيت، حقيبة، شقح…" value="${esc(st.q)}" aria-label="بحث في المنتجات"></div>
      <div class="chips" role="group" aria-label="التصنيف"><button class="chip" data-cat="">الكل</button>${CATS.map((c) => `<button class="chip" data-cat="${c.id}">${c.name}</button>`).join("")}</div>
      <div class="row-ctl">
        <div class="colors" role="group" aria-label="اللون"><span>اللون:</span>${Object.entries(COLORS).map(([k, c]) => `<button class="dot" data-color="${k}" title="${c.name}" aria-label="${c.name}" style="background:${c.hex}"></button>`).join("")}</div>
        <label class="sort">ترتيب: <select id="sort"><option value="featured">المميز</option><option value="new">الأحدث</option><option value="price-asc">السعر: من الأقل</option><option value="price-desc">السعر: من الأعلى</option></select></label>
      </div>`;
    $("#sort").value = st.sort;
    const draw = () => {
      const q = norm(st.q.trim());
      let list = PRODUCTS.filter((p) =>
        (!st.cat || p.category === st.cat) &&
        (!st.color || p.variants.some((v) => v.color === st.color)) &&
        (!q || norm([p.name, p.desc, catName(p.category), ...p.variants.map((v) => COLORS[v.color].name), ...(p.details || [])].join(" ")).includes(q)));
      const s = st.sort;
      if (s === "price-asc") list.sort((a, b) => a.price - b.price);
      else if (s === "price-desc") list.sort((a, b) => b.price - a.price);
      else if (s === "new") list.sort((a, b) => (b.tag === "جديد") - (a.tag === "جديد"));
      else list.sort((a, b) => (b.featured - a.featured) || (hasImg(b) - hasImg(a)));
      g.innerHTML = list.length ? grid(list) : `<div class="empty"><h2>ما لقينا نتائج</h2><p>جرّبي كلمة ثانية أو امسحي التصفية.</p><button class="btn btn-dark" id="reset">مسح التصفية</button></div>`;
      count.textContent = `${list.length} منتج`;
      title.textContent = st.cat ? catName(st.cat) : "المتجر";
      $$("[data-cat]", box).forEach((b) => b.setAttribute("aria-pressed", b.dataset.cat === st.cat));
      $$("[data-color]", box).forEach((b) => b.setAttribute("aria-pressed", b.dataset.color === st.color));
      const u = new URLSearchParams(); Object.entries(st).forEach(([k, v]) => v && !(k === "sort" && v === "featured") && u.set(k, v));
      try { history.replaceState(null, "", location.pathname + (u.toString() ? "?" + u : "") + location.hash); } catch (e) {}
    };
    let t;
    box.addEventListener("input", (e) => { if (e.target.id === "q") { clearTimeout(t); t = setTimeout(() => { st.q = e.target.value; draw(); }, 150); } });
    box.addEventListener("change", (e) => { if (e.target.id === "sort") { st.sort = e.target.value; draw(); } });
    box.addEventListener("click", (e) => {
      const c = e.target.closest("[data-cat]"), k = e.target.closest("[data-color]");
      if (c) { st.cat = c.dataset.cat; draw(); }
      if (k) { st.color = st.color === k.dataset.color ? "" : k.dataset.color; draw(); }
    });
    g.addEventListener("click", (e) => { if (e.target.id === "reset") { Object.assign(st, { q: "", cat: "", color: "" }); $("#q").value = ""; draw(); } });
    draw();
    if (q0.get("focus")) $("#q").focus();
  }

  function product() {
    const q = params(), p = byId(q.get("id"));
    const root = $("#product");
    if (!p) { root.innerHTML = `<div class="empty"><h1>المنتج غير موجود</h1><a class="btn btn-primary" href="shop.html">العودة للمتجر</a></div>`; $("#moreSec")?.remove(); return; }
    document.title = `${p.name} | مسار أكتيف`;
    const sizes = sizesOf(p);
    let color = p.variants.some((v) => v.color === q.get("color")) ? q.get("color") : p.variants[0].color;
    let size = sizes.length === 1 ? sizes[0] : null, qty = 1, shot = 0;
    const draw = () => {
      const g = galleryOf(p, color), v = variant(p, color);
      shot = Math.min(shot, Math.max(0, g.list.length - 1));
      root.innerHTML = `<div class="p-media">
          <div class="gallery">${g.list.length ? img(g.list[shot], `${p.name} — ${COLORS[g.color].name}`, "", true) : brandTile(p, color)}
            ${!g.own && g.list.length ? `<div class="pending">صور لون ${COLORS[color].name} قيد الإنتاج · المعروض: ${COLORS[g.color].name}</div>` : ""}</div>
          ${g.list.length > 1 ? `<div class="thumbs">${g.list.map((s, n) => `<button class="thumb${n === shot ? " on" : ""}" data-shot="${n}" aria-label="صورة ${n + 1}">${img(s, "")}</button>`).join("")}</div>` : ""}
          ${p.colorways ? `<figure class="colors-strip">${img(p.colorways, `ألوان ${p.name}`)}<figcaption>الألوان المقترحة للقطعة</figcaption></figure>` : ""}
        </div>
        <div class="p-info">
          <div class="breadcrumb"><a href="shop.html">المتجر</a> / <a href="shop.html?cat=${p.category}">${catName(p.category)}</a></div>
          <h1>${esc(p.name)}</h1>
          <div class="price">${money(p.price)}</div>
          <p class="desc">${esc(p.desc)}</p>
          <div class="opt-label">اللون: <b>${COLORS[color].name}</b> <span class="lat sku">${v.sku}</span></div>
          <div class="opts">${p.variants.map((x) => `<button class="opt color" aria-pressed="${x.color === color}" data-c="${x.color}"><i style="background:${COLORS[x.color].hex}"></i>${COLORS[x.color].name}</button>`).join("")}</div>
          <div class="opt-label">المقاس ${p.sizes === "apparel" ? '<a href="guide.html#sizes">دليل المقاسات</a>' : ""}</div>
          <div class="opts">${sizes.map((s) => `<button class="opt${p.sizes === "apparel" ? " lat" : ""}" aria-pressed="${s === size}" data-s="${s}">${s}</button>`).join("")}</div>
          <div class="buy">
            <div class="qty"><button id="qm" aria-label="إنقاص">−</button><span class="num" id="qv">${qty}</span><button id="qp" aria-label="زيادة">+</button></div>
            <button class="btn btn-primary" id="add" ${size ? "" : "disabled"}>${size ? "أضيفي إلى السلة" : "اختاري المقاس أولًا"}</button>
            <button class="fav big${isFav(p.id) ? " on" : ""}" data-fav="${p.id}" aria-pressed="${isFav(p.id)}" aria-label="المفضلة">${ICON.heart}</button>
          </div>
          <details open><summary>المميزات</summary><ul>${(p.details || []).map((d) => `<li>${esc(d)}</li>`).join("")}</ul></details>
          <details><summary>التوصيل والاستبدال</summary><p>توصيل داخل ${CFG.cities.join(" و")}، وشحن مجاني فوق <span class="num">${CFG.freeShippingOver}</span> ر.س. استبدال خلال <span class="num">${CFG.exchangeDays}</span> يومًا وفق الشروط.</p></details>
        </div>`;
    };
    root.addEventListener("click", (e) => {
      const c = e.target.closest("[data-c]"), s = e.target.closest("[data-s]"), th = e.target.closest("[data-shot]");
      if (th) { shot = +th.dataset.shot; draw(); }
      else if (c) { color = c.dataset.c; shot = 0; draw(); try { history.replaceState(null, "", `?id=${p.id}&color=${color}`); } catch (er) {} }
      else if (s) { size = s.dataset.s; draw(); }
      else if (e.target.closest("#qm")) { qty = Math.max(1, qty - 1); $("#qv").textContent = qty; }
      else if (e.target.closest("#qp")) { qty = Math.min(10, qty + 1); $("#qv").textContent = qty; }
      else if (e.target.closest("#add") && size) { addToCart(p, color, size, qty); toast(`أُضيف ${p.name} (${COLORS[color].name}) إلى السلة`); }
    });
    draw();
    // سحب الصور بالإصبع (جوال)
    let tx = null, ty = null;
    root.addEventListener("touchstart", (e) => { if (e.target.closest(".gallery")) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; } }, { passive: true });
    root.addEventListener("touchend", (e) => {
      if (tx === null) return;
      const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
      const n = galleryOf(p, color).list.length;
      if (n > 1 && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { shot = (shot + (dx < 0 ? 1 : -1) + n) % n; draw(); }
    }, { passive: true });
    // شريط السلة المثبّت (جوال)
    const sb = $("#stickyBuy");
    if (sb && "IntersectionObserver" in window) {
      $("#sbName").textContent = p.name; $("#sbPrice").innerHTML = money(p.price);
      const io = new IntersectionObserver((en) => { const vis = en.some((x) => x.isIntersecting); sb.hidden = vis || window.innerWidth > 860; });
      const sbLabel = () => { $("#sbAdd").textContent = size ? "أضيفي إلى السلة" : "اختاري المقاس"; };
      const watch = () => { io.disconnect(); const b = $(".p-info .buy"); if (b) io.observe(b); sbLabel(); };
      watch(); root.addEventListener("click", () => setTimeout(watch, 0));
      $("#sbAdd").addEventListener("click", () => {
        if (size) { addToCart(p, color, size, qty); toast(`أُضيف ${p.name} (${COLORS[color].name}) إلى السلة`); }
        else { $("[data-s]")?.parentElement.scrollIntoView({ behavior: "smooth", block: "center" }); toast("اختاري المقاس أولًا"); }
      });
    }
    // كمّلي الإطلالة
    const LOOK = { tops: ["wide", "jacket", "cap"], bottoms: ["tee", "jacket", "cap"], outerwear: ["tee", "wide", "cap"], accessories: ["tee", "wide", "jacket"], club: ["jacket", "wide", "tennis-cap"] };
    const lookIds = (LOOK[p.category] || []).filter((id) => id !== p.id && byId(id));
    if (lookIds.length && $("#look")) { $("#look").innerHTML = grid(lookIds.map(byId)); $("#lookSec").hidden = false; }
    const more = $("#more");
    if (more) more.innerHTML = grid([...PRODUCTS.filter((x) => x.id !== p.id && x.category === p.category), ...PRODUCTS.filter((x) => x.id !== p.id && x.category !== p.category && x.featured)].filter((x) => !lookIds.includes(x.id)).slice(0, 4));
  }

  function favorites() {
    const g = $("#favGrid");
    const draw = () => { const list = favs.map(byId).filter(Boolean); g.innerHTML = list.length ? grid(list) : `<div class="empty"><h2>مفضلتك فاضية</h2><p>اضغطي على القلب في أي منتج عشان تحفظينه هنا.</p><a class="btn btn-primary" href="shop.html">تصفّحي المتجر</a></div>`; };
    document.addEventListener("click", (e) => { if (e.target.closest("[data-fav]")) setTimeout(draw, 0); });
    draw();
  }

  function cartPage() {
    const root = $("#cartRoot");
    let code = store.get("masar_code", ""), step = "cart", lastOrder = null;
    const totals = () => {
      const sub = subtotal(), disc = code === CFG.firstOrderCode ? Math.round(sub * CFG.firstOrderRate * 100) / 100 : 0;
      const ship = sub - disc >= CFG.freeShippingOver ? 0 : CFG.shippingFee;
      return { sub, disc, ship, total: sub - disc + ship };
    };
    const summary = (t) => `<div class="row"><span>المجموع</span><span>${money(t.sub)}</span></div>
      ${t.disc ? `<div class="row"><span>خصم أول طلب</span><span>− ${money(t.disc)}</span></div>` : ""}
      <div class="row"><span>الشحن</span><span>${t.ship ? money(t.ship) : "مجاني"}</span></div>
      ${t.ship ? `<div class="hint">أضيفي ${money(CFG.freeShippingOver - (t.sub - t.disc))} وصار الشحن مجاني</div>` : ""}
      <div class="row total"><span>الإجمالي</span><span>${money(t.total)}</span></div>`;
    const draw = () => {
      if (step === "done") {
        const o = lastOrder;
        root.innerHTML = `<div class="done"><div class="done-mark">${MARK()}</div><h1>شكرًا لك!</h1>
          <p>تم تسجيل طلبك رقم <b class="lat">${o.id}</b></p>
          <div class="summary" style="text-align:right;max-width:460px;margin:18px auto">${o.items.map((i) => `<div class="row"><span>${esc(byId(i.productId).name)} · ${COLORS[i.color].name} · ${esc(i.size)} × <span class="num">${i.qty}</span></span><span>${money(i.lineTotal)}</span></div>`).join("")}
          ${o.discount ? `<div class="row"><span>خصم أول طلب</span><span>− ${money(o.discount)}</span></div>` : ""}<div class="row"><span>الشحن</span><span>${o.shipping ? money(o.shipping) : "مجاني"}</span></div><div class="row"><span>طريقة الدفع</span><span>${esc(o.paymentMethod)}</span></div><div class="row total"><span>الإجمالي</span><span>${money(o.total)}</span></div></div>
          <p class="muted">شكرًا لتسوّقك من مسار أكتيف.</p>
          <a class="btn btn-primary" href="shop.html">العودة للمتجر</a></div>`;
        return;
      }
      if (!cart.length) { root.innerHTML = `<div class="empty"><h1>سلتك فاضية</h1><p>ابدئي من المتجر واختاري قطعتك الأولى.</p><a class="btn btn-primary" href="shop.html">تسوّقي الآن</a></div>`; return; }
      const t = totals();
      root.innerHTML = `<ol class="co-steps"><li class="${step === "cart" ? "on" : "ok"}">السلة</li><li class="${step === "checkout" ? "on" : ""}">التوصيل والدفع</li><li>التأكيد</li></ol>
      <div class="cart"><div>
        <h1>${step === "cart" ? "السلة" : "التوصيل والدفع"}</h1>
        ${step === "cart" ? cart.map((i, k) => { const p = byId(i.id), g = galleryOf(p, i.color); return `<div class="cart-item">
            <a class="thumb" href="product.html?id=${p.id}&color=${i.color}">${g.list.length ? img(g.list[0], p.name) : brandTile(p, i.color)}</a>
            <div><a href="product.html?id=${p.id}&color=${i.color}"><b>${esc(p.name)}</b></a><div class="meta">${COLORS[i.color].name} · ${esc(i.size)} · <span class="lat">${i.sku}</span></div>
            <div class="qty sm"><button data-dec="${k}" aria-label="إنقاص">−</button><span class="num">${i.qty}</span><button data-inc="${k}" aria-label="زيادة">+</button></div></div>
            <div class="end"><b>${money(p.price * i.qty)}</b><button class="link-btn" data-rm="${k}">حذف</button></div></div>`; }).join("")
        : `<form id="checkout" novalidate>
            <div class="field"><label for="fn">الاسم</label><input id="fn" required autocomplete="name"></div>
            <div class="field"><label for="ph">رقم الجوال</label><input id="ph" required inputmode="tel" autocomplete="tel" class="lat" placeholder="05XXXXXXXX" dir="ltr"></div>
            <div class="field"><label for="ct">المدينة</label><select id="ct">${CFG.cities.map((c) => `<option>${c}</option>`).join("")}</select></div>
            <div class="field"><label for="ad">العنوان</label><textarea id="ad" rows="2" required autocomplete="street-address"></textarea></div>
            <fieldset class="pay"><legend>طريقة الدفع</legend>${CFG.paymentMethods.map((m, n) => `<label><input type="radio" name="pm" value="${esc(m)}" ${n ? "" : "checked"}> ${esc(m)}</label>`).join("")}</fieldset>
            <div class="msg err" id="formMsg" role="alert"></div>
            <div class="buy"><button type="button" class="btn btn-ghost" id="back">رجوع للسلة</button><button class="btn btn-primary">تأكيد الطلب</button></div>
          </form>`}
      </div>
      <aside class="summary" aria-label="ملخص الطلب"><h2>ملخص الطلب</h2>${summary(t)}
        ${step === "cart" ? `<div class="field"><label for="code">كود الخصم</label><div class="inline"><input id="code" class="lat" value="${esc(code)}" placeholder="MASAR5" autocomplete="off"><button class="btn btn-dark" id="apply">تطبيق</button></div><div class="msg" id="codeMsg"></div></div>
        <button class="btn btn-primary wide" id="toCheckout">متابعة الشراء</button>` : ""}</aside></div>`;
    };
    root.addEventListener("click", (e) => {
      const t = e.target.closest("button"); if (!t) return;
      if (t.dataset.inc) { const i = cart[+t.dataset.inc]; i.qty = Math.min(10, i.qty + 1); saveCart(); draw(); }
      else if (t.dataset.dec) { const i = cart[+t.dataset.dec]; i.qty = Math.max(1, i.qty - 1); saveCart(); draw(); }
      else if (t.dataset.rm) { cart.splice(+t.dataset.rm, 1); saveCart(); draw(); }
      else if (t.id === "toCheckout") { step = "checkout"; draw(); scrollTo(0, 0); }
      else if (t.id === "back") { step = "cart"; draw(); }
      else if (t.id === "apply") {
        const v = $("#code").value.trim().toUpperCase();
        if (v === CFG.firstOrderCode) { code = v; store.set("masar_code", v); draw(); const m = $("#codeMsg"); m.className = "msg ok"; m.textContent = "تم تطبيق خصم أول طلب."; }
        else { const m = $("#codeMsg"); m.className = "msg err"; m.textContent = "الكود غير صحيح."; }
      }
    });
    root.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = $("#fn").value.trim(), phone = $("#ph").value.replace(/\s/g, ""), address = $("#ad").value.trim();
      const msg = $("#formMsg");
      if (!name || !address) { msg.textContent = "عبّي الاسم والعنوان."; return; }
      if (!/^05\d{8}$/.test(phone)) { msg.textContent = "رقم الجوال لازم يبدأ بـ 05 ويتكون من 10 أرقام."; return; }
      const t = totals();
      const order = {
        id: "MA-" + Math.floor(100000 + Math.random() * 900000), createdAt: new Date().toISOString(), currency: D.currency,
        items: cart.map((i) => ({ sku: i.sku, productId: i.id, color: i.color, size: i.size, qty: i.qty, unitPrice: byId(i.id).price, lineTotal: byId(i.id).price * i.qty })),
        subtotal: t.sub, discountCode: t.disc ? code : "", discount: t.disc, shipping: null, total: 0,
        paymentMethod: ($("input[name=pm]:checked") || {}).value || "",
        customer: { name, phone, city: $("#ct").value, address }
      };
      order.shipping = await COM.quoteShipping(order);
      order.total = order.subtotal - order.discount + (order.shipping || 0);
      const res = await COM.submitOrder(order);
      if (res.ok) { lastOrder = order; cart = []; saveCart(); store.set("masar_code", ""); step = "done"; draw(); scrollTo(0, 0); }
      else msg.textContent = "تعذّر إتمام الطلب، حاولي مرة ثانية.";
    });
    draw();
  }

  // ===== التشغيل =====
  const h = $("#siteHeader"), f = $("#siteFooter");
  if (h) h.outerHTML = header();
  if (f) f.outerHTML = footer();
  counts();
  const mb = $("#menuBtn");
  if (mb) mb.addEventListener("click", () => { const o = $("#nav").classList.toggle("open"); mb.setAttribute("aria-expanded", o); });
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-fav]"); if (b) { e.preventDefault(); toggleFav(b.dataset.fav); } });
  ({ home, shop, product, favorites, cart: cartPage }[page] || (() => {}))();
})();
