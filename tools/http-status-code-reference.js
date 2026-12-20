export function mount(container) {
  const CODES = [
    ['200', 'OK', 'Request succeeded.'],
    ['201', 'Created', 'Resource created successfully (POST/PUT).'],
    ['204', 'No Content', 'Success with no response body (DELETE).'],
    ['301', 'Moved Permanently', 'Permanent SEO redirect to a new URL.'],
    ['302', 'Found', 'Temporary redirect.'],
    ['304', 'Not Modified', 'Cached version is still valid.'],
    ['400', 'Bad Request', 'Malformed syntax or invalid parameters.'],
    ['401', 'Unauthorized', 'Authentication required or invalid token.'],
    ['403', 'Forbidden', 'Authenticated but lacks permission.'],
    ['404', 'Not Found', 'Requested resource does not exist.'],
    ['409', 'Conflict', 'Request conflicts with current resource state.'],
    ['422', 'Unprocessable Entity', 'Validation failed on request payload.'],
    ['429', 'Too Many Requests', 'Rate limit exceeded.'],
    ['500', 'Internal Server Error', 'Unhandled server-side exception.'],
    ['502', 'Bad Gateway', 'Invalid response from upstream server.'],
    ['503', 'Service Unavailable', 'Server overloaded or in maintenance.'],
    ['504', 'Gateway Timeout', 'Upstream server did not respond in time.'],
  ];

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const searchCard = document.createElement('div');
  searchCard.style.cssText = cardStyle;

  const searchInp = document.createElement('input');
  searchInp.type = 'text';
  searchInp.placeholder = 'Search HTTP status code (e.g., 429, 301, Forbidden, timeout)...';
  searchInp.style.cssText = inputStyle;
  searchCard.appendChild(searchInp);

  const listCard = document.createElement('div');
  listCard.style.cssText = cardStyle + 'display:grid;gap:10px;';

  wrap.appendChild(searchCard);
  wrap.appendChild(listCard);
  container.replaceChildren(wrap);

  function render() {
    const q = searchInp.value.trim().toLowerCase();
    const filtered = CODES.filter(([c, name, desc]) =>
      !q || c.includes(q) || name.toLowerCase().includes(q) || desc.toLowerCase().includes(q)
    );
    listCard.replaceChildren();
    if (!filtered.length) {
      const empty = document.createElement('div');
      empty.textContent = 'No matching HTTP status codes.';
      empty.style.cssText = 'color:var(--text-muted,#9aa4b2);';
      listCard.appendChild(empty);
      return;
    }
    filtered.forEach(([code, name, desc]) => {
      const row = document.createElement('div');
      row.style.cssText = 'padding:10px 12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));display:flex;gap:12px;align-items:baseline;flex-wrap:wrap;';
      const badge = document.createElement('span');
      badge.textContent = code;
      badge.style.cssText = 'font-family:monospace;font-weight:800;font-size:1rem;color:#86efac;min-width:44px;';
      const title = document.createElement('strong');
      title.textContent = name;
      const d = document.createElement('span');
      d.textContent = `— ${desc}`;
      d.style.cssText = 'color:var(--text-muted,#9aa4b2);font-size:0.9rem;';
      row.appendChild(badge);
      row.appendChild(title);
      row.appendChild(d);
      listCard.appendChild(row);
    });
  }

  searchInp.addEventListener('input', render);
  render();
}
