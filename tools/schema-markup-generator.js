// JSON-LD Schema Markup Generator & Rich Snippet Preview — 100% Client-Side

const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
  { code: 'IDR', symbol: 'Rp', name: 'Indonesian Rupiah' },
  { code: 'TRY', symbol: '₺', name: 'Turkish Lira' },
  { code: 'VND', symbol: '₫', name: 'Vietnamese Dong' }
];

const COUNTRIES = [
  'US', 'IN', 'GB', 'CA', 'AU', 'DE', 'FR', 'JP', 'BR', 'ID', 'TR', 'VN', 'AE', 'SA', 'SG', 'CH', 'CN', 'ES', 'IT', 'NL'
];

const SCHEMA_TYPES = [
  { id: 'Article', label: 'Article / BlogPosting' },
  { id: 'FAQPage', label: 'FAQPage (Questions & Answers)' },
  { id: 'Product', label: 'Product & Offer' },
  { id: 'LocalBusiness', label: 'Local Business' },
  { id: 'Organization', label: 'Organization' },
  { id: 'Event', label: 'Event' },
  { id: 'SoftwareApplication', label: 'Software / App' },
  { id: 'BreadcrumbList', label: 'BreadcrumbList' }
];

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'className') node.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v !== undefined && v !== null) node.setAttribute(k, String(v));
  }
  for (const c of Array.isArray(children) ? children : [children]) {
    if (c === null || c === undefined) continue;
    node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return node;
}

export function mount(container) {
  container.textContent = '';

  const state = {
    type: 'Article',
    // Article
    articleType: 'Article',
    headline: 'How to Build Fast, Privacy-First Web Tools in 2026',
    description: 'A practical guide to building client-side web utilities with zero server tracking and instant performance.',
    authorName: 'Maya Patel',
    publisherName: 'Tools Maya',
    publisherLogo: 'https://toolsmaya.com/assets/logo.png',
    articleUrl: 'https://toolsmaya.com/blog/privacy-first-tools',
    imageUrl: 'https://toolsmaya.com/assets/og/default.png',
    datePublished: '2026-12-18',
    dateModified: '2026-12-18',
    // FAQ
    faqs: [
      { q: 'Is JSON-LD better than Microdata for SEO?', a: 'Yes. Google recommends JSON-LD because it is easier to maintain and does not clutter your HTML.' },
      { q: 'Does schema markup guarantee rich snippets?', a: 'No, it makes your page eligible for rich results, but Google decides whether to display them.' }
    ],
    // Product
    productName: 'Pro Ergonomic Mechanical Keyboard',
    productBrand: 'KeyCraft',
    productSku: 'KC-PRO-87',
    productDesc: 'Wireless hot-swappable mechanical keyboard with PBT keycaps and 4000mAh battery.',
    productPrice: '129.99',
    productCurrency: 'USD',
    productAvailability: 'https://schema.org/InStock',
    productRating: '4.8',
    productReviewCount: '142',
    // LocalBusiness
    bizName: 'Maya Digital Studio',
    bizType: 'ProfessionalService',
    bizPhone: '+1-415-555-0192',
    bizStreet: '548 Market St',
    bizCity: 'San Francisco',
    bizRegion: 'CA',
    bizPostal: '94104',
    bizCountry: 'US',
    bizPriceRange: '$$',
    bizHours: 'Mo-Fr 09:00-18:00',
    // Organization
    orgName: 'Tools Maya',
    orgUrl: 'https://toolsmaya.com',
    orgLogo: 'https://toolsmaya.com/assets/logo.png',
    orgSameAs: 'https://twitter.com/toolsmaya, https://github.com/toolsmaya',
    // Event
    eventName: 'Global Web Performance Summit 2026',
    eventStart: '2026-11-12T09:00',
    eventEnd: '2026-11-12T17:00',
    eventLocation: 'Moscone Center, San Francisco',
    eventMode: 'https://schema.org/MixedEventAttendanceMode',
    eventPrice: '49.00',
    eventCurrency: 'USD',
    // SoftwareApplication
    appName: 'Tools Maya Schema Generator',
    appOs: 'Web, Windows, macOS, Android, iOS',
    appCategory: 'DeveloperApplication',
    appPrice: '0',
    appCurrency: 'USD',
    appRating: '4.9',
    appRatingCount: '320',
    // BreadcrumbList
    breadcrumbs: [
      { name: 'Home', url: 'https://toolsmaya.com/' },
      { name: 'Marketing & SEO', url: 'https://toolsmaya.com/?cat=Marketing+%26+SEO' },
      { name: 'Schema Markup Generator', url: 'https://toolsmaya.com/?tool=schema-markup-generator' }
    ]
  };

  const wrapper = el('div', { className: 'tm-schema-gen', style: { display: 'grid', gap: '16px' } });

  // Top bar: Schema Type + Actions
  const typeSelect = el('select', {
    className: 'tm-input',
    style: { padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border, #d1d5db)', fontSize: '15px', fontWeight: '600', flex: '1', minWidth: '220px' },
    onchange: (e) => {
      state.type = e.target.value;
      renderForm();
      updateOutput();
    }
  }, SCHEMA_TYPES.map(t => el('option', { value: t.id }, t.label)));

  const copyScriptBtn = el('button', {
    className: 'tm-btn tm-btn-primary',
    style: { padding: '10px 16px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#fff', fontWeight: '600', cursor: 'pointer' },
    onclick: () => copyText(getScriptTag(), copyScriptBtn, 'Copy <script> Tag')
  }, 'Copy <script> Tag');

  const copyJsonBtn = el('button', {
    className: 'tm-btn',
    style: { padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border, #d1d5db)', background: 'transparent', fontWeight: '600', cursor: 'pointer' },
    onclick: () => copyText(getRawJson(), copyJsonBtn, 'Copy Raw JSON')
  }, 'Copy Raw JSON');

  const downloadBtn = el('button', {
    className: 'tm-btn',
    style: { padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border, #d1d5db)', background: 'transparent', fontWeight: '600', cursor: 'pointer' },
    onclick: () => {
      const blob = new Blob([getRawJson()], { type: 'application/ld+json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${state.type.toLowerCase()}-schema.json`;
      a.click();
      URL.revokeObjectURL(a.href);
    }
  }, 'Download .json');

  const topBar = el('div', {
    style: { display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', justifyContent: 'space-between', padding: '12px', borderRadius: '10px', border: '1px solid var(--border, #e5e7eb)', background: 'var(--card-bg, rgba(0,0,0,0.02))' }
  }, [
    el('div', { style: { display: 'flex', alignItems: 'center', gap: '10px', flex: '1', minWidth: '240px' } }, [
      el('label', { style: { fontWeight: '600', fontSize: '14px', whiteSpace: 'nowrap' } }, 'Schema Type:'),
      typeSelect
    ]),
    el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px' } }, [copyScriptBtn, copyJsonBtn, downloadBtn])
  ]);

  // Main 2-column responsive grid
  const mainGrid = el('div', {
    style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px', alignItems: 'start' }
  });

  const formCard = el('div', {
    style: { padding: '16px', borderRadius: '10px', border: '1px solid var(--border, #e5e7eb)', display: 'grid', gap: '12px' }
  });

  const rightCol = el('div', { style: { display: 'grid', gap: '16px' } });

  // Completeness / Validation meter (0% -> 100%)
  const meterLabel = el('span', { style: { fontWeight: '700', fontSize: '13px' } }, 'Schema Completeness: 100%');
  const meterBar = el('div', { style: { height: '8px', borderRadius: '999px', background: '#10b981', width: '100%', transition: 'width 0.25s ease, background 0.25s ease' } });
  const meterHints = el('div', { style: { fontSize: '12px', opacity: '0.8' } }, '');
  const meterBox = el('div', {
    style: { padding: '12px 14px', borderRadius: '10px', border: '1px solid var(--border, #e5e7eb)', display: 'grid', gap: '6px' }
  }, [
    el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }, [meterLabel]),
    el('div', { style: { height: '8px', borderRadius: '999px', background: 'rgba(128,128,128,0.2)', overflow: 'hidden' } }, [meterBar]),
    meterHints
  ]);

  // SERP Rich Snippet Preview
  const serpPreview = el('div', {
    style: { padding: '14px', borderRadius: '10px', border: '1px solid var(--border, #e5e7eb)', background: '#fff', color: '#202124', fontFamily: 'Arial, sans-serif', display: 'grid', gap: '4px' }
  });

  // Code Output
  const codePre = el('pre', {
    style: {
      margin: '0',
      padding: '14px',
      borderRadius: '10px',
      background: '#0f172a',
      color: '#e2e8f0',
      fontSize: '12.5px',
      lineHeight: '1.5',
      overflowX: 'auto',
      maxHeight: '420px',
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
    }
  });

  rightCol.append(meterBox, serpPreview, codePre);
  mainGrid.append(formCard, rightCol);
  wrapper.append(topBar, mainGrid);
  container.appendChild(wrapper);

  function copyText(text, btn, defaultLabel) {
    navigator.clipboard.writeText(text).then(() => {
      btn.textContent = '✓ Copied!';
      setTimeout(() => { btn.textContent = defaultLabel; }, 1600);
    }).catch(() => {
      btn.textContent = 'Copy failed';
      setTimeout(() => { btn.textContent = defaultLabel; }, 1600);
    });
  }

  function field(label, key, type = 'text', placeholder = '') {
    const input = type === 'textarea'
      ? el('textarea', {
          rows: '3',
          placeholder,
          style: { width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border, #d1d5db)', fontSize: '14px', boxSizing: 'border-box' },
          oninput: (e) => { state[key] = e.target.value; updateOutput(); }
        })
      : el('input', {
          type,
          value: state[key] || '',
          placeholder,
          style: { width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border, #d1d5db)', fontSize: '14px', boxSizing: 'border-box' },
          oninput: (e) => { state[key] = e.target.value; updateOutput(); }
        });
    if (type === 'textarea') input.value = state[key] || '';
    return el('div', { style: { display: 'grid', gap: '4px' } }, [
      el('label', { style: { fontSize: '13px', fontWeight: '600' } }, label),
      input
    ]);
  }

  function selectField(label, key, options) {
    const sel = el('select', {
      style: { width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border, #d1d5db)', fontSize: '14px', boxSizing: 'border-box' },
      onchange: (e) => { state[key] = e.target.value; updateOutput(); }
    }, options.map(o => {
      const opt = el('option', { value: o.value }, o.label);
      if (state[key] === o.value) opt.selected = true;
      return opt;
    }));
    return el('div', { style: { display: 'grid', gap: '4px' } }, [
      el('label', { style: { fontSize: '13px', fontWeight: '600' } }, label),
      sel
    ]);
  }

  function renderForm() {
    formCard.textContent = '';
    formCard.appendChild(el('h3', { style: { margin: '0 0 4px 0', fontSize: '16px' } }, `${state.type} Details`));

    if (state.type === 'Article') {
      formCard.append(
        selectField('Article Type', 'articleType', [
          { value: 'Article', label: 'Article' },
          { value: 'BlogPosting', label: 'BlogPosting' },
          { value: 'NewsArticle', label: 'NewsArticle' }
        ]),
        field('Headline', 'headline'),
        field('Description', 'description', 'textarea'),
        field('Article URL', 'articleUrl', 'url'),
        field('Image URL (1200x630 recommended)', 'imageUrl', 'url'),
        field('Author Name', 'authorName'),
        field('Publisher Name', 'publisherName'),
        field('Publisher Logo URL', 'publisherLogo', 'url'),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' } }, [
          field('Date Published', 'datePublished', 'date'),
          field('Date Modified', 'dateModified', 'date')
        ])
      );
    } else if (state.type === 'FAQPage') {
      state.faqs.forEach((item, idx) => {
        const box = el('div', { style: { padding: '10px', borderRadius: '8px', border: '1px solid var(--border, #e5e7eb)', display: 'grid', gap: '8px' } }, [
          el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }, [
            el('strong', { style: { fontSize: '13px' } }, `Question #${idx + 1}`),
            state.faqs.length > 1 ? el('button', {
              style: { border: 'none', background: '#ef4444', color: '#fff', borderRadius: '6px', padding: '4px 8px', fontSize: '12px', cursor: 'pointer' },
              onclick: () => { state.faqs.splice(idx, 1); renderForm(); updateOutput(); }
            }, 'Remove') : null
          ]),
          el('input', {
            type: 'text',
            value: item.q,
            placeholder: 'Enter question...',
            style: { width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border, #d1d5db)', boxSizing: 'border-box' },
            oninput: (e) => { item.q = e.target.value; updateOutput(); }
          }),
          el('textarea', {
            rows: '2',
            placeholder: 'Enter answer...',
            style: { width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border, #d1d5db)', boxSizing: 'border-box' },
            oninput: (e) => { item.a = e.target.value; updateOutput(); }
          })
        ]);
        box.querySelector('textarea').value = item.a;
        formCard.appendChild(box);
      });
      formCard.appendChild(el('button', {
        style: { padding: '8px 12px', borderRadius: '8px', border: '1px dashed #2563eb', background: 'transparent', color: '#2563eb', fontWeight: '600', cursor: 'pointer' },
        onclick: () => { state.faqs.push({ q: '', a: '' }); renderForm(); updateOutput(); }
      }, '+ Add FAQ Item'));
    } else if (state.type === 'Product') {
      formCard.append(
        field('Product Name', 'productName'),
        field('Brand', 'productBrand'),
        field('SKU', 'productSku'),
        field('Description', 'productDesc', 'textarea'),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' } }, [
          field('Price', 'productPrice', 'number'),
          selectField('Currency', 'productCurrency', CURRENCIES.map(c => ({ value: c.code, label: `${c.code} (${c.symbol}) - ${c.name}` })))
        ]),
        selectField('Availability', 'productAvailability', [
          { value: 'https://schema.org/InStock', label: 'In Stock' },
          { value: 'https://schema.org/OutOfStock', label: 'Out of Stock' },
          { value: 'https://schema.org/PreOrder', label: 'Pre-Order' }
        ]),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' } }, [
          field('Rating (1-5)', 'productRating', 'number'),
          field('Review Count', 'productReviewCount', 'number')
        ])
      );
    } else if (state.type === 'LocalBusiness') {
      formCard.append(
        field('Business Name', 'bizName'),
        field('Schema Subtype (e.g. Restaurant, Dentist, LocalBusiness)', 'bizType'),
        field('Phone', 'bizPhone', 'tel'),
        field('Street Address', 'bizStreet'),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' } }, [
          field('City', 'bizCity'),
          field('State / Region', 'bizRegion')
        ]),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' } }, [
          field('Postal Code', 'bizPostal'),
          selectField('Country', 'bizCountry', COUNTRIES.map(c => ({ value: c, label: c })))
        ]),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' } }, [
          field('Price Range (e.g. $$)', 'bizPriceRange'),
          field('Opening Hours', 'bizHours')
        ])
      );
    } else if (state.type === 'Organization') {
      formCard.append(
        field('Organization Name', 'orgName'),
        field('Website URL', 'orgUrl', 'url'),
        field('Logo URL', 'orgLogo', 'url'),
        field('Social Profiles (comma-separated URLs)', 'orgSameAs', 'textarea')
      );
    } else if (state.type === 'Event') {
      formCard.append(
        field('Event Name', 'eventName'),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' } }, [
          field('Start Date/Time', 'eventStart', 'datetime-local'),
          field('End Date/Time', 'eventEnd', 'datetime-local')
        ]),
        field('Location / Venue', 'eventLocation'),
        selectField('Attendance Mode', 'eventMode', [
          { value: 'https://schema.org/OfflineEventAttendanceMode', label: 'In-Person (Offline)' },
          { value: 'https://schema.org/OnlineEventAttendanceMode', label: 'Online' },
          { value: 'https://schema.org/MixedEventAttendanceMode', label: 'Hybrid (Mixed)' }
        ]),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' } }, [
          field('Ticket Price', 'eventPrice', 'number'),
          selectField('Currency', 'eventCurrency', CURRENCIES.map(c => ({ value: c.code, label: `${c.code} (${c.symbol})` })))
        ])
      );
    } else if (state.type === 'SoftwareApplication') {
      formCard.append(
        field('App Name', 'appName'),
        field('Operating System(s)', 'appOs'),
        field('Application Category', 'appCategory'),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' } }, [
          field('Price (0 for Free)', 'appPrice', 'number'),
          selectField('Currency', 'appCurrency', CURRENCIES.map(c => ({ value: c.code, label: `${c.code} (${c.symbol})` })))
        ]),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' } }, [
          field('Rating (1-5)', 'appRating', 'number'),
          field('Rating Count', 'appRatingCount', 'number')
        ])
      );
    } else if (state.type === 'BreadcrumbList') {
      state.breadcrumbs.forEach((b, idx) => {
        const box = el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '8px', alignItems: 'center' } }, [
          el('input', {
            type: 'text', value: b.name, placeholder: 'Label',
            style: { padding: '8px', borderRadius: '6px', border: '1px solid var(--border, #d1d5db)' },
            oninput: (e) => { b.name = e.target.value; updateOutput(); }
          }),
          el('input', {
            type: 'url', value: b.url, placeholder: 'https://...',
            style: { padding: '8px', borderRadius: '6px', border: '1px solid var(--border, #d1d5db)' },
            oninput: (e) => { b.url = e.target.value; updateOutput(); }
          }),
          state.breadcrumbs.length > 1 ? el('button', {
            style: { border: 'none', background: '#ef4444', color: '#fff', borderRadius: '6px', padding: '8px 10px', cursor: 'pointer' },
            onclick: () => { state.breadcrumbs.splice(idx, 1); renderForm(); updateOutput(); }
          }, '✕') : el('span')
        ]);
        formCard.appendChild(box);
      });
      formCard.appendChild(el('button', {
        style: { padding: '8px 12px', borderRadius: '8px', border: '1px dashed #2563eb', background: 'transparent', color: '#2563eb', fontWeight: '600', cursor: 'pointer' },
        onclick: () => { state.breadcrumbs.push({ name: 'New Page', url: 'https://toolsmaya.com/' }); renderForm(); updateOutput(); }
      }, '+ Add Breadcrumb'));
    }
  }

  function buildSchemaObject() {
    if (state.type === 'Article') {
      return {
        '@context': 'https://schema.org',
        '@type': state.articleType,
        headline: state.headline,
        description: state.description,
        image: state.imageUrl ? [state.imageUrl] : undefined,
        author: { '@type': 'Person', name: state.authorName },
        publisher: {
          '@type': 'Organization',
          name: state.publisherName,
          logo: state.publisherLogo ? { '@type': 'ImageObject', url: state.publisherLogo } : undefined
        },
        datePublished: state.datePublished,
        dateModified: state.dateModified,
        mainEntityOfPage: state.articleUrl
      };
    }
    if (state.type === 'FAQPage') {
      return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: state.faqs.filter(f => f.q.trim() || f.a.trim()).map(f => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a }
        }))
      };
    }
    if (state.type === 'Product') {
      return {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: state.productName,
        brand: { '@type': 'Brand', name: state.productBrand },
        sku: state.productSku,
        description: state.productDesc,
        offers: {
          '@type': 'Offer',
          priceCurrency: state.productCurrency,
          price: state.productPrice,
          availability: state.productAvailability
        },
        aggregateRating: state.productRating ? {
          '@type': 'AggregateRating',
          ratingValue: state.productRating,
          reviewCount: state.productReviewCount || '1'
        } : undefined
      };
    }
    if (state.type === 'LocalBusiness') {
      return {
        '@context': 'https://schema.org',
        '@type': state.bizType || 'LocalBusiness',
        name: state.bizName,
        telephone: state.bizPhone,
        priceRange: state.bizPriceRange,
        openingHours: state.bizHours,
        address: {
          '@type': 'PostalAddress',
          streetAddress: state.bizStreet,
          addressLocality: state.bizCity,
          addressRegion: state.bizRegion,
          postalCode: state.bizPostal,
          addressCountry: state.bizCountry
        }
      };
    }
    if (state.type === 'Organization') {
      const sameAs = state.orgSameAs.split(',').map(s => s.trim()).filter(Boolean);
      return {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: state.orgName,
        url: state.orgUrl,
        logo: state.orgLogo,
        sameAs: sameAs.length ? sameAs : undefined
      };
    }
    if (state.type === 'Event') {
      return {
        '@context': 'https://schema.org',
        '@type': 'Event',
        name: state.eventName,
        startDate: state.eventStart,
        endDate: state.eventEnd,
        eventAttendanceMode: state.eventMode,
        location: { '@type': 'Place', name: state.eventLocation },
        offers: {
          '@type': 'Offer',
          price: state.eventPrice,
          priceCurrency: state.eventCurrency,
          availability: 'https://schema.org/InStock'
        }
      };
    }
    if (state.type === 'SoftwareApplication') {
      return {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: state.appName,
        operatingSystem: state.appOs,
        applicationCategory: state.appCategory,
        offers: {
          '@type': 'Offer',
          price: state.appPrice || '0',
          priceCurrency: state.appCurrency
        },
        aggregateRating: state.appRating ? {
          '@type': 'AggregateRating',
          ratingValue: state.appRating,
          ratingCount: state.appRatingCount || '1'
        } : undefined
      };
    }
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: state.breadcrumbs.map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: b.name,
        item: b.url
      }))
    };
  }

  function getRawJson() {
    return JSON.stringify(buildSchemaObject(), null, 2);
  }

  function getScriptTag() {
    return `<script type="application/ld+json">\n${getRawJson()}\n</script>`;
  }

  function updateSerpPreview() {
    serpPreview.textContent = '';
    serpPreview.appendChild(el('div', { style: { fontSize: '11px', color: '#5f6368', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.4px' } }, 'Google Rich Snippet Preview'));

    let title = 'Example Page Title';
    let url = 'https://toolsmaya.com';
    let desc = 'Structured data preview will appear here.';
    let extra = '';

    if (state.type === 'Article') {
      title = state.headline || 'Untitled Article';
      url = state.articleUrl || 'https://toolsmaya.com/blog/...';
      desc = `${state.datePublished || ''} — ${state.description || ''}`;
    } else if (state.type === 'Product') {
      title = `${state.productName || 'Product'} | ${state.productBrand || 'Brand'}`;
      const sym = (CURRENCIES.find(c => c.code === state.productCurrency) || { symbol: '$' }).symbol;
      extra = `★★★★★ ${state.productRating || '5.0'} (${state.productReviewCount || '0'} reviews) · ${sym}${state.productPrice || '0'} · In stock`;
      desc = state.productDesc || '';
    } else if (state.type === 'FAQPage') {
      title = 'Frequently Asked Questions';
      extra = state.faqs.slice(0, 2).map(f => `▸ ${f.q}`).join('  |  ');
      desc = state.faqs[0]?.a || '';
    } else if (state.type === 'LocalBusiness') {
      title = state.bizName || 'Local Business';
      extra = `${state.bizPriceRange || '$$'} · ${state.bizCity}, ${state.bizCountry} · ${state.bizHours}`;
      desc = `${state.bizStreet}, ${state.bizCity} · ${state.bizPhone}`;
    } else if (state.type === 'SoftwareApplication') {
      title = state.appName || 'Software App';
      extra = `★★★★★ ${state.appRating || '4.9'} (${state.appRatingCount || '100'}) · ${state.appPrice === '0' ? 'Free' : state.appPrice + ' ' + state.appCurrency}`;
      desc = `Runs on ${state.appOs} · Category: ${state.appCategory}`;
    } else if (state.type === 'Event') {
      title = state.eventName || 'Event';
      extra = `📅 ${state.eventStart} · 📍 ${state.eventLocation}`;
      desc = `Tickets from ${state.eventPrice} ${state.eventCurrency}`;
    } else if (state.type === 'Organization') {
      title = state.orgName || 'Organization';
      url = state.orgUrl || 'https://toolsmaya.com';
      desc = 'Official organization knowledge panel & logo schema.';
    } else if (state.type === 'BreadcrumbList') {
      title = state.breadcrumbs[state.breadcrumbs.length - 1]?.name || 'Page';
      url = state.breadcrumbs.map(b => b.name).join(' › ');
      desc = 'Breadcrumb navigation trail shown directly in Google Search results.';
    }

    serpPreview.append(
      el('div', { style: { fontSize: '12px', color: '#202124', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, url),
      el('div', { style: { fontSize: '18px', color: '#1a0dab', fontWeight: '500', lineHeight: '1.3' } }, title),
      extra ? el('div', { style: { fontSize: '13px', color: '#188038', fontWeight: '500' } }, extra) : null,
      el('div', { style: { fontSize: '13px', color: '#4d5156', lineHeight: '1.4' } }, desc)
    );
  }

  function updateMeter() {
    const obj = buildSchemaObject();
    const entries = Object.entries(obj).filter(([k]) => !k.startsWith('@'));
    const filled = entries.filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0)).length;
    const pct = Math.min(100, Math.round((filled / Math.max(1, entries.length)) * 100));
    meterLabel.textContent = `Schema Completeness: ${pct}%`;
    meterBar.style.width = `${pct}%`;
    meterBar.style.background = pct >= 85 ? '#10b981' : pct >= 55 ? '#f59e0b' : '#ef4444';
    meterHints.textContent = pct === 100
      ? 'All recommended fields are populated and valid JSON-LD.'
      : 'Fill remaining fields to maximize Google Rich Results eligibility.';
  }

  function updateOutput() {
    codePre.textContent = getScriptTag();
    updateSerpPreview();
    updateMeter();
  }

  renderForm();
  updateOutput();
}
