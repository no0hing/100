/* ==========================================================================
   NOIR ATELIER — Demo Admin Dashboard Controller (Frontend-Only LocalStorage)
   ========================================================================== */

(function (window, document) {
  'use strict';

  var Store = window.NoirStore;
  var ADMIN_SESSION_KEY = 'noir_admin_demo_session';
  var pendingDeleteId = null;
  var pendingResetConfirm = false;

  function showAdminToast(msg) {
    var region = document.getElementById('noir-toast-region');
    if (!region) {
      region = document.createElement('div');
      region.id = 'noir-toast-region';
      region.className = 'toast-region';
      region.setAttribute('aria-live', 'polite');
      document.body.appendChild(region);
    }
    var item = document.createElement('div');
    item.className = 'toast-item';
    item.textContent = msg;
    region.appendChild(item);
    window.setTimeout(function () {
      if (item.parentNode) item.parentNode.removeChild(item);
    }, 3000);
  }

  function isLoggedIn() {
    try {
      return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function setLoggedIn(flag) {
    try {
      if (flag) window.sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
      else window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch (e) { /* ignore */ }
  }

  function toggleAuthView() {
    var loginView = document.getElementById('admin-login-view');
    var dashView = document.getElementById('admin-dashboard-view');
    if (!loginView || !dashView) return;

    var authed = isLoggedIn();
    loginView.hidden = authed;
    dashView.hidden = !authed;

    if (authed) {
      var hashTab = window.location.hash ? window.location.hash.replace('#', '') : 'overview';
      var validTabs = ['overview', 'products', 'categories', 'banners', 'orders', 'settings'];
      switchTab(validTabs.indexOf(hashTab) !== -1 ? hashTab : 'overview');
      renderAllAdminViews();
    }
  }

  function switchTab(tabName) {
    var navBtns = document.querySelectorAll('[data-admin-tab]');
    var panels = document.querySelectorAll('.admin-tab-panel');
    var breadcrumb = document.getElementById('admin-breadcrumb');
    var labels = {
      overview: 'Dashboard / Overview',
      products: 'Dashboard / Products',
      categories: 'Dashboard / Categories',
      banners: 'Dashboard / Promo Banners',
      orders: 'Dashboard / Demo Orders',
      settings: 'Dashboard / Data & Reset'
    };

    navBtns.forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-admin-tab') === tabName);
    });

    panels.forEach(function (panel) {
      panel.hidden = panel.id !== 'tab-' + tabName;
    });

    if (breadcrumb) {
      breadcrumb.textContent = labels[tabName] || 'Dashboard';
    }

    var sidebar = document.querySelector('.admin-sidebar');
    if (sidebar) sidebar.classList.remove('is-open');
  }

  function renderAllAdminViews() {
    renderOverview();
    renderProductsTable();
    renderCategoriesTable();
    populateBannerForm();
    renderOrdersTable();
  }

  /* ========================================================================
     OVERVIEW
     ======================================================================== */

  function renderOverview() {
    var products = Store.getProducts();
    var orders = Store.getOrders();
    var categories = Store.getCategories();

    var revenue = orders.reduce(function (sum, ord) {
      return sum + (Number(ord.total) || 0);
    }, 0);

    var kpiProd = document.getElementById('kpi-products');
    var kpiOrd = document.getElementById('kpi-orders');
    var kpiRev = document.getElementById('kpi-revenue');
    var kpiCat = document.getElementById('kpi-categories');

    if (kpiProd) kpiProd.textContent = String(products.length);
    if (kpiOrd) kpiOrd.textContent = String(orders.length);
    if (kpiRev) kpiRev.textContent = Store.formatCurrency(revenue);
    if (kpiCat) kpiCat.textContent = String(categories.length);

    var tbody = document.getElementById('overview-orders-tbody');
    if (!tbody) return;
    var esc = Store.escapeHtml;

    if (orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6">No demo orders recorded yet.</td></tr>';
      return;
    }

    tbody.innerHTML = orders.slice(0, 5).map(function (ord) {
      var itemCount = (ord.items || []).reduce(function (s, it) { return s + (it.qty || 1); }, 0);
      var dateStr = ord.createdAt ? new Date(ord.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
      return (
        '<tr>' +
          '<td class="mono-inline tabular-nums">' + esc(ord.id) + '</td>' +
          '<td>' + esc(ord.customerName) + '</td>' +
          '<td class="tabular-nums">' + itemCount + '</td>' +
          '<td class="mono-inline tabular-nums">' + Store.formatCurrency(ord.total) + '</td>' +
          '<td>' + esc(ord.status) + '</td>' +
          '<td>' + esc(dateStr) + '</td>' +
        '</tr>'
      );
    }).join('');
  }

  /* ========================================================================
     PRODUCTS CRUD + INLINE PRICE + IMAGE UPLOAD
     ======================================================================== */

  function renderProductsTable() {
    var tbody = document.getElementById('admin-products-tbody');
    var searchEl = document.getElementById('admin-prod-search');
    if (!tbody) return;

    var q = searchEl ? searchEl.value.trim().toLowerCase() : '';
    var products = Store.getProducts().filter(function (p) {
      if (!q) return true;
      return (p.name + ' ' + p.sku + ' ' + p.category).toLowerCase().indexOf(q) !== -1;
    });

    var esc = Store.escapeHtml;

    if (products.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6">No matching products in catalog.</td></tr>';
      return;
    }

    tbody.innerHTML = products.map(function (p) {
      var img = (p.images && p.images[0]) || 'assets/images/plate-detail-fabric.svg';
      var flags = [];
      if (p.trending) flags.push('Trending');
      if (p.newArrival) flags.push('New');
      if (p.featured) flags.push('Featured');
      var isDeleting = pendingDeleteId === p.id;

      return (
        '<tr>' +
          '<td>' +
            '<div class="admin-prod-cell">' +
              '<img src="' + esc(img) + '" alt="' + esc(p.name) + '" onerror="this.onerror=null;this.src=\'assets/images/plate-detail-fabric.svg\';">' +
              '<div>' +
                '<div style="font-weight:600;">' + esc(p.name) + '</div>' +
                '<div style="font-size:12px;color:#71717A;" class="mono-inline">' + esc(p.sku) + '</div>' +
              '</div>' +
            '</div>' +
          '</td>' +
          '<td>' + esc(p.category) + '</td>' +
          '<td><input type="number" min="1" step="1" class="inline-price-input tabular-nums" value="' + esc(p.price) + '" data-inline-price="' + esc(p.id) + '" aria-label="Regular price for ' + esc(p.name) + '"></td>' +
          '<td><input type="number" min="0" step="1" class="inline-price-input tabular-nums" value="' + esc(p.discountPrice || '') + '" placeholder="—" data-inline-sale="' + esc(p.id) + '" aria-label="Sale price for ' + esc(p.name) + '"></td>' +
          '<td style="font-size:12.5px;color:#52525B;">' + (flags.length ? esc(flags.join(' · ')) : 'Standard') + '</td>' +
          '<td class="text-right">' +
            '<div class="admin-row-actions">' +
              '<button type="button" class="btn btn-outline btn-sm" data-edit-prod="' + esc(p.id) + '">Edit</button>' +
              '<button type="button" class="btn ' + (isDeleting ? 'btn-danger' : 'btn-outline') + ' btn-sm" data-delete-prod="' + esc(p.id) + '">' + (isDeleting ? 'Confirm Delete' : 'Delete') + '</button>' +
            '</div>' +
          '</td>' +
        '</tr>'
      );
    }).join('');

    // Bind inline regular price edit
    tbody.querySelectorAll('[data-inline-price]').forEach(function (input) {
      input.addEventListener('change', function () {
        var id = input.getAttribute('data-inline-price');
        var val = Number(input.value);
        if (!(val > 0)) {
          renderProductsTable();
          return;
        }
        var list = Store.getProducts();
        var item = list.find(function (x) { return x.id === id; });
        if (item) {
          item.price = val;
          Store.saveProducts(list);
          showAdminToast('Updated price for ' + item.name + '.');
        }
      });
    });

    // Bind inline sale price edit
    tbody.querySelectorAll('[data-inline-sale]').forEach(function (input) {
      input.addEventListener('change', function () {
        var id = input.getAttribute('data-inline-sale');
        var raw = input.value.trim();
        var val = raw === '' ? 0 : Number(raw);
        var list = Store.getProducts();
        var item = list.find(function (x) { return x.id === id; });
        if (item) {
          item.discountPrice = val > 0 && val < item.price ? val : 0;
          Store.saveProducts(list);
          renderProductsTable();
          showAdminToast('Updated sale price for ' + item.name + '.');
        }
      });
    });

    // Bind edit button
    tbody.querySelectorAll('[data-edit-prod]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openProductModal(btn.getAttribute('data-edit-prod'));
      });
    });

    // Bind two-click safe delete button
    tbody.querySelectorAll('[data-delete-prod]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-delete-prod');
        if (pendingDeleteId !== id) {
          pendingDeleteId = id;
          renderProductsTable();
          return;
        }
        pendingDeleteId = null;
        var next = Store.getProducts().filter(function (x) { return x.id !== id; });
        Store.saveProducts(next);
        renderAllAdminViews();
        showAdminToast('Product removed from local catalog.');
      });
    });
  }

  function populateCategorySelect(selectedCat) {
    var select = document.getElementById('prod-category');
    if (!select) return;
    var cats = Store.getCategories();
    var esc = Store.escapeHtml;
    select.innerHTML = cats.map(function (c) {
      return '<option value="' + esc(c) + '"' + (c === selectedCat ? ' selected' : '') + '>' + esc(c) + '</option>';
    }).join('');
  }

  function openProductModal(productId) {
    var modal = document.getElementById('admin-product-modal');
    var titleEl = document.getElementById('prod-modal-title');
    var errEl = document.getElementById('prod-form-error');
    var preview = document.getElementById('prod-image-preview');
    var fileInput = document.getElementById('prod-image-upload');
    if (!modal) return;

    if (errEl) errEl.textContent = '';
    if (fileInput) fileInput.value = '';

    var prod = productId ? Store.getProductById(productId) : null;
    populateCategorySelect(prod ? prod.category : Store.getCategories()[0]);

    document.getElementById('prod-edit-id').value = prod ? prod.id : '';
    document.getElementById('prod-name').value = prod ? prod.name : '';
    document.getElementById('prod-price').value = prod ? prod.price : '';
    document.getElementById('prod-discount-price').value = prod && prod.discountPrice ? prod.discountPrice : '';
    document.getElementById('prod-sku').value = prod ? prod.sku : 'NA-' + Math.floor(100 + Math.random() * 899);
    document.getElementById('prod-sizes').value = prod && prod.sizes ? prod.sizes.join(', ') : 'XS, S, M, L, XL';
    document.getElementById('prod-colors').value = prod && prod.colors ? prod.colors.join(', ') : 'Obsidian Black, Deep Violet';
    document.getElementById('prod-desc').value = prod ? prod.description : '';
    document.getElementById('prod-trending').checked = prod ? Boolean(prod.trending) : false;
    document.getElementById('prod-new').checked = prod ? Boolean(prod.newArrival) : true;
    document.getElementById('prod-featured').checked = prod ? Boolean(prod.featured) : false;

    var imgUrl = prod && prod.images && prod.images[0] ? prod.images[0] : 'assets/images/prod-overcoat.jpg';
    document.getElementById('prod-image-url').value = imgUrl;
    if (preview) preview.src = imgUrl;

    if (titleEl) titleEl.textContent = prod ? 'Edit Product' : 'Add New Product';
    modal.hidden = false;
  }

  function closeProductModal() {
    var modal = document.getElementById('admin-product-modal');
    if (modal) modal.hidden = true;
  }

  function compressImageFile(file, callback) {
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var maxDim = 680;
        var w = img.width;
        var h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        callback(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = function () {
        callback(ev.target.result);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  /* ========================================================================
     CATEGORIES
     ======================================================================== */

  function renderCategoriesTable() {
    var tbody = document.getElementById('admin-categories-tbody');
    if (!tbody) return;

    var cats = Store.getCategories();
    var products = Store.getProducts();
    var esc = Store.escapeHtml;

    tbody.innerHTML = cats.map(function (cat) {
      var count = products.filter(function (p) { return p.category === cat; }).length;
      return (
        '<tr>' +
          '<td style="font-weight:600;">' + esc(cat) + '</td>' +
          '<td class="tabular-nums">' + count + '</td>' +
          '<td class="text-right">' +
            '<button type="button" class="btn btn-outline btn-sm" data-del-cat="' + esc(cat) + '">Remove</button>' +
          '</td>' +
        '</tr>'
      );
    }).join('');

    tbody.querySelectorAll('[data-del-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-del-cat');
        var list = Store.getCategories();
        if (list.length <= 1) {
          showAdminToast('At least one category must remain active.');
          return;
        }
        Store.saveCategories(list.filter(function (c) { return c !== target; }));
        renderAllAdminViews();
        showAdminToast('Category "' + target + '" removed.');
      });
    });
  }

  /* ========================================================================
     PROMO BANNERS
     ======================================================================== */

  function populateBannerForm() {
    var b = Store.getBanners();
    var stripText = document.getElementById('banner-strip-text');
    var stripActive = document.getElementById('banner-strip-active');
    var kicker = document.getElementById('banner-kicker');
    var title = document.getElementById('banner-title');
    var desc = document.getElementById('banner-desc');
    var code = document.getElementById('banner-code');
    var discount = document.getElementById('banner-discount');
    var cta = document.getElementById('banner-cta');

    if (stripText) stripText.value = b.topBarText || '';
    if (stripActive) stripActive.checked = Boolean(b.topBarActive);
    if (kicker) kicker.value = b.kicker || '';
    if (title) title.value = b.title || '';
    if (desc) desc.value = b.description || '';
    if (code) code.value = b.promoCode || 'ATELIER15';
    if (discount) discount.value = b.discountPercent != null ? b.discountPercent : 15;
    if (cta) cta.value = b.ctaText || 'Shop the Edit';
  }

  /* ========================================================================
     DEMO ORDERS
     ======================================================================== */

  function renderOrdersTable() {
    var tbody = document.getElementById('admin-orders-tbody');
    if (!tbody) return;
    var orders = Store.getOrders();
    var esc = Store.escapeHtml;

    if (orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6">No demo orders found.</td></tr>';
      return;
    }

    var statuses = ['Confirmed', 'Preparing', 'Shipped', 'Delivered'];
    tbody.innerHTML = orders.map(function (ord) {
      var opts = statuses.map(function (st) {
        return '<option value="' + st + '"' + (ord.status === st ? ' selected' : '') + '>' + st + '</option>';
      }).join('');

      var summaryItems = (ord.items || []).map(function (it) {
        return it.qty + '× ' + it.name;
      }).join(', ');

      return (
        '<tr>' +
          '<td class="mono-inline tabular-nums">' + esc(ord.id) + '</td>' +
          '<td>' +
            '<div style="font-weight:600;">' + esc(ord.customerName) + '</div>' +
            '<div style="font-size:12px;color:#71717A;">' + esc(ord.email) + '</div>' +
            '<div style="font-size:12px;color:#52525B;margin-top:2px;">' + esc(summaryItems) + '</div>' +
          '</td>' +
          '<td>' + esc(ord.city) + ', ' + esc(ord.country) + '</td>' +
          '<td>' + esc(ord.paymentMethod) + '</td>' +
          '<td class="mono-inline tabular-nums">' + Store.formatCurrency(ord.total) + '</td>' +
          '<td>' +
            '<select class="select-field" style="min-height:34px;padding:4px 8px;width:132px;" data-order-status="' + esc(ord.id) + '" aria-label="Status for order ' + esc(ord.id) + '">' +
              opts +
            '</select>' +
          '</td>' +
        '</tr>'
      );
    }).join('');

    tbody.querySelectorAll('[data-order-status]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var orderId = sel.getAttribute('data-order-status');
        var list = Store.getOrders();
        var ord = list.find(function (o) { return o.id === orderId; });
        if (ord) {
          ord.status = sel.value;
          Store.saveOrders(list);
          renderOverview();
          showAdminToast('Order ' + orderId + ' marked as ' + sel.value + '.');
        }
      });
    });
  }

  /* ========================================================================
     EVENT WIRING & INITIALIZATION
     ======================================================================== */

  document.addEventListener('DOMContentLoaded', function () {
    if (document.body.dataset.page !== 'admin') return;

    var loginForm = document.getElementById('admin-login-form');
    var loginErr = document.getElementById('admin-login-error');
    if (loginForm) {
      loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var email = document.getElementById('admin-email').value.trim();
        var pass = document.getElementById('admin-pass').value.trim();
        if (!email || !pass) {
          if (loginErr) loginErr.textContent = 'Enter both demo email and passcode.';
          return;
        }
        setLoggedIn(true);
        toggleAuthView();
      });
    }

    var logoutBtn = document.getElementById('admin-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        setLoggedIn(false);
        toggleAuthView();
      });
    }

    document.querySelectorAll('[data-admin-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.getAttribute('data-admin-tab'));
      });
    });

    document.querySelectorAll('[data-jump-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.getAttribute('data-jump-tab'));
      });
    });

    var mobileSidebarBtn = document.getElementById('admin-sidebar-toggle');
    if (mobileSidebarBtn) {
      mobileSidebarBtn.addEventListener('click', function () {
        var sb = document.querySelector('.admin-sidebar');
        if (sb) sb.classList.toggle('is-open');
      });
    }

    var prodSearch = document.getElementById('admin-prod-search');
    if (prodSearch) {
      prodSearch.addEventListener('input', renderProductsTable);
    }

    var quickAddBtn = document.getElementById('admin-quick-add-btn');
    var newProdBtn = document.getElementById('admin-new-prod-btn');
    if (quickAddBtn) quickAddBtn.addEventListener('click', function () { openProductModal(null); });
    if (newProdBtn) newProdBtn.addEventListener('click', function () { openProductModal(null); });

    var closeModalBtn = document.getElementById('close-prod-modal');
    var cancelModalBtn = document.getElementById('cancel-prod-modal');
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeProductModal);
    if (cancelModalBtn) cancelModalBtn.addEventListener('click', closeProductModal);

    var imgUpload = document.getElementById('prod-image-upload');
    var imgUrlInput = document.getElementById('prod-image-url');
    var imgPreview = document.getElementById('prod-image-preview');

    if (imgUpload) {
      imgUpload.addEventListener('change', function () {
        var file = imgUpload.files && imgUpload.files[0];
        if (!file) return;
        compressImageFile(file, function (dataUrl) {
          if (imgUrlInput) imgUrlInput.value = dataUrl;
          if (imgPreview) imgPreview.src = dataUrl;
          showAdminToast('Image loaded and prepared for local storage.');
        });
      });
    }

    if (imgUrlInput && imgPreview) {
      imgUrlInput.addEventListener('input', function () {
        if (imgUrlInput.value.trim()) {
          imgPreview.src = imgUrlInput.value.trim();
        }
      });
    }

    var prodForm = document.getElementById('admin-product-form');
    if (prodForm) {
      prodForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var errEl = document.getElementById('prod-form-error');
        if (errEl) errEl.textContent = '';

        var editId = document.getElementById('prod-edit-id').value.trim();
        var name = document.getElementById('prod-name').value.trim();
        var category = document.getElementById('prod-category').value;
        var price = Number(document.getElementById('prod-price').value);
        var discountRaw = document.getElementById('prod-discount-price').value.trim();
        var discountPrice = discountRaw ? Number(discountRaw) : 0;
        var sku = document.getElementById('prod-sku').value.trim() || 'NA-CUSTOM';
        var sizes = document.getElementById('prod-sizes').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
        var colors = document.getElementById('prod-colors').value.split(',').map(function (c) { return c.trim(); }).filter(Boolean);
        var desc = document.getElementById('prod-desc').value.trim();
        var imgUrl = document.getElementById('prod-image-url').value.trim() || 'assets/images/prod-overcoat.jpg';

        if (!name || !(price > 0) || !desc) {
          if (errEl) errEl.textContent = 'Please provide a product name, valid price, and description.';
          return;
        }

        var products = Store.getProducts();
        if (editId) {
          var existing = products.find(function (p) { return p.id === editId; });
          if (existing) {
            existing.name = name;
            existing.category = category;
            existing.price = price;
            existing.discountPrice = discountPrice > 0 && discountPrice < price ? discountPrice : 0;
            existing.sku = sku;
            existing.sizes = sizes.length ? sizes : ['One Size'];
            existing.colors = colors.length ? colors : ['Obsidian'];
            existing.description = desc;
            existing.images = [imgUrl].concat((existing.images || []).slice(1));
            existing.trending = document.getElementById('prod-trending').checked;
            existing.newArrival = document.getElementById('prod-new').checked;
            existing.featured = document.getElementById('prod-featured').checked;
          }
        } else {
          products.unshift({
            id: 'na-' + Date.now(),
            sku: sku,
            name: name,
            category: category,
            price: price,
            discountPrice: discountPrice > 0 && discountPrice < price ? discountPrice : 0,
            images: [imgUrl, 'assets/images/plate-detail-fabric.svg'],
            description: desc,
            care: 'Atelier Archive Edition · Specialist dry clean recommended.',
            sizes: sizes.length ? sizes : ['One Size'],
            colors: colors.length ? colors : ['Obsidian'],
            trending: document.getElementById('prod-trending').checked,
            newArrival: document.getElementById('prod-new').checked,
            featured: document.getElementById('prod-featured').checked
          });
        }

        var savedOk = Store.saveProducts(products);
        if (!savedOk) {
          if (errEl) errEl.textContent = 'Browser LocalStorage quota exceeded. Try a smaller image or asset path.';
          return;
        }

        closeProductModal();
        renderAllAdminViews();
        showAdminToast(editId ? 'Product updated.' : 'New product added to storefront.');
      });
    }

    var catForm = document.getElementById('admin-category-form');
    if (catForm) {
      catForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = document.getElementById('new-cat-name');
        var val = input.value.trim();
        if (!val) return;
        var cats = Store.getCategories();
        if (cats.some(function (c) { return c.toLowerCase() === val.toLowerCase(); })) {
          showAdminToast('Category already exists.');
          return;
        }
        cats.push(val);
        Store.saveCategories(cats);
        input.value = '';
        renderAllAdminViews();
        showAdminToast('Added category "' + val + '".');
      });
    }

    var bannerForm = document.getElementById('admin-banner-form');
    if (bannerForm) {
      bannerForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var nextBanners = {
          topBarActive: document.getElementById('banner-strip-active').checked,
          topBarText: document.getElementById('banner-strip-text').value.trim(),
          kicker: document.getElementById('banner-kicker').value.trim(),
          title: document.getElementById('banner-title').value.trim(),
          description: document.getElementById('banner-desc').value.trim(),
          promoCode: document.getElementById('banner-code').value.trim().toUpperCase() || 'ATELIER15',
          discountPercent: Math.max(0, Math.min(80, Number(document.getElementById('banner-discount').value) || 0)),
          ctaText: document.getElementById('banner-cta').value.trim() || 'Shop the Edit',
          ctaLink: 'products.html'
        };
        Store.saveBanners(nextBanners);
        try { window.sessionStorage.removeItem('noir_promo_dismissed'); } catch (err) { /* ignore */ }
        var msg = document.getElementById('banner-save-msg');
        if (msg) msg.textContent = 'Banner settings saved locally.';
        showAdminToast('Promotional banners updated.');
      });
    }

    var exportBtn = document.getElementById('admin-export-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        var payload = {
          exportedAt: new Date().toISOString(),
          products: Store.getProducts(),
          categories: Store.getCategories(),
          banners: Store.getBanners(),
          orders: Store.getOrders()
        };
        var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'noir-atelier-demo-backup.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showAdminToast('Catalog snapshot downloaded.');
      });
    }

    var resetBtn = document.getElementById('admin-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (!pendingResetConfirm) {
          pendingResetConfirm = true;
          resetBtn.textContent = 'Click Again to Confirm Reset';
          window.setTimeout(function () {
            pendingResetConfirm = false;
            resetBtn.textContent = 'Reset Store to Defaults';
          }, 4000);
          return;
        }
        pendingResetConfirm = false;
        resetBtn.textContent = 'Reset Store to Defaults';
        Store.resetDemoStore();
        renderAllAdminViews();
        showAdminToast('Store restored to original 13 products and defaults.');
      });
    }

    toggleAuthView();
  });
})(window, document);
