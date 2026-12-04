(function (global) {
  "use strict";

  const KEYS = {
    PRODUCTS: "atelier_products_v1",
    USERS: "atelier_users_v1",
    SESSION: "atelier_session_v1",
    WISHLISTS: "atelier_wishlists_v1"
  };

  const memoryFallback = new Map();

  function readJson(key, fallback) {
    try {
      const raw = global.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return memoryFallback.has(key) ? memoryFallback.get(key) : fallback;
    }
  }

  function writeJson(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      memoryFallback.set(key, value);
    }
  }

  // Deterministic lightweight hash for client-side demo auth (works over file:// and https://)
  function hashPassword(password) {
    const input = "atelier_salt_v1::" + String(password);
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let i = 0; i < input.length; i += 1) {
      const ch = input.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }

  function seedInitialData() {
    const existingProducts = readJson(KEYS.PRODUCTS, null);
    if (!Array.isArray(existingProducts)) {
      writeJson(KEYS.PRODUCTS, global.AtelierData.DEFAULT_PRODUCTS);
    }

    const existingUsers = readJson(KEYS.USERS, null);
    if (!Array.isArray(existingUsers) || existingUsers.length === 0) {
      const demoUser = {
        id: "user-demo-1",
        name: "Claire Laurent",
        email: "demo@ateliervera.com",
        passwordHash: hashPassword("fashion123"),
        createdAt: Date.now()
      };
      writeJson(KEYS.USERS, [demoUser]);
    }
  }

  function normalizeProduct(item) {
    const defaults = global.AtelierData.DEFAULT_PRODUCTS.find((d) => d.id === item.id);
    return {
      ...item,
      brand: item.brand || (defaults && defaults.brand) || "Atelier Véra",
      material: item.material || (defaults && defaults.material) || "Natural Blend",
      stock: typeof item.stock === "number" ? item.stock : (defaults ? defaults.stock : 15),
      rating: typeof item.rating === "number" ? item.rating : (defaults ? defaults.rating : 4.6)
    };
  }

  function getProducts() {
    const items = readJson(KEYS.PRODUCTS, []);
    return Array.isArray(items) ? items.map(normalizeProduct) : [];
  }

  function saveProducts(products) {
    writeJson(KEYS.PRODUCTS, products);
  }

  function resetProducts() {
    const defaults = global.AtelierData.DEFAULT_PRODUCTS.map((item) => ({ ...item }));
    saveProducts(defaults);
    return defaults;
  }

  function getUsers() {
    const users = readJson(KEYS.USERS, []);
    return Array.isArray(users) ? users : [];
  }

  function saveUsers(users) {
    writeJson(KEYS.USERS, users);
  }

  function getSession() {
    return readJson(KEYS.SESSION, null);
  }

  function setSession(user) {
    if (!user) {
      try {
        global.localStorage.removeItem(KEYS.SESSION);
      } catch (_) {
        memoryFallback.delete(KEYS.SESSION);
      }
      return;
    }
    writeJson(KEYS.SESSION, {
      id: user.id,
      name: user.name,
      email: user.email
    });
  }

  function getWishlist(userId) {
    if (!userId) return [];
    const map = readJson(KEYS.WISHLISTS, {});
    const list = map[userId];
    return Array.isArray(list) ? list : [];
  }

  function saveWishlist(userId, productIds) {
    if (!userId) return;
    const map = readJson(KEYS.WISHLISTS, {});
    map[userId] = Array.from(new Set(productIds));
    writeJson(KEYS.WISHLISTS, map);
  }

  function removeProductFromAllWishlists(productId) {
    const map = readJson(KEYS.WISHLISTS, {});
    Object.keys(map).forEach((uid) => {
      if (Array.isArray(map[uid])) {
        map[uid] = map[uid].filter((id) => id !== productId);
      }
    });
    writeJson(KEYS.WISHLISTS, map);
  }

  seedInitialData();

  global.AtelierStorage = {
    hashPassword,
    getProducts,
    saveProducts,
    resetProducts,
    getUsers,
    saveUsers,
    getSession,
    setSession,
    getWishlist,
    saveWishlist,
    removeProductFromAllWishlists
  };
})(window);
