/* ==========================================================================
   NOIR ATELIER — Storefront UI Controllers & Page Renderers
   ========================================================================== */

(function (window, document) {
  'use strict';

  var Store = window.NoirStore;
  var Cart = window.NoirCart;

  function showToast(message) {
    var region = document.getElementById('noir-toast-region');
    if (!region) {
      region = document.createElement('div');
      region.id = 'noir-toast-region';
      region.className = 'toast-region';
      region.setAttribute('aria-live', 'polite');
      document.body.appendChild(region);
    }

    var toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.textContent = message;
    region.appendChild(toast);

    window.setTimeout(function () {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 3000);
  }

  function attachImageFallback(imgEl) {
    if (!imgEl || imgEl.dataset.fallbackBound) return;
    imgEl.dataset.fallbackBound = '1';
    imgEl.addEventListener('error', function () {
      imgEl.src = 'assets/images/plate-detail-fabric.svg';
    });
  }

  function renderProductCard(product) {
    var esc = Store.escapeHtml;
    var effective = Store.getEffectivePrice(product);
    var hasDiscount = effective < Number(product.price);
    var saved = Store.isWishlisted(product.id);
    var primaryImage = (product.images && product.images[0]) || 'assets/images/plate-detail-fabric.svg';
    var tagText = product.newArrival ? 'New' : (product.trending ? 'Trending' : '');

    return (
      '<article class="product-card" data-product-id="' + esc(product.id) + '">' +
        '<div class="product-card-media">' +
          '<a href="product.html?id=' + encodeURIComponent(product.id) + '">' +
            '<img src="' + esc(primaryImage) + '" alt="' + esc(product.name) + '" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src=\'assets/images/plate-detail-fabric.svg\';">' +
          '</a>' +
          '<button type="button" class="wishlist-icon-btn' + (saved ? ' is-saved' : '') + '" data-wishlist-toggle="' + esc(product.id) + '" aria-label="Save ' + esc(product.name) + ' to wishlist" aria-pressed="' + (saved ? 'true' : 'false') + '">' +
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="product-card-body">' +
          '<div class="product-card-meta">' +
            '<span>' + esc(product.category) + '</span>' +
            (tagText ? '<span aria-hidden="true">·</span><span>' + esc(tagText) + '</span>' : '') +
          '</div>' +
          '<h3 class="product-card-title">' +
            '<a href="product.html?id=' + encodeURIComponent(product.id) + '">' + esc(product.name) + '</a>' +
          '</h3>' +
          '<div class="product-card-footer">' +
            '<div class="price-group">' +
              '<span class="price-current tabular-nums">' + Store.formatCurrency(effective) + '</span>' +
              (hasDiscount ? '<span class="price-original tabular-nums">' + Store.formatCurrency(product.price) + '</span>' : '') +
            '</div>' +
            '<button type="button" class="quick-add-btn" data-quick-add="' + esc(product.id) + '">Add</button>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function bindCardInteractions(container) {
    if (!container) return;

    container.querySelectorAll('[data-wishlist-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-wishlist-toggle');
        var res = Store.toggleWishlist(id);
        btn.classList.toggle('is-saved', res.added);
        btn.setAttribute('aria-pressed', res.added ? 'true' : 'false');
        showToast(res.added ? 'Saved to your wishlist.' : 'Removed from your wishlist.');

        if (document.body.dataset.page === 'products' && currentCatalogState.filter === 'wishlist') {
          renderCatalogPage();
        }
        if (document.body.dataset.page === 'cart') {
          renderCartWishlistSection();
        }
      });
    });

    container.querySelectorAll('[data-quick-add]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-quick-add');
        var prod = Store.getProductById(id);
        if (!prod) return;
        Cart.addToCart(id, prod.sizes[0], prod.colors[0], 1);
        showToast('Added "' + prod.name + '" to your bag.');
        Cart.openBagDrawer();
      });
    });
  }

  function initPromoBarAndBanners() {
    var banners = Store.getBanners();
    var bar = document.getElementById('top-promo-bar');
    var barText = document.getElementById('top-promo-text');
    var dismissBtn = document.getElementById('dismiss-promo-btn');

    if (bar && barText) {
      var dismissed = false;
      try {
        dismissed = window.sessionStorage.getItem('noir_promo_dismissed') === '1';
      } catch (e) { /* ignore */ }

      if (!banners.topBarActive || dismissed) {
        bar.hidden = true;
      } else {
        bar.hidden = false;
        barText.textContent = banners.topBarText;
      }
    }

    if (dismissBtn && bar) {
      dismissBtn.addEventListener('click', function () {
        bar.hidden = true;
        try {
          window.sessionStorage.setItem('noir_promo_dismissed', '1');
        } catch (e) { /* ignore */ }
      });
    }

    var kicker = document.getElementById('promo-banner-kicker');
    var title = document.getElementById('promo-banner-title');
    var desc = document.getElementById('promo-banner-desc');
    var cta = document.getElementById('promo-banner-cta');

    if (kicker) kicker.textContent = banners.kicker;
    if (title) title.textContent = banners.title;
    if (desc) desc.textContent = banners.description;
    if (cta) {
      cta.textContent = banners.ctaText || 'Shop the Edit';
      cta.setAttribute('href', banners.ctaLink || 'products.html');
    }
  }

  function initGlobalHeaderControls() {
    var openBagBtn = document.getElementById('open-bag-btn');
    if (openBagBtn) {
      openBagBtn.addEventListener('click', function () {
        Cart.openBagDrawer();
      });
    }

    var openSearchBtn = document.getElementById('open-search-btn');
    if (openSearchBtn) {
      openSearchBtn.addEventListener('click', openSearchModal);
    }

    var mobileToggle = document.getElementById('mobile-menu-toggle');
    if (mobileToggle) {
      mobileToggle.addEventListener('click', openMobileNavDrawer);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        Cart.closeBagDrawer();
        closeSearchModal();
        closeMobileNavDrawer();
      }
    });
  }

  function openMobileNavDrawer() {
    var drawer = document.getElementById('global-mobile-nav');
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.id = 'global-mobile-nav';
      drawer.className = 'mobile-drawer-nav';
      drawer.setAttribute('role', 'dialog');
      drawer.setAttribute('aria-modal', 'true');
      drawer.setAttribute('aria-label', 'Mobile navigation');
      drawer.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">' +
          '<span class="brand-wordmark brand-wordmark-light">NOIR ATELIER</span>' +
          '<button id="close-mobile-nav" type="button" class="btn btn-outline-light btn-sm">Close</button>' +
        '</div>' +
        '<a href="index.html" class="mobile-nav-link">Home</a>' +
        '<a href="products.html" class="mobile-nav-link">Shop Collection</a>' +
        '<a href="products.html?collection=new" class="mobile-nav-link">New Arrivals</a>' +
        '<a href="products.html?filter=wishlist" class="mobile-nav-link">Saved Wishlist</a>' +
        '<a href="cart.html" class="mobile-nav-link">Shopping Bag</a>' +
        '<a href="admin.html" class="mobile-nav-link">Demo Admin</a>';
      document.body.appendChild(drawer);
      document.getElementById('close-mobile-nav').addEventListener('click', closeMobileNavDrawer);
    }
    drawer.hidden = false;
  }

  function closeMobileNavDrawer() {
    var drawer = document.getElementById('global-mobile-nav');
    if (drawer) drawer.hidden = true;
  }

  function openSearchModal() {
    var overlay = document.getElementById('global-search-modal');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'global-search-modal';
      overlay.className = 'modal-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Search catalog');
      overlay.innerHTML =
        '<div class="modal-card">' +
          '<div class="modal-head">' +
            '<h2>Search Catalog</h2>' +
            '<button id="close-search-modal" type="button" class="icon-action-btn" aria-label="Close search">' +
              '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
            '</button>' +
          '</div>' +
          '<form id="modal-search-form" style="padding:18px 22px 12px;">' +
            '<label for="modal-search-input" class="sr-only">Search pieces</label>' +
            '<div style="display:flex;gap:10px;">' +
              '<input id="modal-search-input" type="search" class="input-field" placeholder="Search wool coats, silk, boots...">' +
              '<button type="submit" class="btn btn-primary">Search</button>' +
            '</div>' +
          '</form>' +
          '<div id="modal-search-results" class="search-results-list"></div>' +
        '</div>';
      document.body.appendChild(overlay);

      document.getElementById('close-search-modal').addEventListener('click', closeSearchModal);
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) closeSearchModal();
      });

      var input = document.getElementById('modal-search-input');
      input.addEventListener('input', function () {
        renderSearchModalResults(input.value);
      });

      document.getElementById('modal-search-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var q = input.value.trim();
        window.location.href = q ? 'products.html?q=' + encodeURIComponent(q) : 'products.html';
      });
    }

    overlay.hidden = false;
    var searchInput = document.getElementById('modal-search-input');
    renderSearchModalResults(searchInput.value);
    window.setTimeout(function () { searchInput.focus(); }, 40);
  }

  function closeSearchModal() {
    var overlay = document.getElementById('global-search-modal');
    if (overlay) overlay.hidden = true;
  }

  function renderSearchModalResults(query) {
    var listEl = document.getElementById('modal-search-results');
    if (!listEl) return;

    var q = String(query || '').trim().toLowerCase();
    var products = Store.getProducts();
    var matches = products.filter(function (p) {
      if (!q) return p.featured || p.trending;
      return (
        p.name.toLowerCase().indexOf(q) !== -1 ||
        p.category.toLowerCase().indexOf(q) !== -1 ||
        p.description.toLowerCase().indexOf(q) !== -1
      );
    }).slice(0, 5);

    if (matches.length === 0) {
      listEl.innerHTML = '<p style="margin:0;padding:8px 0;color:#52525B;font-size:13.5px;">No pieces match "' + Store.escapeHtml(query) + '".</p>';
      return;
    }

    var esc = Store.escapeHtml;
    listEl.innerHTML = matches.map(function (p) {
      var img = (p.images && p.images[0]) || 'assets/images/plate-detail-fabric.svg';
      return (
        '<a href="product.html?id=' + encodeURIComponent(p.id) + '" class="search-result-row">' +
          '<img src="' + esc(img) + '" alt="' + esc(p.name) + '" referrerpolicy="no-referrer">' +
          '<div style="flex:1;min-width:0;">' +
            '<div style="font-weight:600;font-size:14px;">' + esc(p.name) + '</div>' +
            '<div style="font-size:12px;color:#71717A;">' + esc(p.category) + '</div>' +
          '</div>' +
          '<span class="price-current tabular-nums">' + Store.formatCurrency(Store.getEffectivePrice(p)) + '</span>' +
        '</a>'
      );
    }).join('');
  }

  /* ========================================================================
     PAGE: HOME (index.html)
     ======================================================================== */

  function initHomePage() {
    var products = Store.getProducts();
    var trendingGrid = document.getElementById('trending-grid');
    var arrivalsGrid = document.getElementById('arrivals-grid');

    if (trendingGrid) {
      var trending = products.filter(function (p) { return p.trending; }).slice(0, 4);
      if (trending.length < 4) trending = products.slice(0, 4);
      trendingGrid.innerHTML = trending.map(renderProductCard).join('');
      bindCardInteractions(trendingGrid);
    }

    if (arrivalsGrid) {
      var arrivals = products.filter(function (p) { return p.newArrival; }).slice(0, 4);
      if (arrivals.length < 4) arrivals = products.slice(4, 8);
      arrivalsGrid.innerHTML = arrivals.map(renderProductCard).join('');
      bindCardInteractions(arrivalsGrid);
    }

    var nlForm = document.getElementById('newsletter-form');
    var nlInput = document.getElementById('newsletter-email');
    var nlFeedback = document.getElementById('newsletter-feedback');

    if (nlForm && nlInput && nlFeedback) {
      nlForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var email = nlInput.value.trim();
        if (!email || email.indexOf('@') === -1 || email.indexOf('.') === -1) {
          nlFeedback.className = 'form-feedback is-error';
          nlFeedback.textContent = 'Please enter a valid email address.';
          return;
        }
        Store.saveNewsletterEmail(email);
        nlFeedback.className = 'form-feedback';
        nlFeedback.textContent = 'Confirmed. Private previews will be dispatched to ' + email + '.';
        nlInput.value = '';
      });
    }
  }

  /* ========================================================================
     PAGE: CATALOG (products.html)
     ======================================================================== */

  var currentCatalogState = {
    category: 'all',
    query: '',
    sort: 'featured',
    filter: '',
    collection: ''
  };

  function initProductsPage() {
    var params = new URLSearchParams(window.location.search);
    currentCatalogState.category = params.get('category') || 'all';
    currentCatalogState.query = params.get('q') || '';
    currentCatalogState.filter = params.get('filter') || '';
    currentCatalogState.collection = params.get('collection') || '';

    var searchInput = document.getElementById('catalog-search');
    var sortSelect = document.getElementById('catalog-sort');
    var resetBtn = document.getElementById('reset-catalog-btn');

    if (searchInput) {
      searchInput.value = currentCatalogState.query;
      searchInput.addEventListener('input', function () {
        currentCatalogState.query = searchInput.value;
        renderCatalogPage();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        currentCatalogState.sort = sortSelect.value;
        renderCatalogPage();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        currentCatalogState.category = 'all';
        currentCatalogState.query = '';
        currentCatalogState.filter = '';
        currentCatalogState.collection = '';
        currentCatalogState.sort = 'featured';
        if (searchInput) searchInput.value = '';
        if (sortSelect) sortSelect.value = 'featured';
        renderCategoryTabs();
        renderCatalogPage();
      });
    }

    renderCategoryTabs();
    renderCatalogPage();
  }

  function renderCategoryTabs() {
    var bar = document.getElementById('category-filters');
    if (!bar) return;

    var categories = Store.getCategories();
    var esc = Store.escapeHtml;
    var tabs = [{ id: 'all', label: 'All Pieces' }];

    categories.forEach(function (cat) {
      tabs.push({ id: cat, label: cat });
    });
    tabs.push({ id: '__wishlist', label: 'Saved Wishlist' });

    bar.innerHTML = tabs.map(function (tab) {
      var active = false;
      if (tab.id === '__wishlist') {
        active = currentCatalogState.filter === 'wishlist';
      } else if (currentCatalogState.filter !== 'wishlist') {
        active = currentCatalogState.category.toLowerCase() === tab.id.toLowerCase();
      }
      return '<button type="button" role="tab" aria-selected="' + (active ? 'true' : 'false') + '" class="filter-tab-btn' + (active ? ' is-active' : '') + '" data-cat-tab="' + esc(tab.id) + '">' + esc(tab.label) + '</button>';
    }).join('');

    bar.querySelectorAll('[data-cat-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-cat-tab');
        if (val === '__wishlist') {
          currentCatalogState.filter = 'wishlist';
          currentCatalogState.category = 'all';
          currentCatalogState.collection = '';
        } else {
          currentCatalogState.filter = '';
          currentCatalogState.collection = '';
          currentCatalogState.category = val;
        }
        renderCategoryTabs();
        renderCatalogPage();
      });
    });
  }

  function renderCatalogPage() {
    var grid = document.getElementById('catalog-grid');
    var emptyEl = document.getElementById('catalog-empty');
    var countEl = document.getElementById('catalog-count');
    var headingEl = document.getElementById('catalog-heading');
    var crumbEl = document.getElementById('catalog-breadcrumb');
    if (!grid) return;

    var products = Store.getProducts().slice();
    var wishlist = Store.getWishlist();
    var q = currentCatalogState.query.trim().toLowerCase();

    var filtered = products.filter(function (p) {
      if (currentCatalogState.filter === 'wishlist' && wishlist.indexOf(p.id) === -1) {
        return false;
      }
      if (currentCatalogState.collection === 'trending' && !p.trending) {
        return false;
      }
      if (currentCatalogState.collection === 'new' && !p.newArrival) {
        return false;
      }
      if (currentCatalogState.category !== 'all' && p.category.toLowerCase() !== currentCatalogState.category.toLowerCase()) {
        return false;
      }
      if (q) {
        var hay = (p.name + ' ' + p.category + ' ' + p.description + ' ' + p.sku).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    if (currentCatalogState.sort === 'price-asc') {
      filtered.sort(function (a, b) { return Store.getEffectivePrice(a) - Store.getEffectivePrice(b); });
    } else if (currentCatalogState.sort === 'price-desc') {
      filtered.sort(function (a, b) { return Store.getEffectivePrice(b) - Store.getEffectivePrice(a); });
    } else if (currentCatalogState.sort === 'discount') {
      filtered.sort(function (a, b) { return Store.getDiscountPercent(b) - Store.getDiscountPercent(a); });
    } else if (currentCatalogState.sort === 'name-asc') {
      filtered.sort(function (a, b) { return a.name.localeCompare(b.name); });
    }

    var titleLabel = 'Ready-to-Wear & Objects';
    if (currentCatalogState.filter === 'wishlist') titleLabel = 'Saved Wishlist';
    else if (currentCatalogState.collection === 'new') titleLabel = 'New Arrivals';
    else if (currentCatalogState.collection === 'trending') titleLabel = 'Trending Pieces';
    else if (currentCatalogState.category !== 'all') titleLabel = currentCatalogState.category;

    if (headingEl) headingEl.textContent = titleLabel;
    if (crumbEl) crumbEl.textContent = titleLabel;
    if (countEl) countEl.textContent = filtered.length + (filtered.length === 1 ? ' piece' : ' pieces');

    if (filtered.length === 0) {
      grid.innerHTML = '';
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;
    grid.innerHTML = filtered.map(renderProductCard).join('');
    bindCardInteractions(grid);
  }

  /* ========================================================================
     PAGE: PRODUCT DETAIL (product.html)
     ======================================================================== */

  function initProductDetailPage() {
    var params = new URLSearchParams(window.location.search);
    var id = params.get('id');
    var products = Store.getProducts();
    var product = id ? Store.getProductById(id) : products[0];

    var layout = document.getElementById('pdp-layout');
    var notFound = document.getElementById('pdp-not-found');

    if (!product) {
      if (layout) layout.hidden = true;
      if (notFound) notFound.hidden = false;
      return;
    }

    document.title = product.name + ' — NOIR ATELIER';

    var esc = Store.escapeHtml;
    var catLink = document.getElementById('pdp-cat-link');
    var crumbName = document.getElementById('pdp-crumb-name');
    var catText = document.getElementById('pdp-category');
    var skuText = document.getElementById('pdp-sku');
    var titleEl = document.getElementById('pdp-title');
    var priceCur = document.getElementById('pdp-price-current');
    var priceOrig = document.getElementById('pdp-price-original');
    var savingsEl = document.getElementById('pdp-savings');
    var descEl = document.getElementById('pdp-description');
    var careEl = document.getElementById('pdp-care-text');

    if (catLink) {
      catLink.textContent = product.category;
      catLink.href = 'products.html?category=' + encodeURIComponent(product.category);
    }
    if (crumbName) crumbName.textContent = product.name;
    if (catText) catText.textContent = product.category;
    if (skuText) skuText.textContent = product.sku || 'NA-ARCHIVE';
    if (titleEl) titleEl.textContent = product.name;
    if (descEl) descEl.textContent = product.description;
    if (careEl && product.care) careEl.textContent = product.care;

    var effective = Store.getEffectivePrice(product);
    var discPct = Store.getDiscountPercent(product);
    if (priceCur) priceCur.textContent = Store.formatCurrency(effective);
    if (priceOrig) priceOrig.textContent = discPct > 0 ? Store.formatCurrency(product.price) : '';
    if (savingsEl) savingsEl.textContent = discPct > 0 ? 'Save ' + discPct + '%' : '';

    // Gallery
    var images = product.images && product.images.length ? product.images : ['assets/images/plate-detail-fabric.svg'];
    var mainImg = document.getElementById('pdp-main-img');
    var thumbsEl = document.getElementById('pdp-thumbs');

    if (mainImg) {
      mainImg.src = images[0];
      mainImg.alt = product.name;
      attachImageFallback(mainImg);
    }

    if (thumbsEl) {
      thumbsEl.innerHTML = images.map(function (src, idx) {
        return (
          '<button type="button" class="pdp-thumb-btn' + (idx === 0 ? ' is-active' : '') + '" data-thumb-idx="' + idx + '" aria-label="View image ' + (idx + 1) + '">' +
            '<img src="' + esc(src) + '" alt="' + esc(product.name) + ' angle ' + (idx + 1) + '" referrerpolicy="no-referrer">' +
          '</button>'
        );
      }).join('');

      thumbsEl.querySelectorAll('[data-thumb-idx]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = Number(btn.getAttribute('data-thumb-idx'));
          if (mainImg) mainImg.src = images[idx];
          thumbsEl.querySelectorAll('.pdp-thumb-btn').forEach(function (b) { b.classList.remove('is-active'); });
          btn.classList.add('is-active');
        });
      });
    }

    // Color & Size selection
    var colors = product.colors && product.colors.length ? product.colors : ['Obsidian'];
    var sizes = product.sizes && product.sizes.length ? product.sizes : ['One Size'];
    var selectedColor = colors[0];
    var selectedSize = sizes[0];
    var qty = 1;

    var colorWrap = document.getElementById('pdp-colors');
    var colorLabel = document.getElementById('pdp-selected-color');
    var sizeWrap = document.getElementById('pdp-sizes');
    var sizeLabel = document.getElementById('pdp-selected-size');

    if (colorLabel) colorLabel.textContent = selectedColor;
    if (sizeLabel) sizeLabel.textContent = selectedSize;

    if (colorWrap) {
      colorWrap.innerHTML = colors.map(function (c, i) {
        return '<button type="button" class="variant-btn' + (i === 0 ? ' is-selected' : '') + '" data-color-opt="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('');
      colorWrap.querySelectorAll('[data-color-opt]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectedColor = btn.getAttribute('data-color-opt');
          if (colorLabel) colorLabel.textContent = selectedColor;
          colorWrap.querySelectorAll('.variant-btn').forEach(function (b) { b.classList.remove('is-selected'); });
          btn.classList.add('is-selected');
        });
      });
    }

    if (sizeWrap) {
      sizeWrap.innerHTML = sizes.map(function (s, i) {
        return '<button type="button" class="variant-btn' + (i === 0 ? ' is-selected' : '') + '" data-size-opt="' + esc(s) + '">' + esc(s) + '</button>';
      }).join('');
      sizeWrap.querySelectorAll('[data-size-opt]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectedSize = btn.getAttribute('data-size-opt');
          if (sizeLabel) sizeLabel.textContent = selectedSize;
          sizeWrap.querySelectorAll('.variant-btn').forEach(function (b) { b.classList.remove('is-selected'); });
          btn.classList.add('is-selected');
        });
      });
    }

    var qtyValEl = document.getElementById('pdp-qty-val');
    var decBtn = document.getElementById('pdp-qty-dec');
    var incBtn = document.getElementById('pdp-qty-inc');

    if (decBtn) {
      decBtn.addEventListener('click', function () {
        qty = Math.max(1, qty - 1);
        if (qtyValEl) qtyValEl.textContent = String(qty);
      });
    }
    if (incBtn) {
      incBtn.addEventListener('click', function () {
        qty = Math.min(20, qty + 1);
        if (qtyValEl) qtyValEl.textContent = String(qty);
      });
    }

    var addBagBtn = document.getElementById('pdp-add-bag');
    if (addBagBtn) {
      addBagBtn.addEventListener('click', function () {
        Cart.addToCart(product.id, selectedSize, selectedColor, qty);
        showToast('Added ' + qty + ' × "' + product.name + '" to your bag.');
        Cart.openBagDrawer();
      });
    }

    var wishBtn = document.getElementById('pdp-wishlist-btn');
    if (wishBtn) {
      var syncWishState = function () {
        var saved = Store.isWishlisted(product.id);
        wishBtn.classList.toggle('is-saved', saved);
        wishBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
        var span = wishBtn.querySelector('span');
        if (span) span.textContent = saved ? 'Saved' : 'Wishlist';
      };
      syncWishState();
      wishBtn.addEventListener('click', function () {
        var res = Store.toggleWishlist(product.id);
        syncWishState();
        showToast(res.added ? 'Saved to wishlist.' : 'Removed from wishlist.');
      });
    }

    // Related products
    var relatedGrid = document.getElementById('pdp-related');
    if (relatedGrid) {
      var related = products.filter(function (p) {
        return p.id !== product.id && p.category === product.category;
      });
      if (related.length < 4) {
        products.forEach(function (p) {
          if (p.id !== product.id && related.indexOf(p) === -1 && related.length < 4) {
            related.push(p);
          }
        });
      }
      relatedGrid.innerHTML = related.slice(0, 4).map(renderProductCard).join('');
      bindCardInteractions(relatedGrid);
    }
  }

  /* ========================================================================
     PAGE: CART (cart.html)
     ======================================================================== */

  function initCartPage() {
    window.onNoirCartUpdated = renderCartPage;

    var clearBtn = document.getElementById('clear-cart-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        Cart.clearCart();
        showToast('Shopping bag cleared.');
        renderCartPage();
      });
    }

    var promoForm = document.getElementById('promo-code-form');
    var promoInput = document.getElementById('promo-code-input');
    var promoMsg = document.getElementById('promo-code-feedback');

    if (promoForm && promoInput && promoMsg) {
      var existingPromo = Cart.getAppliedPromo();
      if (existingPromo) {
        promoInput.value = existingPromo.code;
      }

      promoForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var res = Cart.applyPromoCode(promoInput.value);
        promoMsg.className = 'form-feedback' + (res.valid ? '' : ' is-error');
        promoMsg.textContent = res.message;
        renderCartPage();
      });
    }

    renderCartPage();
    renderCartWishlistSection();
  }

  function renderCartPage() {
    var filledLayout = document.getElementById('cart-filled-layout');
    var emptyEl = document.getElementById('cart-empty');
    var itemsWrap = document.getElementById('cart-items-container');
    if (!filledLayout || !itemsWrap) return;

    var totals = Cart.calculateTotals();
    var esc = Store.escapeHtml;

    if (totals.items.length === 0) {
      filledLayout.hidden = true;
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    filledLayout.hidden = false;
    if (emptyEl) emptyEl.hidden = true;

    itemsWrap.innerHTML = totals.items.map(function (item) {
      var img = (item.product.images && item.product.images[0]) || 'assets/images/plate-detail-fabric.svg';
      return (
        '<article class="cart-item-row">' +
          '<a href="product.html?id=' + encodeURIComponent(item.product.id) + '" class="cart-item-thumb">' +
            '<img src="' + esc(img) + '" alt="' + esc(item.product.name) + '" referrerpolicy="no-referrer">' +
          '</a>' +
          '<div class="cart-item-info">' +
            '<h2 class="cart-item-title"><a href="product.html?id=' + encodeURIComponent(item.product.id) + '">' + esc(item.product.name) + '</a></h2>' +
            '<p class="cart-item-variants">' + esc(item.product.category) + ' · Size ' + esc(item.size) + ' · ' + esc(item.color) + '</p>' +
            '<div class="cart-item-controls">' +
              '<div class="qty-stepper">' +
                '<button type="button" class="qty-btn" data-cart-dec="' + esc(item.key) + '" aria-label="Decrease quantity">&minus;</button>' +
                '<span class="qty-val tabular-nums">' + item.qty + '</span>' +
                '<button type="button" class="qty-btn" data-cart-inc="' + esc(item.key) + '" aria-label="Increase quantity">+</button>' +
              '</div>' +
              '<button type="button" class="text-link" data-move-wish="' + esc(item.key) + '" data-prod-id="' + esc(item.product.id) + '">Move to Wishlist</button>' +
              '<button type="button" class="text-link" data-cart-remove="' + esc(item.key) + '">Remove</button>' +
            '</div>' +
          '</div>' +
          '<div class="cart-item-price-col">' +
            '<span class="price-current tabular-nums">' + Store.formatCurrency(item.lineTotal) + '</span>' +
            '<span style="font-size:12px;color:#71717A;" class="tabular-nums">' + Store.formatCurrency(item.unitPrice) + ' each</span>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    itemsWrap.querySelectorAll('[data-cart-inc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-cart-inc');
        var found = totals.items.find(function (x) { return x.key === key; });
        if (found) Cart.updateQuantity(key, found.qty + 1);
      });
    });

    itemsWrap.querySelectorAll('[data-cart-dec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-cart-dec');
        var found = totals.items.find(function (x) { return x.key === key; });
        if (found) Cart.updateQuantity(key, found.qty - 1);
      });
    });

    itemsWrap.querySelectorAll('[data-cart-remove]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Cart.removeItem(btn.getAttribute('data-cart-remove'));
        showToast('Item removed from bag.');
      });
    });

    itemsWrap.querySelectorAll('[data-move-wish]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var prodId = btn.getAttribute('data-prod-id');
        if (!Store.isWishlisted(prodId)) Store.toggleWishlist(prodId);
        Cart.removeItem(btn.getAttribute('data-move-wish'));
        renderCartWishlistSection();
        showToast('Moved to your wishlist.');
      });
    });

    var subEl = document.getElementById('cart-subtotal');
    var discRow = document.getElementById('cart-discount-row');
    var discLabel = document.getElementById('cart-discount-label');
    var discAmt = document.getElementById('cart-discount-amount');
    var shipEl = document.getElementById('cart-shipping');
    var totEl = document.getElementById('cart-total');

    if (subEl) subEl.textContent = Store.formatCurrency(totals.subtotal);
    if (discRow && discLabel && discAmt) {
      if (totals.discount > 0 && totals.promo) {
        discRow.hidden = false;
        discLabel.textContent = totals.promo.code;
        discAmt.textContent = '-' + Store.formatCurrency(totals.discount);
      } else {
        discRow.hidden = true;
      }
    }
    if (shipEl) shipEl.textContent = totals.shipping === 0 ? 'Complimentary' : Store.formatCurrency(totals.shipping);
    if (totEl) totEl.textContent = Store.formatCurrency(totals.total);
  }

  function renderCartWishlistSection() {
    var section = document.getElementById('cart-wishlist-section');
    var grid = document.getElementById('cart-wishlist-grid');
    if (!section || !grid) return;

    var ids = Store.getWishlist();
    var products = ids.map(Store.getProductById).filter(Boolean);

    if (products.length === 0) {
      section.hidden = true;
      return;
    }

    section.hidden = false;
    grid.innerHTML = products.slice(0, 4).map(renderProductCard).join('');
    bindCardInteractions(grid);
  }

  /* ========================================================================
     PAGE: CHECKOUT (checkout.html)
     ======================================================================== */

  function initCheckoutPage() {
    var activeLayout = document.getElementById('checkout-active-layout');
    var emptyEl = document.getElementById('checkout-empty');
    var confEl = document.getElementById('checkout-confirmation');
    var form = document.getElementById('checkout-form');
    var errEl = document.getElementById('checkout-error');

    var totals = Cart.calculateTotals();
    if (totals.items.length === 0) {
      if (activeLayout) activeLayout.hidden = true;
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    var listEl = document.getElementById('checkout-items-list');
    var esc = Store.escapeHtml;
    if (listEl) {
      listEl.innerHTML = totals.items.map(function (item) {
        var img = (item.product.images && item.product.images[0]) || 'assets/images/plate-detail-fabric.svg';
        return (
          '<div class="checkout-mini-item">' +
            '<div class="checkout-mini-left">' +
              '<img src="' + esc(img) + '" alt="' + esc(item.product.name) + '" referrerpolicy="no-referrer">' +
              '<div>' +
                '<div style="font-weight:600;">' + esc(item.product.name) + '</div>' +
                '<div style="font-size:12px;color:#52525B;">Qty ' + item.qty + ' · ' + esc(item.size) + ' · ' + esc(item.color) + '</div>' +
              '</div>' +
            '</div>' +
            '<span class="tabular-nums">' + Store.formatCurrency(item.lineTotal) + '</span>' +
          '</div>'
        );
      }).join('');
    }

    var subEl = document.getElementById('chk-subtotal');
    var discRow = document.getElementById('chk-discount-row');
    var discLabel = document.getElementById('chk-discount-label');
    var discAmt = document.getElementById('chk-discount-amount');
    var shipEl = document.getElementById('chk-shipping');
    var totEl = document.getElementById('chk-total');

    if (subEl) subEl.textContent = Store.formatCurrency(totals.subtotal);
    if (discRow && discLabel && discAmt && totals.discount > 0 && totals.promo) {
      discRow.hidden = false;
      discLabel.textContent = totals.promo.code;
      discAmt.textContent = '-' + Store.formatCurrency(totals.discount);
    }
    if (shipEl) shipEl.textContent = totals.shipping === 0 ? 'Complimentary' : Store.formatCurrency(totals.shipping);
    if (totEl) totEl.textContent = Store.formatCurrency(totals.total);

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (errEl) errEl.textContent = '';

        var name = document.getElementById('chk-name').value.trim();
        var email = document.getElementById('chk-email').value.trim();
        var phone = document.getElementById('chk-phone').value.trim();
        var address = document.getElementById('chk-address').value.trim();
        var city = document.getElementById('chk-city').value.trim();
        var postal = document.getElementById('chk-postal').value.trim();
        var country = document.getElementById('chk-country').value;
        var payRadio = form.querySelector('input[name="paymentMethod"]:checked');
        var paymentMethod = payRadio ? payRadio.value : 'Demo Card Settlement';

        if (!name || !email || email.indexOf('@') === -1 || !phone || !address || !city || !postal) {
          if (errEl) errEl.textContent = 'Please complete all required contact and shipping fields.';
          return;
        }

        var currentTotals = Cart.calculateTotals();
        var orderId = 'NA-' + Math.floor(1050 + Math.random() * 8900);
        var orderRecord = {
          id: orderId,
          customerName: name,
          email: email,
          phone: phone,
          address: address,
          city: city,
          postal: postal,
          country: country,
          paymentMethod: paymentMethod,
          status: 'Confirmed',
          createdAt: new Date().toISOString(),
          subtotal: currentTotals.subtotal,
          discount: currentTotals.discount,
          shipping: currentTotals.shipping,
          total: currentTotals.total,
          items: currentTotals.items.map(function (it) {
            return {
              id: it.product.id,
              name: it.product.name,
              size: it.size,
              color: it.color,
              qty: it.qty,
              unitPrice: it.unitPrice
            };
          })
        };

        Store.addOrder(orderRecord);
        Cart.clearCart();

        if (activeLayout) activeLayout.hidden = true;
        if (confEl) {
          confEl.hidden = false;
          document.getElementById('conf-order-title').textContent = 'Order #' + orderId + ' Confirmed — Preparing Shipment';
          document.getElementById('conf-customer-name').textContent = name;
          document.getElementById('conf-order-id').textContent = orderId;
          document.getElementById('conf-order-date').textContent = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
          document.getElementById('conf-payment-method').textContent = paymentMethod;
          document.getElementById('conf-total').textContent = Store.formatCurrency(orderRecord.total);

          var confItems = document.getElementById('conf-items-list');
          confItems.innerHTML = orderRecord.items.map(function (it) {
            return (
              '<div class="summary-row">' +
                '<span>' + esc(it.qty) + ' × ' + esc(it.name) + ' (' + esc(it.size) + ', ' + esc(it.color) + ')</span>' +
                '<span class="tabular-nums">' + Store.formatCurrency(it.unitPrice * it.qty) + '</span>' +
              '</div>'
            );
          }).join('');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* ========================================================================
     BOOTSTRAP
     ======================================================================== */

  document.addEventListener('DOMContentLoaded', function () {
    initPromoBarAndBanners();
    initGlobalHeaderControls();
    Cart.syncCartUI();

    var page = document.body.dataset.page;
    if (page === 'home') initHomePage();
    else if (page === 'products') initProductsPage();
    else if (page === 'product') initProductDetailPage();
    else if (page === 'cart') initCartPage();
    else if (page === 'checkout') initCheckoutPage();
  });
})(window, document);
