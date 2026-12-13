// Replaces the Express + MongoDB + Passport backend with localStorage.
const Store = (() => {
  const K = { listings: "wl_listings", users: "wl_users", reviews: "wl_reviews", session: "wl_session", favorites: "wl_favorites" };
  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  // First run: seed the database
  if (!localStorage.getItem(K.listings)) {
    write(K.users, [{ id: "u_seed", username: "wanderlust", email: "hello@wanderlust.com", passHash: null }]);
    write(K.reviews, []);
    write(K.listings, SEED_LISTINGS.map((l, i) => ({
      id: "seed-" + (i + 1), ...l, reviews: [], owner: "u_seed", geometry: null,
    })));
  }

  async function hash(text) {
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    }
    return btoa(unescape(encodeURIComponent(text)));
  }

  // Flash messages (connect-flash equivalent) live in sessionStorage
  const flash = (type, msg) => sessionStorage.setItem("wl_flash", JSON.stringify({ type, msg }));
  const takeFlash = () => {
    try {
      const raw = sessionStorage.getItem("wl_flash");
      sessionStorage.removeItem("wl_flash");
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  };

  const users = () => read(K.users, []);
  const currentUser = () => { const id = localStorage.getItem(K.session); return users().find(u => u.id === id) || null; };

  return {
    flash, takeFlash, currentUser,
    redirect(url, type, msg) { if (type) flash(type, msg); location.href = url; },

    // Auth
    async signup(username, email, password) {
      const all = users();
      if (all.some(u => u.username.toLowerCase() === username.toLowerCase()))
        throw new Error("A user with the given username is already registered");
      const user = { id: uid("u_"), username, email, passHash: await hash(password) };
      all.push(user); write(K.users, all);
      localStorage.setItem(K.session, user.id);
      return user;
    },
    async login(username, password) {
      const user = users().find(u => u.username === username);
      if (!user || !user.passHash || user.passHash !== await hash(password))
        throw new Error("Password or username is incorrect");
      localStorage.setItem(K.session, user.id);
      return user;
    },
    logout() { localStorage.removeItem(K.session); },
    userById: (id) => users().find(u => u.id === id),
    requireLogin() {
      if (currentUser()) return true;
      sessionStorage.setItem("wl_redirect", location.pathname.split("/").pop() + location.search);
      Store.redirect("login.html", "error", "You must be logged in!");
      return false;
    },
    postLoginUrl() {
      const u = sessionStorage.getItem("wl_redirect");
      sessionStorage.removeItem("wl_redirect");
      return u || "index.html";
    },

    // Listings
    listings: () => read(K.listings, []),
    listing: (id) => read(K.listings, []).find(l => l.id === id) || null,
    isFavorite: (id) => read(K.favorites, []).includes(id),
    toggleFavorite(id) {
      const favorites = read(K.favorites, []);
      const index = favorites.indexOf(id);
      if (index >= 0) favorites.splice(index, 1);
      else favorites.push(id);
      write(K.favorites, favorites);
      return index < 0;
    },
    saveListing(listing) {
      const all = read(K.listings, []);
      const i = all.findIndex(l => l.id === listing.id);
      if (i >= 0) all[i] = listing; else all.push(listing);
      write(K.listings, all);
    },
    newListing(data) {
      const l = { id: uid("l_"), reviews: [], owner: currentUser().id, geometry: null, ...data };
      Store.saveListing(l); return l;
    },
    deleteListing(id) {
      const l = Store.listing(id);
      if (l) write(K.reviews, read(K.reviews, []).filter(r => !l.reviews.includes(r.id)));
      write(K.listings, read(K.listings, []).filter(x => x.id !== id));
    },

    // Reviews
    reviewsFor(listing) {
      const all = read(K.reviews, []);
      return listing.reviews.map(id => all.find(r => r.id === id)).filter(Boolean);
    },
    addReview(listingId, rating, comment) {
      const r = { id: uid("r_"), rating: Number(rating), comment, author: currentUser().id };
      write(K.reviews, [...read(K.reviews, []), r]);
      const l = Store.listing(listingId); l.reviews.push(r.id); Store.saveListing(l);
    },
    review: (id) => read(K.reviews, []).find(r => r.id === id) || null,
    deleteReview(listingId, reviewId) {
      write(K.reviews, read(K.reviews, []).filter(r => r.id !== reviewId));
      const l = Store.listing(listingId); l.reviews = l.reviews.filter(id => id !== reviewId); Store.saveListing(l);
    },
  };
})();

// Shared helpers
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const inr = (n) => Number(n).toLocaleString("en-IN");
const DEFAULT_IMG = "https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8aG90ZWxzfGVufDB8fDB8fHww&auto=format&fit=crop&w=800&q=60";

// Read an image file, shrink it, return a data URL (keeps localStorage small)
function fileToDataUrl(file, max = 900) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// Mapbox forward geocoding (replaces @mapbox/mapbox-sdk on the server)
async function geocode(query) {
  if (!MAPBOX_TOKEN) return null;
  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?limit=1&access_token=${MAPBOX_TOKEN}`;
  const res = await fetch(url);
  const data = await res.json();
  return data.features && data.features.length ? { type: "Point", coordinates: data.features[0].center } : false;
}
