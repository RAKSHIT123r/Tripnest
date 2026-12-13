// Create listing (controllers/listings.js -> createListing)
(() => {
  if (!Store.requireLogin()) return;
  const form = document.getElementById("new-form");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) return;
    const f = new FormData(form);
    const file = form.image.files[0];
    if (!file) return Store.redirect("new.html", "error", "Please upload an image!");

    const location = f.get("location").trim(), country = f.get("country").trim();
    let geometry = null;
    try {
      geometry = await geocode(location);
      if (geometry === false) return Store.redirect("new.html", "error", "Location not found. Enter a valid location.");
    } catch { /* network issue: geocode lazily on the detail page */ }

    try {
      Store.newListing({
        title: f.get("title").trim(),
        description: f.get("description").trim(),
        price: Number(f.get("price")),
        location, country, geometry,
        image: { url: await fileToDataUrl(file), filename: "listingimage" },
      });
      Store.redirect("index.html", "success", "Listing added to Wanderlust.");
    } catch (err) {
      Store.redirect("new.html", "error", "Could not save listing (browser storage may be full).");
    }
  });
})();
