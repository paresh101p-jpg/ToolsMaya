'use strict';
(async () => {
  const project = 'toolsmaya-web-46cb8';
  const owner = 'paresh10p@gmail.com';
  const $ = id => document.getElementById(id);
  const status = text => { $('status').textContent = text; };
  const controls = ['signin', 'signout', 'review', 'approve'];
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  if (location.origin !== 'https://toolsmaya.com' || params.getAll('id').length !== 1 ||
      !id || !/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
    status('Invalid approval link or non-production domain. No action taken.');
    return;
  }
  let auth, cfg, reviewed = null, epoch = 0, busy = false;
  const reset = () => {
    reviewed = null;
    $('detail').textContent = '';
    for (const key of controls) $(key).disabled = true;
  };
  const same = (u, generation) => !!u && auth.currentUser?.uid === u.uid && generation === epoch;
  async function credential(user, generation) {
    if (!user || !same(user, generation) || user.email !== owner || user.emailVerified !== true) throw Error('unauthorized');
    const result = await user.getIdTokenResult(true);
    const c = result.claims;
    if (!same(user, generation) || c.email !== owner || c.email_verified !== true ||
        c.aud !== project || c.firebase?.sign_in_provider !== 'google.com') throw Error('unauthorized');
    return result.token;
  }
  const endpoint = () => 'https://firestore.googleapis.com/v1/projects/' + project +
    '/databases/(default)/documents/suggestions/' + encodeURIComponent(id);
  function responseError(res) {
    return res.status === 404 ? 'Suggestion not found.' :
      res.status === 409 || res.status === 412 ? 'Suggestion changed. Load it again before confirming.' :
      res.status === 403 || res.status === 401 ? 'Access denied. Check the owner account and privacy rules.' :
      'Request unsuccessful. No automatic retry.';
  }
  try {
    const r = await fetch('/__/firebase/init.json', { cache: 'no-store' });
    if (!r.ok) throw Error('config');
    cfg = await r.json();
    if (cfg.projectId !== project || cfg.authDomain !== project + '.firebaseapp.com' || !cfg.apiKey) throw Error('config');
    if (!firebase.apps.length) firebase.initializeApp(cfg);
    auth = firebase.auth();
    const provider = () => {
      const p = new firebase.auth.GoogleAuthProvider();
      p.setCustomParameters({ prompt: 'select_account' });
      return p;
    };
    auth.onAuthStateChanged(async user => {
      const generation = ++epoch;
      reset();
      if (!user) {
        $('signin').disabled = false;
        status('Sign in with the verified owner account. No data requested.');
        return;
      }
      $('signout').disabled = false;
      status('Checking owner authorization...');
      try {
        await credential(user, generation);
        if (!same(user, generation)) return;
        $('review').disabled = false;
        status('Owner verified. Select Load suggestion to review it.');
      } catch {
        if (same(user, generation)) status('Access denied. Sign out and select the verified owner account.');
      }
    }, () => { reset(); status('Authentication unavailable. No action taken.'); });
    $('signin').onclick = async () => {
      $('signin').disabled = true;
      try { await auth.signInWithPopup(provider()); }
      catch { if (!auth.currentUser) $('signin').disabled = false; status('Sign-in unavailable. Open in a normal browser and try again.'); }
    };
    $('signout').onclick = async () => {
      ++epoch; reset();
      try { await auth.signOut(); } catch { status('Sign-out failed. Reload this page.'); }
    };
    $('review').onclick = async () => {
      if (busy || $('review').disabled) return;
      busy = true;
      const u = auth.currentUser, generation = epoch;
      reviewed = null; $('approve').disabled = true; $('review').disabled = true; $('detail').textContent = '';
      try {
        const token = await credential(u, generation);
        const url = new URL(endpoint());
        for (const field of ['toolName', 'type', 'status']) url.searchParams.append('mask.fieldPaths', field);
        const result = await fetch(url, { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' });
        if (!same(u, generation)) return;
        if (!result.ok) { status(responseError(result)); return; }
        const data = await result.json();
        if (!same(u, generation)) return;
        if (data.name !== 'projects/' + project + '/databases/(default)/documents/suggestions/' + id ||
            !data.updateTime || !data.fields?.status?.stringValue) throw Error('data');
        $('detail').textContent = 'Tool: ' + (data.fields.toolName?.stringValue || 'Unknown') +
          '\nType: ' + (data.fields.type?.stringValue || 'Unknown') +
          '\nStatus: ' + data.fields.status.stringValue;
        if (data.fields.status.stringValue !== 'pending') {
          status('This suggestion is not pending. No approval is available.');
          return;
        }
        reviewed = { uid: u.uid, generation, updateTime: data.updateTime };
        $('approve').disabled = false;
        status('Review complete. Click the explicit confirmation button to approve.');
      } catch {
        if (same(u, generation)) status('Unable to load suggestion. No automatic retry.');
      } finally {
        busy = false; if (same(u, generation)) $('review').disabled = false;
      }
    };
    $('approve').onclick = async () => {
      if (busy || $('approve').disabled || !reviewed) return;
      const u = auth.currentUser, generation = epoch, selected = reviewed;
      if (!same(u, generation) || selected.uid !== u.uid || selected.generation !== generation) return;
      busy = true; reviewed = null; $('approve').disabled = true; $('review').disabled = true;
      try {
        const token = await credential(u, generation);
        if (!same(u, generation)) return;
        const url = new URL(endpoint());
        url.searchParams.set('updateMask.fieldPaths', 'status');
        url.searchParams.set('currentDocument.updateTime', selected.updateTime);
        url.searchParams.append('mask.fieldPaths', 'status');
        // No email, message, or other field is sent. A changed record must be
        // re-reviewed; do not retry an uncertain write.
        const result = await fetch(url, {
          method: 'PATCH', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
          body: JSON.stringify({ fields: { status: { stringValue: 'live' } } }), cache: 'no-store'
        });
        if (!same(u, generation)) return;
        if (!result.ok) { status(responseError(result)); return; }
        $('detail').textContent = '';
        status('Suggestion marked live. The public status snapshot updates on the normal release schedule.');
      } catch {
        if (same(u, generation)) status('Approval outcome uncertain or access denied. Load again to check; do not repeat blindly.');
      } finally {
        busy = false; if (same(u, generation)) $('review').disabled = false;
      }
    };
  } catch { reset(); status('Configuration unavailable. No action taken.'); }
})();
