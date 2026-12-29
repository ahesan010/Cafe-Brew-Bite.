/* ==========================================================================
   Brew & Bite Café — Reusable UI Micro-Interactions Engine (CafeIX)
   10 isolated, accessible, reduced-motion-aware interaction modules:
     1. SearchExpand      6. MagneticButton
     2. SkeletonHandoff   7. ButtonToProgress
     3. TabPillGlide      8. VelocityTilt
     4. ToggleSquash      9. HoldToConfirm
     5. OriginMenu       10. LiquidHeart
   ========================================================================== */
(function (global) {
  "use strict";

  const motionQuery = global.matchMedia
    ? global.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false };
  const coarseQuery = global.matchMedia
    ? global.matchMedia("(hover: none), (pointer: coarse)")
    : { matches: false };

  const reduced = () => !!motionQuery.matches;
  const isTouchLike = () => !!coarseQuery.matches;
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  /* ------------------------------------------------------------------------
     1. SearchExpand — morphs icon button smoothly into expandable input bar
     ------------------------------------------------------------------------ */
  const SearchExpand = {
    markup({ id, placeholder = "Search…", value = "", ariaLabel = "Search", iconSvg = "", slot = false }) {
      const hasVal = String(value || "").length > 0;
      const inner = `
        <div class="ix-search ${hasVal ? "is-open has-value" : ""}" data-ix-search="${esc(id)}">
          <button type="button" class="ix-search-btn" data-ix-search-toggle="${esc(id)}"
            aria-label="${esc(ariaLabel)}" aria-expanded="${hasVal ? "true" : "false"}" aria-controls="${esc(id)}">
            ${iconSvg}
          </button>
          <input id="${esc(id)}" class="ix-search-input" type="search"
            placeholder="${esc(placeholder)}" value="${esc(value)}" aria-label="${esc(ariaLabel)}" />
          <button type="button" class="ix-search-clear" data-ix-search-clear="${esc(id)}"
            aria-label="Clear search" tabindex="${hasVal ? "0" : "-1"}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>`;
      return slot ? `<div class="ix-search-slot">${inner}</div>` : inner;
    },

    setOpen(wrap, open) {
      if (!wrap) return;
      wrap.classList.toggle("is-open", open);
      const btn = wrap.querySelector("[data-ix-search-toggle]");
      if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
    },

    syncValue(wrap) {
      if (!wrap) return;
      const inp = wrap.querySelector("input");
      const clr = wrap.querySelector("[data-ix-search-clear]");
      const has = !!(inp && inp.value.length > 0);
      wrap.classList.toggle("has-value", has);
      if (clr) clr.tabIndex = has ? 0 : -1;
      if (has) this.setOpen(wrap, true);
    },

    bindGlobal() {
      if (this._bound) return;
      this._bound = true;

      document.addEventListener("click", (e) => {
        const tog = e.target.closest("[data-ix-search-toggle]");
        if (tog) {
          const wrap = tog.closest(".ix-search");
          const inp = wrap && wrap.querySelector("input");
          if (wrap && inp) {
            this.setOpen(wrap, true);
            inp.focus();
          }
          return;
        }
        const clr = e.target.closest("[data-ix-search-clear]");
        if (clr) {
          const wrap = clr.closest(".ix-search");
          const inp = wrap && wrap.querySelector("input");
          if (inp) {
            inp.value = "";
            this.syncValue(wrap);
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            inp.focus();
          }
        }
      });

      document.addEventListener("input", (e) => {
        const wrap = e.target.closest && e.target.closest(".ix-search");
        if (wrap) this.syncValue(wrap);
      });

      document.addEventListener("focusin", (e) => {
        const wrap = e.target.closest && e.target.closest(".ix-search");
        if (!wrap) return;
        if (wrap._skipFocusOpen) {
          wrap._skipFocusOpen = false;
          return;
        }
        this.setOpen(wrap, true);
      });

      document.addEventListener("focusout", (e) => {
        const wrap = e.target.closest && e.target.closest(".ix-search");
        if (!wrap) return;
        setTimeout(() => {
          if (wrap.contains(document.activeElement)) return;
          const inp = wrap.querySelector("input");
          if (!inp || !inp.value.trim()) this.setOpen(wrap, false);
        }, 60);
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && e.target.classList && e.target.classList.contains("ix-search-input")) {
          const wrap = e.target.closest(".ix-search");
          if (e.target.value) {
            e.target.value = "";
            this.syncValue(wrap);
            e.target.dispatchEvent(new Event("input", { bubbles: true }));
          } else {
            e.target.blur();
            this.setOpen(wrap, false);
            const btn = wrap && wrap.querySelector("[data-ix-search-toggle]");
            if (btn && wrap) {
              wrap._skipFocusOpen = true;
              btn.focus();
            }
          }
        }
      });
    },

    hydrate(root = document) {
      root.querySelectorAll(".ix-search").forEach((w) => this.syncValue(w));
    },
  };

  /* ------------------------------------------------------------------------
     2. SkeletonHandoff — shimmer placeholders → cross-faded loaded cards
     ------------------------------------------------------------------------ */
  const SkeletonHandoff = {
    skeletonCardHtml() {
      return `<article class="ix-skel-card" aria-hidden="true">
        <div class="ix-skel-media ix-shimmer"></div>
        <div class="ix-skel-body">
          <div class="ix-skel-line title ix-shimmer"></div>
          <div class="ix-skel-line sub ix-shimmer"></div>
          <div class="ix-skel-line sub2 ix-shimmer"></div>
          <div class="ix-skel-foot">
            <div class="ix-skel-price ix-shimmer"></div>
            <div class="ix-skel-btn ix-shimmer"></div>
          </div>
        </div>
      </article>`;
    },

    skeletons(count = 6) {
      return Array.from({ length: count }, () => this.skeletonCardHtml()).join("");
    },

    markHandoff(container) {
      if (!container || reduced()) return;
      const cards = container.querySelectorAll(".item-card");
      cards.forEach((c, idx) => {
        c.style.setProperty("--ix-delay", Math.min(idx, 6) * 28 + "ms");
        c.classList.remove("ix-handoff-in");
        void c.offsetWidth;
        c.classList.add("ix-handoff-in");
      });
    },

    handoff(container, nextHtml, { delayMs = 200, onDone } = {}) {
      if (!container) return;
      if (reduced() || delayMs <= 0) {
        container.innerHTML = nextHtml;
        if (onDone) onDone();
        return;
      }
      const existing = container.querySelectorAll(".ix-skel-card");
      if (existing.length) existing.forEach((el) => el.classList.add("ix-skel-exit"));
      setTimeout(() => {
        container.innerHTML = nextHtml;
        this.markHandoff(container);
        if (onDone) onDone();
      }, delayMs);
    },
  };

  /* ------------------------------------------------------------------------
     3. TabPillGlide — spring-based lead-edge / lag-edge active pill indicator
     ------------------------------------------------------------------------ */
  const TabPillGlide = {
    _prevRects: new Map(),

    _key(host, i) {
      return host.dataset.ixTabs || host.id || `tabs_${i}`;
    },

    _measureRelative(host, el) {
      const hr = host.getBoundingClientRect();
      const er = el.getBoundingClientRect();
      return {
        left: er.left - hr.left + host.scrollLeft,
        top: er.top - hr.top + host.scrollTop,
        width: er.width,
        height: er.height,
      };
    },

    capture(root = document) {
      root.querySelectorAll("[data-ix-tabs]").forEach((host, i) => {
        const active = host.querySelector('.on, [aria-selected="true"]');
        if (!active) return;
        const r = this._measureRelative(host, active);
        if (r.width > 0 && r.height > 0) this._prevRects.set(this._key(host, i), r);
      });
    },

    _ensurePill(host) {
      let pill = host.querySelector(":scope > .ix-tab-pill");
      if (!pill) {
        pill = document.createElement("span");
        pill.className = "ix-tab-pill";
        pill.setAttribute("aria-hidden", "true");
        host.prepend(pill);
      }
      return pill;
    },

    _applyInstant(pill, r) {
      pill.style.left = r.left + "px";
      pill.style.top = r.top + "px";
      pill.style.width = r.width + "px";
      pill.style.height = r.height + "px";
      pill.style.opacity = "1";
    },

    syncHost(host, key, { animate = true } = {}) {
      const active = host.querySelector('.on, [aria-selected="true"]');
      host.classList.add("ix-tabs-host");
      const pill = this._ensurePill(host);
      if (!active) {
        pill.style.opacity = "0";
        return;
      }
      const next = this._measureRelative(host, active);
      if (next.width <= 0 || next.height <= 0) return;

      const prev = this._prevRects.get(key);
      host.classList.add("is-pill-ready");

      if (!animate || !prev || reduced() || typeof pill.animate !== "function") {
        this._applyInstant(pill, next);
        this._prevRects.set(key, next);
        return;
      }

      const moved =
        Math.abs(prev.left - next.left) > 1 ||
        Math.abs(prev.width - next.width) > 1 ||
        Math.abs(prev.top - next.top) > 1;

      if (!moved) {
        this._applyInstant(pill, next);
        return;
      }

      const movingRight = next.left >= prev.left;
      const prevRight = prev.left + prev.width;
      const nextRight = next.left + next.width;

      // Elastic stretch mid-flight: lead edge races ahead, lag edge trails softly
      let midLeft, midWidth;
      if (movingRight) {
        const leadRight = nextRight + Math.min(8, Math.max(3, (nextRight - prevRight) * 0.08));
        const lagLeft = prev.left + (next.left - prev.left) * 0.34;
        midLeft = lagLeft;
        midWidth = Math.max(next.width, leadRight - lagLeft);
      } else {
        const leadLeft = Math.max(0, next.left - Math.min(8, Math.max(3, (prev.left - next.left) * 0.08)));
        const lagRight = prevRight - (prevRight - nextRight) * 0.34;
        midLeft = leadLeft;
        midWidth = Math.max(next.width, lagRight - leadLeft);
      }

      this._applyInstant(pill, next);
      pill.getAnimations().forEach((a) => a.cancel());
      pill.animate(
        [
          {
            left: prev.left + "px",
            top: prev.top + "px",
            width: prev.width + "px",
            height: prev.height + "px",
            opacity: 1,
          },
          {
            left: midLeft + "px",
            top: (prev.top + next.top) / 2 + "px",
            width: midWidth + "px",
            height: Math.max(prev.height, next.height) + "px",
            opacity: 1,
            offset: 0.42,
          },
          {
            left: next.left + (movingRight ? 2 : -2) + "px",
            top: next.top + "px",
            width: next.width + "px",
            height: next.height + "px",
            opacity: 1,
            offset: 0.78,
          },
          {
            left: next.left + "px",
            top: next.top + "px",
            width: next.width + "px",
            height: next.height + "px",
            opacity: 1,
          },
        ],
        {
          duration: 380,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        },
      );
      this._prevRects.set(key, next);
    },

    hydrate(root = document, opts = {}) {
      root.querySelectorAll("[data-ix-tabs]").forEach((host, i) => {
        this.syncHost(host, this._key(host, i), opts);
      });
    },

    bindGlobal() {
      if (this._bound) return;
      this._bound = true;
      let rt;
      window.addEventListener("resize", () => {
        clearTimeout(rt);
        rt = setTimeout(() => this.hydrate(document, { animate: false }), 100);
      });
    },
  };

  /* ------------------------------------------------------------------------
     4. ToggleSquash — squash-and-stretch spring physics on option toggles
     ------------------------------------------------------------------------ */
  const ToggleSquash = {
    switchHtml(isOn, { sm = false, tone = "acc" } = {}) {
      const toneCls = tone === "ok" ? "is-ok is-bad" : "";
      return `<span class="ix-switch ${sm ? "sm" : ""} ${toneCls} ${isOn ? "is-on" : "is-off"}" aria-hidden="true"><span class="ix-switch-thumb"></span></span>`;
    },

    animate(sw, toOn) {
      if (!sw) return;
      const thumb = sw.querySelector(".ix-switch-thumb");
      sw.classList.toggle("is-on", !!toOn);
      sw.classList.toggle("is-off", !toOn);
      if (!thumb || reduced() || typeof thumb.animate !== "function") return;
      const dist = sw.classList.contains("sm") ? 13 : 16;
      const fromX = toOn ? 0 : dist;
      const toX = toOn ? dist : 0;
      const midX = (fromX + toX) / 2;

      thumb.getAnimations().forEach((a) => a.cancel());
      thumb.animate(
        [
          { transform: `translateX(${fromX}px) scaleX(1) scaleY(1)` },
          { transform: `translateX(${midX}px) scaleX(1.42) scaleY(0.76)`, offset: 0.34 },
          { transform: `translateX(${toX + (toOn ? 2 : -2)}px) scaleX(0.84) scaleY(1.18)`, offset: 0.68 },
          { transform: `translateX(${toX}px) scaleX(1.06) scaleY(0.95)`, offset: 0.86 },
          { transform: `translateX(${toX}px) scaleX(1) scaleY(1)` },
        ],
        {
          duration: 380,
          easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
        },
      );
    },
  };

  /* ------------------------------------------------------------------------
     5. OriginMenu — popover anchored to exact click origin (transform-origin)
     ------------------------------------------------------------------------ */
  const OriginMenu = {
    _layer: null,
    _menu: null,
    _trigger: null,
    _onKey: null,

    close({ restoreFocus = true } = {}) {
      const layer = this._layer;
      const menu = this._menu;
      const trig = this._trigger;
      if (this._onKey) {
        document.removeEventListener("keydown", this._onKey, true);
        this._onKey = null;
      }
      this._layer = null;
      this._menu = null;
      this._trigger = null;
      if (trig) trig.setAttribute("aria-expanded", "false");

      if (!menu) return;
      if (reduced()) {
        layer && layer.remove();
        menu.remove();
        if (restoreFocus && trig && trig.isConnected) trig.focus();
        return;
      }
      menu.classList.remove("is-open");
      menu.classList.add("is-closing");
      layer && layer.classList.remove("is-open");
      setTimeout(() => {
        layer && layer.remove();
        menu.remove();
        if (restoreFocus && trig && trig.isConnected) trig.focus();
      }, 155);
    },

    open({ trigger, originEvent, html, ariaLabel = "Options menu", onMount }) {
      this.close({ restoreFocus: false });

      const layer = document.createElement("div");
      layer.className = "ix-origin-layer";
      layer.addEventListener("click", () => this.close());

      const menu = document.createElement("div");
      menu.className = "ix-origin-menu";
      menu.setAttribute("role", "dialog");
      menu.setAttribute("aria-label", ariaLabel);
      menu.tabIndex = -1;
      menu.innerHTML = html;

      document.body.append(layer, menu);
      this._layer = layer;
      this._menu = menu;
      this._trigger = trigger || null;
      if (trigger) trigger.setAttribute("aria-expanded", "true");

      // Compute exact click origin (pointer coords or trigger center on keyboard)
      const tr = trigger ? trigger.getBoundingClientRect() : null;
      const clickX =
        originEvent && originEvent.detail > 0 && Number.isFinite(originEvent.clientX)
          ? originEvent.clientX
          : tr
            ? tr.left + tr.width / 2
            : window.innerWidth / 2;
      const clickY =
        originEvent && originEvent.detail > 0 && Number.isFinite(originEvent.clientY)
          ? originEvent.clientY
          : tr
            ? tr.top + tr.height / 2
            : window.innerHeight / 2;

      const mr = menu.getBoundingClientRect();
      const pad = 12;
      let left = clickX - mr.width * 0.35;
      let top = clickY + 8;

      if (left + mr.width > window.innerWidth - pad) left = window.innerWidth - mr.width - pad;
      if (left < pad) left = pad;
      if (top + mr.height > window.innerHeight - pad) top = clickY - mr.height - 8;
      if (top < pad) top = pad;

      const ox = clamp(clickX - left, 14, mr.width - 14);
      const oy = clamp(clickY - top, 10, mr.height - 10);

      menu.style.left = Math.round(left) + "px";
      menu.style.top = Math.round(top) + "px";
      menu.style.setProperty("--ix-ox", `${Math.round(ox)}px`);
      menu.style.setProperty("--ix-oy", `${Math.round(oy)}px`);

      if (onMount) onMount(menu);
      TabPillGlide.hydrate(menu, { animate: false });
      MagneticButton.hydrate(menu);

      requestAnimationFrame(() => {
        layer.classList.add("is-open");
        menu.classList.add("is-open");
        const firstFocusable = menu.querySelector("button, [href], input, select, textarea");
        if (firstFocusable) firstFocusable.focus({ preventScroll: true });
        else menu.focus({ preventScroll: true });
      });

      this._onKey = (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          this.close();
          return;
        }
        if (e.key === "Tab") {
          const items = Array.from(
            menu.querySelectorAll('button:not(:disabled), [href], input:not(:disabled), select, [tabindex]:not([tabindex="-1"])'),
          );
          if (!items.length) return;
          const first = items[0];
          const last = items[items.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      };
      document.addEventListener("keydown", this._onKey, true);
      return menu;
    },
  };

  /* ------------------------------------------------------------------------
     6. MagneticButton — pointer-proximity pull (stronger offset on label)
     ------------------------------------------------------------------------ */
  const MagneticButton = {
    _wrapLabel(btn) {
      if (btn.dataset.ixMagReady === "1") return;
      if (btn.classList.contains("ix-hold") || btn.classList.contains("ix-prog-btn")) return;
      // Preserve structured flex layouts (.cart-dock, .portal-card) while pulling inner labels
      if (btn.classList.contains("portal-card")) {
        const title = btn.querySelector(".portal-title");
        if (title) title.classList.add("ix-mag-label");
      } else if (btn.classList.contains("cart-dock")) {
        const cta = btn.querySelector(".cart-dock-cta");
        if (cta) cta.classList.add("ix-mag-label");
      } else if (!btn.querySelector(".ix-mag-label")) {
        const span = document.createElement("span");
        span.className = "ix-mag-label";
        while (btn.firstChild) span.appendChild(btn.firstChild);
        btn.appendChild(span);
      }
      btn.dataset.ixMagReady = "1";
    },

    bindElement(btn) {
      if (!btn || btn.dataset.ixMagBound === "1") return;
      btn.dataset.ixMagBound = "1";
      this._wrapLabel(btn);

      const reset = () => {
        btn.classList.remove("is-tracking");
        btn.style.setProperty("--ix-mx", "0px");
        btn.style.setProperty("--ix-my", "0px");
        btn.style.setProperty("--ix-tx", "0px");
        btn.style.setProperty("--ix-ty", "0px");
      };

      btn.addEventListener("pointermove", (e) => {
        if (reduced() || isTouchLike() || e.pointerType === "touch" || btn.disabled) {
          reset();
          return;
        }
        const r = btn.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const dx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1);
        const dy = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1);
        const pull = Number(btn.dataset.magPull || 5.5);
        const textPull = pull * 1.55; // Slightly stronger offset on label text
        btn.classList.add("is-tracking");
        btn.style.setProperty("--ix-mx", (dx * pull).toFixed(2) + "px");
        btn.style.setProperty("--ix-my", (dy * pull * 0.85).toFixed(2) + "px");
        btn.style.setProperty("--ix-tx", (dx * textPull).toFixed(2) + "px");
        btn.style.setProperty("--ix-ty", (dy * textPull * 0.85).toFixed(2) + "px");
      });

      btn.addEventListener("pointerleave", reset);
      btn.addEventListener("pointercancel", reset);
      btn.addEventListener("blur", reset);
    },

    hydrate(root = document) {
      root.querySelectorAll(".ix-mag").forEach((b) => this.bindElement(b));
    },
  };

  /* ------------------------------------------------------------------------
     7. ButtonToProgress — morphs CTA into inline progress bar → confirmed/reset
     ------------------------------------------------------------------------ */
  const ButtonToProgress = {
    _ensureStructure(btn) {
      if (btn.classList.contains("ix-prog-btn") && btn.querySelector(".ix-prog-content")) return;
      const text = btn.textContent;
      btn.classList.add("ix-prog-btn");
      btn.innerHTML = `<span class="ix-prog-bar" aria-hidden="true"></span><span class="ix-prog-content">${esc(text)}</span>`;
    },

    set(btn, pct, label) {
      if (!btn) return;
      this._ensureStructure(btn);
      btn.disabled = true;
      btn.setAttribute("aria-busy", "true");
      btn.classList.remove("is-done", "is-error");
      btn.classList.add("is-loading");
      btn.style.setProperty("--ix-prog", clamp(pct, 0, 1).toFixed(3));
      const c = btn.querySelector(".ix-prog-content");
      if (c && label != null) c.innerHTML = label;
    },

    done(btn, label = "Confirmed ✓") {
      if (!btn) return;
      this._ensureStructure(btn);
      btn.style.setProperty("--ix-prog", "1");
      btn.setAttribute("aria-busy", "false");
      btn.classList.remove("is-loading", "is-error");
      btn.classList.add("is-done");
      const c = btn.querySelector(".ix-prog-content");
      if (c) {
        c.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg><span>${esc(label)}</span>`;
      }
    },

    error(btn, label = "Try again") {
      if (!btn) return;
      this._ensureStructure(btn);
      btn.setAttribute("aria-busy", "false");
      btn.classList.remove("is-loading", "is-done");
      btn.classList.add("is-error");
      btn.disabled = false;
      const c = btn.querySelector(".ix-prog-content");
      if (c) c.textContent = label;
    },

    reset(btn, label) {
      if (!btn) return;
      btn.disabled = false;
      btn.removeAttribute("aria-busy");
      btn.classList.remove("is-loading", "is-done", "is-error");
      btn.style.setProperty("--ix-prog", "0");
      const c = btn.querySelector(".ix-prog-content");
      if (c && label != null) c.textContent = label;
    },
  };

  /* ------------------------------------------------------------------------
     8. VelocityTilt — drag/swipe tilt angle & spring damping tied to velocity
     ------------------------------------------------------------------------ */
  const VelocityTilt = {
    bindElement(card) {
      if (!card || card.dataset.ixTiltBound === "1") return;
      card.dataset.ixTiltBound = "1";

      let dragging = false;
      let started = false;
      let sx = 0, sy = 0, lastX = 0, lastY = 0, lastT = 0;
      let vx = 0, vy = 0;
      let tx = 0, ty = 0, rx = 0, ry = 0;
      let raf = null;

      const stopSpring = () => {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = null;
        }
      };

      const paint = () => {
        card.style.transform = `perspective(900px) translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      };

      const springBack = (releaseSpeed) => {
        stopSpring();
        if (reduced()) {
          tx = ty = rx = ry = 0;
          card.style.transform = "";
          card.style.setProperty("--ix-glare-op", "0");
          return;
        }
        let velX = clamp(vx * 18, -32, 32);
        let velY = clamp(vy * 14, -22, 22);
        let velRX = clamp(-vy * 12, -16, 16);
        let velRY = clamp(vx * 16, -20, 20);
        // Faster flicks get slightly livelier damping
        const stiffness = 0.16;
        const damping = clamp(0.76 - releaseSpeed * 0.05, 0.64, 0.78);

        const step = () => {
          velX += -tx * stiffness;
          velY += -ty * stiffness;
          velRX += -rx * stiffness;
          velRY += -ry * stiffness;
          velX *= damping;
          velY *= damping;
          velRX *= damping;
          velRY *= damping;
          tx += velX;
          ty += velY;
          rx += velRX;
          ry += velRY;

          if (
            Math.abs(tx) < 0.08 && Math.abs(ty) < 0.08 &&
            Math.abs(rx) < 0.08 && Math.abs(ry) < 0.08 &&
            Math.abs(velX) < 0.08 && Math.abs(velY) < 0.08
          ) {
            tx = ty = rx = ry = 0;
            card.style.transform = "";
            card.style.setProperty("--ix-glare-op", "0");
            raf = null;
            return;
          }
          paint();
          raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      };

      card.addEventListener("pointerdown", (e) => {
        if (reduced() || e.button !== 0) return;
        if (e.target.closest("button, a, input, select, textarea, label")) return;
        stopSpring();
        dragging = true;
        started = false;
        sx = lastX = e.clientX;
        sy = lastY = e.clientY;
        lastT = performance.now();
        vx = vy = 0;
      });

      card.addEventListener("pointermove", (e) => {
        if (reduced()) return;
        if (dragging) {
          const dx = e.clientX - sx;
          const dy = e.clientY - sy;
          if (!started && Math.hypot(dx, dy) < 5) return;
          if (!started) {
            started = true;
            card.classList.add("is-dragging");
            try { card.setPointerCapture(e.pointerId); } catch (_) {}
          }
          const now = performance.now();
          const dt = Math.max(8, now - lastT);
          vx = (e.clientX - lastX) / dt;
          vy = (e.clientY - lastY) / dt;
          lastX = e.clientX;
          lastY = e.clientY;
          lastT = now;

          tx = clamp(dx * 0.24, -26, 26);
          ty = clamp(dy * 0.14, -12, 12);
          // Tie tilt angle directly to drag displacement + pointer velocity
          ry = clamp(vx * 7 + dx * 0.04, -10, 10);
          rx = clamp(-vy * 5 - dy * 0.03, -8, 8);
          paint();

          const r = card.getBoundingClientRect();
          card.style.setProperty("--ix-gx", Math.round(e.clientX - r.left) + "px");
          card.style.setProperty("--ix-gy", Math.round(e.clientY - r.top) + "px");
          card.style.setProperty("--ix-glare-op", "1");
        } else if (!isTouchLike() && e.pointerType === "mouse") {
          // Subtle desktop hover glare & micro-tilt
          const r = card.getBoundingClientRect();
          const nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
          const ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
          rx = clamp(-ny * 2.2, -3, 3);
          ry = clamp(nx * 2.6, -3, 3);
          tx = ty = 0;
          paint();
          card.style.setProperty("--ix-gx", Math.round(e.clientX - r.left) + "px");
          card.style.setProperty("--ix-gy", Math.round(e.clientY - r.top) + "px");
          card.style.setProperty("--ix-glare-op", "0.75");
        }
      });

      const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        card.classList.remove("is-dragging");
        const speed = Math.hypot(vx, vy);
        if (started) springBack(speed);
        started = false;
      };

      card.addEventListener("pointerup", endDrag);
      card.addEventListener("pointercancel", endDrag);
      card.addEventListener("pointerleave", () => {
        if (!dragging) springBack(0);
      });
    },

    hydrate(root = document) {
      root.querySelectorAll(".ix-tilt").forEach((c) => this.bindElement(c));
    },
  };

  /* ------------------------------------------------------------------------
     9. HoldToConfirm — 1.2s radial/linear hold; drains back smoothly on early release
     ------------------------------------------------------------------------ */
  const HoldToConfirm = {
    bindElement(btn) {
      if (!btn || btn.dataset.ixHoldBound === "1") return;
      btn.dataset.ixHoldBound = "1";

      const duration = Math.max(400, Number(btn.dataset.holdMs || 1200));
      const style = btn.dataset.holdStyle === "radial" ? "radial" : "linear";
      const holdCue = btn.dataset.holdLabel || "Hold 1.2s";

      if (style === "linear" && !btn.querySelector(".ix-hold-fill")) {
        const fill = document.createElement("span");
        fill.className = "ix-hold-fill";
        fill.setAttribute("aria-hidden", "true");
        const inner = document.createElement("span");
        inner.className = "ix-hold-inner";
        while (btn.firstChild) inner.appendChild(btn.firstChild);
        btn.append(fill, inner);
      } else if (style === "radial" && !btn.querySelector(".ix-hold-ring")) {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", "ix-hold-ring");
        svg.setAttribute("viewBox", "0 0 40 40");
        svg.setAttribute("aria-hidden", "true");
        svg.innerHTML = `<circle class="track" cx="20" cy="20" r="16" pathLength="100"></circle><circle class="prog" cx="20" cy="20" r="16" pathLength="100"></circle>`;
        btn.appendChild(svg);
      }

      if (!btn.getAttribute("title")) btn.setAttribute("title", holdCue);
      const baseAria = btn.getAttribute("aria-label") || btn.textContent.trim();
      if (baseAria && !/hold/i.test(baseAria)) {
        btn.setAttribute("aria-label", `${baseAria} — ${holdCue} to confirm`);
      }

      let progress = 0;
      let state = "idle"; // idle | holding | draining
      let raf = null;
      let lastT = 0;
      let activePointer = null;

      const setP = (v) => {
        progress = clamp(v, 0, 1);
        btn.style.setProperty("--ix-hp", progress.toFixed(4));
      };

      const stop = () => {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = null;
        }
      };

      const drain = () => {
        stop();
        if (progress <= 0) {
          btn.classList.remove("is-holding", "is-draining");
          state = "idle";
          return;
        }
        state = "draining";
        btn.classList.remove("is-holding");
        btn.classList.add("is-draining");
        lastT = performance.now();
        const step = (now) => {
          const dt = now - lastT;
          lastT = now;
          // Drain smoothly ~2.4x faster than fill
          setP(progress - (dt / duration) * 2.4);
          if (progress <= 0.001) {
            setP(0);
            btn.classList.remove("is-draining");
            state = "idle";
            raf = null;
            return;
          }
          raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      };

      const complete = () => {
        stop();
        setP(1);
        btn.classList.remove("is-holding", "is-draining");
        btn.classList.add("is-confirmed");
        state = "idle";
        try { navigator.vibrate && navigator.vibrate(25); } catch (_) {}
        btn.dataset.holdPassed = "1";
        btn.click();
        delete btn.dataset.holdPassed;
        setTimeout(() => {
          btn.classList.remove("is-confirmed");
          setP(0);
        }, 280);
      };

      const startHold = () => {
        if (btn.disabled || state === "holding") return;
        stop();
        state = "holding";
        btn.classList.remove("is-draining", "is-confirmed");
        btn.classList.add("is-holding");
        lastT = performance.now();
        const step = (now) => {
          const dt = now - lastT;
          lastT = now;
          setP(progress + dt / duration);
          if (progress >= 1) {
            complete();
            return;
          }
          raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      };

      btn.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        activePointer = e.pointerId;
        startHold();
      });

      const releasePointer = (e) => {
        if (activePointer !== null && e.pointerId !== undefined && e.pointerId !== activePointer) return;
        activePointer = null;
        if (state === "holding") drain();
      };
      btn.addEventListener("pointerup", releasePointer);
      btn.addEventListener("pointerleave", releasePointer);
      btn.addEventListener("pointercancel", releasePointer);

      btn.addEventListener("keydown", (e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      });
      btn.addEventListener("keyup", (e) => {
        if (e.key === " " || e.key === "Enter") {
          if (state === "holding") drain();
        }
      });
      btn.addEventListener("blur", () => {
        if (state === "holding") drain();
      });
    },

    bindGlobal() {
      if (this._bound) return;
      this._bound = true;
      // Capture-phase guard so single clicks never execute protected hold actions
      document.addEventListener(
        "click",
        (e) => {
          const btn = e.target.closest && e.target.closest("[data-hold]");
          if (!btn) return;
          if (btn.dataset.holdPassed === "1") return;
          e.preventDefault();
          e.stopPropagation();
          if (typeof global.toast === "function") {
            global.toast(btn.dataset.holdHint || "Press & hold 1.2s to confirm");
          }
        },
        true,
      );
    },

    hydrate(root = document) {
      root.querySelectorAll("[data-hold]").forEach((b) => this.bindElement(b));
    },
  };

  /* ------------------------------------------------------------------------
     10. LiquidHeart — rising liquid fill, slosh/wave mask & damped settle
     ------------------------------------------------------------------------ */
  const FAV_KEY = "cafe_favs";
  const LiquidHeart = {
    _load() {
      try {
        const arr = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
        return new Set(Array.isArray(arr) ? arr : []);
      } catch (_) {
        return new Set();
      }
    },

    _save(set) {
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(Array.from(set)));
      } catch (_) {}
    },

    isLiked(id) {
      return this._load().has(String(id));
    },

    toggle(id, btn) {
      const set = this._load();
      const k = String(id);
      const next = !set.has(k);
      if (next) set.add(k);
      else set.delete(k);
      this._save(set);

      if (btn) {
        btn.classList.toggle("is-liked", next);
        btn.setAttribute("aria-pressed", next ? "true" : "false");
        btn.setAttribute("aria-label", (next ? "Remove " : "Save ") + (btn.dataset.name || "item") + (next ? " from favorites" : " to favorites"));
        if (!reduced()) {
          btn.classList.remove("is-animating");
          void btn.offsetWidth;
          btn.classList.add("is-animating");
          clearTimeout(btn._ixTimer);
          btn._ixTimer = setTimeout(() => btn.classList.remove("is-animating"), 980);
        }
      }
      return next;
    },

    markup(id, name = "item") {
      const liked = this.isLiked(id);
      const cid = "ix-hc-" + String(id).replace(/[^a-zA-Z0-9_-]/g, "");
      const heartPath =
        "M12 20.6C11.7 20.6 11.4 20.5 11.2 20.3C6.1 15.8 3 12.9 3 9.1C3 6.3 5.2 4 8 4C9.6 4 11.1 4.8 12 6C12.9 4.8 14.4 4 16 4C18.8 4 21 6.3 21 9.1C21 12.9 17.9 15.8 12.8 20.3C12.6 20.5 12.3 20.6 12 20.6Z";
      return `<button type="button" class="ix-heart ${liked ? "is-liked" : ""}"
        data-ix-heart="${esc(id)}" data-name="${esc(name)}"
        aria-pressed="${liked ? "true" : "false"}"
        aria-label="${liked ? "Remove " : "Save "}${esc(name)}${liked ? " from favorites" : " to favorites"}">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <defs>
            <clipPath id="${cid}">
              <path d="${heartPath}" />
            </clipPath>
          </defs>
          <g clip-path="url(#${cid})">
            <g class="ix-liquid-group">
              <path class="ix-wave-back" d="M-12 4 Q-6 1 0 4 T12 4 T24 4 T36 4 L36 30 L-12 30 Z" />
              <path class="ix-wave-front" d="M-12 5 Q-6 8 0 5 T12 5 T24 5 T36 5 L36 30 L-12 30 Z" />
            </g>
          </g>
          <path class="ix-heart-outline" d="${heartPath}" />
        </svg>
      </button>`;
    },

    bindGlobal() {
      if (this._bound) return;
      this._bound = true;
      document.addEventListener("click", (e) => {
        const btn = e.target.closest && e.target.closest("[data-ix-heart]");
        if (!btn) return;
        e.stopPropagation();
        const liked = this.toggle(btn.dataset.ixHeart, btn);
        if (typeof global.toast === "function") {
          global.toast(liked ? `Saved ${btn.dataset.name || "item"} to favorites` : `Removed ${btn.dataset.name || "item"} from favorites`);
        }
      });
    },
  };

  /* ------------------------------------------------------------------------
     Global CafeIX Coordinator
     ------------------------------------------------------------------------ */
  const CafeIX = {
    reduced,
    isTouchLike,
    SearchExpand,
    SkeletonHandoff,
    TabPillGlide,
    ToggleSquash,
    OriginMenu,
    MagneticButton,
    ButtonToProgress,
    VelocityTilt,
    HoldToConfirm,
    LiquidHeart,

    init() {
      SearchExpand.bindGlobal();
      TabPillGlide.bindGlobal();
      HoldToConfirm.bindGlobal();
      LiquidHeart.bindGlobal();
      this.afterRender(document, { animateTabs: false });
    },

    beforeRender() {
      TabPillGlide.capture(document);
    },

    afterRender(root = document, { animateTabs = true } = {}) {
      SearchExpand.hydrate(root);
      TabPillGlide.hydrate(root, { animate: animateTabs });
      MagneticButton.hydrate(root);
      VelocityTilt.hydrate(root);
      HoldToConfirm.hydrate(root);
    },
  };

  global.CafeIX = CafeIX;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => CafeIX.init());
  } else {
    CafeIX.init();
  }
})(window);
