/* ==========================================================================
   NOIR ATELIER — Shopping Cart, Promo Codes & Slide-Over Bag Drawer
   ========================================================================== */

(function (window) {
  'use strict';

  var CART_KEY = 'noir_cart_v1';
  var PROMO_KEY = 'noir_promo_v1';
  var FREE_SHIPPING_THRESHOLD = 500;
  var STANDARD_SHIPPING_FEE = 25;

  function getCart() {
    try {
      var raw = window.localStorage.getItem(CART_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.warn('Unable to read cart from LocalStorage', err);
      return [];
    }
  }

  function saveCart(items) {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch (err) {
      console.error('Unable to save cart to LocalStorage', err);
    }
    syncCartUI();
  }

  function getAppliedPromo() {
    try {
      var raw = window.localStorage.getItem(PROMO_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  function setAppliedPromo(promoObj) {
    try {
      if (promoObj) {
        window.localStorage.setItem(PROMO_KEY, JSON.stringify(promoObj));
      } else {
        window.localStorage.removeItem(PROMO_KEY);
      }
    } catch (err) {
      console.warn('Unable to store promo code', err);
    }
  }

  function makeItemKey(productId, size, color) {
    return [productId, size || 'One Size', color || 'Standard'].join('::');
  }

  function addToCart(productId, size, color, qty) {
    var product = window.NoirStore.getProductById(productId);
    if (!product) return false;

    var chosenSize = size || (product.sizes && product.sizes[0]) || 'One Size';
    var chosenColor = color || (product.colors && product.colors[0]) || 'Obsidian';
    var quantity = Math.max(1, parseInt(qty, 10) || 1);
    var key = makeItemKey(productId, chosenSize, chosenColor);

    var cart = getCart();
    var existing = null;
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].key === key) {
        existing = cart[i];
        break;
      }
    }

    if (existing) {
      existing.qty += quantity;
    } else {
      cart.push({
        key: key,
        productId: productId,
        size: chosenSize,
        color: chosenColor,
        qty: quantity
      });
    }

    saveCart(cart);
    return true;
  }

  function updateQuantity(key, nextQty) {
    var cart = getCart();
    var updated = [];
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].key === key) {
        if (nextQty > 0) {
          cart[i].qty = nextQty;
          updated.push(cart[i]);
        }
      } else {
        updated.push(cart[i]);
      }
    }
    saveCart(updated);
  }

  function removeItem(key) {
    var cart = getCart().filter(function (item) {
      return item.key !== key;
    });
    saveCart(cart);
  }

  function clearCart() {
    saveCart([]);
    setAppliedPromo(null);
  }

  function getHydratedItems() {
    var cart = getCart();
    var hydrated = [];
    for (var i = 0; i < cart.length; i++) {
      var entry = cart[i];
      var product = window.NoirStore.getProductById(entry.productId);
      if (!product) continue;
      var unitPrice = window.NoirStore.getEffectivePrice(product);
      hydrated.push({
        key: entry.key,
        product: product,
        size: entry.size,
        color: entry.color,
        qty: entry.qty,
        unitPrice: unitPrice,
        lineTotal: unitPrice * entry.qty
      });
    }
    return hydrated;
  }

  function applyPromoCode(rawCode) {
    var code = String(rawCode || '').trim().toUpperCase();
    if (!code) {
      setAppliedPromo(null);
      return { valid: false, message: 'Enter a promotional code.' };
    }

    var banners = window.NoirStore.getBanners();
    var adminCode = String(banners.promoCode || 'ATELIER15').trim().toUpperCase();
    var adminDiscount = Number(banners.discountPercent) || 15;

    if (code === adminCode && adminDiscount > 0) {
      var promo = { code: adminCode, percent: adminDiscount };
      setAppliedPromo(promo);
      return { valid: true, promo: promo, message: adminCode + ' applied (' + adminDiscount + '% off).' };
    }

    if (code === 'WELCOME10') {
      var welcome = { code: 'WELCOME10', percent: 10 };
      setAppliedPromo(welcome);
      return { valid: true, promo: welcome, message: 'WELCOME10 applied (10% off).' };
    }

    return { valid: false, message: 'Code not recognized. Try ' + adminCode + '.' };
  }

  function calculateTotals() {
    var items = getHydratedItems();
    var subtotal = 0;
    var itemCount = 0;

    for (var i = 0; i < items.length; i++) {
      subtotal += items[i].lineTotal;
      itemCount += items[i].qty;
    }

    var promo = getAppliedPromo();
    var discount = 0;
    if (promo && promo.percent > 0 && subtotal > 0) {
      discount = Math.round(subtotal * (promo.percent / 100) * 100) / 100;
    }

    var afterDiscount = Math.max(0, subtotal - discount);
    var shipping = afterDiscount === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    var total = afterDiscount + shipping;

    return {
      items: items,
      itemCount: itemCount,
      subtotal: subtotal,
      promo: promo,
      discount: discount,
      shipping: shipping,
      total: total
    };
  }

  function ensureBagDrawerDOM() {
    if (document.getElementById('global-bag-backdrop')) return;

    var wrapper = document.createElement('div');
    wrapper.id = 'global-bag-backdrop';
    wrapper.className = 'drawer-backdrop';
    wrapper.hidden = true;
    wrapper.innerHTML =
      '<aside class="bag-drawer" role="dialog" aria-modal="true" aria-labelledby="bag-drawer-title">' +
        '<div class="drawer-head">' +
          '<h2 id="bag-drawer-title">Shopping Bag</h2>' +
          '<button id="close-bag-drawer" type="button" class="icon-action-btn" aria-label="Close shopping bag">' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
          '</button>' +
        '</div>' +
        '<div id="bag-drawer-body" class="drawer-body"></div>' +
        '<div id="bag-drawer-foot" class="drawer-foot"></div>' +
      '</aside>';

    document.body.appendChild(wrapper);

    var closeBtn = document.getElementById('close-bag-drawer');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeBagDrawer);
    }
    wrapper.addEventListener('click', function (e) {
      if (e.target === wrapper) closeBagDrawer();
    });
  }

  function renderBagDrawer() {
    ensureBagDrawerDOM();
    var body = document.getElementById('bag-drawer-body');
    var foot = document.getElementById('bag-drawer-foot');
    if (!body || !foot) return;

    var totals = calculateTotals();
    var escapeHtml = window.NoirStore.escapeHtml;
    var formatCurrency = window.NoirStore.formatCurrency;

    if (totals.items.length === 0) {
      body.innerHTML =
        '<div class="empty-state">' +
          '<h2>Your bag is empty</h2>' +
          '<p>Discover sculpted wool outerwear, silk dresses, and Italian leather goods.</p>' +
          '<a href="products.html" class="btn btn-primary">Explore Collection</a>' +
        '</div>';
      foot.innerHTML = '';
      return;
    }

    var html = '';
    for (var i = 0; i < totals.items.length; i++) {
      var item = totals.items[i];
      var img = (item.product.images && item.product.images[0]) || 'assets/images/prod-overcoat.jpg';
      html +=
        '<div class="drawer-item">' +
          '<img src="' + escapeHtml(img) + '" alt="' + escapeHtml(item.product.name) + '" referrerpolicy="no-referrer">' +
          '<div>' +
            '<div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;">' +
              '<a href="product.html?id=' + encodeURIComponent(item.product.id) + '" style="font-weight:600;font-size:14px;">' + escapeHtml(item.product.name) + '</a>' +
              '<button type="button" class="text-link" style="font-size:12px;" data-drawer-remove="' + escapeHtml(item.key) + '">Remove</button>' +
            '</div>' +
            '<p style="margin:4px 0 8px;font-size:12.5px;color:#52525B;">' + escapeHtml(item.size) + ' · ' + escapeHtml(item.color) + '</p>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
              '<div class="qty-stepper" style="height:32px;">' +
                '<button type="button" class="qty-btn" style="width:28px;" data-drawer-dec="' + escapeHtml(item.key) + '" aria-label="Decrease">&minus;</button>' +
                '<span class="qty-val tabular-nums" style="min-width:24px;font-size:13px;">' + item.qty + '</span>' +
                '<button type="button" class="qty-btn" style="width:28px;" data-drawer-inc="' + escapeHtml(item.key) + '" aria-label="Increase">+</button>' +
              '</div>' +
              '<span class="price-current tabular-nums">' + formatCurrency(item.lineTotal) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>';
    }
    body.innerHTML = html;

    foot.innerHTML =
      '<div class="summary-row" style="font-weight:600;">' +
        '<span>Subtotal</span>' +
        '<span class="tabular-nums">' + formatCurrency(totals.subtotal) + '</span>' +
      '</div>' +
      '<p style="margin:0;font-size:12px;color:#52525B;">' +
        (totals.shipping === 0 ? 'Qualifies for complimentary express shipping.' : 'Add ' + formatCurrency(FREE_SHIPPING_THRESHOLD - totals.subtotal) + ' more for complimentary shipping.') +
      '</p>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">' +
        '<a href="cart.html" class="btn btn-outline">View Bag</a>' +
        '<a href="checkout.html" class="btn btn-primary">Checkout</a>' +
      '</div>';

    body.querySelectorAll('[data-drawer-remove]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        removeItem(btn.getAttribute('data-drawer-remove'));
      });
    });

    body.querySelectorAll('[data-drawer-inc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-drawer-inc');
        var found = totals.items.find(function (x) { return x.key === key; });
        if (found) updateQuantity(key, found.qty + 1);
      });
    });

    body.querySelectorAll('[data-drawer-dec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-drawer-dec');
        var found = totals.items.find(function (x) { return x.key === key; });
        if (found) updateQuantity(key, found.qty - 1);
      });
    });
  }

  function openBagDrawer() {
    renderBagDrawer();
    var backdrop = document.getElementById('global-bag-backdrop');
    if (backdrop) {
      backdrop.hidden = false;
    }
  }

  function closeBagDrawer() {
    var backdrop = document.getElementById('global-bag-backdrop');
    if (backdrop) {
      backdrop.hidden = true;
    }
  }

  function syncCartUI() {
    var totals = calculateTotals();
    var countEls = document.querySelectorAll('[data-cart-count]');
    countEls.forEach(function (el) {
      el.textContent = String(totals.itemCount);
    });

    var backdrop = document.getElementById('global-bag-backdrop');
    if (backdrop && !backdrop.hidden) {
      renderBagDrawer();
    }

    if (typeof window.onNoirCartUpdated === 'function') {
      window.onNoirCartUpdated(totals);
    }
  }

  window.NoirCart = {
    getCart: getCart,
    addToCart: addToCart,
    updateQuantity: updateQuantity,
    removeItem: removeItem,
    clearCart: clearCart,
    getAppliedPromo: getAppliedPromo,
    applyPromoCode: applyPromoCode,
    calculateTotals: calculateTotals,
    openBagDrawer: openBagDrawer,
    closeBagDrawer: closeBagDrawer,
    syncCartUI: syncCartUI
  };
})(window);
