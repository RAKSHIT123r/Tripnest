// Renders the shared navbar, flash message and footer (replaces EJS includes).
(() => {
  const user = Store.currentUser();
  const q = new URLSearchParams(location.search).get("q") || "";
  const isExplorePage = location.pathname.endsWith("/index.html") || location.pathname.endsWith("/");

  document.getElementById("navbar").innerHTML = `
  <nav class="navbar navbar-expand-lg navbar-light bg-white shadow-sm sticky-top" aria-label="Main navigation">
    <div class="container-fluid navbar-inner">
      <a class="navbar-brand" href="index.html"><i class="fa-regular fa-compass" aria-hidden="true"></i><span>Wanderlust</span></a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNavAltMarkup" aria-controls="navbarNavAltMarkup" aria-expanded="false" aria-label="Toggle navigation">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="navbarNavAltMarkup">
        <div class="navbar-nav navbar-main-links">
          <a class="nav-link nav-explore" href="index.html"${isExplorePage ? ' aria-current="page"' : ""}><i class="fa-regular fa-compass" aria-hidden="true"></i> Explore</a>
        </div>
        <form class="navbar-search" role="search" action="index.html" method="GET">
          <div class="search-control">
            <input class="form-control search-input" type="search" name="q" value="${esc(q)}" placeholder="Search destinations" aria-label="Search destinations">
            <button class="btn search-btn" type="submit" aria-label="Search"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i></button>
          </div>
        </form>
        <div class="navbar-nav navbar-actions">
          <a class="nav-link nav-host-link" href="new.html">Become a host</a>
          ${user
            ? `<a class="nav-link nav-auth-link nav-login" href="#" id="logout-link"><b>Log out</b></a>`
            : `<a class="nav-link nav-auth-link nav-signup" href="signup.html"><b>Sign up</b></a>
               <a class="nav-link nav-auth-link nav-login" href="login.html"><b>Log in</b></a>`}
        </div>
      </div>
    </div>
  </nav>`;

  const f = Store.takeFlash();
  if (f) {
    const cls = f.type === "success" ? "alert-success" : "alert-danger";
    document.getElementById("flash").innerHTML = `
      <div class="alert ${cls} alert-dismissible fade show col-6 offset-3" role="alert">
        ${esc(f.msg)}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
      </div>`;
  }

  const logout = document.getElementById("logout-link");
  if (logout) logout.addEventListener("click", (e) => {
    e.preventDefault();
    Store.logout();
    Store.redirect("index.html", "success", "Successfully logged out.");
  });
})();
