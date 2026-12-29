(function () {
  const ADMIN_EMAILS = ["paresh10p@gmail.com", "paresh101p@gmail.com"];
  const statusEl = document.getElementById("status");
  const errEl = document.getElementById("err");
  const btnEl = document.getElementById("retryBtn");

  function setStatus(text) { statusEl.innerHTML = ""; statusEl.textContent = text; }
  function fail(msg) { statusEl.textContent = ""; errEl.textContent = msg; }

  function makeProvider() {
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    return provider;
  }

  async function finish(user) {
    const email = (user.email || "").toLowerCase();
    if (!ADMIN_EMAILS.includes(email)) {
      await firebase.auth().signOut();
      fail("Access denied: unauthorized Gmail account (" + email + ").");
      return;
    }
    const token = await user.getIdToken(true);
    try {
      localStorage.setItem("tm_fest_id_token", token);
      localStorage.setItem("tm_fest_api_key", firebaseApiKey);
      localStorage.setItem("tm_fest_login_at", String(Date.now()));
      localStorage.removeItem("tm_fest_redirect_attempt");
    } catch (e) {}
    location.replace("/admin-festival-studio");
  }

  let auth = null;
  let firebaseApiKey = "";

  async function tryPopup() {
    errEl.textContent = "";
    setStatus("Opening Google Sign-In popup...");
    try {
      const cred = await auth.signInWithPopup(makeProvider());
      if (cred && cred.user) await finish(cred.user);
    } catch (err) {
      const code = err && err.code ? err.code : "";
      if (code === "auth/popup-closed-by-user" || code === "auth/popup-blocked") {
        fail("Popup was blocked or closed by this browser. Use 'Sign in via Redirect' below, or open this URL in a normal Chrome/Edge tab.");
      } else {
        fail((err && err.message) || "Popup sign-in failed.");
      }
      if (btnEl) btnEl.classList.remove("hidden");
    }
  }

  async function tryRedirect() {
    errEl.textContent = "";
    setStatus("Redirecting to Google Sign-In...");
    const now = Date.now();
    const last = Number(localStorage.getItem("tm_fest_redirect_attempt") || 0);
    if (now - last < 60000) {
      fail("Google sign-in state was lost by this browser. Please open https://toolsmaya.com/admin-festival-studio in a normal Chrome/Edge browser tab (not an embedded preview) and try again.");
      return;
    }
    localStorage.setItem("tm_fest_redirect_attempt", String(now));
    try {
      await auth.signInWithRedirect(makeProvider());
    } catch (err) {
      fail((err && err.message) || "Redirect sign-in failed.");
    }
  }

  async function main() {
    if (typeof firebase === "undefined") { fail("Firebase Auth SDK not loaded."); return; }
    const res = await fetch("/__/firebase/init.json", { cache: "no-store" });
    if (!res.ok) { fail("Firebase config unavailable."); return; }
    const cfg = await res.json();
    firebaseApiKey = cfg.apiKey || "";
    if (!firebase.apps.length) firebase.initializeApp(cfg);
    auth = firebase.auth();

    const cred = await auth.getRedirectResult();
    if (cred && cred.user) { await finish(cred.user); return; }
    if (auth.currentUser) { await finish(auth.currentUser); return; }

    if (btnEl) {
      btnEl.classList.remove("hidden");
      btnEl.onclick = tryRedirect;
    }
    await tryPopup();
  }

  main().catch(err => {
    const code = err && err.code ? err.code : "";
    if (code === "auth/unauthorized-domain") {
      fail("Domain toolsmaya.com is not authorized in Firebase Authentication settings.");
    } else {
      fail((err && err.message) || "Sign-in failed.");
    }
  });
})();
