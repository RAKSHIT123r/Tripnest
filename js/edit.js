// Edit listing (views/listings/edit.ejs)
(() => {
  if (!Store.requireLogin()) return;
  const id = new URLSearchParams(location.search).get("id");
  const l = Store.listing(id);
  if (!l) return Store.redirect("index.html", "error", "Listing does not exist!");
  if (l.owner !== Store.currentUser().id) return Store.redirect(`show.html?id=${encodeURIComponent(id)}`, "error", "You are not the owner!");

  document.getElementById("edit-root").innerHTML = `
    <h3>Update Listing</h3>
    <form id="edit-form" novalidate class="needs-validation">
      <div class="mb-3">
        <label for="title" class="form-label">Title</label>
        <input name="title" id="title" type="text" value="${esc(l.title)}" class="form-control" required>
        <div class="valid-feedback">Title looks good!</div>
      </div>
      <div class="mb-3">
        <label for="description" class="form-label">Description</label>
        <textarea name="description" id="description" class="form-control" required>${esc(l.description)}</textarea>
        <div class="invalid-feedback">Please enter a short description</div>
      </div>
      <div class="mb-3">
        <p>Original Listing Image</p>
        <img src="${esc(l.image.url)}" class="img-fluid" style="max-width: 300px;max-height: 250px;object-fit: cover;">
      </div>
      <div class="mb-3">
        <label for="image" class="form-label">Upload New Image</label>
        <input name="image" id="image" type="file" accept="image/*" class="form-control">
      </div>
      <div class="row">
        <div class="mb-3 col-md-4">
          <label for="price" class="form-label">Price</label>
          <input name="price" id="price" type="number" min="0" value="${esc(l.price)}" class="form-control" required>
          <div class="invalid-feedback">Price should be valid</div>
        </div>
        <div class="mb-3 col-md-8">
          <label for="country" class="form-label">Country</label>
          <input name="country" id="country" type="text" value="${esc(l.country)}" class="form-control" required>
          <div class="invalid-feedback">Country name should be valid</div>
        </div>
      </div>
      <div class="mb-3">
        <label for="location" class="form-label">Location</label>
        <input name="location" id="location" type="text" value="${esc(l.location)}" class="form-control" required>
        <div class="invalid-feedback">Location should be valid</div>
      </div>
      <button class="btn btn-dark edit-btn mt-2 mb-5">Edit</button>
    </form>`;

  const form = document.getElementById("edit-form");
  form.classList.add("needs-validation");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) return;
    const f = new FormData(form);
    const location = f.get("location").trim();
    const updated = {
      ...l,
      title: f.get("title").trim(),
      description: f.get("description").trim(),
      price: Number(f.get("price")),
      country: f.get("country").trim(),
      location,
    };
    if (location !== l.location) {
      updated.geometry = null;
      try {
        const g = await geocode(location);
        if (g === false) return Store.redirect(`edit.html?id=${encodeURIComponent(id)}`, "error", "Location not found. Enter a valid location.");
        updated.geometry = g;
      } catch { /* geocode lazily later */ }
    }
    const file = form.image.files[0];
    try {
      if (file) updated.image = { url: await fileToDataUrl(file), filename: "listingimage" };
      Store.saveListing(updated);
      Store.redirect(`show.html?id=${encodeURIComponent(id)}`, "success", "Listing Updated!");
    } catch {
      Store.redirect(`edit.html?id=${encodeURIComponent(id)}`, "error", "Could not save listing (browser storage may be full).");
    }
  });
})();
