/**
 * ============================================================================
 *  ai_tawfik — Main Frontend Application Logic
 *  Interactive Motion Preview, Bilingual i18n, Studio Builder,
 *  Multi-Currency (USD / SAR / Old YER / New YER), Payments & PWA Install
 * ============================================================================
 */

(function () {
  "use strict";

  const CFG = window.AI_TAWFIK_CONFIG;
  const I18N = window.AI_TAWFIK_I18N;
  const STORAGE_KEY = "ai_tawfik_state_v1";

  const state = {
    lang: "ar",
    currency: "USD",
    previewMode: "split",
    selectedTemplateId: CFG.templates[0].id,
    selectedPackageId: CFG.packages[1].id,
    customUsdAmount: null,
    selectedMethod: "binance",
    deferredInstallPrompt: null,
    uploadedVideoName: "",
    uploadedImageName: "",
    uploadedImageDataUrl: "",
    user: {
      loggedIn: false,
      name: "",
      phone: "",
      credits: 0,
      orders: []
    }
  };

  /* -------------------- Helpers -------------------- */
  function $(id) {
    return document.getElementById(id);
  }

  function t(path) {
    const parts = path.split(".");
    let cur = I18N[state.lang];
    for (const part of parts) {
      if (cur && Object.prototype.hasOwnProperty.call(cur, part)) {
        cur = cur[part];
      } else {
        return path;
      }
    }
    return cur;
  }

  function loadPersistedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.lang && I18N[parsed.lang]) state.lang = parsed.lang;
      if (parsed.currency && CFG.currencies[parsed.currency]) state.currency = parsed.currency;
      if (parsed.user && typeof parsed.user === "object") {
        state.user = Object.assign(state.user, parsed.user);
      }
    } catch (_) {
      // Ignore storage errors in private mode
    }
  }

  function savePersistedState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          lang: state.lang,
          currency: state.currency,
          user: state.user
        })
      );
    } catch (_) {
      // Ignore storage errors
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2800);
  }

  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const tmp = document.createElement("textarea");
        tmp.value = text;
        tmp.style.position = "fixed";
        tmp.style.opacity = "0";
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        document.body.removeChild(tmp);
      }
      showToast(t("toasts.copied") + ": " + text);
    } catch (_) {
      showToast(text);
    }
  }

  function formatPrice(usdAmount, currencyCode) {
    const c = CFG.currencies[currencyCode] || CFG.currencies.USD;
    const raw = Number(usdAmount) * c.rateFromUsd;
    const formatted =
      c.decimals > 0
        ? raw.toFixed(c.decimals)
        : Math.round(raw).toLocaleString("en-US");
    const symbol = state.lang === "ar" ? c.symbolAr : c.symbolEn;
    return c.code === "USD" ? `${symbol}${formatted}` : `${formatted} ${symbol}`;
  }

  function openWhatsApp(messageText) {
    const url = `https://wa.me/${CFG.owner.whatsappNumber}?text=${encodeURIComponent(messageText)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function isInAppBrowser() {
    const ua = navigator.userAgent || "";
    return /FBAN|FBAV|Instagram|Line|TikTok|Snapchat|WebView/i.test(ua);
  }

  /* -------------------- Modals -------------------- */
  function openModal(id) {
    const el = $(id);
    if (!el) return;
    el.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal(id) {
    const el = $(id);
    if (!el) return;
    el.hidden = true;
    const anyOpen = Array.from(document.querySelectorAll(".modal-backdrop")).some((m) => !m.hidden);
    if (!anyOpen) {
      document.body.style.overflow = "";
    }
  }

  function bindModalEvents() {
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.getAttribute("data-close-modal")));
    });
    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop:not([hidden])").forEach((m) => closeModal(m.id));
      }
    });
  }

  /* -------------------- Language / i18n -------------------- */
  function applyLanguage() {
    const dict = I18N[state.lang];
    document.documentElement.lang = state.lang;
    document.documentElement.dir = dict.dir;
    $("langLabel").textContent = dict.langToggle;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = t(key);
      if (typeof val === "string") el.textContent = val;
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      const val = t(key);
      if (typeof val === "string") el.setAttribute("placeholder", val);
    });

    renderTemplateChips();
    renderStudioTemplates();
    renderPackages();
    updateCheckoutSummary();
    updateAuthUI();
    updateCaptions();
    updateInstallFloatingText();
  }

  /* -------------------- Live Preview Canvas Animation -------------------- */
  let animFrameId = null;
  let animTick = 0;

  function updateCaptions() {
    const tpl = CFG.templates.find((item) => item.id === state.selectedTemplateId) || CFG.templates[0];
    const origEl = $("origCaption");
    const resEl = $("resCaption");
    if (origEl) origEl.textContent = state.lang === "ar" ? tpl.origLabelAr : tpl.origLabelEn;
    if (resEl) resEl.textContent = state.lang === "ar" ? tpl.resLabelAr : tpl.resLabelEn;
  }

  function renderTemplateChips() {
    const wrap = $("previewTemplateChips");
    if (!wrap) return;
    wrap.innerHTML = "";
    CFG.templates.forEach((tpl) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "template-chip" + (tpl.id === state.selectedTemplateId ? " active" : "");
      btn.textContent = state.lang === "ar" ? tpl.badgeAr : tpl.badgeEn;
      btn.addEventListener("click", () => {
        state.selectedTemplateId = tpl.id;
        renderTemplateChips();
        renderStudioTemplates();
        updateCaptions();
        updateStudioCost();
      });
      wrap.appendChild(btn);
    });
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === "function") {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      return;
    }
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function drawMotionCanvas(ctx, width, height, isResult, tick, tpl) {
    ctx.clearRect(0, 0, width, height);

    // Background Gradient
    const grad = ctx.createLinearGradient(0, 0, width, height);
    if (isResult) {
      grad.addColorStop(0, "#101614");
      grad.addColorStop(0.55, "#0d131a");
      grad.addColorStop(1, "#07090c");
    } else {
      grad.addColorStop(0, "#141820");
      grad.addColorStop(1, "#090b0e");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle Grid Lines
    ctx.strokeStyle = isResult ? "rgba(217, 255, 0, 0.08)" : "rgba(255, 255, 255, 0.05)";
    ctx.lineWidth = 1;
    const step = 36;
    for (let x = 0; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Dynamic Motion Parameters based on template
    const cx = width * 0.5 + Math.sin(tick * 0.038) * 32;
    const cy = height * 0.46 + Math.cos(tick * 0.045) * 18;
    const pulse = 1 + Math.sin(tick * 0.06) * 0.08;

    // Ambient Halo on Result
    if (isResult) {
      const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, 130);
      halo.addColorStop(0, tpl.accent + "44");
      halo.addColorStop(1, "transparent");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);
    }

    // Motion Trajectory Bezier Path
    ctx.save();
    ctx.strokeStyle = isResult ? tpl.accent : "#7a8599";
    ctx.lineWidth = isResult ? 3 : 2;
    ctx.setLineDash(isResult ? [] : [6, 6]);
    ctx.beginPath();
    ctx.moveTo(40, height * 0.68);
    ctx.bezierCurveTo(
      width * 0.35,
      height * 0.25 + Math.sin(tick * 0.04) * 30,
      width * 0.65,
      height * 0.72 - Math.cos(tick * 0.04) * 30,
      width - 40,
      height * 0.35
    );
    ctx.stroke();
    ctx.restore();

    // Subject / Silhouette + Motion Skeleton Nodes
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);

    if (isResult) {
      // Stylized AI Output Card / Figure
      ctx.fillStyle = "rgba(217, 255, 0, 0.12)";
      ctx.strokeStyle = tpl.accent;
      ctx.lineWidth = 2.5;
      drawRoundedRect(ctx, -56, -78, 112, 156, 22);
      ctx.fill();
      ctx.stroke();

      // Head & Identity Focus Ring
      ctx.fillStyle = tpl.accent;
      ctx.beginPath();
      ctx.arc(0, -28, 22, 0, Math.PI * 2);
      ctx.fill();

      // Shoulders / Product Silhouette
      ctx.fillStyle = "#f5f7fa";
      drawRoundedRect(ctx, -34, 6, 68, 52, 18);
      ctx.fill();

      // Corner AI Tracking Brackets
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      const b = 42;
      ctx.beginPath();
      ctx.moveTo(-b, -52); ctx.lineTo(-b, -64); ctx.lineTo(-28, -64);
      ctx.moveTo(28, -64); ctx.lineTo(b, -64); ctx.lineTo(b, -52);
      ctx.stroke();
    } else {
      // Reference Skeleton / Wireframe Motion Rig
      const joints = [
        [0, -45],
        [-24, -10],
        [24, -10],
        [-38 + Math.sin(tick * 0.07) * 14, 24],
        [38 + Math.cos(tick * 0.07) * 14, 16],
        [0, 22],
        [-18, 66],
        [18, 66]
      ];
      const bones = [
        [0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [1, 5], [2, 5], [5, 6], [5, 7]
      ];
      ctx.strokeStyle = "#9ba5b4";
      ctx.lineWidth = 2.2;
      bones.forEach(([a, bIdx]) => {
        ctx.beginPath();
        ctx.moveTo(joints[a][0], joints[a][1]);
        ctx.lineTo(joints[bIdx][0], joints[bIdx][1]);
        ctx.stroke();
      });
      joints.forEach(([jx, jy], idx) => {
        ctx.fillStyle = idx === 0 ? "#38bdf8" : "#e2e8f0";
        ctx.beginPath();
        ctx.arc(jx, jy, idx === 0 ? 11 : 4.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();

    // Floating Particles / Scene Accent
    for (let i = 0; i < 6; i++) {
      const px = ((i * 63 + tick * (1.2 + i * 0.2)) % (width - 40)) + 20;
      const py = height * 0.22 + Math.sin(tick * 0.05 + i) * 65 + i * 24;
      ctx.fillStyle = isResult ? tpl.accent + "AA" : "rgba(148, 163, 184, 0.45)";
      ctx.beginPath();
      ctx.arc(px, py % (height - 40), isResult ? 3.2 : 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Top telemetry readout
    ctx.fillStyle = isResult ? tpl.accent : "#9ba5b4";
    ctx.font = "700 11px 'Plus Jakarta Sans', sans-serif";
    const pct = Math.round(((tick % 180) / 180) * 100);
    ctx.fillText(isResult ? `IDENTITY LOCK 100% · 60FPS` : `TRACKING RIG · ${pct}%`, 16, height - 42);
  }

  function startCanvasLoop() {
    const cOrig = $("canvasOriginal");
    const cRes = $("canvasResult");
    if (!cOrig || !cRes) return;
    const ctxOrig = cOrig.getContext("2d");
    const ctxRes = cRes.getContext("2d");

    function frame() {
      animTick += 1;
      const tpl = CFG.templates.find((item) => item.id === state.selectedTemplateId) || CFG.templates[0];
      drawMotionCanvas(ctxOrig, cOrig.width, cOrig.height, false, animTick, tpl);
      drawMotionCanvas(ctxRes, cRes.width, cRes.height, true, animTick, tpl);
      animFrameId = requestAnimationFrame(frame);
    }

    if (animFrameId) cancelAnimationFrame(animFrameId);
    animFrameId = requestAnimationFrame(frame);
  }

  /* -------------------- Pricing & Currencies -------------------- */
  function updateCurrencyButtons() {
    document.querySelectorAll(".curr-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-currency") === state.currency);
    });

    const curr = CFG.currencies[state.currency];
    const banner = $("rateInfoBanner");
    const dyn = $("rateInfoDynamic");
    if (banner && dyn) {
      if (curr.isReferenceRate) {
        banner.hidden = false;
        const rateTxt = state.lang === "ar"
          ? `1$ = ${curr.rateFromUsd.toLocaleString("en-US")} ${curr.symbolAr} — ${t("pricing.rateNoteBody")}`
          : `1 USD = ${curr.rateFromUsd.toLocaleString("en-US")} ${curr.symbolEn} — ${t("pricing.rateNoteBody")}`;
        dyn.textContent = rateTxt;
      } else {
        banner.hidden = true;
      }
    }

    // Highlight matching Kuraimi account row
    const mapped = state.currency.startsWith("YER") ? "YER" : state.currency;
    document.querySelectorAll("[data-kuraimi-curr]").forEach((row) => {
      row.classList.toggle("highlighted", row.getAttribute("data-kuraimi-curr") === mapped);
    });
  }

  function renderPackages() {
    const grid = $("packagesGrid");
    if (!grid) return;
    grid.innerHTML = "";

    CFG.packages.forEach((pkg) => {
      const card = document.createElement("article");
      card.className = "glass-card package-card" + (pkg.featured ? " featured" : "");

      const name = state.lang === "ar" ? pkg.nameAr : pkg.nameEn;
      const badge = state.lang === "ar" ? pkg.badgeAr : pkg.badgeEn;
      const est = state.lang === "ar" ? pkg.videosEstimateAr : pkg.videosEstimateEn;
      const features = state.lang === "ar" ? pkg.featuresAr : pkg.featuresEn;

      const priceStr = formatPrice(pkg.usdPrice, state.currency);
      const usdSub = state.currency === "USD" ? "" : `≈ $${pkg.usdPrice} USD`;

      card.innerHTML = `
        <div>
          <div class="card-top-row">
            <span class="tag-pill ${pkg.featured ? "tag-lime-solid" : "tag-blue"}">${badge}</span>
          </div>
          <h3>${name}</h3>
          <div class="package-price">${priceStr}</div>
          <div class="package-sub-usd">${usdSub || est}</div>
          <div class="package-credits-pill">${pkg.credits} ${t("pricing.pointsLabel")} · ${est}</div>
          <ul>${features.map((f) => `<li>${f}</li>`).join("")}</ul>
        </div>
        <button type="button" class="${pkg.featured ? "btn-lime" : "btn-glass"} btn-full" data-select-pkg="${pkg.id}">
          ${t("pricing.selectPlanBtn")}
        </button>
      `;

      card.querySelector("[data-select-pkg]").addEventListener("click", () => {
        state.selectedPackageId = pkg.id;
        state.customUsdAmount = null;
        openCheckoutWithCurrentSelection();
      });

      grid.appendChild(card);
    });

    updateCurrencyButtons();
  }

  /* -------------------- Checkout Modal -------------------- */
  function openCheckoutWithCurrentSelection() {
    updateCheckoutSummary();
    selectPaymentMethod(state.selectedMethod);
    openModal("checkoutModal");
  }

  function updateCheckoutSummary() {
    const nameEl = $("checkoutPackName");
    const priceEl = $("checkoutPriceDisplay");
    if (!nameEl || !priceEl) return;

    let usd = 15;
    let label = "";

    if (state.customUsdAmount && state.customUsdAmount > 0) {
      usd = state.customUsdAmount;
      const estCredits = Math.round(usd * 10);
      label = state.lang === "ar"
        ? `شحن مخصص (${estCredits} نقطة)`
        : `Custom Top-Up (${estCredits} Credits)`;
    } else {
      const pkg = CFG.packages.find((p) => p.id === state.selectedPackageId) || CFG.packages[1];
      usd = pkg.usdPrice;
      label = state.lang === "ar"
        ? `${pkg.nameAr} (${pkg.credits} نقطة)`
        : `${pkg.nameEn} (${pkg.credits} Credits)`;
    }

    nameEl.textContent = label;
    priceEl.textContent = formatPrice(usd, state.currency);
    updateCurrencyButtons();
  }

  function selectPaymentMethod(methodId) {
    state.selectedMethod = methodId;
    document.querySelectorAll(".method-tab").forEach((tab) => {
      tab.classList.toggle("active", tab.getAttribute("data-method") === methodId);
    });
    ["binance", "kuraimi", "omqi", "wallets"].forEach((id) => {
      const panel = $(`panel-${id}`);
      if (panel) panel.hidden = id !== methodId;
    });
  }

  function handleConfirmWhatsappPayment() {
    const sender = ($("senderNameInput").value || "").trim();
    const ref = ($("transferRefInput").value || "").trim() || (state.lang === "ar" ? "سأرفق صورة الإيصال هنا" : "Will attach receipt image here");
    if (!sender) {
      showToast(t("toasts.needRef"));
      $("senderNameInput").focus();
      return;
    }

    const packText = $("checkoutPackName").textContent;
    const priceText = $("checkoutPriceDisplay").textContent;
    const currLabel = state.lang === "ar" ? CFG.currencies[state.currency].labelAr : CFG.currencies[state.currency].labelEn;

    let methodText = state.selectedMethod;
    if (state.selectedMethod === "binance") methodText = `Binance Pay (ID: ${CFG.payments.binance.payId})`;
    else if (state.selectedMethod === "kuraimi") {
      const kKey = state.currency.startsWith("YER") ? "YER" : state.currency;
      const kAcc = CFG.payments.kuraimi.accounts[kKey] ? CFG.payments.kuraimi.accounts[kKey].number : "";
      methodText = `بنك الكريمي الإسلامي (${kAcc})`;
    }
    else if (state.selectedMethod === "omqi") methodText = `صرافة العمقي (${CFG.payments.omqi.unifiedAccount})`;
    else if (state.selectedMethod === "wallets") {
      methodText = `محفظة إلكترونية: ${$("walletProviderSelect").value}`;
    }

    const msg = [
      `مرحباً توفيق الجويحي — طلب شحن رصيد منصة ai_tawfik ✨`,
      `• الباقة: ${packText}`,
      `• العملة: ${currLabel}`,
      `• المبلغ: ${priceText}`,
      `• وسيلة الدفع: ${methodText}`,
      `• اسم المحوّل: ${sender}`,
      `• رقم المرجع / الحوالة: ${ref}`
    ].join("\n");

    openWhatsApp(msg);
  }

  /* -------------------- Studio Modal -------------------- */
  function renderStudioTemplates() {
    const grid = $("studioTemplateGrid");
    if (!grid) return;
    grid.innerHTML = "";
    CFG.templates.forEach((tpl) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "studio-tpl-btn" + (tpl.id === state.selectedTemplateId ? " active" : "");
      btn.textContent = state.lang === "ar" ? tpl.badgeAr : tpl.badgeEn;
      btn.addEventListener("click", () => {
        state.selectedTemplateId = tpl.id;
        renderStudioTemplates();
        renderTemplateChips();
        updateCaptions();
        updateStudioCost();
      });
      grid.appendChild(btn);
    });
  }

  function updateStudioCost() {
    const tpl = CFG.templates.find((item) => item.id === state.selectedTemplateId) || CFG.templates[0];
    const quality = $("studioQualitySelect") ? $("studioQualitySelect").value : "1080p60";
    const extra = quality === "4k60" ? 5 : 0;
    const costEl = $("studioEstimatedCost");
    if (costEl) costEl.textContent = String(tpl.creditsCost + extra);
  }

  function renderRecentOrders() {
    const wrap = $("recentOrdersWrap");
    const list = $("recentOrdersList");
    if (!wrap || !list) return;
    if (!state.user.orders || state.user.orders.length === 0) {
      wrap.hidden = true;
      return;
    }
    wrap.hidden = false;
    list.innerHTML = "";
    state.user.orders.slice(0, 4).forEach((ord) => {
      const li = document.createElement("li");
      li.innerHTML = `<span>#${ord.id} · ${ord.template}</span><strong>-${ord.cost} ${t("pricing.pointsLabel")}</strong>`;
      list.appendChild(li);
    });
  }

  function submitStudioRequest(mode) {
    if (!state.uploadedImageName && mode === "local") {
      showToast(t("toasts.needImage"));
      return;
    }

    const tpl = CFG.templates.find((item) => item.id === state.selectedTemplateId) || CFG.templates[0];
    const tplTitle = state.lang === "ar" ? tpl.titleAr : tpl.titleEn;
    const quality = $("studioQualitySelect").value;
    const ratio = $("studioRatioSelect").value;
    const notes = ($("studioNotesInput").value || "").trim();
    const cost = Number($("studioEstimatedCost").textContent || tpl.creditsCost);
    const orderId = "ATW-" + Math.floor(1000 + Math.random() * 9000);

    if (mode === "local") {
      if (!state.user.loggedIn) {
        openModal("authModal");
        return;
      }
      if (state.user.credits < cost) {
        openCheckoutWithCurrentSelection();
        return;
      }
      state.user.credits -= cost;
      state.user.orders.unshift({
        id: orderId,
        template: tplTitle,
        cost: cost
      });
      savePersistedState();
      updateAuthUI();
      renderRecentOrders();
      showToast(t("toasts.orderSaved") + ` (#${orderId})`);
      return;
    }

    // WhatsApp production handoff
    const msg = [
      `طلب إنتاج فيديو عبر استوديو ai_tawfik 🎬`,
      `• رقم الطلب: #${orderId}`,
      `• القالب المرجعي: ${state.uploadedVideoName ? "فيديو مخصص (" + state.uploadedVideoName + ")" : tplTitle}`,
      `• الصورة المرفوعة: ${state.uploadedImageName || "سأرسل الصورة الآن في المحادثة"}`,
      `• الجودة: ${quality} | المقاس: ${ratio}`,
      `• التكلفة التقديرية: ${cost} نقطة`,
      notes ? `• ملاحظات: ${notes}` : ""
    ]
      .filter(Boolean)
      .join("\n");

    openWhatsApp(msg);
  }

  /* -------------------- Auth / Local Profile -------------------- */
  function updateAuthUI() {
    const navLabel = $("navAuthLabel");
    const balEl = $("studioBalanceValue");
    const logoutBtn = $("authLogoutBtn");
    if (state.user.loggedIn) {
      if (navLabel) navLabel.textContent = `${state.user.credits} ★`;
      if (balEl) balEl.textContent = String(state.user.credits);
      if (logoutBtn) logoutBtn.hidden = false;
    } else {
      if (navLabel) navLabel.textContent = t("nav.login");
      if (balEl) balEl.textContent = "0";
      if (logoutBtn) logoutBtn.hidden = true;
    }
    renderRecentOrders();
  }

  function handleAuthSubmit() {
    const name = ($("authNameInput").value || "").trim() || "Creator";
    const phone = ($("authPhoneInput").value || "").trim();
    const isFirstLogin = !state.user.loggedIn && state.user.credits === 0;
    state.user.loggedIn = true;
    state.user.name = name;
    state.user.phone = phone;
    if (isFirstLogin) {
      state.user.credits = CFG.studioApi.demoCreditsOnJoin || 20;
    }
    savePersistedState();
    updateAuthUI();
    closeModal("authModal");
    showToast(t("toasts.loggedIn"));
  }

  function handleAuthLogout() {
    state.user.loggedIn = false;
    savePersistedState();
    updateAuthUI();
    closeModal("authModal");
  }

  /* -------------------- PWA Install & Sharing -------------------- */
  function updateInstallFloatingText() {
    const lbl = $("floatingInstallLabel");
    if (!lbl) return;
    lbl.textContent = state.deferredInstallPrompt ? t("install.floatingReady") : t("install.floatingBtn");
  }

  function setupPWA() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      const nativeBtn = $("triggerNativeInstallBtn");
      if (nativeBtn) nativeBtn.hidden = false;
      updateInstallFloatingText();
    });

    window.addEventListener("appinstalled", () => {
      state.deferredInstallPrompt = null;
      const floating = $("floatingInstallBtn");
      if (floating) floating.hidden = true;
      closeModal("installModal");
    });
  }

  async function handleInstallClick() {
    if (state.deferredInstallPrompt) {
      state.deferredInstallPrompt.prompt();
      try {
        await state.deferredInstallPrompt.userChoice;
      } catch (_) {}
      state.deferredInstallPrompt = null;
      updateInstallFloatingText();
      return;
    }
    const alertBox = $("inAppBrowserAlert");
    if (alertBox) alertBox.hidden = !isInAppBrowser();
    openModal("installModal");
  }

  async function handleSharePlatform() {
    const shareData = {
      title: "ai_tawfik — AI Motion Transfer",
      text:
        state.lang === "ar"
          ? "اصنع فيديوهات سينمائية بنفس حركة أي ترند عبر منصة ai_tawfik من تطوير توفيق الجويحي:"
          : "Create 1080p cinematic trend videos with ai_tawfik:",
      url: CFG.brand.siteUrl
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        showToast(t("toasts.shared"));
        return;
      } catch (_) {}
    }
    await copyToClipboard(CFG.brand.siteUrl);
    showToast(t("toasts.shareCopied"));
  }

  /* -------------------- Initialization & Event Wiring -------------------- */
  function init() {
    loadPersistedState();
    bindModalEvents();
    setupPWA();

    const yearEl = $("currentYear");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    // Language toggle
    $("langToggleBtn").addEventListener("click", () => {
      state.lang = state.lang === "ar" ? "en" : "ar";
      savePersistedState();
      applyLanguage();
    });

    // Share buttons
    $("navShareBtn").addEventListener("click", handleSharePlatform);
    $("footerShareBtn").addEventListener("click", handleSharePlatform);

    // Auth buttons
    $("navAuthBtn").addEventListener("click", () => {
      $("authNameInput").value = state.user.name || "";
      $("authPhoneInput").value = state.user.phone || "";
      openModal("authModal");
    });
    $("authSubmitBtn").addEventListener("click", handleAuthSubmit);
    $("authLogoutBtn").addEventListener("click", handleAuthLogout);

    // Preview Mode Tabs
    document.querySelectorAll(".mode-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.previewMode = tab.getAttribute("data-preview-mode");
        document.querySelectorAll(".mode-tab").forEach((b) => b.classList.toggle("active", b === tab));
        const stage = $("previewStage");
        if (stage) stage.setAttribute("data-mode", state.previewMode);
      });
    });

    // Open Studio triggers
    ["openStudioHeroBtn", "tryTemplateInStudioBtn", "footerStudioBtn"].forEach((id) => {
      const el = $(id);
      if (el) {
        el.addEventListener("click", () => {
          updateStudioCost();
          openModal("studioModal");
        });
      }
    });

    // Studio uploads
    $("studioVideoTrigger").addEventListener("click", () => $("studioVideoInput").click());
    $("studioVideoInput").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      state.uploadedVideoName = file.name;
      $("studioVideoName").textContent = file.name;
    });

    $("studioImageTrigger").addEventListener("click", () => $("studioImageInput").click());
    $("studioImageInput").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      state.uploadedImageName = file.name;
      $("studioImageName").textContent = file.name;
      const reader = new FileReader();
      reader.onload = () => {
        state.uploadedImageDataUrl = String(reader.result || "");
        $("studioImageThumb").innerHTML = `<img src="${state.uploadedImageDataUrl}" alt="preview" />`;
      };
      reader.readAsDataURL(file);
    });

    $("studioQualitySelect").addEventListener("change", updateStudioCost);
    $("studioSubmitWhatsappBtn").addEventListener("click", () => submitStudioRequest("whatsapp"));
    $("studioSaveLocalBtn").addEventListener("click", () => submitStudioRequest("local"));

    // Currency Switchers (Pricing + Checkout synced)
    document.querySelectorAll(".curr-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextCurr = btn.getAttribute("data-currency");
        if (!CFG.currencies[nextCurr]) return;
        state.currency = nextCurr;
        savePersistedState();
        renderPackages();
        updateCheckoutSummary();
      });
    });

    // Checkout triggers
    $("whyStartChargeBtn").addEventListener("click", openCheckoutWithCurrentSelection);
    $("openPaymentsModalBtn").addEventListener("click", openCheckoutWithCurrentSelection);
    $("quickQrBtn").addEventListener("click", () => {
      state.selectedMethod = "binance";
      openCheckoutWithCurrentSelection();
    });

    $("customTopupBtn").addEventListener("click", () => {
      const val = Number($("customUsdInput").value);
      state.customUsdAmount = val >= 1 ? val : 10;
      openCheckoutWithCurrentSelection();
    });

    document.querySelectorAll(".method-tab").forEach((tab) => {
      tab.addEventListener("click", () => selectPaymentMethod(tab.getAttribute("data-method")));
    });

    $("confirmWhatsappPayBtn").addEventListener("click", handleConfirmWhatsappPayment);

    // Copy buttons
    document.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", () => copyToClipboard(btn.getAttribute("data-copy")));
    });

    // Install triggers
    $("floatingInstallBtn").addEventListener("click", handleInstallClick);
    $("footerInstallBtn").addEventListener("click", handleInstallClick);
    $("triggerNativeInstallBtn").addEventListener("click", handleInstallClick);

    applyLanguage();
    startCanvasLoop();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
