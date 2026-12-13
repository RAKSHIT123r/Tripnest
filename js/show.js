// Listing detail page (views/listings/show.ejs + public/js/map.js)
(() => {
  const id = new URLSearchParams(location.search).get("id");
  const listing = Store.listing(id);
  if (!listing) return Store.redirect("index.html", "error", "Listing you requested does not exist!");

  const user = Store.currentUser();
  const owner = Store.userById(listing.owner);
  const isOwner = user && listing.owner === user.id;
  const reviews = Store.reviewsFor(listing);
  const qid = encodeURIComponent(listing.id);
  const isFavorite = Store.isFavorite(listing.id);
  const hostName = (owner && owner.username) || "unknown host";
  const hostInitial = hostName.charAt(0).toUpperCase();

  const reviewForm = user ? `
    <div class="review-form-card">
      <h3>Share your experience</h3>
      <p>Your feedback helps other travellers choose their next stay.</p>
      <form id="review-form" novalidate class="needs-validation">
      <div class="mb-3 mt-3">
        <p class="form-label mb-1">Your rating</p>
        <fieldset class="starability-grow" aria-label="Rate your stay">
          <input type="radio" id="no-rate" class="input-no-rate" name="rating" value="1" checked aria-label="No rating." />
          <input type="radio" id="first-rate1" name="rating" value="1" />
          <label for="first-rate1" title="Terrible">1 star</label>
          <input type="radio" id="first-rate2" name="rating" value="2" />
          <label for="first-rate2" title="Not good">2 stars</label>
          <input type="radio" id="first-rate3" name="rating" value="3" />
          <label for="first-rate3" title="Average">3 stars</label>
          <input type="radio" id="first-rate4" name="rating" value="4" />
          <label for="first-rate4" title="Very good">4 stars</label>
          <input type="radio" id="first-rate5" name="rating" value="5" />
          <label for="first-rate5" title="Amazing">5 stars</label>
        </fieldset>
      </div>
      <div class="mb-3 mt-3">
        <label for="comment" class="form-label">Comments</label>
        <textarea name="comment" id="comment" cols="30" rows="5" class="form-control" required></textarea>
        <div class="invalid-feedback">Add a comment before submitting your review.</div>
      </div>
      <button class="btn detail-submit-review" type="submit">Post review</button>
      </form>
    </div>` : "";

  const reviewList = reviews.length ? `
    <div class="review-grid">
      ${reviews.map(r => `
        <article class="review-card">
          <div class="card-body">
            <h5 class="card-title">@${esc((Store.userById(r.author) || {}).username || "deleted user")}</h5>
            <p class="starability-result card-text" data-rating="${r.rating}" aria-label="${r.rating} out of 5 stars"></p>
            <p class="card-text">${esc(r.comment)}</p>
          </div>
          ${user && r.author === user.id ? `<form class="delete-review" data-review="${esc(r.id)}"><button class="btn btn-sm review-delete" type="submit">Delete review</button></form>` : ""}
        </article>`).join("")}
    </div>` : `<p class="review-empty">No reviews yet.</p>`;

  document.title = `${listing.title} | WanderLust`;
  document.getElementById("show-root").innerHTML = `
    <div class="col-12 detail-header">
      <div class="detail-topline">
        <a class="detail-back-link" href="index.html"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> All stays</a>
        <button class="detail-save-button${isFavorite ? " is-saved" : ""}" type="button" data-show-favorite aria-label="${isFavorite ? `Remove ${esc(listing.title)} from` : `Save ${esc(listing.title)} to`} saved stays" aria-pressed="${isFavorite}">
          <i class="${isFavorite ? "fa-solid" : "fa-regular"} fa-heart" aria-hidden="true"></i><span>${isFavorite ? "Saved" : "Save"}</span>
        </button>
      </div>
      <div class="detail-heading">
        <div>
          <h1>${esc(listing.title)}</h1>
          <p><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${esc(listing.location)}, ${esc(listing.country)}</p>
        </div>
        <a class="detail-map-link" href="#location-map"><i class="fa-regular fa-map" aria-hidden="true"></i> View map</a>
      </div>
    </div>

    <div class="col-lg-8">
      <div class="detail-photo-wrap">
        <img src="${esc(listing.image.url)}" class="detail-photo" alt="${esc(listing.title)}">
      </div>
      <section class="detail-host">
        <div class="host-avatar" aria-hidden="true">${esc(hostInitial)}</div>
        <div><h2>Hosted by ${esc(hostName)}</h2><p>WanderLust host</p></div>
      </section>
      <p class="detail-description">${esc(listing.description)}</p>

      <section class="detail-section place-offers-section">
        <h2>What this place offers</h2>
        <ul class="amenity-grid">
          <li><i class="fa-solid fa-kitchen-set" aria-hidden="true"></i>Kitchen</li>
          <li><i class="fa-solid fa-wifi" aria-hidden="true"></i>Wifi</li>
          <li><i class="fa-solid fa-car" aria-hidden="true"></i>Free on-street parking</li>
          <li><i class="fa-solid fa-calendar-days" aria-hidden="true"></i>Long-term stays allowed</li>
        </ul>
      </section>

      <section class="detail-section detail-reviews" id="reviews">
        <div class="detail-section-heading">
          <h2>Guest reviews</h2>
          <span>${reviews.length}</span>
        </div>
        ${reviewList}
        ${reviewForm}
      </section>
    </div>

    <aside class="col-lg-4 detail-sidebar">
      <div class="detail-price-card">
        <p class="price-eyebrow">Nightly rate</p>
        <p class="detail-price"><strong>&#8377; ${inr(listing.price)}</strong><span> / night</span></p>
        <p class="detail-price-location"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${esc(listing.location)}, ${esc(listing.country)}</p>
        <a class="btn detail-location-button" href="#location-map"><i class="fa-regular fa-map" aria-hidden="true"></i> See location</a>
        ${isOwner ? `
          <div class="owner-controls">
            <p>Manage your listing</p>
            <a class="btn owner-edit-button" href="edit.html?id=${qid}"><i class="fa-regular fa-pen-to-square" aria-hidden="true"></i> Edit listing</a>
            <form id="delete-listing">
              <button class="btn owner-delete-button" type="submit"><i class="fa-regular fa-trash-can" aria-hidden="true"></i> Delete listing</button>
            </form>
          </div>` : ""}
      </div>
      </aside>`;

  document.getElementById("show-root").insertAdjacentHTML("beforeend", `
    <div class="col-12">
      <section class="detail-section detail-location" id="location-map">
        <h2>Where you’ll be</h2>
        <p>${esc(listing.location)}, ${esc(listing.country)}</p>
        <div class="detail-map-frame"><div id="map"></div></div>
      </section>
    </div>`);

  const saveButton = document.querySelector("[data-show-favorite]");
  saveButton.addEventListener("click", () => {
    const saved = Store.toggleFavorite(listing.id);
    saveButton.classList.toggle("is-saved", saved);
    saveButton.setAttribute("aria-pressed", String(saved));
    saveButton.setAttribute("aria-label", `${saved ? "Remove" : "Save"} ${listing.title} ${saved ? "from" : "to"} saved stays`);
    saveButton.querySelector("i").className = `${saved ? "fa-solid" : "fa-regular"} fa-heart`;
    saveButton.querySelector("span").textContent = saved ? "Saved" : "Save";
  });

  // Delete listing (owner only)
  const del = document.getElementById("delete-listing");
  if (del) del.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!confirm(`Delete "${listing.title}"? This cannot be undone.`)) return;
    Store.deleteListing(listing.id);
    Store.redirect("index.html", "success", "Listing removed successfully.");
  });

  // Add review
  const rf = document.getElementById("review-form");
  if (rf) rf.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!rf.checkValidity()) return;
    const f = new FormData(rf);
    Store.addReview(listing.id, f.get("rating"), f.get("comment").trim());
    Store.redirect(`show.html?id=${qid}`, "success", "Review shared successfully!");
  });

  // Delete review (author only)
  document.querySelectorAll(".delete-review").forEach(form => form.addEventListener("submit", (e) => {
    e.preventDefault();
    const r = Store.review(form.dataset.review);
    if (!r) return Store.redirect(`show.html?id=${qid}`, "error", "Review does not exist!");
    if (!user || r.author !== user.id) return Store.redirect(`show.html?id=${qid}`, "error", "You are not the author!");
    Store.deleteReview(listing.id, r.id);
    Store.redirect(`show.html?id=${qid}`, "success", "Review successfully removed.");
  }));

  // Map (public/js/map.js)
  const mapEl = document.getElementById("map");
  function showMapMessage(msg) {
    mapEl.id = "map-message";
    mapEl.textContent = msg;
  }
  async function initMap() {
    if (!MAPBOX_TOKEN) return showMapMessage("Add your Mapbox token in js/config.js to show the map.");
    let geometry = listing.geometry;
    if (!geometry) {
      try {
        geometry = await geocode(`${listing.location}, ${listing.country}`);
        if (geometry) { listing.geometry = geometry; Store.saveListing(listing); }
      } catch { /* ignore */ }
    }
    if (!geometry) return showMapMessage("Map unavailable for this location.");

    mapboxgl.accessToken = MAPBOX_TOKEN;
    const map = new mapboxgl.Map({
      container: "map",
      style: "mapbox://styles/mapbox/streets-v12",
      center: geometry.coordinates,
      zoom: 9,
    });
    const popup = new mapboxgl.Popup({ offset: 25 })
      .setHTML(`<h4>${esc(listing.title)}</h4><p>${esc(listing.location)}, ${esc(listing.country)}</p>`);
    new mapboxgl.Marker({ color: "#FF5A5F" }).setLngLat(geometry.coordinates).setPopup(popup).addTo(map);
  }
  initMap();
})();
