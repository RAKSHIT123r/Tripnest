# WanderLust (static HTML / CSS / JS)

Open `index.html` in a browser (or serve the folder, e.g. `npx serve`).

- Backend (Express, MongoDB, Passport, Multer/Cloudinary) is replaced by `js/store.js` using localStorage.
- Map + location lookup: put your Mapbox public token in `js/config.js`.
- Data lives in the browser only; clear site data to reset to the 29 seed listings.
- Browse stays with live search, category filters, sorting, saved favourites, and an optional tax-inclusive price display.
