/* ==========================================================================
   NOIR ATELIER — Storefront Data Layer & LocalStorage Persistence
   ========================================================================== */

(function (window) {
  'use strict';

  var KEYS = {
    PRODUCTS: 'noir_products_v1',
    CATEGORIES: 'noir_categories_v1',
    BANNERS: 'noir_banners_v1',
    ORDERS: 'noir_orders_v1',
    WISHLIST: 'noir_wishlist_v1',
    NEWSLETTER: 'noir_newsletter_v1'
  };

  var DEFAULT_CATEGORIES = [
    'Outerwear',
    'Tailoring',
    'Dresses',
    'Knitwear',
    'Accessories',
    'Footwear'
  ];

  var DEFAULT_BANNERS = {
    topBarActive: true,
    topBarText: 'Complimentary express shipping on orders over $500 · Use code ATELIER15 for 15% off',
    kicker: 'Private Atelier Event',
    title: 'Seasonal Archive Privilege — 15% Off',
    description: 'Apply code ATELIER15 at bag or checkout on tailored outerwear, silk dresses, and Italian leather goods.',
    promoCode: 'ATELIER15',
    discountPercent: 15,
    ctaText: 'Shop the Edit',
    ctaLink: 'products.html'
  };

  var DEFAULT_PRODUCTS = [
    {
      id: 'na-overcoat-01',
      sku: 'NA-001',
      name: 'Noir Architectural Wool Overcoat',
      category: 'Outerwear',
      price: 890,
      discountPrice: 740,
      images: [
        'assets/images/prod-overcoat.jpg',
        'assets/images/hero-campaign.jpg',
        'assets/images/plate-detail-fabric.svg'
      ],
      description: 'Double-faced Italian virgin wool and cashmere overcoat cut with sharp peak lapels, structured shoulder padding, and concealed horn buttons for a crisp column drape.',
      care: '85% Virgin Wool, 15% Cashmere · Bemberg cupro lining · Specialist dry clean only.',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: ['Obsidian Black', 'Charcoal Slate'],
      trending: true,
      newArrival: false,
      featured: true
    },
    {
      id: 'na-silk-gown-02',
      sku: 'NA-002',
      name: 'Amethyst Draped Silk Evening Gown',
      category: 'Dresses',
      price: 1150,
      discountPrice: 980,
      images: [
        'assets/images/prod-silk-gown.jpg',
        'assets/images/plate-detail-fabric.svg'
      ],
      description: 'Bias-cut heavy mulberry silk satin gown with asymmetric waist ruching and contrasting obsidian side paneling that catches evening light with fluid movement.',
      care: '100% Mulberry Silk Satin (30 momme) · Concealed side zip · Dry clean only.',
      sizes: ['XS', 'S', 'M', 'L'],
      colors: ['Deep Plum', 'Midnight Black'],
      trending: true,
      newArrival: true,
      featured: true
    },
    {
      id: 'na-cashmere-knit-03',
      sku: 'NA-003',
      name: 'Alabaster Ribbed Cashmere Turtleneck',
      category: 'Knitwear',
      price: 420,
      discountPrice: 345,
      images: [
        'assets/images/prod-cashmere-knit.jpg',
        'assets/images/plate-detail-fabric.svg'
      ],
      description: 'Heavyweight 5-gauge fisherman rib knit crafted from combed Inner Mongolian cashmere and extra-fine merino, finished with wide tonal charcoal striping.',
      care: '70% Merino Wool, 30% Cashmere · Hand wash cold, dry flat.',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: ['Ivory Marl', 'Charcoal Stripe'],
      trending: true,
      newArrival: false,
      featured: false
    },
    {
      id: 'na-leather-bag-04',
      sku: 'NA-004',
      name: 'Monolith Calfskin Crossbody Bag',
      category: 'Accessories',
      price: 760,
      discountPrice: 650,
      images: [
        'assets/images/prod-leather-bag.jpg',
        'assets/images/plate-detail-fabric.svg'
      ],
      description: 'Structured architectural flap bag crafted in matte vegetable-tanned calfskin with a custom brushed gunmetal clasp, detachable curb chain strap, and suede-lined gusset.',
      care: '100% Full-Grain Italian Calfskin · Brushed gunmetal hardware · Includes dust bag.',
      sizes: ['One Size'],
      colors: ['Obsidian', 'Deep Violet'],
      trending: true,
      newArrival: false,
      featured: true
    },
    {
      id: 'na-chelsea-boots-05',
      sku: 'NA-005',
      name: 'Atelier Lug-Sole Chelsea Boots',
      category: 'Footwear',
      price: 580,
      discountPrice: 495,
      images: [
        'assets/images/prod-leather-boots.jpg',
        'assets/images/plate-detail-fabric.svg'
      ],
      description: 'Blake-stitched matte calfskin ankle boots featuring dense woven elastic gussets, reinforced heel pull tabs, and an architectural Vibram-inspired stacked rubber sole.',
      care: '100% Box Calfskin Upper · Leather-lined footbed · Made in Italy.',
      sizes: ['37', '38', '39', '40', '41', '42', '43'],
      colors: ['Matte Black'],
      trending: true,
      newArrival: false,
      featured: false
    },
    {
      id: 'na-wool-trench-06',
      sku: 'NA-006',
      name: 'Sculpted Double-Faced Wool Trench',
      category: 'Outerwear',
      price: 960,
      discountPrice: 820,
      images: [
        'assets/images/hero-campaign.jpg',
        'assets/images/prod-overcoat.jpg',
        'assets/images/plate-detail-fabric.svg'
      ],
      description: 'Stand-collar architectural trench coat with asymmetric storm placket, deep welt pockets, and dramatic A-line sweep tailored for effortless layering.',
      care: '100% Double-Faced Virgin Wool · Hand-finished seams · Dry clean only.',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Jet Black', 'Graphite'],
      trending: false,
      newArrival: true,
      featured: true
    },
    {
      id: 'na-barathea-trousers-07',
      sku: 'NA-007',
      name: 'Pleated Barathea Tailored Trousers',
      category: 'Tailoring',
      price: 380,
      discountPrice: 310,
      images: [
        'assets/images/plate-trousers.svg',
        'assets/images/plate-detail-fabric.svg'
      ],
      description: 'High-waisted wide-leg trousers tailored from crisp wool barathea with double front pleats, pressed center creases, and concealed horn hook-and-bar closure.',
      care: '100% Virgin Wool Barathea · Half-lined to the knee · Dry clean only.',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: ['Onyx', 'Deep Slate', 'Chalk'],
      trending: false,
      newArrival: true,
      featured: false
    },
    {
      id: 'na-velvet-blazer-08',
      sku: 'NA-008',
      name: 'Velvet Peak-Lapel Atelier Blazer',
      category: 'Tailoring',
      price: 690,
      discountPrice: 590,
      images: [
        'assets/images/plate-blazer.svg',
        'assets/images/plate-detail-fabric.svg'
      ],
      description: 'Single-breasted evening jacket sculpted from deep amethyst silk-blend velvet, contrasted with black duchesse satin peak lapels and covered buttons.',
      care: '82% Viscose, 18% Silk Pile Velvet · 100% Silk Satin Lapels · Dry clean only.',
      sizes: ['XS', 'S', 'M', 'L'],
      colors: ['Royal Plum', 'Obsidian'],
      trending: false,
      newArrival: false,
      featured: true
    },
    {
      id: 'na-poplin-shirt-09',
      sku: 'NA-009',
      name: 'Crisp Organic Poplin Atelier Shirt',
      category: 'Tailoring',
      price: 260,
      discountPrice: 215,
      images: [
        'assets/images/plate-shirt.svg',
        'assets/images/plate-detail-fabric.svg'
      ],
      description: 'Architectural shirting crafted in high-twist organic cotton poplin with a concealed button placket, elongated split cuffs, and signature violet collar button.',
      care: '100% GOTS-Certified Organic Cotton Poplin · Machine wash gentle cold.',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: ['Optical White', 'Charcoal', 'Pale Violet'],
      trending: false,
      newArrival: true,
      featured: false
    },
    {
      id: 'na-pleated-skirt-10',
      sku: 'NA-010',
      name: 'Asymmetric Pleated Midi Skirt',
      category: 'Dresses',
      price: 340,
      discountPrice: 285,
      images: [
        'assets/images/plate-skirt.svg',
        'assets/images/plate-detail-fabric.svg'
      ],
      description: 'Knife-pleated technical wool-crepe midi skirt engineered with an asymmetric amethyst-lined drape panel that reveals subtle violet depth with every step.',
      care: '68% Virgin Wool, 32% Recycled Technical Crepe · Dry clean only.',
      sizes: ['XS', 'S', 'M', 'L'],
      colors: ['Obsidian / Amethyst', 'Pure Black'],
      trending: true,
      newArrival: false,
      featured: false
    },
    {
      id: 'na-merino-cardigan-11',
      sku: 'NA-011',
      name: 'Merino Funnel-Neck Rib Cardigan',
      category: 'Knitwear',
      price: 390,
      discountPrice: 325,
      images: [
        'assets/images/plate-cardigan.svg',
        'assets/images/plate-detail-fabric.svg'
      ],
      description: 'Architectural raglan-sleeve cardigan knit in dense ash-charcoal merino wool with a high funnel collar and tonal matte corozo nut buttons.',
      care: '100% Extra-Fine Australian Merino Wool · Hand wash cold.',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Ash Gray', 'Onyx', 'Ivory'],
      trending: false,
      newArrival: true,
      featured: false
    },
    {
      id: 'na-silk-scarf-12',
      sku: 'NA-012',
      name: 'Mulberry Silk Twill Atelier Scarf',
      category: 'Accessories',
      price: 210,
      discountPrice: 175,
      images: [
        'assets/images/plate-scarf.svg',
        'assets/images/plate-detail-fabric.svg'
      ],
      description: '90cm square silk twill carré featuring geometric monochrome and deep violet color-blocking finished with hand-rolled edges.',
      care: '100% 18-Momme Mulberry Silk Twill · Hand-rolled hems · Dry clean only.',
      sizes: ['One Size'],
      colors: ['Violet Ink', 'Monochrome'],
      trending: false,
      newArrival: false,
      featured: true
    },
    {
      id: 'na-slingback-heels-13',
      sku: 'NA-013',
      name: 'Architectural Pointed Slingback Heels',
      category: 'Footwear',
      price: 520,
      discountPrice: 440,
      images: [
        'assets/images/plate-heels.svg',
        'assets/images/plate-detail-fabric.svg'
      ],
      description: 'Elongated pointed-toe slingback pumps in Italian patent calfskin balanced atop a sculptural 65mm lacquered violet stiletto heel.',
      care: '100% Patent Calfskin · Kidskin leather lining · Made in Italy.',
      sizes: ['36', '37', '38', '39', '40', '41'],
      colors: ['Patent Black', 'Aubergine'],
      trending: false,
      newArrival: true,
      featured: false
    }
  ];

  var DEFAULT_ORDERS = [
    {
      id: 'NA-1041',
      customerName: 'Camille Laurent',
      email: 'c.laurent@example.com',
      phone: '+41 44 580 1290',
      address: 'Bahnhofstrasse 42',
      city: 'Zurich',
      postal: '8001',
      country: 'Switzerland',
      paymentMethod: 'Demo Card Settlement',
      status: 'Delivered',
      createdAt: '2026-12-08T10:15:00Z',
      subtotal: 740,
      discount: 0,
      shipping: 0,
      total: 740,
      items: [
        {
          id: 'na-overcoat-01',
          name: 'Noir Architectural Wool Overcoat',
          size: 'M',
          color: 'Obsidian Black',
          qty: 1,
          unitPrice: 740
        }
      ]
    },
    {
      id: 'NA-1042',
      customerName: 'Elena Rostova',
      email: 'elena.r@example.com',
      phone: '+44 20 7946 0182',
      address: '19 Mount Street, Mayfair',
      city: 'London',
      postal: 'W1K 2RN',
      country: 'United Kingdom',
      paymentMethod: 'Demo Card Settlement',
      status: 'Shipped',
      createdAt: '2026-12-10T14:40:00Z',
      subtotal: 1155,
      discount: 173.25,
      shipping: 0,
      total: 981.75,
      items: [
        {
          id: 'na-silk-gown-02',
          name: 'Amethyst Draped Silk Evening Gown',
          size: 'S',
          color: 'Deep Plum',
          qty: 1,
          unitPrice: 980
        },
        {
          id: 'na-silk-scarf-12',
          name: 'Mulberry Silk Twill Atelier Scarf',
          size: 'One Size',
          color: 'Violet Ink',
          qty: 1,
          unitPrice: 175
        }
      ]
    },
    {
      id: 'NA-1043',
      customerName: 'Marcus Vance',
      email: 'mvance@example.com',
      phone: '+1 212 555 0144',
      address: '112 Mercer Street',
      city: 'New York',
      postal: '10012',
      country: 'United States',
      paymentMethod: 'Cash on Delivery (Demo)',
      status: 'Preparing',
      createdAt: '2026-12-12T17:20:00Z',
      subtotal: 650,
      discount: 0,
      shipping: 0,
      total: 650,
      items: [
        {
          id: 'na-leather-bag-04',
          name: 'Monolith Calfskin Crossbody Bag',
          size: 'One Size',
          color: 'Obsidian',
          qty: 1,
          unitPrice: 650
        }
      ]
    }
  ];

  function safeRead(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) {
        var cloned = JSON.parse(JSON.stringify(fallback));
        safeWrite(key, cloned);
        return cloned;
      }
      return JSON.parse(raw);
    } catch (err) {
      console.warn('LocalStorage read error for', key, err);
      return JSON.parse(JSON.stringify(fallback));
    }
  }

  function safeWrite(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error('LocalStorage write failed for', key, err);
      return false;
    }
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCurrency(amount) {
    var num = Number(amount) || 0;
    return '$' + num.toLocaleString('en-US', {
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2
    });
  }

  function getEffectivePrice(product) {
    if (!product) return 0;
    var disc = Number(product.discountPrice);
    var reg = Number(product.price);
    if (disc > 0 && disc < reg) return disc;
    return reg;
  }

  function getDiscountPercent(product) {
    if (!product) return 0;
    var disc = Number(product.discountPrice);
    var reg = Number(product.price);
    if (disc > 0 && disc < reg && reg > 0) {
      return Math.round(((reg - disc) / reg) * 100);
    }
    return 0;
  }

  function getProducts() {
    var list = safeRead(KEYS.PRODUCTS, DEFAULT_PRODUCTS);
    return Array.isArray(list) ? list : [];
  }

  function saveProducts(products) {
    return safeWrite(KEYS.PRODUCTS, products);
  }

  function getProductById(id) {
    var list = getProducts();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function getCategories() {
    var cats = safeRead(KEYS.CATEGORIES, DEFAULT_CATEGORIES);
    return Array.isArray(cats) ? cats : DEFAULT_CATEGORIES.slice();
  }

  function saveCategories(categories) {
    return safeWrite(KEYS.CATEGORIES, categories);
  }

  function getBanners() {
    return safeRead(KEYS.BANNERS, DEFAULT_BANNERS);
  }

  function saveBanners(banners) {
    return safeWrite(KEYS.BANNERS, banners);
  }

  function getOrders() {
    var list = safeRead(KEYS.ORDERS, DEFAULT_ORDERS);
    return Array.isArray(list) ? list : [];
  }

  function saveOrders(orders) {
    return safeWrite(KEYS.ORDERS, orders);
  }

  function addOrder(order) {
    var orders = getOrders();
    orders.unshift(order);
    saveOrders(orders);
    return order;
  }

  function getWishlist() {
    var list = safeRead(KEYS.WISHLIST, []);
    return Array.isArray(list) ? list : [];
  }

  function isWishlisted(productId) {
    return getWishlist().indexOf(productId) !== -1;
  }

  function toggleWishlist(productId) {
    var list = getWishlist();
    var idx = list.indexOf(productId);
    var added = false;
    if (idx === -1) {
      list.push(productId);
      added = true;
    } else {
      list.splice(idx, 1);
    }
    safeWrite(KEYS.WISHLIST, list);
    return { added: added, list: list };
  }

  function saveNewsletterEmail(email) {
    var emails = safeRead(KEYS.NEWSLETTER, []);
    if (emails.indexOf(email) === -1) {
      emails.push(email);
      safeWrite(KEYS.NEWSLETTER, emails);
    }
  }

  function resetDemoStore() {
    safeWrite(KEYS.PRODUCTS, DEFAULT_PRODUCTS);
    safeWrite(KEYS.CATEGORIES, DEFAULT_CATEGORIES);
    safeWrite(KEYS.BANNERS, DEFAULT_BANNERS);
    safeWrite(KEYS.ORDERS, DEFAULT_ORDERS);
    safeWrite(KEYS.WISHLIST, []);
  }

  window.NoirStore = {
    KEYS: KEYS,
    DEFAULT_PRODUCTS: DEFAULT_PRODUCTS,
    DEFAULT_CATEGORIES: DEFAULT_CATEGORIES,
    DEFAULT_BANNERS: DEFAULT_BANNERS,
    escapeHtml: escapeHtml,
    formatCurrency: formatCurrency,
    getEffectivePrice: getEffectivePrice,
    getDiscountPercent: getDiscountPercent,
    getProducts: getProducts,
    saveProducts: saveProducts,
    getProductById: getProductById,
    getCategories: getCategories,
    saveCategories: saveCategories,
    getBanners: getBanners,
    saveBanners: saveBanners,
    getOrders: getOrders,
    saveOrders: saveOrders,
    addOrder: addOrder,
    getWishlist: getWishlist,
    isWishlisted: isWishlisted,
    toggleWishlist: toggleWishlist,
    saveNewsletterEmail: saveNewsletterEmail,
    resetDemoStore: resetDemoStore
  };
})(window);
