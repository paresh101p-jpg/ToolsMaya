(function () {
  const ADMIN_EMAILS = ["paresh10p@gmail.com", "paresh101p@gmail.com"];
  const statusEl = document.getElementById("status");
  const errEl = document.getElementById("err");

  function fail(msg) {
    statusEl.textContent = "";
    errEl.textContent = msg;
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
      localStorage.setItem("tm_fest_login_at", String(Date.now()));
    } catch (e) {}
    location.replace("/admin-festival-studio");
  }

  async function main() {
    if (typeof firebase === "undefined") { fail("Firebase Auth SDK not loaded."); return; }
    const res = await fetch("/__/firebase/init.json", { cache: "no-store" });
    if (!res.ok) { fail("Firebase config unavailable."); return; }
    const cfg = await res.json();
    if (!firebase.apps.length) firebase.initializeApp(cfg);
    const auth = firebase.auth();
    try { localStorage.setItem("tm_fest_api_key", cfg.apiKey || ""); } catch (e) {}

    const cred = await auth.getRedirectResult();
    if (cred && cred.user) { await finish(cred.user); return; }
    if (auth.currentUser) { await finish(auth.currentUser); return; }

    // Guard against redirect loop in browsers that drop auth state.
    const now = Date.now();
    const last = Number(localStorage.getItem("tm_fest_redirect_attempt") || 0);
    if (now - last < 60000) {
      fail("Google sign-in state was lost by this browser. Please open this page in a normal browser tab (not an embedded preview) and try again.");
      return;
    }
    localStorage.setItem("tm_fest_redirect_attempt", String(now));

    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await auth.signInWithRedirect(provider);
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
