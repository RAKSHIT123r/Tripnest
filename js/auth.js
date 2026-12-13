// Login & signup (controllers/users.js)
(() => {
  const signup = document.getElementById("signup-form");
  const login = document.getElementById("login-form");

  document.querySelectorAll("[data-toggle-password]").forEach((button) => {
    const input = document.getElementById(button.getAttribute("aria-controls"));
    if (!input) return;

    button.addEventListener("click", () => {
      const visible = input.type === "password";
      input.type = visible ? "text" : "password";
      button.setAttribute("aria-label", visible ? "Hide password" : "Show password");
      button.setAttribute("title", visible ? "Hide password" : "Show password");
      button.setAttribute("aria-pressed", String(visible));
      button.querySelector("i").className = `fa-regular ${visible ? "fa-eye-slash" : "fa-eye"}`;
    });
  });

  if (signup) signup.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!signup.checkValidity()) return;
    const f = new FormData(signup);
    try {
      const user = await Store.signup(f.get("username").trim(), f.get("email").trim(), f.get("password"));
      Store.redirect("index.html", "success", `Welcome to Wanderlust, ${user.username}!`);
    } catch (err) {
      Store.redirect("signup.html", "error", err.message);
    }
  });

  if (login) login.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!login.checkValidity()) return;
    const f = new FormData(login);
    try {
      await Store.login(f.get("username").trim(), f.get("password"));
      Store.redirect(Store.postLoginUrl(), "success", "Login successful! Explore amazing homes now.");
    } catch (err) {
      Store.redirect("login.html", "error", err.message);
    }
  });
})();
