// Listings page (views/listings/index.ejs)
(() => {
  const root = document.getElementById("listings");
  const resultsCount = document.getElementById("results-count");
  const searchInput = document.querySelector('.navbar form[role="search"] input[name="q"]');
  const taxToggle = document.getElementById("flexSwitchCheckDefault");
  const sortSelect = document.getElementById("sort-listings");
  const categories = {
    beach: /beach|coast|island|ocean|shore|tropical|malibu|cancun|bali|mykonos|maldives|phuket/i,
    cabin: /cabin|chalet|treehouse|cottage|lodge|mountain|lakefront|rustic|banff|aspen/i,
    city: /city|downtown|apartment|loft|tokyo|miami|boston|new york|amsterdam|urban|brownstone/i,
    unique: /castle|island|safari|treehouse|historic|penthouse|canal house|desert oasis|overwater/i,
  };
  let selectedCategory = "all";
  let query = (new URLSearchParams(location.search).get("q") || "").trim();

  if (searchInput) searchInput.value = query;
  taxToggle.checked = localStorage.getItem("wl_show_tax") === "true";

  function render() {
    const normalizedQuery = query.toLowerCase();
    let items = Store.listings().filter((listing) => {
      const text = [listing.title, listing.location, listing.country, listing.description].join(" ").toLowerCase();
      const matchesQuery = !normalizedQuery || text.includes(normalizedQuery);
      const searchable = `${listing.title} ${listing.description} ${listing.location}`;
      const matchesCategory = selectedCategory === "all"
        || (selectedCategory === "saved" ? Store.isFavorite(listing.id) : categories[selectedCategory].test(searchable));
      return matchesQuery && matchesCategory;
    });

    if (sortSelect.value === "price-low") items.sort((a, b) => Number(a.price) - Number(b.price));
    if (sortSelect.value === "price-high") items.sort((a, b) => Number(b.price) - Number(a.price));
    if (sortSelect.value === "name") items.sort((a, b) => a.title.localeCompare(b.title));

    resultsCount.textContent = `${items.length} ${items.length === 1 ? "stay" : "stays"}${query ? ` matching “${query}”` : ""}`;
    if (!items.length) {
      const hasFilters = query || selectedCategory !== "all";
      root.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i></div>
          <h2>${selectedCategory === "saved" ? "No saved stays yet" : "No stays found"}</h2>
          <p>${selectedCategory === "saved" ? "Tap the heart on a stay to keep it here for later." : "Try another destination or clear your filters to see all stays."}</p>
          ${hasFilters ? '<button class="btn btn-outline-dark" type="button" data-clear-filters>Show all stays</button>' : ""}
        </div>`;
      return;
    }

    root.innerHTML = items.map((listing) => {
      const isFavorite = Store.isFavorite(listing.id);
      const price = Number(listing.price);
      const displayPrice = taxToggle.checked ? Math.round(price * 1.18) : price;
      return `
        <div class="col">
          <article class="card listing-card h-100">
            <a href="show.html?id=${encodeURIComponent(listing.id)}" class="listing-link" aria-label="View ${esc(listing.title)}">
              <div class="listing-image-wrap">
                <img src="${esc(listing.image.url)}" class="card-img-top" alt="${esc(listing.title)}" loading="lazy">
                <span class="listing-badge"><i class="fa-solid fa-star" aria-hidden="true"></i> Guest favourite</span>
              </div>
              <div class="card-body">
                <div class="listing-card-heading">
                  <h2 class="listing-title">${esc(listing.title)}</h2>
                </div>
                <p class="listing-location">${esc(listing.location)}, ${esc(listing.country)}</p>
                <p class="card-text"><strong>&#8377; ${inr(displayPrice)}</strong> <span>/ night</span>${taxToggle.checked ? '<small class="tax-note">incl. 18% tax</small>' : ""}</p>
              </div>
            </a>
            <button class="favorite-button${isFavorite ? " is-favorite" : ""}" type="button" data-favorite="${esc(listing.id)}" data-title="${esc(listing.title)}" aria-label="${isFavorite ? `Remove ${esc(listing.title)} from` : `Save ${esc(listing.title)} to`} saved stays" aria-pressed="${isFavorite}">
              <i class="${isFavorite ? "fa-solid" : "fa-regular"} fa-heart" aria-hidden="true"></i>
            </button>
          </article>
        </div>`;
    }).join("");
  }

  document.querySelectorAll(".category-chip").forEach((button) => {
    button.addEventListener("click", () => {
      selectedCategory = button.dataset.category;
      document.querySelectorAll(".category-chip").forEach((chip) => {
        const active = chip === button;
        chip.classList.toggle("active", active);
        chip.setAttribute("aria-pressed", String(active));
      });
      render();
    });
  });

  if (searchInput) searchInput.addEventListener("input", () => {
    query = searchInput.value.trim();
    const url = new URL(location.href);
    if (query) url.searchParams.set("q", query);
    else url.searchParams.delete("q");
    history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    render();
  });

  sortSelect.addEventListener("change", render);
  taxToggle.addEventListener("change", () => {
    localStorage.setItem("wl_show_tax", String(taxToggle.checked));
    render();
  });

  root.addEventListener("click", (event) => {
    const favoriteButton = event.target.closest("[data-favorite]");
    if (favoriteButton) {
      const isFavorite = Store.toggleFavorite(favoriteButton.dataset.favorite);
      favoriteButton.classList.toggle("is-favorite", isFavorite);
      favoriteButton.setAttribute("aria-pressed", String(isFavorite));
      favoriteButton.setAttribute("aria-label", `${isFavorite ? `Remove ${favoriteButton.dataset.title} from` : `Save ${favoriteButton.dataset.title} to`} saved stays`);
      favoriteButton.querySelector("i").className = `${isFavorite ? "fa-solid" : "fa-regular"} fa-heart`;
      if (selectedCategory === "saved") render();
      return;
    }
    if (event.target.closest("[data-clear-filters]")) {
      query = "";
      selectedCategory = "all";
      searchInput.value = "";
      history.replaceState(null, "", location.pathname);
      document.querySelectorAll(".category-chip").forEach((chip) => {
        const active = chip.dataset.category === "all";
        chip.classList.toggle("active", active);
        chip.setAttribute("aria-pressed", String(active));
      });
      render();
    }
  });

  render();
})();
