(function (global) {
  "use strict";

  const { CATEGORIES, createPlaceholderSvg } = global.AtelierData;
  const Storage = global.AtelierStorage;

  const state = {
    products: Storage.getProducts(),
    currentUser: Storage.getSession(),
    wishlistIds: [],
    filters: {
      search: "",
      category: "All",
      priceRange: "all",
      sort: "featured",
      wishlistOnly: false
    },
    pendingAuthCallback: null,
    pendingDeleteId: null
  };

  if (state.currentUser) {
    state.wishlistIds = Storage.getWishlist(state.currentUser.id);
  }

  // DOM References
  const el = {
    searchInput: document.getElementById("searchInput"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    openAddProductBtn: document.getElementById("openAddProductBtn"),
    openWishlistBtn: document.getElementById("openWishlistBtn"),
    wishlistBadge: document.getElementById("wishlistBadge"),

    authLoggedOut: document.getElementById("authLoggedOut"),
    openLoginBtn: document.getElementById("openLoginBtn"),
    openSignupBtn: document.getElementById("openSignupBtn"),
    authLoggedIn: document.getElementById("authLoggedIn"),
    userAvatar: document.getElementById("userAvatar"),
    userNameLabel: document.getElementById("userNameLabel"),
    logoutBtn: document.getElementById("logoutBtn"),

    heroManageBtn: document.getElementById("heroManageBtn"),
    heroProductCount: document.getElementById("heroProductCount"),
    heroWishlistCount: document.getElementById("heroWishlistCount"),
    heroAuthStatus: document.getElementById("heroAuthStatus"),

    resultsCount: document.getElementById("resultsCount"),
    resetCatalogBtn: document.getElementById("resetCatalogBtn"),
    categoryFilters: document.getElementById("categoryFilters"),
    priceFilter: document.getElementById("priceFilter"),
    sortSelect: document.getElementById("sortSelect"),
    wishlistOnlyToggle: document.getElementById("wishlistOnlyToggle"),
    clearFiltersBtn: document.getElementById("clearFiltersBtn"),
    productGrid: document.getElementById("productGrid"),
    emptyState: document.getElementById("emptyState"),
    emptyClearBtn: document.getElementById("emptyClearBtn"),
    emptyAddBtn: document.getElementById("emptyAddBtn"),
    footerYear: document.getElementById("footerYear"),

    // Auth Modal
    authModal: document.getElementById("authModal"),
    tabLogin: document.getElementById("tabLogin"),
    tabSignup: document.getElementById("tabSignup"),
    authModalTitle: document.getElementById("authModalTitle"),
    authModalSubtitle: document.getElementById("authModalSubtitle"),
    loginForm: document.getElementById("loginForm"),
    loginEmail: document.getElementById("loginEmail"),
    loginPassword: document.getElementById("loginPassword"),
    loginError: document.getElementById("loginError"),
    demoLoginBtn: document.getElementById("demoLoginBtn"),
    signupForm: document.getElementById("signupForm"),
    signupName: document.getElementById("signupName"),
    signupEmail: document.getElementById("signupEmail"),
    signupPassword: document.getElementById("signupPassword"),
    signupConfirm: document.getElementById("signupConfirm"),
    signupError: document.getElementById("signupError"),

    // Product CRUD Modal
    productModal: document.getElementById("productModal"),
    productModalTitle: document.getElementById("productModalTitle"),
    productForm: document.getElementById("productForm"),
    productIdInput: document.getElementById("productIdInput"),
    productTitleInput: document.getElementById("productTitleInput"),
    productCategoryInput: document.getElementById("productCategoryInput"),
    productPriceInput: document.getElementById("productPriceInput"),
    productBrandInput: document.getElementById("productBrandInput"),
    productMaterialInput: document.getElementById("productMaterialInput"),
    productStockInput: document.getElementById("productStockInput"),
    productRatingInput: document.getElementById("productRatingInput"),
    productBadgeInput: document.getElementById("productBadgeInput"),
    productSizesInput: document.getElementById("productSizesInput"),
    productColorInput: document.getElementById("productColorInput"),
    productImageInput: document.getElementById("productImageInput"),
    productDescInput: document.getElementById("productDescInput"),
    productFormError: document.getElementById("productFormError"),
    productSubmitBtn: document.getElementById("productSubmitBtn"),

    // Quick View & Delete Modals
    quickViewModal: document.getElementById("quickViewModal"),
    quickViewBody: document.getElementById("quickViewBody"),
    deleteModal: document.getElementById("deleteModal"),
    deleteModalMessage: document.getElementById("deleteModalMessage"),
    confirmDeleteBtn: document.getElementById("confirmDeleteBtn"),

    // Wishlist Drawer
    wishlistBackdrop: document.getElementById("wishlistBackdrop"),
    wishlistDrawer: document.getElementById("wishlistDrawer"),
    wishlistDrawerMeta: document.getElementById("wishlistDrawerMeta"),
    closeWishlistBtn: document.getElementById("closeWishlistBtn"),
    wishlistItems: document.getElementById("wishlistItems"),
    wishlistFooter: document.getElementById("wishlistFooter"),
    wishlistTotalValue: document.getElementById("wishlistTotalValue"),
    clearWishlistBtn: document.getElementById("clearWishlistBtn"),

    toastContainer: document.getElementById("toastContainer")
  };

  // Utilities
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatPrice(value) {
    const num = Number(value) || 0;
    return "$" + num.toLocaleString("en-US", { minimumFractionDigits: num % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });
  }

  function getSafeImageUrl(product) {
    const url = (product.image || "").trim();
    if (/^https?:\/\//i.test(url) || /^data:image\//i.test(url)) {
      return url;
    }
    return createPlaceholderSvg(product.title, product.category);
  }

  function showToast(message, type = "default") {
    const toast = document.createElement("div");
    toast.className = "toast" + (type !== "default" ? " " + type : "");
    toast.textContent = message;
    el.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  // Modal & Drawer Helpers
  function openModal(modalId) {
    const node = document.getElementById(modalId);
    if (node) {
      node.classList.remove("hidden");
    }
  }

  function closeModal(modalId) {
    const node = document.getElementById(modalId);
    if (node) {
      node.classList.add("hidden");
    }
  }

  function openWishlistDrawer() {
    if (!requireAuth(() => openWishlistDrawer(), "Sign in to view and manage your wishlist.")) {
      return;
    }
    renderWishlistDrawer();
    el.wishlistBackdrop.classList.remove("hidden");
    el.wishlistDrawer.classList.remove("hidden");
  }

  function closeWishlistDrawer() {
    el.wishlistBackdrop.classList.add("hidden");
    el.wishlistDrawer.classList.add("hidden");
  }

  // Authentication
  function requireAuth(onAuthenticated, promptMessage) {
    if (state.currentUser) {
      return true;
    }
    state.pendingAuthCallback = onAuthenticated || null;
    switchAuthTab("login");
    if (promptMessage) {
      el.authModalSubtitle.textContent = promptMessage;
    }
    openModal("authModal");
    showToast("Please sign in to continue.");
    return false;
  }

  function switchAuthTab(mode) {
    const isLogin = mode === "login";
    el.tabLogin.classList.toggle("active", isLogin);
    el.tabSignup.classList.toggle("active", !isLogin);
    el.tabLogin.setAttribute("aria-selected", String(isLogin));
    el.tabSignup.setAttribute("aria-selected", String(!isLogin));

    el.loginForm.classList.toggle("hidden", !isLogin);
    el.signupForm.classList.toggle("hidden", isLogin);
    el.loginError.classList.add("hidden");
    el.signupError.classList.add("hidden");

    el.authModalTitle.textContent = isLogin ? "Welcome back" : "Create your account";
    el.authModalSubtitle.textContent = isLogin
      ? "Sign in to manage products and sync your personal wishlist."
      : "Join Atelier Véra to curate your wardrobe and edit catalog pieces.";
  }

  function completeLogin(user, message) {
    state.currentUser = { id: user.id, name: user.name, email: user.email };
    Storage.setSession(state.currentUser);
    state.wishlistIds = Storage.getWishlist(user.id);

    closeModal("authModal");
    el.loginForm.reset();
    el.signupForm.reset();
    renderAll();
    showToast(message || `Welcome, ${user.name}`, "success");

    if (typeof state.pendingAuthCallback === "function") {
      const cb = state.pendingAuthCallback;
      state.pendingAuthCallback = null;
      cb();
    }
  }

  function handleLoginSubmit(event) {
    event.preventDefault();
    const email = el.loginEmail.value.trim().toLowerCase();
    const password = el.loginPassword.value;

    if (!email || !password) {
      showFormError(el.loginError, "Please enter both email and password.");
      return;
    }

    const users = Storage.getUsers();
    const matched = users.find((u) => u.email.toLowerCase() === email);
    if (!matched || matched.passwordHash !== Storage.hashPassword(password)) {
      showFormError(el.loginError, "Invalid email or password. Try the 1-click Demo Stylist button below.");
      return;
    }

    completeLogin(matched, `Signed in as ${matched.name}`);
  }

  function handleDemoLogin() {
    const users = Storage.getUsers();
    const demo = users.find((u) => u.email.toLowerCase() === "demo@ateliervera.com") || users[0];
    if (!demo) return;
    completeLogin(demo, `Signed in as ${demo.name} (Demo)`);
  }

  function handleSignupSubmit(event) {
    event.preventDefault();
    const name = el.signupName.value.trim();
    const email = el.signupEmail.value.trim().toLowerCase();
    const password = el.signupPassword.value;
    const confirm = el.signupConfirm.value;

    if (!name || !email || !password) {
      showFormError(el.signupError, "All fields are required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showFormError(el.signupError, "Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      showFormError(el.signupError, "Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirm) {
      showFormError(el.signupError, "Passwords do not match.");
      return;
    }

    const users = Storage.getUsers();
    if (users.some((u) => u.email.toLowerCase() === email)) {
      showFormError(el.signupError, "An account with this email already exists.");
      return;
    }

    const newUser = {
      id: "user-" + Date.now(),
      name,
      email,
      passwordHash: Storage.hashPassword(password),
      createdAt: Date.now()
    };

    users.push(newUser);
    Storage.saveUsers(users);
    completeLogin(newUser, `Account created! Welcome, ${name}`);
  }

  function handleLogout() {
    state.currentUser = null;
    state.wishlistIds = [];
    state.filters.wishlistOnly = false;
    state.pendingAuthCallback = null;
    Storage.setSession(null);
    closeWishlistDrawer();
    renderAll();
    showToast("You have been logged out.");
  }

  function showFormError(errorEl, message) {
    errorEl.textContent = message;
    errorEl.classList.remove("hidden");
  }

  // Filtering & Sorting
  function getFilteredProducts() {
    const { search, category, priceRange, sort, wishlistOnly } = state.filters;
    const query = search.trim().toLowerCase();

    const filtered = state.products.filter((product) => {
      if (category !== "All" && product.category !== category) {
        return false;
      }

      if (wishlistOnly && !state.wishlistIds.includes(product.id)) {
        return false;
      }

      const price = Number(product.price) || 0;
      if (priceRange === "under-150" && price >= 150) return false;
      if (priceRange === "150-300" && (price < 150 || price > 300)) return false;
      if (priceRange === "over-300" && price <= 300) return false;

      if (query) {
        const haystack = [product.title, product.category, product.brand, product.material, product.description, product.color, product.badge]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    if (sort === "price-asc") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sort === "price-desc") {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sort === "rating-desc") {
      sorted.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
    } else if (sort === "rating-asc") {
      sorted.sort((a, b) => (Number(a.rating) || 0) - (Number(b.rating) || 0));
    } else if (sort === "name-asc") {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sort === "newest") {
      sorted.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }

    return sorted;
  }

  function hasActiveFilters() {
    const { search, category, priceRange, sort, wishlistOnly } = state.filters;
    return Boolean(search.trim() || category !== "All" || priceRange !== "all" || sort !== "featured" || wishlistOnly);
  }

  function clearAllFilters() {
    state.filters = {
      search: "",
      category: "All",
      priceRange: "all",
      sort: "featured",
      wishlistOnly: false
    };
    el.searchInput.value = "";
    el.priceFilter.value = "all";
    el.sortSelect.value = "featured";
    el.clearSearchBtn.classList.add("hidden");
    renderAll();
  }

  // Wishlist Actions
  function toggleWishlist(productId) {
    if (!requireAuth(() => toggleWishlist(productId), "Sign in to save pieces to your personal wishlist.")) {
      return;
    }

    const exists = state.wishlistIds.includes(productId);
    if (exists) {
      state.wishlistIds = state.wishlistIds.filter((id) => id !== productId);
      showToast("Removed from wishlist.");
    } else {
      state.wishlistIds = [...state.wishlistIds, productId];
      showToast("Saved to wishlist.", "success");
    }

    Storage.saveWishlist(state.currentUser.id, state.wishlistIds);
    renderAll();
    if (!el.wishlistDrawer.classList.contains("hidden")) {
      renderWishlistDrawer();
    }
  }

  function handleClearWishlist() {
    if (!state.currentUser) return;
    state.wishlistIds = [];
    Storage.saveWishlist(state.currentUser.id, []);
    renderAll();
    renderWishlistDrawer();
    showToast("Wishlist cleared.");
  }

  // Product CRUD Actions
  function openCreateProductModal() {
    if (!requireAuth(() => openCreateProductModal(), "Sign in to add new pieces to the catalog.")) {
      return;
    }
    el.productModalTitle.textContent = "Add New Product";
    el.productSubmitBtn.textContent = "Publish Product";
    el.productForm.reset();
    el.productIdInput.value = "";
    el.productBrandInput.value = "Atelier Véra";
    el.productStockInput.value = "15";
    el.productRatingInput.value = "4.8";
    el.productSizesInput.value = "XS, S, M, L";
    el.productFormError.classList.add("hidden");
    openModal("productModal");
  }

  function openEditProductModal(productId) {
    if (!requireAuth(() => openEditProductModal(productId), "Sign in to edit catalog products.")) {
      return;
    }
    const product = state.products.find((p) => p.id === productId);
    if (!product) return;

    el.productModalTitle.textContent = "Edit Product";
    el.productSubmitBtn.textContent = "Update Product";
    el.productFormError.classList.add("hidden");

    el.productIdInput.value = product.id;
    el.productTitleInput.value = product.title;
    el.productCategoryInput.value = product.category;
    el.productPriceInput.value = product.price;
    el.productBrandInput.value = product.brand || "Atelier Véra";
    el.productMaterialInput.value = product.material || "";
    el.productStockInput.value = typeof product.stock === "number" ? product.stock : 15;
    el.productRatingInput.value = typeof product.rating === "number" ? product.rating : 4.6;
    el.productBadgeInput.value = product.badge || "";
    el.productSizesInput.value = (product.sizes || []).join(", ");
    el.productColorInput.value = product.color || "";
    el.productImageInput.value = product.image || "";
    el.productDescInput.value = product.description || "";

    openModal("productModal");
  }

  function handleProductFormSubmit(event) {
    event.preventDefault();
    if (!state.currentUser) return;

    const id = el.productIdInput.value.trim();
    const title = el.productTitleInput.value.trim();
    const category = el.productCategoryInput.value;
    const price = parseFloat(el.productPriceInput.value);
    const brand = el.productBrandInput.value.trim() || "Atelier Véra";
    const material = el.productMaterialInput.value.trim() || "Natural Blend";
    const stockRaw = parseInt(el.productStockInput.value, 10);
    const stock = Number.isNaN(stockRaw) || stockRaw < 0 ? 15 : stockRaw;
    const ratingRaw = parseFloat(el.productRatingInput.value);
    const rating = Number.isNaN(ratingRaw) ? 4.8 : Math.min(5, Math.max(1, Math.round(ratingRaw * 10) / 10));
    const badge = el.productBadgeInput.value.trim();
    const color = el.productColorInput.value.trim() || "Signature Tone";
    const image = el.productImageInput.value.trim();
    const description = el.productDescInput.value.trim();
    const sizes = el.productSizesInput.value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (!title) {
      showFormError(el.productFormError, "Product title is required.");
      return;
    }
    if (Number.isNaN(price) || price <= 0) {
      showFormError(el.productFormError, "Please enter a valid price greater than 0.");
      return;
    }
    if (!description) {
      showFormError(el.productFormError, "Please provide a short product description.");
      return;
    }

    if (id) {
      // Update existing product
      state.products = state.products.map((item) =>
        item.id === id
          ? {
              ...item,
              title,
              category,
              brand,
              material,
              stock,
              rating,
              price: Math.round(price * 100) / 100,
              badge,
              color,
              sizes: sizes.length ? sizes : ["One Size"],
              image,
              description
            }
          : item
      );
      showToast(`Updated "${title}".`, "success");
    } else {
      // Create new product
      const newProduct = {
        id: "prod-" + Date.now(),
        title,
        category,
        brand,
        material,
        stock,
        rating,
        price: Math.round(price * 100) / 100,
        badge: badge || "New Arrival",
        color,
        sizes: sizes.length ? sizes : ["One Size"],
        image,
        description,
        createdAt: Date.now()
      };
      state.products = [newProduct, ...state.products];
      showToast(`Published "${title}" to catalog.`, "success");
    }

    Storage.saveProducts(state.products);
    closeModal("productModal");
    renderAll();
  }

  function openDeleteConfirmModal(productId) {
    if (!requireAuth(() => openDeleteConfirmModal(productId), "Sign in to remove catalog products.")) {
      return;
    }
    const product = state.products.find((p) => p.id === productId);
    if (!product) return;

    state.pendingDeleteId = productId;
    el.deleteModalMessage.textContent = `Are you sure you want to delete "${product.title}"? This removes it from the catalog and any wishlists.`;
    openModal("deleteModal");
  }

  function confirmDeleteProduct() {
    const id = state.pendingDeleteId;
    if (!id) return;

    const target = state.products.find((p) => p.id === id);
    state.products = state.products.filter((p) => p.id !== id);
    Storage.saveProducts(state.products);

    state.wishlistIds = state.wishlistIds.filter((wid) => wid !== id);
    Storage.removeProductFromAllWishlists(id);

    state.pendingDeleteId = null;
    closeModal("deleteModal");
    closeModal("quickViewModal");
    renderAll();
    if (!el.wishlistDrawer.classList.contains("hidden")) {
      renderWishlistDrawer();
    }
    if (target) {
      showToast(`Deleted "${target.title}".`);
    }
  }

  function handleResetCatalog() {
    state.products = Storage.resetProducts();
    renderAll();
    showToast("Catalog restored to default pieces.", "success");
  }

  // Quick View
  function openQuickView(productId) {
    const product = state.products.find((p) => p.id === productId);
    if (!product) return;

    const isSaved = state.wishlistIds.includes(product.id);
    const imgUrl = getSafeImageUrl(product);
    const fallbackUrl = createPlaceholderSvg(product.title, product.category);
    const sizesHtml = (product.sizes || ["One Size"])
      .map((s) => `<span class="size-chip">${escapeHtml(s)}</span>`)
      .join("");

    const ratingText = (Number(product.rating) || 4.6).toFixed(1);
    const stockText = typeof product.stock === "number" ? `${product.stock} in stock` : "In stock";

    el.quickViewBody.innerHTML = `
      <div class="qv-media">
        <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(product.title)}" onerror="this.onerror=null;this.src='${fallbackUrl}'" />
      </div>
      <div class="qv-details">
        <p class="eyebrow">${escapeHtml(product.category)}${product.brand ? " &bull; " + escapeHtml(product.brand) : ""}</p>
        <h2 id="qvTitle" class="modal-title">${escapeHtml(product.title)}</h2>
        <div class="qv-price-row">
          <span class="qv-price">${formatPrice(product.price)}</span>
          <span class="product-rating">&#9733; ${escapeHtml(ratingText)}</span>
        </div>
        <p>${escapeHtml(product.description)}</p>
        <div class="qv-specs">
          <div class="qv-spec-item">
            <span>Brand</span>
            <strong>${escapeHtml(product.brand || "Atelier Véra")}</strong>
          </div>
          <div class="qv-spec-item">
            <span>Color</span>
            <strong>${escapeHtml(product.color || "Signature Tone")}</strong>
          </div>
          <div class="qv-spec-item">
            <span>Material</span>
            <strong>${escapeHtml(product.material || "Natural Blend")}</strong>
          </div>
          <div class="qv-spec-item">
            <span>Availability</span>
            <strong>${escapeHtml(stockText)}</strong>
          </div>
        </div>
        <div>
          <span class="stat-label">Available Sizes</span>
          <div class="qv-sizes" style="margin-top:6px;">${sizesHtml}</div>
        </div>
        <div class="qv-actions">
          <button type="button" class="btn ${isSaved ? "btn-primary" : "btn-outline"}" data-qv-wishlist="${escapeHtml(product.id)}">
            ${isSaved ? "Saved in Wishlist" : "Save to Wishlist"}
          </button>
          <button type="button" class="btn btn-outline" data-qv-edit="${escapeHtml(product.id)}">Edit Piece</button>
          <button type="button" class="btn btn-danger" data-qv-delete="${escapeHtml(product.id)}">Delete</button>
        </div>
      </div>
    `;

    openModal("quickViewModal");
  }

  // Rendering
  function renderHeaderAuth() {
    const loggedIn = Boolean(state.currentUser);
    el.authLoggedOut.classList.toggle("hidden", loggedIn);
    el.authLoggedIn.classList.toggle("hidden", !loggedIn);

    if (loggedIn) {
      const initial = state.currentUser.name.trim().charAt(0).toUpperCase() || "A";
      el.userAvatar.textContent = initial;
      el.userNameLabel.textContent = state.currentUser.name;
      el.heroAuthStatus.textContent = "Signed In";
    } else {
      el.heroAuthStatus.textContent = "Guest";
    }

    el.wishlistBadge.textContent = String(state.wishlistIds.length);
    el.heroProductCount.textContent = String(state.products.length);
    el.heroWishlistCount.textContent = String(state.wishlistIds.length);
  }

  function renderCategoryPills() {
    el.categoryFilters.innerHTML = CATEGORIES.map((cat) => {
      const active = state.filters.category === cat ? " active" : "";
      return `<button type="button" class="category-pill${active}" data-category="${escapeHtml(cat)}" role="tab" aria-selected="${state.filters.category === cat}">${escapeHtml(cat)}</button>`;
    }).join("");
  }

  function renderProductGrid() {
    const items = getFilteredProducts();
    el.resultsCount.textContent = `Showing ${items.length} of ${state.products.length} piece${state.products.length === 1 ? "" : "s"}`;

    el.wishlistOnlyToggle.setAttribute("aria-pressed", String(state.filters.wishlistOnly));
    el.clearFiltersBtn.classList.toggle("hidden", !hasActiveFilters());

    if (items.length === 0) {
      el.productGrid.innerHTML = "";
      el.emptyState.classList.remove("hidden");
      return;
    }

    el.emptyState.classList.add("hidden");

    el.productGrid.innerHTML = items
      .map((product) => {
        const isSaved = state.wishlistIds.includes(product.id);
        const imgUrl = getSafeImageUrl(product);
        const fallbackUrl = createPlaceholderSvg(product.title, product.category);
        const badgeHtml = product.badge ? `<span class="product-badge">${escapeHtml(product.badge)}</span>` : "";

        return `
          <article class="product-card" data-product-id="${escapeHtml(product.id)}">
            <div class="product-media" data-action="quick-view" data-id="${escapeHtml(product.id)}">
              <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(product.title)}" loading="lazy" onerror="this.onerror=null;this.src='${fallbackUrl}'" />
              ${badgeHtml}
              <button
                type="button"
                class="wishlist-card-btn${isSaved ? " saved" : ""}"
                data-action="toggle-wishlist"
                data-id="${escapeHtml(product.id)}"
                aria-label="${isSaved ? "Remove from wishlist" : "Save to wishlist"}"
                title="${isSaved ? "Remove from wishlist" : "Save to wishlist"}"
              >
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                  <path d="M12 20.5s-7.5-4.7-9.5-9.2C1 7.9 3.1 4.5 6.7 4.5c2 0 3.7 1.1 5.3 3 1.6-1.9 3.3-3 5.3-3 3.6 0 5.7 3.4 4.2 6.8-2 4.5-9.5 9.2-9.5 9.2z"></path>
                </svg>
              </button>
            </div>
            <div class="product-body">
              <div class="product-meta-row">
                <span>${escapeHtml(product.category)}</span>
                <span>${escapeHtml(product.color || "")}</span>
              </div>
              <h3 class="product-title" data-action="quick-view" data-id="${escapeHtml(product.id)}">${escapeHtml(product.title)}</h3>
              <p class="product-desc">${escapeHtml(product.description)}</p>
              <div class="product-footer">
                <div class="product-price-group">
                  <span class="product-price">${formatPrice(product.price)}</span>
                  <span class="product-rating" title="Customer rating">&#9733; ${escapeHtml((Number(product.rating) || 4.6).toFixed(1))}</span>
                </div>
                <div class="card-crud-actions">
                  <button type="button" class="mini-action-btn" data-action="edit-product" data-id="${escapeHtml(product.id)}">Edit</button>
                  <button type="button" class="mini-action-btn delete" data-action="delete-product" data-id="${escapeHtml(product.id)}">Delete</button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderWishlistDrawer() {
    const savedProducts = state.products.filter((p) => state.wishlistIds.includes(p.id));
    el.wishlistDrawerMeta.textContent = `${savedProducts.length} saved piece${savedProducts.length === 1 ? "" : "s"}`;

    if (savedProducts.length === 0) {
      el.wishlistItems.innerHTML = `
        <div class="drawer-empty">
          <p>Your wishlist is currently empty.</p>
          <p>Tap the heart icon on any piece to curate your personal edit.</p>
        </div>
      `;
      el.wishlistFooter.classList.add("hidden");
      return;
    }

    const total = savedProducts.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
    el.wishlistTotalValue.textContent = formatPrice(total);
    el.wishlistFooter.classList.remove("hidden");

    el.wishlistItems.innerHTML = savedProducts
      .map((item) => {
        const imgUrl = getSafeImageUrl(item);
        const fallbackUrl = createPlaceholderSvg(item.title, item.category);
        return `
          <div class="wishlist-item">
            <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(item.title)}" data-drawer-view="${escapeHtml(item.id)}" onerror="this.onerror=null;this.src='${fallbackUrl}'" />
            <div class="wishlist-item-info">
              <h3 class="wishlist-item-title" data-drawer-view="${escapeHtml(item.id)}">${escapeHtml(item.title)}</h3>
              <span class="wishlist-item-meta">${escapeHtml(item.category)} &bull; ${formatPrice(item.price)}</span>
              <div class="wishlist-item-actions">
                <button type="button" class="btn-link" data-drawer-view="${escapeHtml(item.id)}">View</button>
                <button type="button" class="mini-action-btn delete" data-drawer-remove="${escapeHtml(item.id)}">Remove</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderAll() {
    renderHeaderAuth();
    renderCategoryPills();
    renderProductGrid();
  }

  // Event Wiring
  function bindEvents() {
    el.footerYear.textContent = String(new Date().getFullYear());

    // Search
    el.searchInput.addEventListener("input", (e) => {
      state.filters.search = e.target.value;
      el.clearSearchBtn.classList.toggle("hidden", !state.filters.search);
      renderProductGrid();
    });

    el.clearSearchBtn.addEventListener("click", () => {
      state.filters.search = "";
      el.searchInput.value = "";
      el.clearSearchBtn.classList.add("hidden");
      renderProductGrid();
      el.searchInput.focus();
    });

    // Category Pills
    el.categoryFilters.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-category]");
      if (!btn) return;
      state.filters.category = btn.getAttribute("data-category");
      renderAll();
    });

    // Price & Sort & Saved-only
    el.priceFilter.addEventListener("change", (e) => {
      state.filters.priceRange = e.target.value;
      renderProductGrid();
    });

    el.sortSelect.addEventListener("change", (e) => {
      state.filters.sort = e.target.value;
      renderProductGrid();
    });

    el.wishlistOnlyToggle.addEventListener("click", () => {
      if (!state.filters.wishlistOnly) {
        if (!requireAuth(() => {
          state.filters.wishlistOnly = true;
          renderProductGrid();
        }, "Sign in to filter by your saved wishlist.")) {
          return;
        }
      }
      state.filters.wishlistOnly = !state.filters.wishlistOnly;
      renderProductGrid();
    });

    el.clearFiltersBtn.addEventListener("click", clearAllFilters);
    el.emptyClearBtn.addEventListener("click", clearAllFilters);
    el.resetCatalogBtn.addEventListener("click", handleResetCatalog);

    // Auth Triggers
    el.openLoginBtn.addEventListener("click", () => {
      state.pendingAuthCallback = null;
      switchAuthTab("login");
      openModal("authModal");
    });

    el.openSignupBtn.addEventListener("click", () => {
      state.pendingAuthCallback = null;
      switchAuthTab("signup");
      openModal("authModal");
    });

    el.tabLogin.addEventListener("click", () => switchAuthTab("login"));
    el.tabSignup.addEventListener("click", () => switchAuthTab("signup"));
    el.loginForm.addEventListener("submit", handleLoginSubmit);
    el.signupForm.addEventListener("submit", handleSignupSubmit);
    el.demoLoginBtn.addEventListener("click", handleDemoLogin);
    el.logoutBtn.addEventListener("click", handleLogout);

    // Password Visibility Toggle
    document.querySelectorAll("[data-toggle-pw]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const input = document.getElementById(btn.getAttribute("data-toggle-pw"));
        if (!input) return;
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.textContent = show ? "Hide" : "Show";
      });
    });

    // Product CRUD Triggers
    el.openAddProductBtn.addEventListener("click", openCreateProductModal);
    el.heroManageBtn.addEventListener("click", openCreateProductModal);
    el.emptyAddBtn.addEventListener("click", openCreateProductModal);
    el.productForm.addEventListener("submit", handleProductFormSubmit);
    el.confirmDeleteBtn.addEventListener("click", confirmDeleteProduct);

    // Product Grid Delegation (Quick View, Wishlist, Edit, Delete)
    el.productGrid.addEventListener("click", (e) => {
      const actionEl = e.target.closest("[data-action]");
      if (!actionEl) return;
      const action = actionEl.getAttribute("data-action");
      const id = actionEl.getAttribute("data-id");
      if (!id) return;

      if (action === "toggle-wishlist") {
        e.stopPropagation();
        toggleWishlist(id);
      } else if (action === "edit-product") {
        e.stopPropagation();
        openEditProductModal(id);
      } else if (action === "delete-product") {
        e.stopPropagation();
        openDeleteConfirmModal(id);
      } else if (action === "quick-view") {
        openQuickView(id);
      }
    });

    // Quick View Delegation
    el.quickViewBody.addEventListener("click", (e) => {
      const wishBtn = e.target.closest("[data-qv-wishlist]");
      if (wishBtn) {
        const id = wishBtn.getAttribute("data-qv-wishlist");
        toggleWishlist(id);
        if (state.currentUser) {
          openQuickView(id);
        }
        return;
      }

      const editBtn = e.target.closest("[data-qv-edit]");
      if (editBtn) {
        const id = editBtn.getAttribute("data-qv-edit");
        closeModal("quickViewModal");
        openEditProductModal(id);
        return;
      }

      const delBtn = e.target.closest("[data-qv-delete]");
      if (delBtn) {
        const id = delBtn.getAttribute("data-qv-delete");
        openDeleteConfirmModal(id);
      }
    });

    // Wishlist Drawer
    el.openWishlistBtn.addEventListener("click", openWishlistDrawer);
    el.closeWishlistBtn.addEventListener("click", closeWishlistDrawer);
    el.wishlistBackdrop.addEventListener("click", closeWishlistDrawer);
    el.clearWishlistBtn.addEventListener("click", handleClearWishlist);

    el.wishlistItems.addEventListener("click", (e) => {
      const removeBtn = e.target.closest("[data-drawer-remove]");
      if (removeBtn) {
        toggleWishlist(removeBtn.getAttribute("data-drawer-remove"));
        return;
      }
      const viewBtn = e.target.closest("[data-drawer-view]");
      if (viewBtn) {
        const id = viewBtn.getAttribute("data-drawer-view");
        closeWishlistDrawer();
        openQuickView(id);
      }
    });

    // Close Modal Buttons & Backdrop Click
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeModal(btn.getAttribute("data-close-modal"));
      });
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) {
          backdrop.classList.add("hidden");
        }
      });
    });

    // Escape key closes open modals & drawer
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      ["authModal", "productModal", "quickViewModal", "deleteModal"].forEach(closeModal);
      closeWishlistDrawer();
    });
  }

  bindEvents();
  renderAll();
})(window);
