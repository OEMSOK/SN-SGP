/* ============================================================================
   SGP Gold & Platinum Sales Management System — Main Application Logic
   Works 100% offline on Desktop & Mobile, supports A4 & 80mm Receipt Printing
   ============================================================================ */

(function () {
  'use strict';

  const D = window.SGPData;
  const esc = D.escapeHtml;

  // ============================================================================
  // Application State
  // ============================================================================

  const state = {
    data: D.loadData(),
    view: 'dashboard',
    pos: {
      mode: 'sale', // 'sale' | 'buyin' | 'tradein'
      cart: [],
      tradeins: [],
      customerId: '',
      customerName: '',
      customerPhone: '',
      discount: 0,
      paymentMethod: 'cash',
      paidAmount: '',
      note: '',
      date: D.todayISO(),
      search: '',
      metalFilter: 'all'
    },
    invoices: {
      search: '',
      typeFilter: 'all',
      statusFilter: 'all',
      payFilter: 'all'
    },
    reports: {
      period: 'daily', // 'daily' | 'monthly' | 'yearly' | 'custom'
      date: D.todayISO(),
      month: D.todayISO().slice(0, 7),
      year: String(new Date().getFullYear()),
      fromDate: D.todayISO().slice(0, 7) + '-01',
      toDate: D.todayISO(),
      metalFilter: 'all'
    },
    inventory: {
      search: '',
      metalFilter: 'all',
      categoryFilter: 'all',
      stockFilter: 'all'
    },
    customers: {
      search: ''
    },
    unlocked: true
  };

  const SESSION_KEY = 'sgp_logged_in';

  // Check password login on startup (stays signed in for current tab session)
  const hasPasswordLock = state.data.settings.pinEnabled && state.data.settings.pinCode;
  if (hasPasswordLock && sessionStorage.getItem(SESSION_KEY) !== '1') {
    state.unlocked = false;
  }

  // Inline SVG icons
  const ICONS = {
    dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
    pos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.4 11.2a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 2-1.6L21 7H6"/></svg>',
    invoices: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5M8 9h2"/></svg>',
    reports: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6" rx="0.6"/><rect x="12" y="7" width="3" height="11" rx="0.6"/><rect x="17" y="10" width="3" height="8" rx="0.6"/></svg>',
    inventory: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    customers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    priceboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/><path d="M6 12l3-3 3 2 4-4 2 2"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
    dollar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><line x1="12" y1="2" x2="12" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    gem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><polygon points="6 3 18 3 22 9 12 22 2 9 6 3"/><line x1="2" y1="9" x2="22" y2="9"/></svg>',
    scale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M5 7h14"/><path d="M3 14l2-7 2 7a2.5 2.5 0 0 1-4 0z"/><path d="M17 14l2-7 2 7a2.5 2.5 0 0 1-4 0z"/><path d="M8 21h8"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
  };

  const VIEW_META = {
    dashboard: { title: 'ទំព័រដើម', sub: 'សូមស្វាគមន៌ដែលអញ្ជើញមកដល់ ហាងមាស សុខ ស៊ីណេត', marquee: true },
    pos: { title: 'លក់ថ្មី / POS', sub: 'លក់ចេញ ទិញចូល ឬដូរចាស់យកថ្មី និងបោះពុម្ពវិក្កយបត្រ' },
    invoices: { title: 'បញ្ជីវិក្កយបត្រ', sub: 'គ្រប់គ្រងប្រវត្តិលក់ ទូទាត់ជំពាក់ និងបោះពុម្ពឡើងវិញ' },
    reports: { title: 'របាយការណ៍លក់', sub: 'ត្រួតពិនិត្យរបាយការណ៍ប្រចាំថ្ងៃ ខែ ឆ្នាំ និងបោះពុម្ព' },
    inventory: { title: 'ស្តុកទំនិញ', sub: 'គ្រប់គ្រងគ្រឿងអលង្ការមាស និងប្លាកទីនក្នុងហាង' },
    customers: { title: 'អតិថិជន', sub: 'បញ្ជីអតិថិជន និងប្រវត្តិទិញ-ដូរ' },
    settings: { title: 'តម្លៃ & ការកំណត់', sub: 'អត្រាតម្លៃមាស-ប្លាកទីន ព័ត៌មានហាង និងបម្រុងទុកទិន្នន័យ' }
  };

  // ============================================================================
  // Firebase Real-time Cloud Sync (Multi-Device Synchronization)
  // ============================================================================

  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyCiihYYcGpv0SJ8-0uO-YEAYBk7eJOB39Q",
    authDomain: "sn-sgp.firebaseapp.com",
    databaseURL: "https://sn-sgp-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "sn-sgp",
    storageBucket: "sn-sgp.firebasestorage.app",
    messagingSenderId: "297178331217",
    appId: "1:297178331217:web:7328669ac74210cedfe070",
    measurementId: "G-7GF4S2S2ZB"
  };
  const FIREBASE_ROOT = 'sgp_store_data';
  const CLIENT_ID = `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

  const cloudSync = {
    db: null,
    ready: false,
    applyingRemote: false,
    pendingWrite: false,
    pushTimer: null
  };

  function setSyncStatus(mode, text) {
    const pill = document.getElementById('sync-status-pill');
    const lbl = document.getElementById('sync-status-text');
    if (pill) {
      pill.classList.remove('is-syncing', 'is-offline');
      if (mode === 'syncing') pill.classList.add('is-syncing');
      if (mode === 'offline') pill.classList.add('is-offline');
    }
    if (lbl) lbl.textContent = text;
  }

  function toArray(val) {
    if (Array.isArray(val)) return val.filter(Boolean);
    if (val && typeof val === 'object') return Object.values(val).filter(Boolean);
    return [];
  }

  function fromFirebaseSnapshot(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const txList = toArray(raw.transactions).map(tx => Object.assign({}, tx, {
      items: toArray(tx.items),
      tradeins: toArray(tx.tradeins)
    }));
    const prepared = {
      version: Number(raw.version) || 6,
      settings: raw.settings || {},
      metals: toArray(raw.metals),
      inventory: toArray(raw.inventory),
      customers: toArray(raw.customers),
      transactions: txList,
      seqCounter: Number(raw.seqCounter) || (txList.length + 1)
    };
    return D.normalizeData(prepared);
  }

  function buildFirebasePayload(data) {
    const clean = JSON.parse(JSON.stringify(data));
    clean._updatedAt = Date.now();
    clean._updatedBy = CLIENT_ID;
    return clean;
  }

  function pushToFirebase() {
    if (!cloudSync.db || cloudSync.applyingRemote) return;
    if (!cloudSync.ready) {
      cloudSync.pendingWrite = true;
      return;
    }
    if (cloudSync.pushTimer) clearTimeout(cloudSync.pushTimer);
    cloudSync.pushTimer = setTimeout(() => {
      try {
        setSyncStatus('syncing', 'កំពុងធ្វើសមកាលកម្ម...');
        const payload = buildFirebasePayload(state.data);
        cloudSync.db.ref(FIREBASE_ROOT).set(payload)
          .then(() => {
            setSyncStatus('online', 'ភ្ជាប់ Cloud');
          })
          .catch(err => {
            console.warn('Firebase write error:', err);
            setSyncStatus('offline', 'Offline (ក្នុងម៉ាស៊ីន)');
          });
      } catch (err) {
        console.warn('Firebase payload error:', err);
        setSyncStatus('offline', 'Offline (ក្នុងម៉ាស៊ីន)');
      }
    }, 120);
  }

  function refreshUIAfterRemoteSync() {
    updateShellUI();

    // Update live Full Screen Price Board immediately if open
    const pb = document.getElementById('priceboard-overlay');
    if (pb && !pb.hidden) {
      openPriceBoard();
    }

    // Avoid overwriting inputs while user is actively typing in a form/modal
    const modalOpen = !document.getElementById('modal-backdrop').hidden;
    const activeTag = document.activeElement ? document.activeElement.tagName : '';
    const isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';
    if (!modalOpen && !(isTyping && (state.view === 'pos' || state.view === 'settings'))) {
      renderCurrentView();
    }
  }

  function initFirebase() {
    if (typeof window.firebase === 'undefined' || !window.firebase.database) {
      setSyncStatus('offline', 'Offline (ក្នុងម៉ាស៊ីន)');
      return;
    }
    try {
      if (!window.firebase.apps || !window.firebase.apps.length) {
        window.firebase.initializeApp(FIREBASE_CONFIG);
      }
      cloudSync.db = window.firebase.database();

      // Track live connectivity status
      cloudSync.db.ref('.info/connected').on('value', (snap) => {
        if (snap.val() === true) {
          setSyncStatus('online', 'ភ្ជាប់ Cloud');
          if (cloudSync.ready && cloudSync.pendingWrite) {
            cloudSync.pendingWrite = false;
            pushToFirebase();
          }
        } else {
          setSyncStatus('offline', 'Offline (ក្នុងម៉ាស៊ីន)');
        }
      });

      // Listen for real-time store data updates across all devices
      cloudSync.db.ref(FIREBASE_ROOT).on('value', (snapshot) => {
        const val = snapshot.val();
        const isFirstLoad = !cloudSync.ready;
        cloudSync.ready = true;

        if (!val) {
          // Cloud database is empty: bootstrap with current local data
          cloudSync.pendingWrite = false;
          pushToFirebase();
          return;
        }

        // Ignore echo from our own write after initial load
        if (!isFirstLoad && val._updatedBy === CLIENT_ID) {
          return;
        }

        // If local user made an edit before first cloud snapshot arrived, push local changes
        if (isFirstLoad && cloudSync.pendingWrite) {
          cloudSync.pendingWrite = false;
          pushToFirebase();
          return;
        }

        const remoteData = fromFirebaseSnapshot(val);
        if (!remoteData) return;

        cloudSync.applyingRemote = true;
        try {
          state.data = remoteData;
          D.saveData(state.data);
          refreshUIAfterRemoteSync();
        } finally {
          cloudSync.applyingRemote = false;
        }
      }, (err) => {
        console.warn('Firebase read error:', err);
        setSyncStatus('offline', 'Offline (ក្នុងម៉ាស៊ីន)');
      });
    } catch (err) {
      console.error('Firebase init failed:', err);
      setSyncStatus('offline', 'Offline (ក្នុងម៉ាស៊ីន)');
    }
  }

  // Helpers
  function persist() {
    D.saveData(state.data);
    pushToFirebase();
  }

  function getMetal(id) {
    return state.data.metals.find(m => m.id === id) || state.data.metals[0];
  }

  function getRateUnitLabel(unit) {
    return D.UNIT_LABELS[unit] || 'ជី';
  }

  function toast(message, type) {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = `toast ${type || ''}`;
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(16px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3000);
  }

  // Modal Controller
  function openModal({ title, bodyHtml, footerHtml, size }) {
    const backdrop = document.getElementById('modal-backdrop');
    const dialog = document.getElementById('modal-dialog');
    dialog.className = `modal ${size || ''}`;
    document.getElementById('modal-title').textContent = title || '';
    document.getElementById('modal-body').innerHTML = bodyHtml || '';
    document.getElementById('modal-footer').innerHTML = footerHtml || '';
    backdrop.hidden = false;
  }

  function closeModal() {
    document.getElementById('modal-backdrop').hidden = true;
    document.getElementById('modal-body').innerHTML = '';
    document.getElementById('modal-footer').innerHTML = '';
  }

  // Navigation
  function navigate(view) {
    if (!VIEW_META[view]) view = 'dashboard';
    state.view = view;
    closeDrawer();
    updateShellUI();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function updateShellUI() {
    const s = state.data.settings;
    document.getElementById('sidebar-shop-name').textContent = s.shopName;
    document.getElementById('drawer-shop-name').textContent = s.shopName;
    document.getElementById('lock-shop-name').textContent = s.shopName;
    const logoSrc = s.logoDataUrl || './icon.svg';
    document.getElementById('sidebar-logo-img').src = logoSrc;
    document.getElementById('drawer-logo-img').src = logoSrc;
    const lockLogo = document.getElementById('lock-logo-img');
    if (lockLogo) lockLogo.src = logoSrc;
    document.getElementById('sidebar-date').textContent = D.formatDateDisplay(D.todayISO());
    document.getElementById('topbar-exchange-label').textContent = `1$ = ${Number(s.exchangeRate).toLocaleString('en-US')}៛`;

    // Active nav highlight
    document.querySelectorAll('[data-view]').forEach(el => {
      el.classList.toggle('active', el.dataset.view === state.view);
    });

    // Title
    const meta = VIEW_META[state.view];
    document.getElementById('page-title').textContent = meta.title;
    const subEl = document.getElementById('page-subtitle');
    if (meta.marquee) {
      subEl.classList.add('page-subtitle-marquee');
      subEl.innerHTML = `<span class="marquee-text">${esc(meta.sub)}</span>`;
    } else {
      subEl.classList.remove('page-subtitle-marquee');
      subEl.textContent = meta.sub;
    }

    // Cart badge
    const cartCount = state.pos.cart.length + state.pos.tradeins.length;
    ['cart-badge-desktop', 'cart-badge-mobile'].forEach(id => {
      const b = document.getElementById(id);
      if (b) {
        b.textContent = cartCount;
        b.hidden = cartCount === 0;
      }
    });

    // Sidebar rate card
    const rateRows = document.getElementById('sidebar-rate-rows');
    rateRows.innerHTML = state.data.metals.map(m => `
      <div class="rate-mini-row">
        <span>${esc(m.shortName)}/${getRateUnitLabel(m.priceUnit)}</span>
        <strong>${D.formatUSD(m.sellRate)}</strong>
      </div>
    `).join('');

    // Mobile ribbon
    const ribbon = document.getElementById('price-ribbon');
    ribbon.innerHTML = state.data.metals.map(m => `
      <div class="ribbon-chip">
        <span class="dot-metal" style="background:${esc(m.color)}"></span>
        <span>${esc(m.shortName)}</span>
        <strong>${D.formatUSD(m.sellRate)}</strong>
      </div>
    `).join('') + `<div class="ribbon-chip"><span>អត្រា:</span><strong>1$=${Number(s.exchangeRate).toLocaleString('en-US')}៛</strong></div>`;
  }

  function renderDrawerNav() {
    const items = [
      ['dashboard', 'ទំព័រដើម'],
      ['pos', 'លក់ថ្មី / POS'],
      ['invoices', 'វិក្កយបត្រ'],
      ['reports', 'របាយការណ៍ (ថ្ងៃ ខែ ឆ្នាំ)'],
      ['inventory', 'ស្តុកទំនិញ'],
      ['customers', 'អតិថិជន'],
      ['settings', 'តម្លៃ & ការកំណត់']
    ];
    document.getElementById('drawer-nav').innerHTML = items.map(([key, label]) => `
      <button class="nav-item ${state.view === key ? 'active' : ''}" data-view="${key}">
        ${ICONS[key]}
        <span>${label}</span>
      </button>
    `).join('') + `
      <button class="nav-item" data-action="priceboard">
        ${ICONS.priceboard}
        <span>តារាងហាងឆេង (Full Screen)</span>
      </button>
    `;
  }

  function openDrawer() {
    renderDrawerNav();
    document.getElementById('drawer-backdrop').hidden = false;
    const d = document.getElementById('mobile-drawer');
    d.classList.add('open');
    d.setAttribute('aria-hidden', 'false');
    d.querySelectorAll('[data-view]').forEach(btn => {
      btn.addEventListener('click', () => navigate(btn.dataset.view));
    });
    d.querySelectorAll('[data-action="priceboard"]').forEach(btn => {
      btn.addEventListener('click', () => { closeDrawer(); openPriceBoard(); });
    });
  }

  function closeDrawer() {
    document.getElementById('drawer-backdrop').hidden = true;
    const d = document.getElementById('mobile-drawer');
    d.classList.remove('open');
    d.setAttribute('aria-hidden', 'true');
  }

  function renderCurrentView() {
    const container = document.getElementById('view-container');
    switch (state.view) {
      case 'dashboard': renderDashboard(container); break;
      case 'pos': renderPOS(container); break;
      case 'invoices': renderInvoices(container); break;
      case 'reports': renderReports(container); break;
      case 'inventory': renderInventory(container); break;
      case 'customers': renderCustomers(container); break;
      case 'settings': renderSettings(container); break;
      default: renderDashboard(container);
    }
  }

  // ============================================================================
  // Analytics Engine (shared by Dashboard, Reports & Printing)
  // ============================================================================

  function computeMetrics(txs, metalFilter) {
    let salesRevenue = 0;
    let buyinTotal = 0;
    let discountTotal = 0;
    let makingFees = 0;
    let estimatedProfit = 0;
    let balanceDueTotal = 0;
    let goldGramsSold = 0;
    let platGramsSold = 0;
    let goldGramsBuyin = 0;
    let platGramsBuyin = 0;
    let saleCount = 0;
    let buyinCount = 0;
    let tradeinCount = 0;

    const byMetal = {};
    state.data.metals.forEach(m => {
      byMetal[m.id] = {
        metal: m,
        saleQty: 0,
        saleGrams: 0,
        saleAmount: 0,
        makingFee: 0,
        profit: 0,
        buyinGrams: 0,
        buyinAmount: 0
      };
    });

    const byCategory = {};
    const byPayment = {};
    Object.keys(D.PAYMENT_METHODS).forEach(k => { byPayment[k] = 0; });

    txs.forEach(tx => {
      const hasMatchingItem = !metalFilter || metalFilter === 'all' ||
        (tx.items || []).some(i => i.metalId === metalFilter) ||
        (tx.tradeins || []).some(t => t.metalId === metalFilter);
      if (!hasMatchingItem) return;

      if (tx.type === 'sale') saleCount++;
      else if (tx.type === 'buyin') buyinCount++;
      else if (tx.type === 'tradein') tradeinCount++;

      const filteredItems = (tx.items || []).filter(i => !metalFilter || metalFilter === 'all' || i.metalId === metalFilter);
      const filteredTrades = (tx.tradeins || []).filter(t => !metalFilter || metalFilter === 'all' || t.metalId === metalFilter);

      const txItemsTotal = (tx.items || []).reduce((s, i) => s + (Number(i.total) || 0), 0);
      const txDiscount = Number(tx.discount) || 0;
      if (!metalFilter || metalFilter === 'all') {
        discountTotal += txDiscount;
        balanceDueTotal += Number(tx.balanceDue) || 0;
        const payKey = tx.paymentMethod || 'cash';
        byPayment[payKey] = (byPayment[payKey] || 0) + (Number(tx.netTotal) || 0);
      }

      filteredItems.forEach(item => {
        const lineTotal = Number(item.total) || 0;
        const share = txItemsTotal > 0 ? lineTotal / txItemsTotal : 0;
        const allocDiscount = txDiscount * share;
        const netItemRev = lineTotal - allocDiscount;
        const w = Number(item.weightGrams) || 0;
        const fee = Number(item.makingFee) || 0;
        const costTotal = item.costTotal != null
          ? Number(item.costTotal)
          : D.calcMetalPrice(w, (getMetal(item.metalId)?.buyRate || 0), item.priceUnit || 'chi');
        const profit = netItemRev - costTotal;

        salesRevenue += netItemRev;
        makingFees += fee;
        estimatedProfit += profit;

        const grp = item.metalGroup || getMetal(item.metalId)?.group || 'gold';
        if (grp === 'platinum') platGramsSold += w;
        else goldGramsSold += w;

        if (!byMetal[item.metalId]) {
          byMetal[item.metalId] = {
            metal: getMetal(item.metalId) || { id: item.metalId, name: item.metalName, shortName: item.metalName, group: grp, color: '#888', priceUnit: 'chi' },
            saleQty: 0, saleGrams: 0, saleAmount: 0, makingFee: 0, profit: 0, buyinGrams: 0, buyinAmount: 0
          };
        }
        const bm = byMetal[item.metalId];
        bm.saleQty += Number(item.qty) || 1;
        bm.saleGrams += w;
        bm.saleAmount += netItemRev;
        bm.makingFee += fee;
        bm.profit += profit;

        const cat = item.category || 'ផ្សេងៗ';
        if (!byCategory[cat]) byCategory[cat] = { category: cat, qty: 0, grams: 0, amount: 0 };
        byCategory[cat].qty += Number(item.qty) || 1;
        byCategory[cat].grams += w;
        byCategory[cat].amount += netItemRev;
      });

      filteredTrades.forEach(tr => {
        const amt = Number(tr.total) || 0;
        const w = Number(tr.weightGrams) || 0;
        buyinTotal += amt;
        const grp = tr.metalGroup || getMetal(tr.metalId)?.group || 'gold';
        if (grp === 'platinum') platGramsBuyin += w;
        else goldGramsBuyin += w;

        if (!byMetal[tr.metalId]) {
          byMetal[tr.metalId] = {
            metal: getMetal(tr.metalId) || { id: tr.metalId, name: tr.metalName, shortName: tr.metalName, group: grp, color: '#888', priceUnit: 'chi' },
            saleQty: 0, saleGrams: 0, saleAmount: 0, makingFee: 0, profit: 0, buyinGrams: 0, buyinAmount: 0
          };
        }
        byMetal[tr.metalId].buyinGrams += w;
        byMetal[tr.metalId].buyinAmount += amt;
      });
    });

    return {
      count: saleCount + buyinCount + tradeinCount,
      saleCount,
      buyinCount,
      tradeinCount,
      salesRevenue: D.round2(salesRevenue),
      buyinTotal: D.round2(buyinTotal),
      netCashFlow: D.round2(salesRevenue - buyinTotal),
      discountTotal: D.round2(discountTotal),
      makingFees: D.round2(makingFees),
      estimatedProfit: D.round2(estimatedProfit),
      balanceDueTotal: D.round2(balanceDueTotal),
      goldGramsSold: D.round4(goldGramsSold),
      platGramsSold: D.round4(platGramsSold),
      goldGramsBuyin: D.round4(goldGramsBuyin),
      platGramsBuyin: D.round4(platGramsBuyin),
      byMetal: Object.values(byMetal),
      byCategory: Object.values(byCategory).sort((a, b) => b.amount - a.amount),
      byPayment
    };
  }

  function getTransactionsInRange(fromDate, toDate) {
    return state.data.transactions.filter(tx => tx.date >= fromDate && tx.date <= toDate);
  }

  function getReportRange() {
    const r = state.reports;
    if (r.period === 'daily') {
      return { from: r.date, to: r.date, label: D.formatDateKhmer(r.date), shortLabel: D.formatDateDisplay(r.date), typeLabel: 'របាយការណ៍ប្រចាំថ្ងៃ' };
    }
    if (r.period === 'monthly') {
      const [y, m] = r.month.split('-').map(Number);
      const lastDay = new Date(y, m, 0).getDate();
      return {
        from: `${r.month}-01`,
        to: `${r.month}-${String(lastDay).padStart(2, '0')}`,
        label: D.formatMonthKhmer(r.month),
        shortLabel: r.month,
        typeLabel: 'របាយការណ៍ប្រចាំខែ',
        year: y,
        month: m,
        daysInMonth: lastDay
      };
    }
    if (r.period === 'yearly') {
      const y = Number(r.year) || new Date().getFullYear();
      return {
        from: `${y}-01-01`,
        to: `${y}-12-31`,
        label: `ឆ្នាំ ${y}`,
        shortLabel: String(y),
        typeLabel: 'របាយការណ៍ប្រចាំឆ្នាំ',
        year: y
      };
    }
    const from = r.fromDate <= r.toDate ? r.fromDate : r.toDate;
    const to = r.fromDate <= r.toDate ? r.toDate : r.fromDate;
    return {
      from,
      to,
      label: `ចាប់ពី ${D.formatDateDisplay(from)} ដល់ ${D.formatDateDisplay(to)}`,
      shortLabel: `${from}_${to}`,
      typeLabel: 'របាយការណ៍តាមចន្លោះថ្ងៃ'
    };
  }

  // ============================================================================
  // Crisp Zero-Dependency SVG Charts
  // ============================================================================

  function renderBarChartSVG(series, options) {
    // series: [{ label, value, value2, title }]
    const opts = options || {};
    const height = opts.height || 220;
    const width = Math.max(460, series.length * (opts.barSpace || 38));
    const padL = 56, padR = 16, padT = 18, padB = 34;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const maxVal = Math.max(100, ...series.map(s => Math.max(s.value || 0, s.value2 || 0)));
    const niceMax = Math.ceil(maxVal / Math.pow(10, Math.max(1, String(Math.round(maxVal)).length - 1))) *
      Math.pow(10, Math.max(1, String(Math.round(maxVal)).length - 1));

    const yTicks = 4;
    let gridHtml = '';
    for (let i = 0; i <= yTicks; i++) {
      const val = (niceMax / yTicks) * i;
      const y = padT + plotH - (plotH * (i / yTicks));
      const label = val >= 1000 ? `$${D.trimZero(val / 1000)}k` : `$${Math.round(val)}`;
      gridHtml += `
        <line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="#ebe5da" stroke-dasharray="${i === 0 ? '' : '3,3'}"/>
        <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="#78716c">${label}</text>
      `;
    }

    const slotW = plotW / Math.max(1, series.length);
    const hasTwo = series.some(s => s.value2 != null);
    const barW = hasTwo ? Math.min(18, Math.max(6, slotW * 0.32)) : Math.min(28, Math.max(8, slotW * 0.56));

    let barsHtml = '';
    series.forEach((pt, idx) => {
      const cx = padL + slotW * idx + slotW / 2;
      const h1 = Math.max(0, ((pt.value || 0) / niceMax) * plotH);
      const y1 = padT + plotH - h1;
      if (hasTwo) {
        const h2 = Math.max(0, ((pt.value2 || 0) / niceMax) * plotH);
        const y2 = padT + plotH - h2;
        barsHtml += `
          <g>
            <title>${esc(pt.title || pt.label)}: លក់ ${D.formatUSD(pt.value || 0)} | ទិញចូល ${D.formatUSD(pt.value2 || 0)}</title>
            <rect x="${cx - barW - 1.5}" y="${y1}" width="${barW}" height="${h1}" rx="3" fill="${opts.color1 || '#b8860b'}"/>
            <rect x="${cx + 1.5}" y="${y2}" width="${barW}" height="${h2}" rx="3" fill="${opts.color2 || '#64748b'}"/>
          </g>
        `;
      } else {
        barsHtml += `
          <g>
            <title>${esc(pt.title || pt.label)}: ${D.formatUSD(pt.value || 0)}</title>
            <rect x="${cx - barW / 2}" y="${y1}" width="${barW}" height="${h1}" rx="3.5" fill="${opts.color1 || '#b8860b'}"/>
            ${pt.value > 0 && series.length <= 12 ? `<text x="${cx}" y="${Math.max(12, y1 - 5)}" text-anchor="middle" font-size="9.5" font-weight="600" fill="#57534e">${pt.value >= 1000 ? D.trimZero(D.round2(pt.value / 1000)) + 'k' : Math.round(pt.value)}</text>` : ''}
          </g>
        `;
      }
      if (!opts.labelStep || idx % opts.labelStep === 0 || idx === series.length - 1) {
        barsHtml += `<text x="${cx}" y="${height - 10}" text-anchor="middle" font-size="10.5" fill="#57534e">${esc(pt.label)}</text>`;
      }
    });

    return `
      <div style="width:100%;overflow-x:auto;">
        <svg viewBox="0 0 ${width} ${height}" class="chart-svg" style="min-width:${Math.min(width, 460)}px;max-height:${height + 30}px;">
          ${gridHtml}
          ${barsHtml}
        </svg>
      </div>
    `;
  }

  function renderDonutChartSVG(items) {
    // items: [{ label, value, color, sub }]
    const positive = items.filter(i => i.value > 0);
    const total = positive.reduce((s, i) => s + i.value, 0);
    if (total <= 0) {
      return '<div class="empty-state" style="padding:26px;"><p>មិនទាន់មានទិន្នន័យលក់សម្រាប់បង្ហាញក្រាហ្វទេ</p></div>';
    }
    const size = 166;
    const cx = size / 2, cy = size / 2, r = 60, sw = 24;
    const circ = 2 * Math.PI * r;
    let offset = 0;

    const slices = positive.map(item => {
      const frac = item.value / total;
      const len = frac * circ;
      const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${esc(item.color)}" stroke-width="${sw}" stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})"><title>${esc(item.label)}: ${D.formatUSD(item.value)} (${(frac * 100).toFixed(1)}%)</title></circle>`;
      offset += len;
      return el;
    }).join('');

    const legend = positive.map(item => {
      const pct = ((item.value / total) * 100).toFixed(1);
      return `
        <div class="donut-row">
          <div class="donut-row-label">
            <span class="legend-swatch" style="background:${esc(item.color)}"></span>
            <span>${esc(item.label)}</span>
          </div>
          <div style="text-align:right;">
            <strong class="tabular">${D.formatUSD(item.value)}</strong>
            <div style="font-size:11px;color:var(--text-muted);">${pct}%${item.sub ? ' • ' + esc(item.sub) : ''}</div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="donut-layout">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="flex-shrink:0;">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#f0ede6" stroke-width="${sw}"/>
          ${slices}
          <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="11" fill="#78716c">សរុប</text>
          <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="14" font-weight="700" fill="#1c1917">${total >= 1000 ? '$' + (total / 1000).toFixed(1) + 'k' : D.formatUSD(total)}</text>
        </svg>
        <div class="donut-list">${legend}</div>
      </div>
    `;
  }

  // ============================================================================
  // View 1: Dashboard
  // ============================================================================

  function renderDashboard(el) {
    const today = D.todayISO();
    const monthPrefix = today.slice(0, 7);
    const yearPrefix = today.slice(0, 4);
    const rate = state.data.settings.exchangeRate;

    const todayTxs = state.data.transactions.filter(t => t.date === today);
    const monthTxs = state.data.transactions.filter(t => t.date.startsWith(monthPrefix));
    const yearTxs = state.data.transactions.filter(t => t.date.startsWith(yearPrefix));

    const mToday = computeMetrics(todayTxs);
    const mMonth = computeMetrics(monthTxs);
    const mYear = computeMetrics(yearTxs);
    const lowStock = state.data.inventory.filter(i => i.qty <= (Number(state.data.settings.lowStockThreshold) || 2));

    // 7-day trend
    const trend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = D.toLocalISODate(d);
      const dayTxs = state.data.transactions.filter(t => t.date === iso);
      const dm = computeMetrics(dayTxs);
      trend.push({
        label: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`,
        title: D.formatDateKhmer(iso),
        value: dm.salesRevenue,
        value2: dm.buyinTotal
      });
    }

    const recent = state.data.transactions.slice(0, 6);

    el.innerHTML = `
      <div class="section-gap">
        <div class="hero-banner">
          <div>
            <h2>${esc(state.data.settings.shopName)}</h2>
            <p>${D.formatDateKhmer(today)} • វិក្កយបត្រថ្ងៃនេះ: <strong>${todayTxs.length}</strong> • ប្រាក់ជំពាក់សរុប: <strong>${D.formatUSD(computeMetrics(state.data.transactions).balanceDueTotal)}</strong></p>
          </div>
          <div class="hero-actions">
            <button class="btn btn-gold" id="dash-new-sale">${ICONS.plus}<span>លក់ថ្មី / POS</span></button>
            <button class="btn btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.25);" id="dash-go-report">${ICONS.reports}<span>មើលរបាយការណ៍</span></button>
          </div>
        </div>

        <!-- Live Price Board -->
        <div class="price-board-grid">
          ${state.data.metals.map(m => `
            <div class="metal-price-card ${m.group}">
              <div class="metal-price-head">
                <span class="metal-name">${esc(m.name)}</span>
                <span class="metal-unit">ក្នុង 1 ${getRateUnitLabel(m.priceUnit)}</span>
              </div>
              <div class="metal-prices">
                <div class="p-col p-sell">
                  <span>លក់ចេញ</span>
                  <strong>${D.formatUSD(m.sellRate)}</strong>
                </div>
                <div class="p-col p-buy" style="text-align:right;">
                  <span>ទិញចូល</span>
                  <strong>${D.formatUSD(m.buyRate)}</strong>
                </div>
              </div>
            </div>
          `).join('')}
        </div>

        <!-- Today KPIs -->
        <div class="kpi-grid">
          <div class="kpi-card kpi-gold">
            <div class="kpi-top">
              <span class="kpi-label">លក់បានថ្ងៃនេះ</span>
              <span class="kpi-icon">${ICONS.dollar}</span>
            </div>
            <div class="kpi-value">${D.formatUSD(mToday.salesRevenue)}</div>
            <div class="kpi-sub">${D.formatKHR(mToday.salesRevenue, rate)} • ${mToday.saleCount + mToday.tradeinCount} វិក្កយបត្រ</div>
          </div>
          <div class="kpi-card kpi-green">
            <div class="kpi-top">
              <span class="kpi-label">ចំណេញប៉ាន់ស្មានថ្ងៃនេះ</span>
              <span class="kpi-icon">${ICONS.reports}</span>
            </div>
            <div class="kpi-value">${D.formatUSD(mToday.estimatedProfit)}</div>
            <div class="kpi-sub">ថ្លៃឈ្នួលសរុប: ${D.formatUSD(mToday.makingFees)}</div>
          </div>
          <div class="kpi-card kpi-amber">
            <div class="kpi-top">
              <span class="kpi-label">ទិញចូល / ដូរចាស់ថ្ងៃនេះ</span>
              <span class="kpi-icon">${ICONS.scale}</span>
            </div>
            <div class="kpi-value">${D.formatUSD(mToday.buyinTotal)}</div>
            <div class="kpi-sub">លំហូរសុទ្ធ: ${D.formatUSD(mToday.netCashFlow, true)}</div>
          </div>
          <div class="kpi-card kpi-plat">
            <div class="kpi-top">
              <span class="kpi-label">ទម្ងន់លក់ចេញថ្ងៃនេះ</span>
              <span class="kpi-icon">${ICONS.gem}</span>
            </div>
            <div class="kpi-value" style="font-size:17px;">មាស: ${D.formatChi(mToday.goldGramsSold)}</div>
            <div class="kpi-sub">ប្លាកទីន: ${D.formatChi(mToday.platGramsSold)}</div>
          </div>
        </div>

        <!-- Month / Year Quick Strip -->
        <div class="kpi-grid-3">
          <div class="card">
            <div class="card-body" style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
              <div>
                <div class="kpi-label">ចំណូលលក់ខែនេះ (${D.formatMonthKhmer(monthPrefix)})</div>
                <div class="kpi-value" style="margin-top:3px;">${D.formatUSD(mMonth.salesRevenue)}</div>
                <div class="kpi-sub">ចំណេញប៉ាន់ស្មាន: ${D.formatUSD(mMonth.estimatedProfit)}</div>
              </div>
              <button class="btn btn-outline btn-xs" data-jump-period="monthly">របាយការណ៍ខែ</button>
            </div>
          </div>
          <div class="card">
            <div class="card-body" style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
              <div>
                <div class="kpi-label">ចំណូលលក់ឆ្នាំនេះ (${yearPrefix})</div>
                <div class="kpi-value" style="margin-top:3px;">${D.formatUSD(mYear.salesRevenue)}</div>
                <div class="kpi-sub">${mYear.count} វិក្កយបត្រ • ចំណេញ ${D.formatUSD(mYear.estimatedProfit)}</div>
              </div>
              <button class="btn btn-outline btn-xs" data-jump-period="yearly">របាយការណ៍ឆ្នាំ</button>
            </div>
          </div>
          <div class="card">
            <div class="card-body" style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
              <div>
                <div class="kpi-label">ស្តុកទាបត្រូវបញ្ចូលបន្ថែម</div>
                <div class="kpi-value" style="margin-top:3px;color:${lowStock.length ? 'var(--red)' : 'var(--green)'};">${lowStock.length} មុខ</div>
                <div class="kpi-sub">ទំនិញសរុប ${state.data.inventory.length} មុខ</div>
              </div>
              <button class="btn btn-outline btn-xs" id="dash-go-stock">ពិនិត្យស្តុក</button>
            </div>
          </div>
        </div>

        <!-- Chart + Metal Mix -->
        <div class="grid-2-1">
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">និន្នាការលក់ និងទិញចូល 7 ថ្ងៃចុងក្រោយ</h3>
                <p class="card-subtitle">ប្រៀបធៀបចំណូលលក់ចេញ និងចំណាយទិញចូលប្រចាំថ្ងៃ (USD)</p>
              </div>
            </div>
            <div class="card-body">
              ${renderBarChartSVG(trend, { color1: '#b8860b', color2: '#64748b', barSpace: 66 })}
              <div class="chart-legend">
                <span class="legend-item"><span class="legend-swatch" style="background:#b8860b"></span>លក់ចេញ</span>
                <span class="legend-item"><span class="legend-swatch" style="background:#64748b"></span>ទិញចូល / ដូរចាស់</span>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">សមាមាត្រលក់ខែនេះ</h3>
                <p class="card-subtitle">បែងចែកតាមប្រភេទមាស និងប្លាកទីន</p>
              </div>
            </div>
            <div class="card-body">
              ${renderDonutChartSVG(mMonth.byMetal.map(b => ({
                label: b.metal.shortName,
                value: b.saleAmount,
                color: b.metal.color,
                sub: D.formatChi(b.saleGrams)
              })))}
            </div>
          </div>
        </div>

        <!-- Recent Transactions -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">ប្រតិបត្តិការថ្មីៗ</h3>
            <button class="btn btn-outline btn-xs" id="dash-view-all-inv">មើលទាំងអស់</button>
          </div>
          ${renderTransactionList(recent, true)}
        </div>
      </div>
    `;

    el.querySelector('#dash-new-sale')?.addEventListener('click', () => navigate('pos'));
    el.querySelector('#dash-go-report')?.addEventListener('click', () => navigate('reports'));
    el.querySelector('#dash-go-stock')?.addEventListener('click', () => navigate('inventory'));
    el.querySelector('#dash-view-all-inv')?.addEventListener('click', () => navigate('invoices'));
    el.querySelectorAll('[data-jump-period]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.reports.period = btn.dataset.jumpPeriod;
        navigate('reports');
      });
    });
    bindTransactionActions(el);
  }

  // ============================================================================
  // View 2: POS / New Sale / Buy-in / Trade-in
  // ============================================================================

  function calcPosSummary() {
    const p = state.pos;
    const salesSubtotal = D.round2(p.cart.reduce((s, i) => s + i.total, 0));
    const tradeinTotal = D.round2(p.tradeins.reduce((s, t) => s + t.total, 0));
    const discount = Math.max(0, Number(p.discount) || 0);
    const netTotal = p.mode === 'buyin'
      ? tradeinTotal
      : Math.max(0, D.round2(salesSubtotal - discount - tradeinTotal));
    return { salesSubtotal, tradeinTotal, discount, netTotal };
  }

  function renderPOS(el) {
    const p = state.pos;
    const sum = calcPosSummary();
    const rate = state.data.settings.exchangeRate;

    const filteredInv = state.data.inventory.filter(item => {
      if (p.metalFilter !== 'all' && item.metalId !== p.metalFilter) return false;
      if (p.search) {
        const q = p.search.toLowerCase();
        return item.name.toLowerCase().includes(q) || (item.sku || '').toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
      }
      return true;
    });

    el.innerHTML = `
      <div class="section-gap">
        <!-- Mode Switcher -->
        <div class="pos-type-bar">
          <button class="pos-type-btn ${p.mode === 'sale' ? 'active' : ''}" data-mode="sale">${ICONS.gem}<span>លក់ចេញ</span></button>
          <button class="pos-type-btn ${p.mode === 'tradein' ? 'active' : ''}" data-mode="tradein">${ICONS.scale}<span>ដូរចាស់យកថ្មី</span></button>
          <button class="pos-type-btn ${p.mode === 'buyin' ? 'active' : ''}" data-mode="buyin">${ICONS.dollar}<span>ទិញចូល</span></button>
        </div>

        <div class="pos-layout">
          <!-- Left: Catalog / Custom Entry -->
          <div class="section-gap">
            ${p.mode !== 'buyin' ? `
            <div class="card">
              <div class="card-header">
                <div>
                  <h3 class="card-title">ជ្រើសទំនិញពីស្តុក</h3>
                  <p class="card-subtitle">ចុចលើទំនិញដើម្បីដាក់ចូលកន្ត្រក (គណនាតាមតម្លៃហាងថ្ងៃនេះស្វ័យប្រវត្តិ)</p>
                </div>
                <button class="btn btn-gold btn-sm" id="pos-btn-custom">${ICONS.plus}<span>បន្ថែមទំនិញផ្ទាល់ខ្លួន</span></button>
              </div>
              <div class="card-body section-gap">
                <div class="toolbar">
                  <div class="search-box">
                    ${ICONS.search}
                    <input type="text" class="form-control" id="pos-search" placeholder="ស្វែងរកឈ្មោះ កូដ SN..." value="${esc(p.search)}">
                  </div>
                  <select class="form-control" id="pos-metal-filter">
                    <option value="all" ${p.metalFilter === 'all' ? 'selected' : ''}>គ្រប់ប្រភេទមាស-ប្លាកទីន</option>
                    ${state.data.metals.map(m => `<option value="${m.id}" ${p.metalFilter === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}
                  </select>
                </div>

                ${filteredInv.length ? `
                  <div class="pos-catalog-grid">
                    ${filteredInv.map(item => {
                      const m = getMetal(item.metalId);
                      const estPrice = D.round2(D.calcMetalPrice(item.weightGrams, m.sellRate, m.priceUnit) + (Number(item.makingFee) || 0));
                      return `
                        <button type="button" class="catalog-card ${item.qty <= 0 ? 'out-of-stock' : ''}" data-add-inv="${item.id}">
                          <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                            <span class="badge ${m.group === 'gold' ? 'badge-gold' : 'badge-plat'}">${esc(m.shortName)}</span>
                            <span style="font-size:11px;color:${item.qty <= 0 ? 'var(--red)' : 'var(--text-muted)'};font-weight:600;">សល់ ${item.qty}</span>
                          </div>
                          <div class="catalog-name">${esc(item.name)}</div>
                          <div class="catalog-meta">${D.formatWeightKhmer(item.weightGrams)} • ឈ្នួល ${D.formatUSD(item.makingFee)}</div>
                          <div class="catalog-price">
                            <span style="color:var(--text-muted);font-size:11px;">${esc(item.category)}</span>
                            <strong>${D.formatUSD(estPrice)}</strong>
                          </div>
                        </button>
                      `;
                    }).join('')}
                  </div>
                ` : '<div class="empty-state"><p>រកមិនឃើញទំនិញក្នុងស្តុកទេ — សូមចុច «បន្ថែមទំនិញផ្ទាល់ខ្លួន»</p></div>'}
              </div>
            </div>` : ''}

            ${p.mode === 'buyin' || p.mode === 'tradein' ? `
            <div class="card">
              <div class="card-header">
                <div>
                  <h3 class="card-title">${p.mode === 'buyin' ? 'បញ្ចូលមាស / ប្លាកទីនដែលទិញចូល' : 'បញ្ចូលគ្រឿងចាស់សម្រាប់ដូរយកថ្មី'}</h3>
                  <p class="card-subtitle">គណនាតាមអត្រាទិញចូលប្រចាំថ្ងៃ (អាចកែតម្លៃបាន)</p>
                </div>
              </div>
              <div class="card-body">
                <form id="pos-tradein-form" class="section-gap" style="gap:12px;">
                  <div class="form-grid-2">
                    <div class="form-group">
                      <label class="form-label">ប្រភេទមាស / ប្លាកទីន</label>
                      <select class="form-control" id="tr-metal">
                        ${state.data.metals.map(m => `<option value="${m.id}">${esc(m.name)} (ទិញចូល ${D.formatUSD(m.buyRate)}/${getRateUnitLabel(m.priceUnit)})</option>`).join('')}
                      </select>
                    </div>
                    <div class="form-group">
                      <label class="form-label">បរិយាយ / ឈ្មោះគ្រឿងចាស់</label>
                      <input type="text" class="form-control" id="tr-name" placeholder="ឧ. ចិញ្ចៀនចាស់ / ខ្សែកចាស់" value="ទទួលទិញគ្រឿងចាស់">
                    </div>
                  </div>
                  <div class="form-grid-3">
                    <div class="form-group">
                      <label class="form-label">តម្លឹង</label>
                      <input type="number" step="1" min="0" class="form-control" id="tr-tael" value="0">
                    </div>
                    <div class="form-group">
                      <label class="form-label">ជី</label>
                      <input type="number" step="0.1" min="0" class="form-control" id="tr-chi" value="1">
                    </div>
                    <div class="form-group">
                      <label class="form-label">ហ៊ុន</label>
                      <input type="number" step="0.1" min="0" class="form-control" id="tr-hun" value="0">
                    </div>
                  </div>
                  <div class="form-grid-2">
                    <div class="form-group">
                      <label class="form-label">តម្លៃទិញចូល / ឯកតា (USD)</label>
                      <div class="input-with-prefix">
                        <span class="input-prefix">$</span>
                        <input type="number" step="0.01" min="0" class="form-control" id="tr-rate" value="${state.data.metals[0].buyRate}">
                      </div>
                    </div>
                    <div class="form-group">
                      <label class="form-label">ទម្ងន់ &amp; តម្លៃប៉ាន់ស្មាន</label>
                      <div class="weight-preview" id="tr-preview" style="min-height:41px;"></div>
                    </div>
                  </div>
                  <button type="submit" class="btn btn-dark">${ICONS.plus}<span>បន្ថែមចូលបញ្ជី${p.mode === 'buyin' ? 'ទិញចូល' : 'ដូរចាស់'}</span></button>
                </form>
              </div>
            </div>` : ''}
          </div>

          <!-- Right: Cart & Checkout -->
          <div class="card pos-cart-panel" id="pos-cart-section">
            <div class="card-header">
              <div>
                <h3 class="card-title">វិក្កយបត្រ (${D.TX_TYPES[p.mode].label})</h3>
                <p class="card-subtitle">${p.cart.length} មុខលក់ ${p.tradeins.length ? '• ' + p.tradeins.length + ' មុខទិញ/ដូរ' : ''}</p>
              </div>
              ${(p.cart.length || p.tradeins.length) ? '<button class="btn btn-ghost btn-xs" id="pos-clear-cart">សម្អាត</button>' : ''}
            </div>
            <div class="card-body section-gap" style="gap:12px;">
              <!-- Cart items -->
              <div class="cart-items">
                ${(!p.cart.length && !p.tradeins.length) ? '<div class="empty-state" style="padding:22px;"><p>មិនទាន់មានទំនិញទេ — សូមជ្រើសទំនិញខាងឆ្វេង</p></div>' : ''}
                ${p.cart.map((item, idx) => `
                  <div class="cart-item">
                    <div class="cart-item-top">
                      <div>
                        <div class="cart-item-name">${esc(item.name)}</div>
                        <div class="cart-item-detail">${esc(item.metalName)} • ${D.formatWeightKhmer(item.weightGrams, { withGrams: true })} • ឈ្នួល ${D.formatUSD(item.makingFee)}</div>
                      </div>
                      <button class="icon-btn" style="width:28px;height:28px;color:var(--red);" data-rm-cart="${idx}" title="លុប">×</button>
                    </div>
                    <div class="cart-item-bottom">
                      <span style="font-size:12px;color:var(--text-muted);">ចំនួន: ${item.qty} × ${D.formatUSD(item.unitRate)}/${getRateUnitLabel(item.priceUnit)}</span>
                      <strong class="tabular">${D.formatUSD(item.total)}</strong>
                    </div>
                  </div>
                `).join('')}
                ${p.tradeins.map((tr, idx) => `
                  <div class="cart-item tradein-item">
                    <div class="cart-item-top">
                      <div>
                        <div class="cart-item-name">[${p.mode === 'buyin' ? 'ទិញចូល' : 'ដូរចាស់'}] ${esc(tr.name)}</div>
                        <div class="cart-item-detail">${esc(tr.metalName)} • ${D.formatWeightKhmer(tr.weightGrams, { withGrams: true })}</div>
                      </div>
                      <button class="icon-btn" style="width:28px;height:28px;color:var(--red);" data-rm-trade="${idx}" title="លុប">×</button>
                    </div>
                    <div class="cart-item-bottom">
                      <span style="font-size:12px;color:var(--amber);">@${D.formatUSD(tr.unitRate)}/${getRateUnitLabel(tr.priceUnit)}</span>
                      <strong class="tabular" style="color:var(--amber);">${p.mode === 'tradein' ? '-' : ''}${D.formatUSD(tr.total)}</strong>
                    </div>
                  </div>
                `).join('')}
              </div>

              <!-- Customer & Meta -->
              <div class="form-grid-2">
                <div class="form-group">
                  <label class="form-label">កាលបរិច្ឆេទ</label>
                  <input type="date" class="form-control" id="pos-date" value="${esc(p.date)}">
                </div>
                <div class="form-group">
                  <label class="form-label">វិធីទូទាត់</label>
                  <select class="form-control" id="pos-payment">
                    ${Object.entries(D.PAYMENT_METHODS).map(([k, v]) => `<option value="${k}" ${p.paymentMethod === k ? 'selected' : ''}>${v.label}</option>`).join('')}
                  </select>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">អតិថិជន (ជ្រើស ឬវាយឈ្មោះថ្មី)</label>
                <select class="form-control" id="pos-customer-select" style="margin-bottom:6px;">
                  <option value="">— អតិថិជនទូទៅ / បញ្ចូលផ្ទាល់ខ្លួន —</option>
                  ${state.data.customers.map(c => `<option value="${c.id}" ${p.customerId === c.id ? 'selected' : ''}>${esc(c.name)} (${esc(c.phone)})</option>`).join('')}
                </select>
                <div class="form-grid-2">
                  <input type="text" class="form-control" id="pos-cus-name" placeholder="ឈ្មោះអតិថិជន" value="${esc(p.customerName)}">
                  <input type="text" class="form-control" id="pos-cus-phone" placeholder="លេខទូរសព្ទ" value="${esc(p.customerPhone)}">
                </div>
              </div>

              ${p.mode !== 'buyin' ? `
              <div class="form-grid-2">
                <div class="form-group">
                  <label class="form-label">បញ្ចុះតម្លៃ (USD)</label>
                  <div class="input-with-prefix">
                    <span class="input-prefix">$</span>
                    <input type="number" step="0.5" min="0" class="form-control" id="pos-discount" value="${p.discount || 0}">
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">ប្រាក់បានបង់ (ទទេ=បង់ពេញ)</label>
                  <div class="input-with-prefix">
                    <span class="input-prefix">$</span>
                    <input type="number" step="0.01" min="0" class="form-control" id="pos-paid" placeholder="${sum.netTotal.toFixed(2)}" value="${esc(p.paidAmount)}">
                  </div>
                </div>
              </div>` : ''}

              <div class="form-group">
                <label class="form-label">ចំណាំ</label>
                <input type="text" class="form-control" id="pos-note" placeholder="ឧ. ធានាជួសជុល សុំកក់មុន..." value="${esc(p.note)}">
              </div>

              <!-- Totals -->
              <div class="cart-totals">
                ${p.mode !== 'buyin' ? `
                  <div class="cart-total-row"><span>សរុបទំនិញថ្មី</span><strong class="tabular">${D.formatUSD(sum.salesSubtotal)}</strong></div>
                  ${sum.discount > 0 ? `<div class="cart-total-row" style="color:var(--green);"><span>បញ្ចុះតម្លៃ</span><strong class="tabular">-${D.formatUSD(sum.discount)}</strong></div>` : ''}
                ` : ''}
                ${sum.tradeinTotal > 0 ? `<div class="cart-total-row" style="color:var(--amber);"><span>${p.mode === 'buyin' ? 'សរុបទិញចូល' : 'កាត់តម្លៃគ្រឿងចាស់'}</span><strong class="tabular">${p.mode === 'tradein' ? '-' : ''}${D.formatUSD(sum.tradeinTotal)}</strong></div>` : ''}
                <div class="cart-total-row grand">
                  <span>${p.mode === 'buyin' ? 'ត្រូវបង់ជូនអតិថិជន' : 'ត្រូវទូទាត់សរុប'}</span>
                  <span class="tabular">${D.formatUSD(sum.netTotal)}</span>
                </div>
                <div class="cart-total-row khr">
                  <span>គិតជាប្រាក់រៀល</span>
                  <span class="tabular">${D.formatKHR(sum.netTotal, rate)}</span>
                </div>
                <div id="pos-due-preview" style="font-size:12.5px;text-align:right;color:var(--text-muted);"></div>
              </div>

              <button class="btn btn-gold btn-block" style="min-height:46px;font-size:15px;" id="pos-checkout-btn">
                ${ICONS.print}
                <span>រក្សាទុក និងបោះពុម្ពវិក្កយបត្រ</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <button class="mobile-cart-fab ${(p.cart.length + p.tradeins.length) ? 'visible' : ''}" id="mobile-cart-fab">
        <span>វិក្កយបត្រ (${p.cart.length + p.tradeins.length} មុខ)</span>
        <strong>${D.formatUSD(sum.netTotal)} →</strong>
      </button>
    `;

    // Bind events
    el.querySelectorAll('.pos-type-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        p.mode = btn.dataset.mode;
        renderPOS(el);
      });
    });

    el.querySelector('#pos-search')?.addEventListener('input', e => {
      p.search = e.target.value;
      const pos = e.target.selectionStart;
      renderPOS(el);
      const inp = el.querySelector('#pos-search');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    });

    el.querySelector('#pos-metal-filter')?.addEventListener('change', e => {
      p.metalFilter = e.target.value;
      renderPOS(el);
    });

    el.querySelector('#pos-btn-custom')?.addEventListener('click', openCustomItemModal);

    el.querySelectorAll('[data-add-inv]').forEach(btn => {
      btn.addEventListener('click', () => addInventoryToCart(btn.dataset.addInv));
    });

    el.querySelectorAll('[data-rm-cart]').forEach(btn => {
      btn.addEventListener('click', () => {
        p.cart.splice(Number(btn.dataset.rmCart), 1);
        updateShellUI();
        renderPOS(el);
      });
    });

    el.querySelectorAll('[data-rm-trade]').forEach(btn => {
      btn.addEventListener('click', () => {
        p.tradeins.splice(Number(btn.dataset.rmTrade), 1);
        updateShellUI();
        renderPOS(el);
      });
    });

    el.querySelector('#pos-clear-cart')?.addEventListener('click', () => {
      p.cart = [];
      p.tradeins = [];
      p.discount = 0;
      p.paidAmount = '';
      p.note = '';
      updateShellUI();
      renderPOS(el);
    });

    el.querySelector('#pos-date')?.addEventListener('change', e => { p.date = e.target.value; });
    el.querySelector('#pos-payment')?.addEventListener('change', e => { p.paymentMethod = e.target.value; });
    el.querySelector('#pos-customer-select')?.addEventListener('change', e => {
      p.customerId = e.target.value;
      const c = state.data.customers.find(x => x.id === p.customerId);
      p.customerName = c ? c.name : '';
      p.customerPhone = c ? c.phone : '';
      el.querySelector('#pos-cus-name').value = p.customerName;
      el.querySelector('#pos-cus-phone').value = p.customerPhone;
    });
    el.querySelector('#pos-cus-name')?.addEventListener('input', e => { p.customerName = e.target.value; });
    el.querySelector('#pos-cus-phone')?.addEventListener('input', e => { p.customerPhone = e.target.value; });
    el.querySelector('#pos-note')?.addEventListener('input', e => { p.note = e.target.value; });

    const updateDuePreview = () => {
      const s = calcPosSummary();
      const box = el.querySelector('#pos-due-preview');
      if (!box || p.mode === 'buyin') return;
      const paid = p.paidAmount === '' ? s.netTotal : (Number(p.paidAmount) || 0);
      const diff = D.round2(s.netTotal - paid);
      if (diff > 0.01) box.innerHTML = `<span style="color:var(--red);font-weight:600;">នៅជំពាក់: ${D.formatUSD(diff)}</span>`;
      else if (diff < -0.01) box.innerHTML = `<span style="color:var(--green);font-weight:600;">ប្រាក់អាប់: ${D.formatUSD(Math.abs(diff))}</span>`;
      else box.innerHTML = `<span style="color:var(--green);">ទូទាត់គ្រប់ចំនួន</span>`;
    };
    updateDuePreview();

    el.querySelector('#pos-discount')?.addEventListener('input', e => {
      p.discount = Number(e.target.value) || 0;
      const s = calcPosSummary();
      const grand = el.querySelector('.cart-total-row.grand span:last-child');
      const khr = el.querySelector('.cart-total-row.khr span:last-child');
      if (grand) grand.textContent = D.formatUSD(s.netTotal);
      if (khr) khr.textContent = D.formatKHR(s.netTotal, rate);
      updateDuePreview();
    });

    el.querySelector('#pos-paid')?.addEventListener('input', e => {
      p.paidAmount = e.target.value;
      updateDuePreview();
    });

    // Trade-in live preview
    const trForm = el.querySelector('#pos-tradein-form');
    if (trForm) {
      const trMetal = trForm.querySelector('#tr-metal');
      const trRate = trForm.querySelector('#tr-rate');
      const trPreview = trForm.querySelector('#tr-preview');
      const syncTr = () => {
        const m = getMetal(trMetal.value);
        const grams = D.tjhToGrams(
          trForm.querySelector('#tr-tael').value,
          trForm.querySelector('#tr-chi').value,
          trForm.querySelector('#tr-hun').value
        );
        const est = D.calcMetalPrice(grams, Number(trRate.value) || 0, m.priceUnit);
        trPreview.innerHTML = `<span>${D.formatWeightKhmer(grams, { withGrams: true })}</span><strong>${D.formatUSD(est)}</strong>`;
      };
      trMetal.addEventListener('change', () => {
        trRate.value = getMetal(trMetal.value).buyRate;
        syncTr();
      });
      ['#tr-tael', '#tr-chi', '#tr-hun', '#tr-rate'].forEach(sel => {
        trForm.querySelector(sel).addEventListener('input', syncTr);
      });
      syncTr();

      trForm.addEventListener('submit', e => {
        e.preventDefault();
        const m = getMetal(trMetal.value);
        const grams = D.tjhToGrams(
          trForm.querySelector('#tr-tael').value,
          trForm.querySelector('#tr-chi').value,
          trForm.querySelector('#tr-hun').value
        );
        if (grams <= 0) {
          toast('សូមបញ្ចូលទម្ងន់ធំជាង 0', 'warning');
          return;
        }
        const unitRate = Number(trRate.value) || 0;
        const total = D.calcMetalPrice(grams, unitRate, m.priceUnit);
        p.tradeins.push({
          name: trForm.querySelector('#tr-name').value.trim() || 'គ្រឿងចាស់',
          metalId: m.id,
          metalName: m.shortName,
          metalGroup: m.group,
          category: 'ផ្សេងៗ',
          weightGrams: D.round4(grams),
          qty: 1,
          priceUnit: m.priceUnit,
          unitRate,
          total
        });
        toast('បានបន្ថែមទម្ងន់ទិញចូល/ដូរចាស់', 'success');
        updateShellUI();
        renderPOS(el);
      });
    }

    el.querySelector('#pos-checkout-btn')?.addEventListener('click', checkoutPOS);
    el.querySelector('#mobile-cart-fab')?.addEventListener('click', () => {
      el.querySelector('#pos-cart-section')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  function addInventoryToCart(invId) {
    const item = state.data.inventory.find(i => i.id === invId);
    if (!item) return;
    if (item.qty <= 0) {
      toast('ទំនិញនេះអស់ពីស្តុកហើយ!', 'warning');
      return;
    }
    const existing = state.pos.cart.find(c => c.inventoryId === item.id);
    if (existing) {
      if (existing.qty + 1 > item.qty) {
        toast(`ស្តុកនៅសល់ត្រឹម ${item.qty} ប៉ុណ្ណោះ`, 'warning');
        return;
      }
      existing.qty += 1;
      const m = getMetal(item.metalId);
      existing.weightGrams = D.round4(item.weightGrams * existing.qty);
      existing.makingFee = D.round2((Number(item.makingFee) || 0) * existing.qty);
      existing.metalAmount = D.round2(D.calcMetalPrice(existing.weightGrams, existing.unitRate, m.priceUnit));
      existing.total = D.round2(existing.metalAmount + existing.makingFee);
      existing.costTotal = D.round2(D.calcMetalPrice(existing.weightGrams, item.costPerUnit || m.buyRate, m.priceUnit));
    } else {
      const m = getMetal(item.metalId);
      const metalAmount = D.calcMetalPrice(item.weightGrams, m.sellRate, m.priceUnit);
      const fee = Number(item.makingFee) || 0;
      const costUnit = Number(item.costPerUnit) || m.buyRate;
      state.pos.cart.push({
        inventoryId: item.id,
        name: item.name,
        metalId: m.id,
        metalName: m.shortName,
        metalGroup: m.group,
        category: item.category,
        unitWeightGrams: item.weightGrams,
        weightGrams: item.weightGrams,
        qty: 1,
        priceUnit: m.priceUnit,
        unitRate: m.sellRate,
        costPerUnit: costUnit,
        makingFee: fee,
        metalAmount,
        total: D.round2(metalAmount + fee),
        costTotal: D.calcMetalPrice(item.weightGrams, costUnit, m.priceUnit)
      });
    }
    toast(`បានដាក់ «${item.name}» ចូលវិក្កយបត្រ`, 'success');
    updateShellUI();
    renderPOS(document.getElementById('view-container'));
  }

  function openCustomItemModal() {
    const m0 = state.data.metals[0];
    openModal({
      title: 'បន្ថែមទំនិញផ្ទាល់ខ្លួន',
      bodyHtml: `
        <form id="custom-item-form" class="section-gap" style="gap:12px;">
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">ឈ្មោះទំនិញ</label>
              <input type="text" class="form-control" id="ci-name" required placeholder="ឧ. ខ្សែកមាសវៀតណាម">
            </div>
            <div class="form-group">
              <label class="form-label">ប្រភេទគ្រឿង</label>
              <select class="form-control" id="ci-cat">
                ${D.CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">ប្រភេទមាស / ប្លាកទីន</label>
              <select class="form-control" id="ci-metal">
                ${state.data.metals.map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">ចំនួន</label>
              <input type="number" min="1" step="1" class="form-control" id="ci-qty" value="1">
            </div>
          </div>
          <div class="form-grid-4">
            <div class="form-group"><label class="form-label">តម្លឹង</label><input type="number" min="0" step="1" class="form-control" id="ci-tael" value="0"></div>
            <div class="form-group"><label class="form-label">ជី</label><input type="number" min="0" step="0.1" class="form-control" id="ci-chi" value="1"></div>
            <div class="form-group"><label class="form-label">ហ៊ុន</label><input type="number" min="0" step="0.1" class="form-control" id="ci-hun" value="0"></div>
            <div class="form-group"><label class="form-label">ឬ ក្រាម (g)</label><input type="number" min="0" step="0.01" class="form-control" id="ci-gram" placeholder="3.75"></div>
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">តម្លៃលក់ / ឯកតា (USD)</label>
              <input type="number" step="0.01" min="0" class="form-control" id="ci-rate" value="${m0.sellRate}">
            </div>
            <div class="form-group">
              <label class="form-label">ថ្លៃឈ្នួលសរុប (USD)</label>
              <input type="number" step="0.5" min="0" class="form-control" id="ci-fee" value="15">
            </div>
          </div>
          <div class="weight-preview" id="ci-preview"></div>
        </form>
      `,
      footerHtml: `
        <button class="btn btn-outline" id="ci-cancel">បោះបង់</button>
        <button class="btn btn-gold" id="ci-submit">ដាក់ចូលវិក្កយបត្រ</button>
      `
    });

    const form = document.getElementById('custom-item-form');
    const getGrams = () => {
      const gRaw = form.querySelector('#ci-gram').value;
      if (gRaw !== '' && Number(gRaw) > 0) return Number(gRaw);
      return D.tjhToGrams(form.querySelector('#ci-tael').value, form.querySelector('#ci-chi').value, form.querySelector('#ci-hun').value);
    };
    const sync = () => {
      const m = getMetal(form.querySelector('#ci-metal').value);
      const grams = getGrams();
      const qty = Math.max(1, Number(form.querySelector('#ci-qty').value) || 1);
      const rate = Number(form.querySelector('#ci-rate').value) || 0;
      const fee = Number(form.querySelector('#ci-fee').value) || 0;
      const total = D.round2(D.calcMetalPrice(grams * qty, rate, m.priceUnit) + fee);
      form.querySelector('#ci-preview').innerHTML = `<span>${D.formatWeightKhmer(grams * qty, { withGrams: true })}</span><strong>សរុប: ${D.formatUSD(total)}</strong>`;
    };
    form.querySelector('#ci-metal').addEventListener('change', () => {
      form.querySelector('#ci-rate').value = getMetal(form.querySelector('#ci-metal').value).sellRate;
      sync();
    });
    ['#ci-tael', '#ci-chi', '#ci-hun'].forEach(sel => {
      form.querySelector(sel).addEventListener('input', () => { form.querySelector('#ci-gram').value = ''; sync(); });
    });
    ['#ci-gram', '#ci-qty', '#ci-rate', '#ci-fee'].forEach(sel => {
      form.querySelector(sel).addEventListener('input', sync);
    });
    sync();

    document.getElementById('ci-cancel').addEventListener('click', closeModal);
    document.getElementById('ci-submit').addEventListener('click', () => {
      const name = form.querySelector('#ci-name').value.trim();
      const grams = getGrams();
      if (!name || grams <= 0) {
        toast('សូមបញ្ចូលឈ្មោះ និងទម្ងន់ទំនិញ', 'warning');
        return;
      }
      const m = getMetal(form.querySelector('#ci-metal').value);
      const qty = Math.max(1, Number(form.querySelector('#ci-qty').value) || 1);
      const rate = Number(form.querySelector('#ci-rate').value) || 0;
      const fee = Number(form.querySelector('#ci-fee').value) || 0;
      const totalGrams = D.round4(grams * qty);
      const metalAmt = D.calcMetalPrice(totalGrams, rate, m.priceUnit);
      state.pos.cart.push({
        inventoryId: '',
        name,
        metalId: m.id,
        metalName: m.shortName,
        metalGroup: m.group,
        category: form.querySelector('#ci-cat').value,
        unitWeightGrams: grams,
        weightGrams: totalGrams,
        qty,
        priceUnit: m.priceUnit,
        unitRate: rate,
        costPerUnit: m.buyRate,
        makingFee: fee,
        metalAmount: metalAmt,
        total: D.round2(metalAmt + fee),
        costTotal: D.calcMetalPrice(totalGrams, m.buyRate, m.priceUnit)
      });
      closeModal();
      updateShellUI();
      renderPOS(document.getElementById('view-container'));
    });
  }

  function checkoutPOS() {
    const p = state.pos;
    if (p.mode === 'buyin' && !p.tradeins.length) {
      toast('សូមបញ្ចូលទំនិញទិញចូលយ៉ាងតិច 1 មុខ', 'warning');
      return;
    }
    if (p.mode !== 'buyin' && !p.cart.length) {
      toast('សូមជ្រើសទំនិញលក់ចេញយ៉ាងតិច 1 មុខ', 'warning');
      return;
    }

    const sum = calcPosSummary();
    const now = new Date();
    const dateStr = p.date || D.todayISO();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const seq = state.data.seqCounter || (state.data.transactions.length + 1);
    const invoiceNo = `${state.data.settings.invoicePrefix || 'SGP'}-${dateStr.replace(/-/g, '').slice(2)}-${String(seq).padStart(3, '0')}`;
    state.data.seqCounter = seq + 1;

    const paidAmount = p.mode === 'buyin'
      ? sum.netTotal
      : (p.paidAmount === '' ? sum.netTotal : Math.max(0, Number(p.paidAmount) || 0));
    const balanceDue = p.mode === 'buyin' ? 0 : Math.max(0, D.round2(sum.netTotal - paidAmount));

    const tx = {
      id: D.uid('tx'),
      invoiceNo,
      type: p.mode,
      date: dateStr,
      time: timeStr,
      customerId: p.customerId || '',
      customerName: p.customerName.trim() || 'អតិថិជនទូទៅ',
      customerPhone: p.customerPhone.trim(),
      items: JSON.parse(JSON.stringify(p.cart)),
      tradeins: JSON.parse(JSON.stringify(p.tradeins)),
      salesSubtotal: sum.salesSubtotal,
      tradeinTotal: sum.tradeinTotal,
      discount: sum.discount,
      netTotal: sum.netTotal,
      paidAmount: D.round2(paidAmount),
      balanceDue,
      paymentMethod: p.paymentMethod,
      exchangeRate: state.data.settings.exchangeRate,
      status: balanceDue > 0.01 ? 'partial' : 'paid',
      note: p.note.trim()
    };

    // Deduct sold inventory
    tx.items.forEach(item => {
      if (item.inventoryId) {
        const inv = state.data.inventory.find(i => i.id === item.inventoryId);
        if (inv) inv.qty = Math.max(0, inv.qty - (Number(item.qty) || 1));
      }
    });

    state.data.transactions.unshift(tx);
    persist();

    // Reset POS
    p.cart = [];
    p.tradeins = [];
    p.discount = 0;
    p.paidAmount = '';
    p.note = '';
    p.customerId = '';
    p.customerName = '';
    p.customerPhone = '';

    toast(`បានរក្សាទុកវិក្កយបត្រ ${invoiceNo}`, 'success');
    updateShellUI();
    renderPOS(document.getElementById('view-container'));
    openInvoicePrintModal(tx);
  }

  // ============================================================================
  // View 3: Invoices History
  // ============================================================================

  function renderInvoices(el) {
    const f = state.invoices;
    const filtered = state.data.transactions.filter(tx => {
      if (f.typeFilter !== 'all' && tx.type !== f.typeFilter) return false;
      if (f.statusFilter !== 'all' && tx.status !== f.statusFilter) return false;
      if (f.payFilter !== 'all' && tx.paymentMethod !== f.payFilter) return false;
      if (f.search) {
        const q = f.search.toLowerCase();
        const itemText = (tx.items || []).map(i => i.name).join(' ').toLowerCase();
        return tx.invoiceNo.toLowerCase().includes(q) ||
          (tx.customerName || '').toLowerCase().includes(q) ||
          (tx.customerPhone || '').toLowerCase().includes(q) ||
          itemText.includes(q);
      }
      return true;
    });

    const totalDebt = state.data.transactions.reduce((s, t) => s + (Number(t.balanceDue) || 0), 0);

    el.innerHTML = `
      <div class="section-gap">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">បញ្ជីវិក្កយបត្រ (${filtered.length})</h3>
              <p class="card-subtitle">ប្រាក់ជំពាក់សរុបមិនទាន់ទូទាត់: <strong style="color:${totalDebt > 0 ? 'var(--red)' : 'var(--green)'};">${D.formatUSD(totalDebt)}</strong></p>
            </div>
            <button class="btn btn-gold btn-sm" id="inv-new-sale">${ICONS.plus}<span>បង្កើតវិក្កយបត្រថ្មី</span></button>
          </div>
          <div class="card-body" style="padding-bottom:10px;">
            <div class="toolbar">
              <div class="search-box">
                ${ICONS.search}
                <input type="text" class="form-control" id="inv-search" placeholder="ស្វែងរកលេខវិក្កយបត្រ អតិថិជន ទំនិញ..." value="${esc(f.search)}">
              </div>
              <select class="form-control" id="inv-type">
                <option value="all" ${f.typeFilter === 'all' ? 'selected' : ''}>គ្រប់ប្រភេទ</option>
                <option value="sale" ${f.typeFilter === 'sale' ? 'selected' : ''}>លក់ចេញ</option>
                <option value="tradein" ${f.typeFilter === 'tradein' ? 'selected' : ''}>ដូរចាស់យកថ្មី</option>
                <option value="buyin" ${f.typeFilter === 'buyin' ? 'selected' : ''}>ទិញចូល</option>
              </select>
              <select class="form-control" id="inv-status">
                <option value="all" ${f.statusFilter === 'all' ? 'selected' : ''}>គ្រប់ស្ថានភាព</option>
                <option value="paid" ${f.statusFilter === 'paid' ? 'selected' : ''}>ទូទាត់រួច</option>
                <option value="partial" ${f.statusFilter === 'partial' ? 'selected' : ''}>នៅជំពាក់ / កក់</option>
              </select>
              <select class="form-control" id="inv-pay">
                <option value="all" ${f.payFilter === 'all' ? 'selected' : ''}>គ្រប់វិធីបង់</option>
                ${Object.entries(D.PAYMENT_METHODS).map(([k, v]) => `<option value="${k}" ${f.payFilter === k ? 'selected' : ''}>${v.label}</option>`).join('')}
              </select>
            </div>
          </div>
          ${renderTransactionList(filtered, false)}
        </div>
      </div>
    `;

    el.querySelector('#inv-new-sale').addEventListener('click', () => navigate('pos'));
    el.querySelector('#inv-search').addEventListener('input', e => {
      f.search = e.target.value;
      const pos = e.target.selectionStart;
      renderInvoices(el);
      const inp = el.querySelector('#inv-search');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    });
    el.querySelector('#inv-type').addEventListener('change', e => { f.typeFilter = e.target.value; renderInvoices(el); });
    el.querySelector('#inv-status').addEventListener('change', e => { f.statusFilter = e.target.value; renderInvoices(el); });
    el.querySelector('#inv-pay').addEventListener('change', e => { f.payFilter = e.target.value; renderInvoices(el); });
    bindTransactionActions(el);
  }

  function renderTransactionList(txs, compact) {
    if (!txs.length) {
      return '<div class="empty-state"><p>មិនទាន់មានវិក្កយបត្រត្រូវនឹងការស្វែងរកទេ</p></div>';
    }

    const desktopRows = txs.map(tx => {
      const tt = D.TX_TYPES[tx.type] || D.TX_TYPES.sale;
      const pm = D.PAYMENT_METHODS[tx.paymentMethod] || { label: tx.paymentMethod };
      const weight = (tx.items || []).reduce((s, i) => s + i.weightGrams, 0) +
        (tx.type === 'buyin' ? (tx.tradeins || []).reduce((s, i) => s + i.weightGrams, 0) : 0);
      const itemsLabel = tx.type === 'buyin'
        ? (tx.tradeins || []).map(i => i.name).join(', ')
        : (tx.items || []).map(i => i.name).join(', ');
      return `
        <tr>
          <td>
            <div style="font-weight:700;color:var(--gold-700);">${esc(tx.invoiceNo)}</div>
            <div style="font-size:11.5px;color:var(--text-muted);">${D.formatDateDisplay(tx.date)} ${esc(tx.time || '')}</div>
          </td>
          <td><span class="badge ${tt.badge}">${tt.label}</span></td>
          <td>
            <div style="font-weight:600;">${esc(tx.customerName || 'អតិថិជនទូទៅ')}</div>
            <div style="font-size:11.5px;color:var(--text-muted);max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(itemsLabel)}</div>
          </td>
          <td class="num">${D.formatWeightKhmer(weight)}</td>
          <td class="num">
            <strong>${D.formatUSD(tx.netTotal)}</strong>
            <div style="font-size:11px;color:var(--text-muted);">${esc(pm.label)}</div>
          </td>
          <td>
            ${tx.balanceDue > 0.01
              ? `<span class="badge badge-red">ជំពាក់ ${D.formatUSD(tx.balanceDue)}</span>`
              : `<span class="badge badge-green">ទូទាត់រួច</span>`}
          </td>
          <td class="num" style="white-space:nowrap;">
            ${tx.balanceDue > 0.01 ? `<button class="btn btn-outline btn-xs" data-settle-tx="${tx.id}">ទូទាត់</button>` : ''}
            <button class="btn btn-outline btn-xs" data-print-tx="${tx.id}">${ICONS.print}<span>បោះពុម្ព</span></button>
            ${!compact ? `<button class="btn btn-outline-danger btn-xs" data-del-tx="${tx.id}" title="លុប">លុប</button>` : ''}
          </td>
        </tr>
      `;
    }).join('');

    const mobileCards = txs.map(tx => {
      const tt = D.TX_TYPES[tx.type] || D.TX_TYPES.sale;
      const pm = D.PAYMENT_METHODS[tx.paymentMethod] || { label: tx.paymentMethod };
      return `
        <div class="record-card">
          <div class="record-card-top">
            <div>
              <div class="record-card-title">${esc(tx.invoiceNo)}</div>
              <div class="record-card-meta">${D.formatDateDisplay(tx.date)} ${esc(tx.time || '')} • ${esc(tx.customerName || 'អតិថិជនទូទៅ')}</div>
            </div>
            <span class="badge ${tt.badge}">${tt.label}</span>
          </div>
          <div class="record-card-grid">
            <div class="record-kv"><span>សរុប</span><strong>${D.formatUSD(tx.netTotal)}</strong></div>
            <div class="record-kv"><span>វិធីបង់ / ស្ថានភាព</span><strong>${esc(pm.label)} • ${tx.balanceDue > 0.01 ? 'ជំពាក់ ' + D.formatUSD(tx.balanceDue) : 'រួច'}</strong></div>
          </div>
          <div class="record-card-actions">
            ${tx.balanceDue > 0.01 ? `<button class="btn btn-green btn-xs" data-settle-tx="${tx.id}">ទូទាត់បំណុល</button>` : ''}
            <button class="btn btn-outline btn-xs" data-print-tx="${tx.id}">${ICONS.print}<span>បោះពុម្ព</span></button>
            ${!compact ? `<button class="btn btn-outline-danger btn-xs" data-del-tx="${tx.id}">លុប</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="table-wrap desktop-table">
        <table class="data-table">
          <thead>
            <tr>
              <th>វិក្កយបត្រ / កាលបរិច្ឆេទ</th>
              <th>ប្រភេទ</th>
              <th>អតិថិជន &amp; ទំនិញ</th>
              <th class="num">ទម្ងន់</th>
              <th class="num">ទឹកប្រាក់សរុប</th>
              <th>ស្ថានភាព</th>
              <th class="num">សកម្មភាព</th>
            </tr>
          </thead>
          <tbody>${desktopRows}</tbody>
        </table>
      </div>
      <div class="mobile-cards">${mobileCards}</div>
    `;
  }

  function bindTransactionActions(root) {
    root.querySelectorAll('[data-print-tx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tx = state.data.transactions.find(t => t.id === btn.dataset.printTx);
        if (tx) openInvoicePrintModal(tx);
      });
    });

    root.querySelectorAll('[data-settle-tx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tx = state.data.transactions.find(t => t.id === btn.dataset.settleTx);
        if (!tx) return;
        openModal({
          title: `ទូទាត់បំណុល — ${tx.invoiceNo}`,
          size: 'modal-sm',
          bodyHtml: `
            <p style="margin-top:0;font-size:13.5px;">អតិថិជន: <strong>${esc(tx.customerName)}</strong><br>នៅជំពាក់សរុប: <strong style="color:var(--red);">${D.formatUSD(tx.balanceDue)}</strong></p>
            <div class="form-group">
              <label class="form-label">ចំនួនប្រាក់ទូទាត់បន្ថែម (USD)</label>
              <input type="number" step="0.01" min="0.01" max="${tx.balanceDue}" class="form-control" id="settle-amt" value="${tx.balanceDue}">
            </div>
          `,
          footerHtml: `
            <button class="btn btn-outline" id="st-cancel">បោះបង់</button>
            <button class="btn btn-green" id="st-save">បញ្ជាក់ការទូទាត់</button>
          `
        });
        document.getElementById('st-cancel').addEventListener('click', closeModal);
        document.getElementById('st-save').addEventListener('click', () => {
          const amt = Math.min(tx.balanceDue, Math.max(0, Number(document.getElementById('settle-amt').value) || 0));
          tx.paidAmount = D.round2((Number(tx.paidAmount) || 0) + amt);
          tx.balanceDue = Math.max(0, D.round2(tx.netTotal - tx.paidAmount));
          tx.status = tx.balanceDue > 0.01 ? 'partial' : 'paid';
          persist();
          closeModal();
          toast('បានកត់ត្រាការទូទាត់ជោគជ័យ', 'success');
          renderCurrentView();
        });
      });
    });

    root.querySelectorAll('[data-del-tx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tx = state.data.transactions.find(t => t.id === btn.dataset.delTx);
        if (!tx) return;
        openModal({
          title: 'បញ្ជាក់ការលុបវិក្កយបត្រ',
          size: 'modal-sm',
          bodyHtml: `<p style="margin:0;">តើអ្នកពិតជាចង់លុបវិក្កយបត្រ <strong>${esc(tx.invoiceNo)}</strong> (${D.formatUSD(tx.netTotal)}) មែនទេ?</p>
            <label style="display:flex;align-items:center;gap:8px;margin-top:12px;font-size:13px;">
              <input type="checkbox" id="del-restore-stock" checked> បញ្ចូលចំនួនទំនិញត្រឡប់ទៅស្តុកវិញ
            </label>`,
          footerHtml: `
            <button class="btn btn-outline" id="dl-cancel">បោះបង់</button>
            <button class="btn btn-danger" id="dl-confirm">លុបវិក្កយបត្រ</button>
          `
        });
        document.getElementById('dl-cancel').addEventListener('click', closeModal);
        document.getElementById('dl-confirm').addEventListener('click', () => {
          if (document.getElementById('del-restore-stock').checked) {
            (tx.items || []).forEach(it => {
              if (it.inventoryId) {
                const inv = state.data.inventory.find(i => i.id === it.inventoryId);
                if (inv) inv.qty += Number(it.qty) || 1;
              }
            });
          }
          state.data.transactions = state.data.transactions.filter(t => t.id !== tx.id);
          persist();
          closeModal();
          toast('បានលុបវិក្កយបត្ររួចរាល់', 'success');
          renderCurrentView();
        });
      });
    });
  }

  // ============================================================================
  // View 4: Daily / Monthly / Yearly Reports (Printable + CSV Export)
  // ============================================================================

  function renderReports(el) {
    const r = state.reports;
    const range = getReportRange();
    const txs = getTransactionsInRange(range.from, range.to);
    const metrics = computeMetrics(txs, r.metalFilter);
    const rate = state.data.settings.exchangeRate;

    // Build period chart series
    let chartSeries = [];
    let chartTitle = '';
    if (r.period === 'daily') {
      chartTitle = 'ចំណូលលក់តាមប្រភេទមាស & ប្លាកទីន';
      chartSeries = metrics.byMetal.map(b => ({
        label: b.metal.shortName,
        title: b.metal.name,
        value: b.saleAmount,
        value2: b.buyinAmount
      }));
    } else if (r.period === 'monthly') {
      chartTitle = `ក្រាហ្វលក់ប្រចាំថ្ងៃ — ${range.label}`;
      for (let d = 1; d <= range.daysInMonth; d++) {
        const iso = `${r.month}-${String(d).padStart(2, '0')}`;
        const dm = computeMetrics(txs.filter(t => t.date === iso), r.metalFilter);
        chartSeries.push({ label: String(d), title: D.formatDateKhmer(iso), value: dm.salesRevenue, value2: dm.buyinTotal });
      }
    } else if (r.period === 'yearly') {
      chartTitle = `ក្រាហ្វលក់ 12 ខែ — ឆ្នាំ ${range.year}`;
      for (let m = 1; m <= 12; m++) {
        const pref = `${range.year}-${String(m).padStart(2, '0')}`;
        const mm = computeMetrics(txs.filter(t => t.date.startsWith(pref)), r.metalFilter);
        chartSeries.push({ label: D.KHMER_MONTHS_SHORT[m - 1], title: `ខែ${D.KHMER_MONTHS[m - 1]} ${range.year}`, value: mm.salesRevenue, value2: mm.buyinTotal });
      }
    } else {
      chartTitle = 'ចំណូលតាមប្រភេទមាស-ប្លាកទីន';
      chartSeries = metrics.byMetal.map(b => ({
        label: b.metal.shortName,
        title: b.metal.name,
        value: b.saleAmount,
        value2: b.buyinAmount
      }));
    }

    // Available years for selector
    const yearSet = new Set([new Date().getFullYear(), new Date().getFullYear() - 1]);
    state.data.transactions.forEach(t => yearSet.add(Number(t.date.slice(0, 4))));
    const years = Array.from(yearSet).sort((a, b) => b - a);

    // Date control HTML
    let pickerHtml = '';
    if (r.period === 'daily') {
      pickerHtml = `
        <button class="btn btn-outline btn-xs" id="rep-prev">◀</button>
        <input type="date" class="form-control" id="rep-date" value="${esc(r.date)}">
        <button class="btn btn-outline btn-xs" id="rep-next">▶</button>
        <button class="btn btn-ghost btn-xs" id="rep-today">ថ្ងៃនេះ</button>
      `;
    } else if (r.period === 'monthly') {
      pickerHtml = `
        <button class="btn btn-outline btn-xs" id="rep-prev">◀</button>
        <input type="month" class="form-control" id="rep-month" value="${esc(r.month)}">
        <button class="btn btn-outline btn-xs" id="rep-next">▶</button>
        <button class="btn btn-ghost btn-xs" id="rep-today">ខែនេះ</button>
      `;
    } else if (r.period === 'yearly') {
      pickerHtml = `
        <button class="btn btn-outline btn-xs" id="rep-prev">◀</button>
        <select class="form-control" id="rep-year">
          ${years.map(y => `<option value="${y}" ${String(y) === String(r.year) ? 'selected' : ''}>ឆ្នាំ ${y}</option>`).join('')}
        </select>
        <button class="btn btn-outline btn-xs" id="rep-next">▶</button>
      `;
    } else {
      pickerHtml = `
        <input type="date" class="form-control" id="rep-from" value="${esc(r.fromDate)}">
        <span style="font-size:12px;color:var(--text-muted);">ដល់</span>
        <input type="date" class="form-control" id="rep-to" value="${esc(r.toDate)}">
      `;
    }

    const totalPay = Object.values(metrics.byPayment).reduce((s, v) => s + v, 0) || 1;

    el.innerHTML = `
      <div class="section-gap">
        <!-- Period Controls -->
        <div class="report-controls">
          <div class="segmented">
            <button class="seg-btn ${r.period === 'daily' ? 'active' : ''}" data-period="daily">ប្រចាំថ្ងៃ</button>
            <button class="seg-btn ${r.period === 'monthly' ? 'active' : ''}" data-period="monthly">ប្រចាំខែ</button>
            <button class="seg-btn ${r.period === 'yearly' ? 'active' : ''}" data-period="yearly">ប្រចាំឆ្នាំ</button>
            <button class="seg-btn ${r.period === 'custom' ? 'active' : ''}" data-period="custom">ចន្លោះថ្ងៃ</button>
          </div>
          <div class="date-nav">${pickerHtml}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <select class="form-control" id="rep-metal" style="width:auto;min-height:36px;padding:5px 10px;">
              <option value="all" ${r.metalFilter === 'all' ? 'selected' : ''}>គ្រប់ប្រភេទមាស-ប្លាកទីន</option>
              ${state.data.metals.map(m => `<option value="${m.id}" ${r.metalFilter === m.id ? 'selected' : ''}>${esc(m.shortName)}</option>`).join('')}
            </select>
            <button class="btn btn-outline btn-sm" id="rep-export-csv">${ICONS.download}<span>Excel (CSV)</span></button>
            <button class="btn btn-gold btn-sm" id="rep-print-btn">${ICONS.print}<span>បោះពុម្ពរបាយការណ៍</span></button>
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <span class="report-period-heading">${range.typeLabel}: ${esc(range.label)}</span>
          <span style="font-size:12.5px;color:var(--text-muted);">ចំនួនវិក្កយបត្រសរុប: <strong>${metrics.count}</strong> (លក់: ${metrics.saleCount} • ដូរ: ${metrics.tradeinCount} • ទិញចូល: ${metrics.buyinCount})</span>
        </div>

        <!-- KPI Summary -->
        <div class="kpi-grid">
          <div class="kpi-card kpi-gold">
            <div class="kpi-top"><span class="kpi-label">ចំណូលលក់សរុប</span><span class="kpi-icon">${ICONS.dollar}</span></div>
            <div class="kpi-value">${D.formatUSD(metrics.salesRevenue)}</div>
            <div class="kpi-sub">${D.formatKHR(metrics.salesRevenue, rate)}</div>
          </div>
          <div class="kpi-card kpi-amber">
            <div class="kpi-top"><span class="kpi-label">ចំណាយទិញចូល / ដូរចាស់</span><span class="kpi-icon">${ICONS.scale}</span></div>
            <div class="kpi-value">${D.formatUSD(metrics.buyinTotal)}</div>
            <div class="kpi-sub">លំហូរសុទ្ធ: ${D.formatUSD(metrics.netCashFlow, true)}</div>
          </div>
          <div class="kpi-card kpi-green">
            <div class="kpi-top"><span class="kpi-label">ប្រាក់ចំណេញប៉ាន់ស្មាន</span><span class="kpi-icon">${ICONS.reports}</span></div>
            <div class="kpi-value">${D.formatUSD(metrics.estimatedProfit)}</div>
            <div class="kpi-sub">ថ្លៃឈ្នួល: ${D.formatUSD(metrics.makingFees)} • បញ្ចុះ: ${D.formatUSD(metrics.discountTotal)}</div>
          </div>
          <div class="kpi-card kpi-plat">
            <div class="kpi-top"><span class="kpi-label">ទម្ងន់លក់ចេញសរុប</span><span class="kpi-icon">${ICONS.gem}</span></div>
            <div class="kpi-value" style="font-size:17px;">មាស: ${D.formatChi(metrics.goldGramsSold)}</div>
            <div class="kpi-sub">ប្លាកទីន: ${D.formatChi(metrics.platGramsSold)}</div>
          </div>
        </div>

        <!-- Charts -->
        <div class="grid-2-1">
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">${esc(chartTitle)}</h3>
            </div>
            <div class="card-body">
              ${renderBarChartSVG(chartSeries, {
                color1: '#b8860b',
                color2: '#64748b',
                barSpace: r.period === 'monthly' ? 28 : 54,
                labelStep: r.period === 'monthly' ? 2 : 1
              })}
              <div class="chart-legend">
                <span class="legend-item"><span class="legend-swatch" style="background:#b8860b"></span>លក់ចេញ</span>
                <span class="legend-item"><span class="legend-swatch" style="background:#64748b"></span>ទិញចូល / ដូរចាស់</span>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header"><h3 class="card-title">វិធីទូទាត់ប្រាក់</h3></div>
            <div class="card-body section-gap" style="gap:12px;">
              ${Object.entries(D.PAYMENT_METHODS).map(([k, v]) => {
                const amt = metrics.byPayment[k] || 0;
                const pct = totalPay > 0 ? Math.round((amt / totalPay) * 100) : 0;
                return `
                  <div class="progress-row">
                    <div class="progress-head">
                      <span>${v.label}</span>
                      <strong class="tabular">${D.formatUSD(amt)} (${pct}%)</strong>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill" style="width:${pct}%;background:${v.color};"></div>
                    </div>
                  </div>
                `;
              }).join('')}
              ${metrics.balanceDueTotal > 0 ? `<div style="margin-top:6px;padding:8px 10px;border-radius:8px;background:var(--red-bg);color:var(--red);font-size:12.5px;font-weight:600;">នៅជំពាក់ក្នុងគ្រានេះ: ${D.formatUSD(metrics.balanceDueTotal)}</div>` : ''}
            </div>
          </div>
        </div>

        <!-- Metal & Category Breakdown -->
        <div class="grid-1-1">
          <div class="card">
            <div class="card-header"><h3 class="card-title">សង្ខេបតាមប្រភេទមាស និងប្លាកទីន</h3></div>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>ប្រភេទ</th>
                    <th class="num">លក់ (ទម្ងន់)</th>
                    <th class="num">ចំណូលលក់</th>
                    <th class="num">ទិញចូល</th>
                    <th class="num">ចំណេញ</th>
                  </tr>
                </thead>
                <tbody>
                  ${metrics.byMetal.map(b => `
                    <tr>
                      <td><span class="badge ${b.metal.group === 'gold' ? 'badge-gold' : 'badge-plat'}">${esc(b.metal.shortName)}</span></td>
                      <td class="num">${D.formatWeightKhmer(b.saleGrams)}</td>
                      <td class="num">${D.formatUSD(b.saleAmount)}</td>
                      <td class="num">${D.formatUSD(b.buyinAmount)}</td>
                      <td class="num" style="color:var(--green);font-weight:600;">${D.formatUSD(b.profit)}</td>
                    </tr>
                  `).join('')}
                </tbody>
                <tfoot>
                  <tr>
                    <td>សរុប</td>
                    <td class="num">${D.formatChi(metrics.goldGramsSold + metrics.platGramsSold)}</td>
                    <td class="num">${D.formatUSD(metrics.salesRevenue)}</td>
                    <td class="num">${D.formatUSD(metrics.buyinTotal)}</td>
                    <td class="num">${D.formatUSD(metrics.estimatedProfit)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="card-header"><h3 class="card-title">សង្ខេបតាមប្រភេទគ្រឿងអលង្ការ</h3></div>
            ${metrics.byCategory.length ? `
              <div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>ប្រភេទគ្រឿង</th>
                      <th class="num">ចំនួន</th>
                      <th class="num">ទម្ងន់</th>
                      <th class="num">ទឹកប្រាក់</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${metrics.byCategory.map(c => `
                      <tr>
                        <td><strong>${esc(c.category)}</strong></td>
                        <td class="num">${c.qty}</td>
                        <td class="num">${D.formatWeightKhmer(c.grams)}</td>
                        <td class="num">${D.formatUSD(c.amount)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            ` : '<div class="empty-state" style="padding:26px;"><p>មិនមានទិន្នន័យលក់ក្នុងគ្រានេះទេ</p></div>'}
          </div>
        </div>

        <!-- Detailed Transactions -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">បញ្ជីវិក្កយបត្រលម្អិតក្នុងគ្រានេះ (${txs.length})</h3>
          </div>
          ${renderTransactionList(txs, true)}
        </div>
      </div>
    `;

    // Bind controls
    el.querySelectorAll('[data-period]').forEach(btn => {
      btn.addEventListener('click', () => { r.period = btn.dataset.period; renderReports(el); });
    });
    el.querySelector('#rep-metal').addEventListener('change', e => { r.metalFilter = e.target.value; renderReports(el); });
    el.querySelector('#rep-date')?.addEventListener('change', e => { r.date = e.target.value; renderReports(el); });
    el.querySelector('#rep-month')?.addEventListener('change', e => { r.month = e.target.value; renderReports(el); });
    el.querySelector('#rep-year')?.addEventListener('change', e => { r.year = e.target.value; renderReports(el); });
    el.querySelector('#rep-from')?.addEventListener('change', e => { r.fromDate = e.target.value; renderReports(el); });
    el.querySelector('#rep-to')?.addEventListener('change', e => { r.toDate = e.target.value; renderReports(el); });
    el.querySelector('#rep-today')?.addEventListener('click', () => {
      if (r.period === 'daily') r.date = D.todayISO();
      else if (r.period === 'monthly') r.month = D.todayISO().slice(0, 7);
      renderReports(el);
    });
    el.querySelector('#rep-prev')?.addEventListener('click', () => shiftReportPeriod(-1));
    el.querySelector('#rep-next')?.addEventListener('click', () => shiftReportPeriod(1));

    el.querySelector('#rep-export-csv').addEventListener('click', () => {
      const headers = ['លេខវិក្កយបត្រ', 'កាលបរិច្ឆេទ', 'ម៉ោង', 'ប្រភេទ', 'អតិថិជន', 'ទម្ងន់(g)', 'ទម្ងន់(ជី)', 'សរុបលក់($)', 'ទិញចូល/ដូរ($)', 'បញ្ចុះតម្លៃ($)', 'សរុបសុទ្ធ($)', 'បានបង់($)', 'នៅជំពាក់($)', 'វិធីបង់'];
      const rows = txs.map(t => {
        const w = (t.items || []).reduce((s, i) => s + i.weightGrams, 0) + (t.type === 'buyin' ? (t.tradeins || []).reduce((s, i) => s + i.weightGrams, 0) : 0);
        return [
          t.invoiceNo, t.date, t.time, D.TX_TYPES[t.type]?.label || t.type, t.customerName,
          w.toFixed(2), D.gramsToUnit(w, 'chi').toFixed(2),
          t.salesSubtotal, t.tradeinTotal, t.discount, t.netTotal, t.paidAmount, t.balanceDue,
          D.PAYMENT_METHODS[t.paymentMethod]?.label || t.paymentMethod
        ];
      });
      D.exportCSV(`SGP-Report-${range.shortLabel}.csv`, headers, rows);
      toast('បានទាញយកឯកសារ CSV សម្រាប់ Excel', 'success');
    });

    el.querySelector('#rep-print-btn').addEventListener('click', () => openReportPrintModal(range, txs, metrics));
    bindTransactionActions(el);
  }

  function shiftReportPeriod(delta) {
    const r = state.reports;
    if (r.period === 'daily') {
      const d = D.parseISODate(r.date);
      d.setDate(d.getDate() + delta);
      r.date = D.toLocalISODate(d);
    } else if (r.period === 'monthly') {
      const [y, m] = r.month.split('-').map(Number);
      const d = new Date(y, m - 1 + delta, 1);
      r.month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    } else if (r.period === 'yearly') {
      r.year = String((Number(r.year) || new Date().getFullYear()) + delta);
    }
    renderReports(document.getElementById('view-container'));
  }

  // ============================================================================
  // View 5: Inventory
  // ============================================================================

  function renderInventory(el) {
    const f = state.inventory;
    const lowTh = Number(state.data.settings.lowStockThreshold) || 2;
    const filtered = state.data.inventory.filter(item => {
      if (f.metalFilter !== 'all' && item.metalId !== f.metalFilter) return false;
      if (f.categoryFilter !== 'all' && item.category !== f.categoryFilter) return false;
      if (f.stockFilter === 'low' && item.qty > lowTh) return false;
      if (f.stockFilter === 'out' && item.qty > 0) return false;
      if (f.search) {
        const q = f.search.toLowerCase();
        return item.name.toLowerCase().includes(q) || (item.sku || '').toLowerCase().includes(q);
      }
      return true;
    });

    const totalItems = state.data.inventory.reduce((s, i) => s + (Number(i.qty) || 0), 0);
    let totalGoldG = 0, totalPlatG = 0, totalValue = 0;
    state.data.inventory.forEach(i => {
      const m = getMetal(i.metalId);
      const qty = Number(i.qty) || 0;
      const g = (Number(i.weightGrams) || 0) * qty;
      if (m.group === 'platinum') totalPlatG += g; else totalGoldG += g;
      totalValue += D.calcMetalPrice(g, m.sellRate, m.priceUnit) + ((Number(i.makingFee) || 0) * qty);
    });

    el.innerHTML = `
      <div class="section-gap">
        <div class="kpi-grid">
          <div class="kpi-card kpi-gold">
            <div class="kpi-top"><span class="kpi-label">តម្លៃស្តុកប៉ាន់ស្មាន</span><span class="kpi-icon">${ICONS.dollar}</span></div>
            <div class="kpi-value">${D.formatUSD(totalValue)}</div>
            <div class="kpi-sub">${D.formatKHR(totalValue, state.data.settings.exchangeRate)}</div>
          </div>
          <div class="kpi-card kpi-amber">
            <div class="kpi-top"><span class="kpi-label">ទម្ងន់មាសក្នុងស្តុក</span><span class="kpi-icon">${ICONS.gem}</span></div>
            <div class="kpi-value" style="font-size:18px;">${D.formatWeightKhmer(totalGoldG)}</div>
            <div class="kpi-sub">${totalGoldG.toFixed(2)} ក្រាម</div>
          </div>
          <div class="kpi-card kpi-plat">
            <div class="kpi-top"><span class="kpi-label">ទម្ងន់ប្លាកទីនក្នុងស្តុក</span><span class="kpi-icon">${ICONS.gem}</span></div>
            <div class="kpi-value" style="font-size:18px;">${D.formatWeightKhmer(totalPlatG)}</div>
            <div class="kpi-sub">${totalPlatG.toFixed(2)} ក្រាម</div>
          </div>
          <div class="kpi-card kpi-green">
            <div class="kpi-top"><span class="kpi-label">ចំនួនទំនិញសរុប</span><span class="kpi-icon">${ICONS.inventory}</span></div>
            <div class="kpi-value">${totalItems} គ្រឿង</div>
            <div class="kpi-sub">${state.data.inventory.length} ម៉ូត</div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">បញ្ជីស្តុកទំនិញ (${filtered.length})</h3>
            <button class="btn btn-gold btn-sm" id="inv-add-btn">${ICONS.plus}<span>បន្ថែមទំនិញថ្មី</span></button>
          </div>
          <div class="card-body" style="padding-bottom:10px;">
            <div class="toolbar">
              <div class="search-box">
                ${ICONS.search}
                <input type="text" class="form-control" id="stk-search" placeholder="ស្វែងរកឈ្មោះ ឬកូដ SN..." value="${esc(f.search)}">
              </div>
              <select class="form-control" id="stk-metal">
                <option value="all" ${f.metalFilter === 'all' ? 'selected' : ''}>គ្រប់មាស-ប្លាកទីន</option>
                ${state.data.metals.map(m => `<option value="${m.id}" ${f.metalFilter === m.id ? 'selected' : ''}>${esc(m.shortName)}</option>`).join('')}
              </select>
              <select class="form-control" id="stk-cat">
                <option value="all" ${f.categoryFilter === 'all' ? 'selected' : ''}>គ្រប់ប្រភេទគ្រឿង</option>
                ${D.CATEGORIES.map(c => `<option value="${c}" ${f.categoryFilter === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
              <select class="form-control" id="stk-status">
                <option value="all" ${f.stockFilter === 'all' ? 'selected' : ''}>គ្រប់ស្ថានភាពស្តុក</option>
                <option value="low" ${f.stockFilter === 'low' ? 'selected' : ''}>ស្តុកទាប (≤${lowTh})</option>
                <option value="out" ${f.stockFilter === 'out' ? 'selected' : ''}>អស់ស្តុក (0)</option>
              </select>
            </div>
          </div>

          ${filtered.length ? `
          <div class="table-wrap desktop-table">
            <table class="data-table">
              <thead>
                <tr>
                  <th>កូដ / ឈ្មោះទំនិញ</th>
                  <th>ប្រភេទ</th>
                  <th class="num">ទម្ងន់ / គ្រឿង</th>
                  <th class="num">ស្តុក</th>
                  <th class="num">ថ្លៃឈ្នួល</th>
                  <th class="num">តម្លៃលក់ប៉ាន់ស្មាន</th>
                  <th class="num">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map(item => {
                  const m = getMetal(item.metalId);
                  const est = D.round2(D.calcMetalPrice(item.weightGrams, m.sellRate, m.priceUnit) + (Number(item.makingFee) || 0));
                  return `
                    <tr>
                      <td>
                        <div style="font-weight:700;">${esc(item.name)}</div>
                        <div style="font-size:11.5px;color:var(--text-muted);">${esc(item.sku || '—')} • ${esc(item.category)}</div>
                      </td>
                      <td><span class="badge ${m.group === 'gold' ? 'badge-gold' : 'badge-plat'}">${esc(m.shortName)}</span></td>
                      <td class="num">${D.formatWeightKhmer(item.weightGrams, { withGrams: true })}</td>
                      <td class="num"><span class="badge ${item.qty <= 0 ? 'badge-red' : item.qty <= lowTh ? 'badge-amber' : 'badge-green'}">${item.qty}</span></td>
                      <td class="num">${D.formatUSD(item.makingFee)}</td>
                      <td class="num"><strong>${D.formatUSD(est)}</strong></td>
                      <td class="num" style="white-space:nowrap;">
                        <button class="btn btn-outline btn-xs" data-edit-inv="${item.id}">កែ</button>
                        <button class="btn btn-outline-danger btn-xs" data-del-inv="${item.id}">លុប</button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
          <div class="mobile-cards">
            ${filtered.map(item => {
              const m = getMetal(item.metalId);
              const est = D.round2(D.calcMetalPrice(item.weightGrams, m.sellRate, m.priceUnit) + (Number(item.makingFee) || 0));
              return `
                <div class="record-card">
                  <div class="record-card-top">
                    <div>
                      <div class="record-card-title">${esc(item.name)}</div>
                      <div class="record-card-meta">${esc(item.sku || '')} • ${esc(m.shortName)} • ${esc(item.category)}</div>
                    </div>
                    <span class="badge ${item.qty <= 0 ? 'badge-red' : item.qty <= lowTh ? 'badge-amber' : 'badge-green'}">ស្តុក ${item.qty}</span>
                  </div>
                  <div class="record-card-grid">
                    <div class="record-kv"><span>ទម្ងន់</span><strong>${D.formatWeightKhmer(item.weightGrams)}</strong></div>
                    <div class="record-kv"><span>តម្លៃលក់ប៉ាន់ស្មាន</span><strong>${D.formatUSD(est)}</strong></div>
                  </div>
                  <div class="record-card-actions">
                    <button class="btn btn-outline btn-xs" data-edit-inv="${item.id}">កែប្រែ</button>
                    <button class="btn btn-outline-danger btn-xs" data-del-inv="${item.id}">លុប</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>` : '<div class="empty-state"><p>មិនមានទំនិញក្នុងស្តុកទេ</p></div>'}
        </div>
      </div>
    `;

    el.querySelector('#inv-add-btn').addEventListener('click', () => openInventoryModal(null));
    el.querySelector('#stk-search').addEventListener('input', e => {
      f.search = e.target.value;
      const pos = e.target.selectionStart;
      renderInventory(el);
      const inp = el.querySelector('#stk-search');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    });
    el.querySelector('#stk-metal').addEventListener('change', e => { f.metalFilter = e.target.value; renderInventory(el); });
    el.querySelector('#stk-cat').addEventListener('change', e => { f.categoryFilter = e.target.value; renderInventory(el); });
    el.querySelector('#stk-status').addEventListener('change', e => { f.stockFilter = e.target.value; renderInventory(el); });
    el.querySelectorAll('[data-edit-inv]').forEach(btn => {
      btn.addEventListener('click', () => openInventoryModal(state.data.inventory.find(i => i.id === btn.dataset.editInv)));
    });
    el.querySelectorAll('[data-del-inv]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = state.data.inventory.find(i => i.id === btn.dataset.delInv);
        if (!item || !confirm(`លុប «${item.name}» ពីស្តុកមែនទេ?`)) return;
        state.data.inventory = state.data.inventory.filter(i => i.id !== item.id);
        persist();
        toast('បានលុបទំនិញចេញពីស្តុក', 'success');
        renderInventory(el);
      });
    });
  }

  function generateNextSN() {
    let maxNum = 0;
    state.data.inventory.forEach(it => {
      const m = String(it.sku || '').trim().match(/^(\d{6})$/);
      if (m) {
        const n = parseInt(m[1], 10);
        if (n > maxNum) maxNum = n;
      }
    });
    return String(maxNum + 1).padStart(6, '0');
  }

  function openInventoryModal(item) {
    const isEdit = !!item;
    const defaultSN = isEdit ? (item.sku || '') : generateNextSN();
    const tjh = item ? D.gramsToTJH(item.weightGrams) : { tael: 0, chi: 1, hun: 0 };
    const m0 = item ? getMetal(item.metalId) : state.data.metals[0];
    openModal({
      title: isEdit ? 'កែប្រែទំនិញក្នុងស្តុក' : 'បន្ថែមទំនិញថ្មី',
      bodyHtml: `
        <form id="inv-form" class="section-gap" style="gap:12px;">
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">ឈ្មោះទំនិញ *</label>
              <input type="text" class="form-control" id="iv-name" required value="${esc(item?.name || '')}" placeholder="ឧ. ចិញ្ចៀនមាសវៀតណាម">
            </div>
            <div class="form-group">
              <label class="form-label">កូដ SN</label>
              <input type="text" class="form-control" id="iv-sku" value="${esc(defaultSN)}" placeholder="ឧ. 000001">
            </div>
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">ប្រភេទមាស / ប្លាកទីន</label>
              <select class="form-control" id="iv-metal">
                ${state.data.metals.map(m => `<option value="${m.id}" ${m0.id === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">ប្រភេទគ្រឿង</label>
              <select class="form-control" id="iv-cat">
                ${D.CATEGORIES.map(c => `<option value="${c}" ${item?.category === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-grid-4">
            <div class="form-group"><label class="form-label">តម្លឹង</label><input type="number" min="0" step="1" class="form-control" id="iv-tael" value="${tjh.tael}"></div>
            <div class="form-group"><label class="form-label">ជី</label><input type="number" min="0" step="0.1" class="form-control" id="iv-chi" value="${tjh.chi}"></div>
            <div class="form-group"><label class="form-label">ហ៊ុន</label><input type="number" min="0" step="0.1" class="form-control" id="iv-hun" value="${tjh.hun}"></div>
            <div class="form-group"><label class="form-label">ឬ ក្រាម (g)</label><input type="number" min="0" step="0.01" class="form-control" id="iv-gram" placeholder="${item ? item.weightGrams : ''}"></div>
          </div>
          <div class="form-grid-3">
            <div class="form-group"><label class="form-label">ចំនួនស្តុក</label><input type="number" min="0" step="1" class="form-control" id="iv-qty" value="${item?.qty ?? 1}"></div>
            <div class="form-group"><label class="form-label">ថ្លៃឈ្នួល ($)</label><input type="number" min="0" step="0.5" class="form-control" id="iv-fee" value="${item?.makingFee ?? 15}"></div>
            <div class="form-group"><label class="form-label">តម្លៃដើម / ឯកតា ($)</label><input type="number" min="0" step="0.01" class="form-control" id="iv-cost" value="${item?.costPerUnit ?? m0.buyRate}"></div>
          </div>
          <div class="form-group">
            <label class="form-label">ចំណាំ</label>
            <input type="text" class="form-control" id="iv-note" value="${esc(item?.note || '')}">
          </div>
        </form>
      `,
      footerHtml: `
        <button class="btn btn-outline" id="iv-cancel">បោះបង់</button>
        <button class="btn btn-gold" id="iv-save">រក្សាទុក</button>
      `
    });

    const form = document.getElementById('inv-form');
    document.getElementById('iv-cancel').addEventListener('click', closeModal);
    document.getElementById('iv-save').addEventListener('click', () => {
      const name = form.querySelector('#iv-name').value.trim();
      const gRaw = form.querySelector('#iv-gram').value;
      const grams = (gRaw !== '' && Number(gRaw) > 0)
        ? Number(gRaw)
        : D.tjhToGrams(form.querySelector('#iv-tael').value, form.querySelector('#iv-chi').value, form.querySelector('#iv-hun').value);
      if (!name || grams <= 0) {
        toast('សូមបញ្ចូលឈ្មោះ និងទម្ងន់ទំនិញ', 'warning');
        return;
      }
      const payload = {
        id: item ? item.id : D.uid('inv'),
        sku: form.querySelector('#iv-sku').value.trim() || generateNextSN(),
        name,
        metalId: form.querySelector('#iv-metal').value,
        category: form.querySelector('#iv-cat').value,
        weightGrams: D.round4(grams),
        qty: Math.max(0, Number(form.querySelector('#iv-qty').value) || 0),
        makingFee: Math.max(0, Number(form.querySelector('#iv-fee').value) || 0),
        costPerUnit: Math.max(0, Number(form.querySelector('#iv-cost').value) || 0),
        note: form.querySelector('#iv-note').value.trim()
      };
      if (isEdit) {
        const idx = state.data.inventory.findIndex(i => i.id === item.id);
        if (idx >= 0) state.data.inventory[idx] = payload;
      } else {
        state.data.inventory.unshift(payload);
      }
      persist();
      closeModal();
      toast(isEdit ? 'បានកែប្រែទំនិញរួចរាល់' : 'បានបន្ថែមទំនិញថ្មី', 'success');
      renderInventory(document.getElementById('view-container'));
    });
  }

  // ============================================================================
  // View 6: Customers
  // ============================================================================

  function renderCustomers(el) {
    const q = state.customers.search.toLowerCase();
    const list = state.data.customers.filter(c =>
      !q || c.name.toLowerCase().includes(q) || (c.phone || '').toLowerCase().includes(q) || (c.address || '').toLowerCase().includes(q)
    );

    const statsMap = {};
    state.data.transactions.forEach(t => {
      if (!t.customerId) return;
      if (!statsMap[t.customerId]) statsMap[t.customerId] = { count: 0, spent: 0, debt: 0 };
      statsMap[t.customerId].count++;
      if (t.type !== 'buyin') statsMap[t.customerId].spent += Number(t.salesSubtotal) || 0;
      statsMap[t.customerId].debt += Number(t.balanceDue) || 0;
    });

    el.innerHTML = `
      <div class="section-gap">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">បញ្ជីអតិថិជន (${list.length})</h3>
            <button class="btn btn-gold btn-sm" id="cus-add-btn">${ICONS.plus}<span>បន្ថែមអតិថិជន</span></button>
          </div>
          <div class="card-body" style="padding-bottom:10px;">
            <div class="search-box">
              ${ICONS.search}
              <input type="text" class="form-control" id="cus-search" placeholder="ស្វែងរកឈ្មោះ លេខទូរសព្ទ អាសយដ្ឋាន..." value="${esc(state.customers.search)}">
            </div>
          </div>
          ${list.length ? `
          <div class="table-wrap desktop-table">
            <table class="data-table">
              <thead>
                <tr>
                  <th>ឈ្មោះអតិថិជន</th>
                  <th>ទូរសព្ទ / អាសយដ្ឋាន</th>
                  <th class="num">ចំនួនទិញ</th>
                  <th class="num">សរុបចំណាយ</th>
                  <th class="num">នៅជំពាក់</th>
                  <th class="num">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody>
                ${list.map(c => {
                  const st = statsMap[c.id] || { count: 0, spent: 0, debt: 0 };
                  return `
                    <tr>
                      <td><strong>${esc(c.name)}</strong><div style="font-size:11.5px;color:var(--text-muted);">${esc(c.note || '')}</div></td>
                      <td>${esc(c.phone || '—')}<div style="font-size:11.5px;color:var(--text-muted);">${esc(c.address || '')}</div></td>
                      <td class="num">${st.count} ដង</td>
                      <td class="num"><strong>${D.formatUSD(st.spent)}</strong></td>
                      <td class="num">${st.debt > 0.01 ? `<span class="badge badge-red">${D.formatUSD(st.debt)}</span>` : '<span class="badge badge-green">$0.00</span>'}</td>
                      <td class="num">
                        <button class="btn btn-outline btn-xs" data-edit-cus="${c.id}">កែ</button>
                        <button class="btn btn-outline-danger btn-xs" data-del-cus="${c.id}">លុប</button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
          <div class="mobile-cards">
            ${list.map(c => {
              const st = statsMap[c.id] || { count: 0, spent: 0, debt: 0 };
              return `
                <div class="record-card">
                  <div class="record-card-top">
                    <div>
                      <div class="record-card-title">${esc(c.name)}</div>
                      <div class="record-card-meta">${esc(c.phone || '—')} • ${esc(c.address || '')}</div>
                    </div>
                    <span class="badge badge-muted">${st.count} ដង</span>
                  </div>
                  <div class="record-card-grid">
                    <div class="record-kv"><span>សរុបចំណាយ</span><strong>${D.formatUSD(st.spent)}</strong></div>
                    <div class="record-kv"><span>នៅជំពាក់</span><strong style="color:${st.debt > 0.01 ? 'var(--red)' : 'var(--green)'};">${D.formatUSD(st.debt)}</strong></div>
                  </div>
                  <div class="record-card-actions">
                    <button class="btn btn-outline btn-xs" data-edit-cus="${c.id}">កែប្រែ</button>
                    <button class="btn btn-outline-danger btn-xs" data-del-cus="${c.id}">លុប</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>` : '<div class="empty-state"><p>មិនទាន់មានអតិថិជនទេ</p></div>'}
        </div>
      </div>
    `;

    el.querySelector('#cus-add-btn').addEventListener('click', () => openCustomerModal(null));
    el.querySelector('#cus-search').addEventListener('input', e => {
      state.customers.search = e.target.value;
      const pos = e.target.selectionStart;
      renderCustomers(el);
      const inp = el.querySelector('#cus-search');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    });
    el.querySelectorAll('[data-edit-cus]').forEach(b => {
      b.addEventListener('click', () => openCustomerModal(state.data.customers.find(c => c.id === b.dataset.editCus)));
    });
    el.querySelectorAll('[data-del-cus]').forEach(b => {
      b.addEventListener('click', () => {
        const c = state.data.customers.find(x => x.id === b.dataset.delCus);
        if (!c || !confirm(`លុបអតិថិជន «${c.name}» មែនទេ?`)) return;
        state.data.customers = state.data.customers.filter(x => x.id !== c.id);
        persist();
        renderCustomers(el);
      });
    });
  }

  function openCustomerModal(cus) {
    const isEdit = !!cus;
    const villages = D.VILLAGES || [];
    const curAddr = (cus?.address || '').trim();
    const isPresetVillage = curAddr !== '' && villages.includes(curAddr);
    const isOtherAddr = curAddr !== '' && !isPresetVillage;

    openModal({
      title: isEdit ? 'កែប្រែព័ត៌មានអតិថិជន' : 'បន្ថែមអតិថិជនថ្មី',
      size: 'modal-sm',
      bodyHtml: `
        <div class="section-gap" style="gap:12px;">
          <div class="form-group"><label class="form-label">ឈ្មោះអតិថិជន *</label><input type="text" class="form-control" id="cu-name" value="${esc(cus?.name || '')}"></div>
          <div class="form-group"><label class="form-label">លេខទូរសព្ទ</label><input type="text" class="form-control" id="cu-phone" value="${esc(cus?.phone || '')}"></div>
          <div class="form-group">
            <label class="form-label">អាសយដ្ឋាន</label>
            <select class="form-control" id="cu-addr-select">
              <option value="">— ជ្រើសរើសភូមិ / តំបន់ —</option>
              ${villages.map(v => `<option value="${esc(v)}" ${isPresetVillage && curAddr === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}
              <option value="__other__" ${isOtherAddr ? 'selected' : ''}>ផ្សេងៗ</option>
            </select>
            <input type="text" class="form-control" id="cu-addr-other" placeholder="សូមបញ្ចូលអាសយដ្ឋានផ្សេងៗ..." value="${isOtherAddr ? esc(curAddr) : ''}" style="margin-top:6px;" ${isOtherAddr ? '' : 'hidden'}>
          </div>
          <div class="form-group"><label class="form-label">ចំណាំ</label><input type="text" class="form-control" id="cu-note" value="${esc(cus?.note || '')}"></div>
        </div>
      `,
      footerHtml: `<button class="btn btn-outline" id="cu-cancel">បោះបង់</button><button class="btn btn-gold" id="cu-save">រក្សាទុក</button>`
    });

    const addrSelect = document.getElementById('cu-addr-select');
    const addrOther = document.getElementById('cu-addr-other');
    addrSelect.addEventListener('change', () => {
      const showOther = addrSelect.value === '__other__';
      addrOther.hidden = !showOther;
      if (showOther) addrOther.focus();
    });

    document.getElementById('cu-cancel').addEventListener('click', closeModal);
    document.getElementById('cu-save').addEventListener('click', () => {
      const name = document.getElementById('cu-name').value.trim();
      if (!name) { toast('សូមបញ្ចូលឈ្មោះអតិថិជន', 'warning'); return; }
      const address = addrSelect.value === '__other__'
        ? addrOther.value.trim()
        : addrSelect.value;
      const payload = {
        id: cus ? cus.id : D.uid('cus'),
        name,
        phone: document.getElementById('cu-phone').value.trim(),
        address,
        note: document.getElementById('cu-note').value.trim()
      };
      if (isEdit) {
        const idx = state.data.customers.findIndex(x => x.id === cus.id);
        if (idx >= 0) state.data.customers[idx] = payload;
      } else {
        state.data.customers.unshift(payload);
      }
      persist();
      closeModal();
      toast('បានរក្សាទុកអតិថិជន', 'success');
      renderCustomers(document.getElementById('view-container'));
    });
  }

  // ============================================================================
  // View 7: Settings, Price Board & Data Backup
  // ============================================================================

  function renderSettings(el) {
    const s = state.data.settings;
    el.innerHTML = `
      <div class="settings-grid">
        <!-- Gold & Platinum Rates -->
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">តារាងតម្លៃមាស &amp; ប្លាកទីនប្រចាំថ្ងៃ</h3>
              <p class="card-subtitle">កំណត់តម្លៃលក់ចេញ និងទិញចូល (USD)</p>
            </div>
          </div>
          <div class="card-body section-gap" style="gap:12px;">
            ${state.data.metals.map((m, idx) => `
              <div style="border:1px solid var(--border);border-radius:12px;padding:12px;background:var(--surface-alt);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;flex-wrap:wrap;">
                  <strong>${esc(m.name)}</strong>
                  <select class="form-control" style="width:auto;min-height:32px;padding:3px 8px;font-size:12px;" data-rate-unit="${idx}">
                    <option value="chi" ${m.priceUnit === 'chi' ? 'selected' : ''}>គិតក្នុង 1 ជី (3.75g)</option>
                    <option value="tael" ${m.priceUnit === 'tael' ? 'selected' : ''}>គិតក្នុង 1 តម្លឹង (37.5g)</option>
                    <option value="gram" ${m.priceUnit === 'gram' ? 'selected' : ''}>គិតក្នុង 1 ក្រាម (1g)</option>
                  </select>
                </div>
                <div class="form-grid-2">
                  <div class="form-group">
                    <label class="form-label">តម្លៃលក់ចេញ ($)</label>
                    <input type="number" step="0.01" class="form-control" data-sell-rate="${idx}" value="${m.sellRate}">
                  </div>
                  <div class="form-group">
                    <label class="form-label">តម្លៃទិញចូល ($)</label>
                    <input type="number" step="0.01" class="form-control" data-buy-rate="${idx}" value="${m.buyRate}">
                  </div>
                </div>
              </div>
            `).join('')}
            <div class="form-group">
              <label class="form-label">អត្រាប្តូរប្រាក់ (1 USD = ? រៀល)</label>
              <input type="number" step="10" class="form-control" id="set-exrate" value="${s.exchangeRate}">
            </div>
            <button class="btn btn-gold btn-block" id="btn-save-rates">រក្សាទុកអត្រាតម្លៃ</button>
          </div>
        </div>

        <!-- Shop Info -->
        <div class="card">
          <div class="card-header"><h3 class="card-title">ព័ត៌មានហាង &amp; វិក្កយបត្រ</h3></div>
          <div class="card-body section-gap" style="gap:12px;">
            <div class="logo-uploader">
              <div class="logo-preview"><img id="set-logo-preview" src="${esc(s.logoDataUrl || './icon.svg')}" alt="Logo"></div>
              <div style="display:flex;flex-direction:column;gap:6px;">
                <label class="btn btn-outline btn-sm" style="cursor:pointer;">
                  ប្តូររូបសញ្ញាហាង (Logo)
                  <input type="file" id="set-logo-file" accept="image/*" hidden>
                </label>
                <span class="form-hint">បង្ហាញលើវិក្កយបត្រ A4/A5 និងរបាយការណ៍</span>
              </div>
            </div>
            <div class="form-group"><label class="form-label">ឈ្មោះហាង</label><input type="text" class="form-control" id="set-name" value="${esc(s.shopName)}"></div>
            <div class="form-group"><label class="form-label">ពាក្យស្លោក</label><input type="text" class="form-control" id="set-tag" value="${esc(s.shopTagline)}"></div>
            <div class="form-grid-2">
              <div class="form-group"><label class="form-label">លេខទូរសព្ទ</label><input type="text" class="form-control" id="set-phone" value="${esc(s.phone)}"></div>
              <div class="form-group"><label class="form-label">បុព្វបទលេខវិក្កយបត្រ</label><input type="text" class="form-control" id="set-prefix" value="${esc(s.invoicePrefix)}"></div>
            </div>
            <div class="form-group"><label class="form-label">អាសយដ្ឋាន</label><input type="text" class="form-control" id="set-addr" value="${esc(s.address)}"></div>
            <div class="form-group"><label class="form-label">ព័ត៌មានធនាគារ / AC</label><input type="text" class="form-control" id="set-bank" value="${esc(s.bankNote)}"></div>
            <div class="form-group"><label class="form-label">សារបញ្ជាក់ក្រោមវិក្កយបត្រ</label><textarea class="form-control" id="set-footer">${esc(s.receiptFooter)}</textarea></div>
            <div class="form-grid-2">
              <div class="form-group"><label class="form-label">កម្រិតព្រមានស្តុកទាប</label><input type="number" min="0" class="form-control" id="set-lowstock" value="${s.lowStockThreshold}"></div>
              <div class="form-group">
                <label class="form-label">ទម្រង់បោះពុម្ពលំនាំដើម</label>
                <select class="form-control" id="set-print-fmt">
                  <option value="a4" ${s.defaultPrintFormat === 'a4' ? 'selected' : ''}>ក្រដាស A4</option>
                  <option value="a5" ${s.defaultPrintFormat === 'a5' ? 'selected' : ''}>ក្រដាស A5</option>
                  <option value="80mm" ${s.defaultPrintFormat === '80mm' ? 'selected' : ''}>បង្កាន់ដៃ 80mm</option>
                </select>
              </div>
            </div>
            <button class="btn btn-gold btn-block" id="btn-save-shop">រក្សាទុកព័ត៌មានហាង</button>
          </div>
        </div>

        <!-- Backup & Restore -->
        <div class="card">
          <div class="card-header"><h3 class="card-title">បម្រុងទុក និងផ្ទេរទិន្នន័យ (PC ↔ ទូរសព្ទ)</h3></div>
          <div class="card-body section-gap" style="gap:10px;">
            <p style="margin:0;font-size:13px;color:var(--text-secondary);">ទិន្នន័យទាំងអស់ត្រូវបានរក្សាទុកដោយស្វ័យប្រវត្តិនៅក្នុងឧបករណ៍នេះ។ សូមទាញយកឯកសារបម្រុងទុក (JSON) ជាប្រចាំ ដើម្បីរក្សាសុវត្ថិភាព ឬផ្ទេរទៅកុំព្យូទ័រ/ទូរសព្ទផ្សេង។</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-dark" id="btn-export-json">${ICONS.download}<span>ទាញយក Backup (JSON)</span></button>
              <button class="btn btn-outline" id="btn-import-json">នាំចូល Backup (Restore)</button>
            </div>
            <hr style="border:none;border-top:1px solid var(--border);width:100%;margin:4px 0;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-outline btn-sm" id="btn-load-demo">ដាក់ទិន្នន័យគំរូឡើងវិញ</button>
              <button class="btn btn-outline-danger btn-sm" id="btn-clear-all">លុបទិន្នន័យទាំងអស់ (ចាប់ផ្តើមប្រើពិត)</button>
            </div>
          </div>
        </div>

        <!-- Security Password -->
        <div class="card">
          <div class="card-header"><h3 class="card-title">សុវត្ថិភាព (ពាក្យសម្ងាត់ចូលប្រព័ន្ធ)</h3></div>
          <div class="card-body section-gap" style="gap:10px;">
            <label style="display:flex;align-items:center;gap:9px;font-size:13.5px;font-weight:600;">
              <input type="checkbox" id="set-pin-en" ${s.pinEnabled ? 'checked' : ''}> បើកដំណើរការផ្ទាំង Login ពេលចូលប្រព័ន្ធ
            </label>
            <div class="form-group">
              <label class="form-label">ពាក្យសម្ងាត់ (យ៉ាងតិច 4 តួអក្សរ)</label>
              <input type="password" maxlength="32" class="form-control" id="set-pin-code" value="${esc(s.pinCode || '')}" placeholder="admin123">
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-outline" id="btn-save-pin">រក្សាទុកពាក្យសម្ងាត់</button>
              ${s.pinEnabled && s.pinCode ? '<button class="btn btn-dark" id="btn-lock-now">ចាកចេញ / ចាក់សោ</button>' : ''}
            </div>
          </div>
        </div>
      </div>
    `;

    el.querySelector('#btn-save-rates').addEventListener('click', () => {
      state.data.metals.forEach((m, idx) => {
        m.priceUnit = el.querySelector(`[data-rate-unit="${idx}"]`).value;
        m.sellRate = Math.max(0, Number(el.querySelector(`[data-sell-rate="${idx}"]`).value) || 0);
        m.buyRate = Math.max(0, Number(el.querySelector(`[data-buy-rate="${idx}"]`).value) || 0);
      });
      state.data.settings.exchangeRate = Math.max(100, Number(el.querySelector('#set-exrate').value) || 4050);
      state.data.settings.ratesUpdatedAt = new Date().toISOString();
      persist();
      updateShellUI();
      toast('បានរក្សាទុកអត្រាតម្លៃមាស-ប្លាកទីន', 'success');
    });

    el.querySelector('#set-logo-file').addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 1024 * 600) {
        toast('សូមជ្រើសរូបភាពទំហំតូចជាង 600KB', 'warning');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        state.data.settings.logoDataUrl = reader.result;
        el.querySelector('#set-logo-preview').src = reader.result;
        persist();
        updateShellUI();
        toast('បានប្តូររូបសញ្ញាហាង', 'success');
      };
      reader.readAsDataURL(file);
    });

    el.querySelector('#btn-save-shop').addEventListener('click', () => {
      const st = state.data.settings;
      st.shopName = el.querySelector('#set-name').value.trim() || st.shopName;
      st.shopTagline = el.querySelector('#set-tag').value.trim();
      st.phone = el.querySelector('#set-phone').value.trim();
      st.invoicePrefix = el.querySelector('#set-prefix').value.trim() || 'SGP';
      st.address = el.querySelector('#set-addr').value.trim();
      st.bankNote = el.querySelector('#set-bank').value.trim();
      st.receiptFooter = el.querySelector('#set-footer').value.trim();
      st.lowStockThreshold = Math.max(0, Number(el.querySelector('#set-lowstock').value) || 0);
      st.defaultPrintFormat = el.querySelector('#set-print-fmt').value;
      persist();
      updateShellUI();
      toast('បានរក្សាទុកព័ត៌មានហាង', 'success');
    });

    el.querySelector('#btn-export-json').addEventListener('click', exportBackupJSON);
    el.querySelector('#btn-import-json').addEventListener('click', () => document.getElementById('restore-file-input').click());
    el.querySelector('#btn-load-demo').addEventListener('click', () => {
      if (!confirm('ដាក់ទិន្នន័យគំរូឡើងវិញមែនទេ? ទិន្នន័យបច្ចុប្បន្ននឹងត្រូវជំនួស។')) return;
      state.data = D.buildSeedData();
      persist();
      updateShellUI();
      toast('បានដាក់ទិន្នន័យគំរូឡើងវិញ', 'success');
      renderSettings(el);
    });
    el.querySelector('#btn-clear-all').addEventListener('click', () => {
      if (!confirm('តើអ្នកពិតជាចង់លុបវិក្កយបត្រ ស្តុក និងអតិថិជនទាំងអស់ដើម្បីចាប់ផ្តើមប្រើពិតមែនទេ? (សូម Backup មុន)')) return;
      state.data = D.createEmptyData(state.data.settings, state.data.metals);
      persist();
      updateShellUI();
      toast('បានសម្អាតទិន្នន័យរួចរាល់ — ត្រៀមសម្រាប់ប្រើប្រាស់ពិត', 'success');
      renderSettings(el);
    });

    el.querySelector('#btn-save-pin').addEventListener('click', () => {
      const enabled = el.querySelector('#set-pin-en').checked;
      const pin = el.querySelector('#set-pin-code').value.trim();
      if (enabled && pin.length < 4) {
        toast('សូមកំណត់ពាក្យសម្ងាត់យ៉ាងតិច 4 តួអក្សរ', 'warning');
        return;
      }
      state.data.settings.pinEnabled = enabled;
      state.data.settings.pinCode = pin;
      persist();
      toast('បានរក្សាទុកពាក្យសម្ងាត់ជោគជ័យ', 'success');
      renderSettings(el);
    });

    el.querySelector('#btn-lock-now')?.addEventListener('click', logoutApp);
  }

  function exportBackupJSON() {
    const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: 'application/json' });
    D.triggerDownload(blob, `SGP-Gold-Backup-${D.todayISO()}.json`);
    toast('បានទាញយកឯកសារបម្រុងទុក JSON', 'success');
  }

  // ============================================================================
  // Weight Converter Calculator Modal
  // ============================================================================

  function openWeightConverterModal() {
    openModal({
      title: 'គណនាទម្ងន់មាស & ប្លាកទីន (កម្ពុជា)',
      size: 'modal-sm',
      bodyHtml: `
        <div class="section-gap" style="gap:12px;">
          <p style="margin:0;font-size:12.5px;color:var(--text-muted);">ស្តង់ដារ: 1 តម្លឹង = 10 ជី = 100 ហ៊ុន = 37.5 ក្រាម</p>
          <div class="form-grid-2">
            <div class="form-group"><label class="form-label">តម្លឹង (Tael)</label><input type="number" step="0.01" min="0" class="form-control" id="cv-tael" value="0"></div>
            <div class="form-group"><label class="form-label">ជី (Chi)</label><input type="number" step="0.01" min="0" class="form-control" id="cv-chi" value="1"></div>
            <div class="form-group"><label class="form-label">ហ៊ុន (Hun)</label><input type="number" step="0.1" min="0" class="form-control" id="cv-hun" value="10"></div>
            <div class="form-group"><label class="form-label">ក្រាម (Gram)</label><input type="number" step="0.01" min="0" class="form-control" id="cv-gram" value="3.75"></div>
          </div>
          <div class="card" style="background:var(--gold-50);border-color:#ecd38e;">
            <div class="card-body" style="padding:12px 14px;display:flex;flex-direction:column;gap:5px;" id="cv-values"></div>
          </div>
        </div>
      `,
      footerHtml: `<button class="btn btn-dark" id="cv-close">បិទ</button>`
    });

    const elT = document.getElementById('cv-tael');
    const elC = document.getElementById('cv-chi');
    const elH = document.getElementById('cv-hun');
    const elG = document.getElementById('cv-gram');
    const box = document.getElementById('cv-values');

    const updateAll = (source, grams) => {
      if (source !== 'tael') elT.value = D.trimZero(D.round4(D.gramsToUnit(grams, 'tael')));
      if (source !== 'chi') elC.value = D.trimZero(D.round4(D.gramsToUnit(grams, 'chi')));
      if (source !== 'hun') elH.value = D.trimZero(D.round4(D.gramsToUnit(grams, 'hun')));
      if (source !== 'gram') elG.value = D.trimZero(D.round4(grams));
      box.innerHTML = `<div style="font-weight:700;font-size:13px;color:var(--gold-700);margin-bottom:3px;">${D.formatWeightKhmer(grams, { withGrams: true })}</div>` +
        state.data.metals.map(m => `
          <div style="display:flex;justify-content:space-between;font-size:12.5px;">
            <span>${esc(m.shortName)} (លក់)</span>
            <strong class="tabular">${D.formatUSD(D.calcMetalPrice(grams, m.sellRate, m.priceUnit))}</strong>
          </div>
        `).join('');
    };
    elT.addEventListener('input', () => updateAll('tael', D.unitToGrams(elT.value, 'tael')));
    elC.addEventListener('input', () => updateAll('chi', D.unitToGrams(elC.value, 'chi')));
    elH.addEventListener('input', () => updateAll('hun', D.unitToGrams(elH.value, 'hun')));
    elG.addEventListener('input', () => updateAll('gram', Number(elG.value) || 0));
    updateAll('chi', 3.75);
    document.getElementById('cv-close').addEventListener('click', closeModal);
  }

  // ============================================================================
  // Printing Engine (A4 Formal Invoice, 80mm Receipt, A4 Formal Report)
  // ============================================================================

  function buildInvoiceA4HTML(tx) {
    const s = state.data.settings;
    const rate = tx.exchangeRate || s.exchangeRate;
    const tt = D.TX_TYPES[tx.type] || D.TX_TYPES.sale;
    const pm = D.PAYMENT_METHODS[tx.paymentMethod] || { label: tx.paymentMethod };

    const saleRows = (tx.items || []).map((it, i) => `
      <tr>
        <td>${i + 1}</td>
        <td><strong>${esc(it.name)}</strong><div style="font-size:10.5px;color:#57534e;">${esc(it.category || '')}</div></td>
        <td>${esc(it.metalName)}</td>
        <td class="num">${it.qty}</td>
        <td class="num">${D.formatWeightKhmer(it.weightGrams)}<div style="font-size:10px;color:#57534e;">${it.weightGrams.toFixed(2)}g</div></td>
        <td class="num">${D.formatUSD(it.unitRate)}/${getRateUnitLabel(it.priceUnit)}</td>
        <td class="num">${D.formatUSD(it.makingFee)}</td>
        <td class="num"><strong>${D.formatUSD(it.total)}</strong></td>
      </tr>
    `).join('');

    const tradeRows = (tx.tradeins || []).map((tr, i) => `
      <tr>
        <td>${i + 1}</td>
        <td><strong>${esc(tr.name)}</strong></td>
        <td>${esc(tr.metalName)}</td>
        <td class="num">1</td>
        <td class="num">${D.formatWeightKhmer(tr.weightGrams)}<div style="font-size:10px;color:#57534e;">${tr.weightGrams.toFixed(2)}g</div></td>
        <td class="num">${D.formatUSD(tr.unitRate)}/${getRateUnitLabel(tr.priceUnit)}</td>
        <td class="num">—</td>
        <td class="num"><strong>${tx.type === 'tradein' ? '-' : ''}${D.formatUSD(tr.total)}</strong></td>
      </tr>
    `).join('');

    return `
      <div class="doc-a4">
        <div class="doc-a4-header">
          <div class="doc-shop-info">
            <img src="${esc(s.logoDataUrl || './icon.svg')}" class="doc-shop-logo" alt="Logo">
            <div>
              <div class="doc-shop-name">${esc(s.shopName)}</div>
              <div class="doc-shop-sub">${esc(s.shopTagline)}</div>
              <div class="doc-shop-sub">${esc(s.address)}</div>
              <div class="doc-shop-sub">ទូរសព្ទ: ${esc(s.phone)}</div>
            </div>
          </div>
          <div class="doc-title-box">
            <h2>វិក្កយបត្រ (${tt.label})</h2>
            <div class="doc-meta"><strong>លេខ:</strong> ${esc(tx.invoiceNo)}</div>
            <div class="doc-meta"><strong>កាលបរិច្ឆេទ:</strong> ${D.formatDateDisplay(tx.date)} ${esc(tx.time || '')}</div>
          </div>
        </div>

        <div class="doc-info-grid">
          <div>
            <div><strong>អតិថិជន:</strong> ${esc(tx.customerName || 'អតិថិជនទូទៅ')}</div>
            <div><strong>ទូរសព្ទ:</strong> ${esc(tx.customerPhone || '—')}</div>
          </div>
          <div>
            <div><strong>វិធីទូទាត់:</strong> ${esc(pm.label)}</div>
            <div><strong>អត្រាប្តូរប្រាក់:</strong> 1$ = ${Number(rate).toLocaleString('en-US')} ៛</div>
          </div>
        </div>

        ${tx.items?.length ? `
          <div style="font-weight:700;font-size:12px;margin-bottom:4px;">បញ្ជីទំនិញ${tx.type === 'tradein' ? 'ថ្មី' : 'លក់ចេញ'}</div>
          <table class="doc-table">
            <thead>
              <tr>
                <th style="width:28px;">ល.រ</th>
                <th>ឈ្មោះទំនិញ</th>
                <th>ប្រភេទ</th>
                <th class="num">ចំនួន</th>
                <th class="num">ទម្ងន់</th>
                <th class="num">តម្លៃឯកតា</th>
                <th class="num">ថ្លៃឈ្នួល</th>
                <th class="num">សរុប</th>
              </tr>
            </thead>
            <tbody>${saleRows}</tbody>
          </table>
        ` : ''}

        ${tx.tradeins?.length ? `
          <div style="font-weight:700;font-size:12px;margin-bottom:4px;">បញ្ជីគ្រឿង${tx.type === 'buyin' ? 'ទិញចូល' : 'ដូរចាស់'}</div>
          <table class="doc-table">
            <thead>
              <tr>
                <th style="width:28px;">ល.រ</th>
                <th>បរិយាយ</th>
                <th>ប្រភេទ</th>
                <th class="num">ចំនួន</th>
                <th class="num">ទម្ងន់</th>
                <th class="num">តម្លៃឯកតា</th>
                <th class="num">ឈ្នួល</th>
                <th class="num">តម្លៃ</th>
              </tr>
            </thead>
            <tbody>${tradeRows}</tbody>
          </table>
        ` : ''}

        <div class="doc-summary-box">
          ${tx.type !== 'buyin' ? `<div class="doc-summary-row"><span>សរុបទំនិញថ្មី</span><span>${D.formatUSD(tx.salesSubtotal)}</span></div>` : ''}
          ${tx.discount > 0 ? `<div class="doc-summary-row"><span>បញ្ចុះតម្លៃ</span><span>-${D.formatUSD(tx.discount)}</span></div>` : ''}
          ${tx.tradeinTotal > 0 ? `<div class="doc-summary-row"><span>${tx.type === 'buyin' ? 'សរុបទិញចូល' : 'កាត់តម្លៃគ្រឿងចាស់'}</span><span>${tx.type === 'tradein' ? '-' : ''}${D.formatUSD(tx.tradeinTotal)}</span></div>` : ''}
          <div class="doc-summary-row grand"><span>សរុបត្រូវទូទាត់</span><span>${D.formatUSD(tx.netTotal)}</span></div>
          <div class="doc-summary-row" style="color:#734f04;font-weight:600;"><span>គិតជាប្រាក់រៀល</span><span>${D.formatKHR(tx.netTotal, rate)}</span></div>
          <div class="doc-summary-row"><span>បានទូទាត់</span><span>${D.formatUSD(tx.paidAmount)}</span></div>
          ${tx.balanceDue > 0.01 ? `<div class="doc-summary-row" style="color:#be123c;font-weight:700;"><span>នៅជំពាក់</span><span>${D.formatUSD(tx.balanceDue)}</span></div>` : ''}
        </div>

        ${tx.note ? `<div style="margin-top:8px;font-size:11.5px;"><strong>ចំណាំ:</strong> ${esc(tx.note)}</div>` : ''}
        ${s.bankNote ? `<div style="margin-top:4px;font-size:11.5px;"><strong>ធនាគារ / ទូទាត់:</strong> ${esc(s.bankNote)}</div>` : ''}

        <div class="doc-note">${esc(s.receiptFooter)}</div>

        <div class="doc-signatures two-col">
          <div>
            <strong>ហត្ថលេខាអ្នកលក់</strong>
            <div class="doc-sig-line">ឈ្មោះ និងកាលបរិច្ឆេទ</div>
          </div>
          <div>
            <strong>ហត្ថលេខាអ្នកទិញ</strong>
            <div class="doc-sig-line">${esc(tx.customerName || 'អតិថិជនទូទៅ')}</div>
          </div>
        </div>
      </div>
    `;
  }

  function buildReceipt80mmHTML(tx) {
    const s = state.data.settings;
    const rate = tx.exchangeRate || s.exchangeRate;
    const tt = D.TX_TYPES[tx.type] || D.TX_TYPES.sale;
    const pm = D.PAYMENT_METHODS[tx.paymentMethod] || { label: tx.paymentMethod };

    return `
      <div class="doc-receipt">
        <div class="rcpt-center">
          <div class="rcpt-shop">${esc(s.shopName)}</div>
          <div>${esc(s.address)}</div>
          <div>Tel: ${esc(s.phone)}</div>
        </div>
        <hr class="rcpt-divider">
        <div class="rcpt-row"><span>វិក្កយបត្រ:</span><strong>${esc(tx.invoiceNo)}</strong></div>
        <div class="rcpt-row"><span>ប្រភេទ:</span><span>${tt.label}</span></div>
        <div class="rcpt-row"><span>ថ្ងៃទី:</span><span>${D.formatDateDisplay(tx.date)} ${esc(tx.time || '')}</span></div>
        <div class="rcpt-row"><span>អតិថិជន:</span><span>${esc(tx.customerName || 'ទូទៅ')}</span></div>
        <hr class="rcpt-divider">
        ${(tx.items || []).map(it => `
          <div class="rcpt-item">
            <div class="rcpt-item-name">${esc(it.name)}</div>
            <div class="rcpt-row">
              <span>${it.qty}x ${esc(it.metalName)} ${D.formatWeightKhmer(it.weightGrams)}</span>
              <strong>${D.formatUSD(it.total)}</strong>
            </div>
            <div style="font-size:10px;color:#333;">@${D.formatUSD(it.unitRate)}/${getRateUnitLabel(it.priceUnit)} • ឈ្នួល ${D.formatUSD(it.makingFee)}</div>
          </div>
        `).join('')}
        ${(tx.tradeins || []).map(tr => `
          <div class="rcpt-item">
            <div class="rcpt-item-name">[${tx.type === 'buyin' ? 'ទិញចូល' : 'ដូរចាស់'}] ${esc(tr.name)}</div>
            <div class="rcpt-row">
              <span>${esc(tr.metalName)} ${D.formatWeightKhmer(tr.weightGrams)}</span>
              <strong>${tx.type === 'tradein' ? '-' : ''}${D.formatUSD(tr.total)}</strong>
            </div>
          </div>
        `).join('')}
        <hr class="rcpt-divider">
        ${tx.discount > 0 ? `<div class="rcpt-row"><span>បញ្ចុះតម្លៃ</span><span>-${D.formatUSD(tx.discount)}</span></div>` : ''}
        <div class="rcpt-row rcpt-grand"><span>សរុប (USD)</span><span>${D.formatUSD(tx.netTotal)}</span></div>
        <div class="rcpt-row"><span>សរុប (KHR)</span><strong>${D.formatKHR(tx.netTotal, rate)}</strong></div>
        <div class="rcpt-row"><span>វិធីបង់</span><span>${esc(pm.label)}</span></div>
        <div class="rcpt-row"><span>បានបង់</span><span>${D.formatUSD(tx.paidAmount)}</span></div>
        ${tx.balanceDue > 0.01 ? `<div class="rcpt-row"><strong>នៅជំពាក់</strong><strong>${D.formatUSD(tx.balanceDue)}</strong></div>` : ''}
        ${s.bankNote ? `<hr class="rcpt-divider"><div class="rcpt-center" style="font-size:10.5px;">${esc(s.bankNote)}</div>` : ''}
        <hr class="rcpt-divider">
        <div class="rcpt-footer">${esc(s.receiptFooter)}</div>
      </div>
    `;
  }

  function buildReportA4HTML(range, txs, metrics) {
    const s = state.data.settings;
    const rate = s.exchangeRate;

    return `
      <div class="doc-a4">
        <div class="doc-a4-header">
          <div class="doc-shop-info">
            <img src="${esc(s.logoDataUrl || './icon.svg')}" class="doc-shop-logo" alt="Logo">
            <div>
              <div class="doc-shop-name">${esc(s.shopName)}</div>
              <div class="doc-shop-sub">${esc(s.address)}</div>
              <div class="doc-shop-sub">ទូរសព្ទ: ${esc(s.phone)}</div>
            </div>
          </div>
          <div class="doc-title-box">
            <h2>${esc(range.typeLabel)}</h2>
            <div class="doc-meta"><strong>គ្រា:</strong> ${esc(range.label)}</div>
            <div class="doc-meta"><strong>ថ្ងៃបោះពុម្ព:</strong> ${D.formatDateDisplay(D.todayISO())}</div>
          </div>
        </div>

        <div class="doc-kpi-strip">
          <div class="doc-kpi-box"><span>ចំណូលលក់សរុប</span><strong>${D.formatUSD(metrics.salesRevenue)}</strong><span style="font-size:10px;">${D.formatKHR(metrics.salesRevenue, rate)}</span></div>
          <div class="doc-kpi-box"><span>ទិញចូល / ដូរចាស់</span><strong>${D.formatUSD(metrics.buyinTotal)}</strong><span style="font-size:10px;">សុទ្ធ ${D.formatUSD(metrics.netCashFlow, true)}</span></div>
          <div class="doc-kpi-box"><span>ប្រាក់ចំណេញប៉ាន់ស្មាន</span><strong>${D.formatUSD(metrics.estimatedProfit)}</strong><span style="font-size:10px;">ឈ្នួល ${D.formatUSD(metrics.makingFees)}</span></div>
          <div class="doc-kpi-box"><span>ទម្ងន់លក់ចេញ</span><strong style="font-size:12px;">មាស ${D.formatChi(metrics.goldGramsSold)}</strong><span style="font-size:10px;">ប្លាកទីន ${D.formatChi(metrics.platGramsSold)}</span></div>
        </div>

        <div style="font-weight:700;font-size:12px;margin-bottom:4px;">១. សង្ខេបតាមប្រភេទមាស និងប្លាកទីន</div>
        <table class="doc-table">
          <thead>
            <tr>
              <th>ប្រភេទ</th>
              <th class="num">ចំនួនលក់</th>
              <th class="num">ទម្ងន់លក់</th>
              <th class="num">ចំណូលលក់</th>
              <th class="num">ទម្ងន់ទិញចូល</th>
              <th class="num">ចំណាយទិញចូល</th>
              <th class="num">ចំណេញ</th>
            </tr>
          </thead>
          <tbody>
            ${metrics.byMetal.map(b => `
              <tr>
                <td>${esc(b.metal.name)}</td>
                <td class="num">${b.saleQty}</td>
                <td class="num">${D.formatWeightKhmer(b.saleGrams)}</td>
                <td class="num">${D.formatUSD(b.saleAmount)}</td>
                <td class="num">${D.formatWeightKhmer(b.buyinGrams)}</td>
                <td class="num">${D.formatUSD(b.buyinAmount)}</td>
                <td class="num">${D.formatUSD(b.profit)}</td>
              </tr>
            `).join('')}
          </tbody>
          <tfoot>
            <tr>
              <td>សរុប</td>
              <td class="num">${metrics.saleCount + metrics.tradeinCount}</td>
              <td class="num">${D.formatChi(metrics.goldGramsSold + metrics.platGramsSold)}</td>
              <td class="num">${D.formatUSD(metrics.salesRevenue)}</td>
              <td class="num">${D.formatChi(metrics.goldGramsBuyin + metrics.platGramsBuyin)}</td>
              <td class="num">${D.formatUSD(metrics.buyinTotal)}</td>
              <td class="num">${D.formatUSD(metrics.estimatedProfit)}</td>
            </tr>
          </tfoot>
        </table>

        <div style="font-weight:700;font-size:12px;margin:10px 0 4px;">២. បញ្ជីវិក្កយបត្រលម្អិត (${txs.length} វិក្កយបត្រ)</div>
        <table class="doc-table">
          <thead>
            <tr>
              <th style="width:26px;">ល.រ</th>
              <th>វិក្កយបត្រ</th>
              <th>ថ្ងៃទី</th>
              <th>ប្រភេទ</th>
              <th>អតិថិជន</th>
              <th class="num">ទម្ងន់</th>
              <th class="num">ទឹកប្រាក់</th>
              <th>វិធីបង់</th>
            </tr>
          </thead>
          <tbody>
            ${txs.length ? txs.map((t, idx) => {
              const w = (t.items || []).reduce((sm, i) => sm + i.weightGrams, 0) + (t.type === 'buyin' ? (t.tradeins || []).reduce((sm, i) => sm + i.weightGrams, 0) : 0);
              return `
                <tr>
                  <td>${idx + 1}</td>
                  <td>${esc(t.invoiceNo)}</td>
                  <td>${D.formatDateDisplay(t.date)}</td>
                  <td>${D.TX_TYPES[t.type]?.label || t.type}</td>
                  <td>${esc(t.customerName || 'ទូទៅ')}</td>
                  <td class="num">${D.formatWeightKhmer(w)}</td>
                  <td class="num">${D.formatUSD(t.netTotal)}</td>
                  <td>${D.PAYMENT_METHODS[t.paymentMethod]?.label || t.paymentMethod}</td>
                </tr>
              `;
            }).join('') : '<tr><td colspan="8" style="text-align:center;">មិនមានប្រតិបត្តិការក្នុងគ្រានេះទេ</td></tr>'}
          </tbody>
        </table>

        <div class="doc-signatures">
          <div>
            <strong>អ្នករៀបចំរបាយការណ៍</strong>
            <div class="doc-sig-line">ហត្ថលេខា និងឈ្មោះ</div>
          </div>
          <div>
            <strong>អ្នកត្រួតពិនិត្យ</strong>
            <div class="doc-sig-line">ហត្ថលេខា និងឈ្មោះ</div>
          </div>
          <div>
            <strong>ម្ចាស់ហាង</strong>
            <div class="doc-sig-line">ហត្ថលេខា និងត្រា</div>
          </div>
        </div>
      </div>
    `;
  }

  function triggerPrint(html, format) {
    const mode = format === true ? '80mm' : (format === false || !format ? 'a4' : format);
    const root = document.getElementById('print-root');
    root.innerHTML = html;

    let pageStyle = document.getElementById('dynamic-print-page-style');
    if (!pageStyle) {
      pageStyle = document.createElement('style');
      pageStyle.id = 'dynamic-print-page-style';
      document.head.appendChild(pageStyle);
    }
    if (mode === 'a5') {
      pageStyle.textContent = '@media print { @page { size: A5 portrait; margin: 7mm; } }';
    } else if (mode === '80mm') {
      pageStyle.textContent = '@media print { @page { size: 80mm auto; margin: 4mm; } }';
    } else {
      pageStyle.textContent = '@media print { @page { size: A4 portrait; margin: 10mm; } }';
    }

    document.body.classList.toggle('print-receipt', mode === '80mm');
    document.body.classList.toggle('print-a5', mode === 'a5');
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.body.classList.remove('print-receipt', 'print-a5');
      }, 300);
    }, 80);
  }

  function openInvoicePrintModal(tx) {
    let format = state.data.settings.defaultPrintFormat || 'a4';
    const paperClassMap = {
      a4: 'preview-paper-a4',
      a5: 'preview-paper-a5',
      '80mm': 'preview-paper-80mm'
    };
    const renderPreview = () => {
      const html = format === '80mm' ? buildReceipt80mmHTML(tx) : buildInvoiceA4HTML(tx);
      const stage = document.getElementById('inv-preview-stage');
      if (stage) {
        stage.innerHTML = `<div class="${paperClassMap[format] || 'preview-paper-a4'}">${html}</div>`;
      }
      document.querySelectorAll('[data-pfmt]').forEach(b => b.classList.toggle('active', b.dataset.pfmt === format));
    };

    openModal({
      title: `មើលមុនបោះពុម្ព — ${tx.invoiceNo}`,
      size: 'modal-lg',
      bodyHtml: `
        <div style="display:flex;justify-content:center;margin-bottom:12px;">
          <div class="segmented">
            <button class="seg-btn ${format === 'a4' ? 'active' : ''}" data-pfmt="a4">វិក្កយបត្រ A4</button>
            <button class="seg-btn ${format === 'a5' ? 'active' : ''}" data-pfmt="a5">វិក្កយបត្រ A5</button>
            <button class="seg-btn ${format === '80mm' ? 'active' : ''}" data-pfmt="80mm">បង្កាន់ដៃ 80mm</button>
          </div>
        </div>
        <div class="preview-stage" id="inv-preview-stage"></div>
      `,
      footerHtml: `
        <button class="btn btn-outline" id="pm-close">បិទ</button>
        <button class="btn btn-gold" id="pm-print">${ICONS.print}<span>បោះពុម្ពឥឡូវ</span></button>
      `
    });
    renderPreview();
    document.querySelectorAll('[data-pfmt]').forEach(b => {
      b.addEventListener('click', () => { format = b.dataset.pfmt; renderPreview(); });
    });
    document.getElementById('pm-close').addEventListener('click', closeModal);
    document.getElementById('pm-print').addEventListener('click', () => {
      const html = format === '80mm' ? buildReceipt80mmHTML(tx) : buildInvoiceA4HTML(tx);
      triggerPrint(html, format);
    });
  }

  function openReportPrintModal(range, txs, metrics) {
    let format = state.data.settings.defaultPrintFormat === 'a5' ? 'a5' : 'a4';
    const html = buildReportA4HTML(range, txs, metrics);
    const renderPreview = () => {
      const stage = document.getElementById('rp-preview-stage');
      if (stage) {
        stage.innerHTML = `<div class="${format === 'a5' ? 'preview-paper-a5' : 'preview-paper-a4'}">${html}</div>`;
      }
      const printBtn = document.getElementById('rp-print');
      if (printBtn) {
        printBtn.innerHTML = `${ICONS.print}<span>បោះពុម្ពរបាយការណ៍ ${format.toUpperCase()}</span>`;
      }
      document.querySelectorAll('[data-rpfmt]').forEach(b => b.classList.toggle('active', b.dataset.rpfmt === format));
    };
    openModal({
      title: `មើលមុនបោះពុម្ព — ${range.typeLabel}`,
      size: 'modal-lg',
      bodyHtml: `
        <div style="display:flex;justify-content:center;margin-bottom:12px;">
          <div class="segmented">
            <button class="seg-btn ${format === 'a4' ? 'active' : ''}" data-rpfmt="a4">ក្រដាស A4</button>
            <button class="seg-btn ${format === 'a5' ? 'active' : ''}" data-rpfmt="a5">ក្រដាស A5</button>
          </div>
        </div>
        <div class="preview-stage" id="rp-preview-stage"></div>
      `,
      footerHtml: `
        <button class="btn btn-outline" id="rp-close">បិទ</button>
        <button class="btn btn-gold" id="rp-print">${ICONS.print}<span>បោះពុម្ពរបាយការណ៍ ${format.toUpperCase()}</span></button>
      `
    });
    renderPreview();
    document.querySelectorAll('[data-rpfmt]').forEach(b => {
      b.addEventListener('click', () => { format = b.dataset.rpfmt; renderPreview(); });
    });
    document.getElementById('rp-close').addEventListener('click', closeModal);
    document.getElementById('rp-print').addEventListener('click', () => triggerPrint(html, format));
  }

  // ============================================================================
  // Full Screen Daily Market Price Board (តារាងហាងឆេងប្រចាំថ្ងៃ)
  // ============================================================================

  let priceBoardTimer = null;

  function formatUnitDetail(unit) {
    if (unit === 'tael') return '1 តម្លឹង (37.5g)';
    if (unit === 'gram') return '1 ក្រាម (1g)';
    return '1 ជី (3.75g)';
  }

  function updatePriceBoardClock() {
    const now = new Date();
    const dateEl = document.getElementById('pb-live-date');
    const timeEl = document.getElementById('pb-live-time');
    if (dateEl) dateEl.textContent = D.formatDateKhmer(D.toLocalISODate(now));
    if (timeEl) {
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const ss = String(now.getSeconds()).padStart(2, '0');
      timeEl.textContent = `${hh}:${mm}:${ss}`;
    }
  }

  function openPriceBoard() {
    const overlay = document.getElementById('priceboard-overlay');
    if (!overlay) return;
    const s = state.data.settings;
    const logoSrc = s.logoDataUrl || './icon.svg';
    const rate = Number(s.exchangeRate) || 4050;
    const unitHint = `អត្រាប្តូរប្រាក់ 1 USD = ${rate.toLocaleString('en-US')} ៛`;

    const rowsHtml = state.data.metals.map(m => {
      const isGold = m.group === 'gold';
      return `
        <div class="pb-row ${isGold ? 'pb-row-gold' : 'pb-row-plat'}">
          <div class="pb-cell pb-col-name">
            <span class="pb-metal-dot" style="background:${esc(m.color)}"></span>
            <div class="pb-metal-text">
              <div class="pb-metal-name">${esc(m.name)}</div>
              <div class="pb-metal-sub">${isGold ? 'មាសស្តង់ដារ' : 'ប្លាកទីនស្តង់ដារ'}</div>
            </div>
          </div>
          <div class="pb-cell pb-col-unit">
            <span class="pb-unit-pill">${formatUnitDetail(m.priceUnit)}</span>
          </div>
          <div class="pb-cell pb-col-price pb-price-sell">
            <div class="pb-usd">${D.formatUSD(m.sellRate)}</div>
            <div class="pb-khr">${D.formatKHR(m.sellRate, rate)}</div>
          </div>
          <div class="pb-cell pb-col-price pb-price-buy">
            <div class="pb-usd">${D.formatUSD(m.buyRate)}</div>
            <div class="pb-khr">${D.formatKHR(m.buyRate, rate)}</div>
          </div>
        </div>
      `;
    }).join('');

    overlay.innerHTML = `
      <header class="pb-header">
        <div class="pb-brand">
          <img src="${esc(logoSrc)}" alt="Logo" class="pb-logo">
          <div class="pb-brand-text">
            <h1 class="pb-shop-name">${esc(s.shopName)}</h1>
            <p class="pb-tagline">${esc(s.shopTagline || '')}</p>
          </div>
        </div>
        <div class="pb-clock-box">
          <div class="pb-live-time" id="pb-live-time">--:--:--</div>
          <div class="pb-live-date" id="pb-live-date">—</div>
        </div>
        <div class="pb-actions">
          <button class="pb-btn pb-btn-gold" id="pb-fullscreen-btn" title="បើកពេញអេក្រង់">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
            <span id="pb-fs-label">ពេញអេក្រង់</span>
          </button>
          <button class="pb-btn pb-btn-close" id="pb-close-btn" title="ត្រឡប់ក្រោយ">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            <span>បិទ</span>
          </button>
        </div>
      </header>

      <main class="pb-main">
        <div class="pb-banner">
          <div class="pb-banner-title">តារាងហាងឆេងមាស &amp; ប្លាកទីនប្រចាំថ្ងៃ</div>
          <div class="pb-exchange-pill">${esc(unitHint)}</div>
        </div>

        <div class="pb-board">
          <div class="pb-row pb-row-head">
            <div class="pb-cell pb-col-name">ប្រភេទមាស / ប្លាកទីន</div>
            <div class="pb-cell pb-col-unit">ឯកតាគិត</div>
            <div class="pb-cell pb-col-price">តម្លៃលក់ចេញ</div>
            <div class="pb-cell pb-col-price">តម្លៃទិញចូល</div>
          </div>
          ${rowsHtml}
        </div>

        <div class="pb-contact-bar">
          <div class="pb-contact-item"><strong>ទូរសព្ទ៖</strong> ${esc(s.phone || '—')}</div>
          <div class="pb-contact-item"><strong>អាសយដ្ឋាន៖</strong> ${esc(s.address || '—')}</div>
        </div>
      </main>

      <footer class="pb-ticker">
        <div class="pb-ticker-text">
          សូមស្វាគមន៌ដែលអញ្ជើញមកដល់ ហាងមាស ${esc(s.shopName)} &nbsp;✦&nbsp; ${esc(s.shopTagline || '')} &nbsp;✦&nbsp; ទូរសព្ទ៖ ${esc(s.phone || '')} &nbsp;✦&nbsp; ធានាគុណភាពទឹកមាស និងប្លាកទីនពិត 100%
        </div>
      </footer>
    `;

    overlay.hidden = false;
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('priceboard-open');

    updatePriceBoardClock();
    if (priceBoardTimer) clearInterval(priceBoardTimer);
    priceBoardTimer = setInterval(updatePriceBoardClock, 1000);

    document.getElementById('pb-close-btn').addEventListener('click', closePriceBoard);
    document.getElementById('pb-fullscreen-btn').addEventListener('click', togglePriceBoardFullscreen);
    syncFullscreenLabel();
    clearIdleTimer();
  }

  function closePriceBoard() {
    const overlay = document.getElementById('priceboard-overlay');
    if (!overlay || overlay.hidden) return;
    if (document.fullscreenElement === overlay && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    overlay.hidden = true;
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = '';
    document.body.classList.remove('priceboard-open');
    if (priceBoardTimer) {
      clearInterval(priceBoardTimer);
      priceBoardTimer = null;
    }
    resetIdleTimer();
  }

  function togglePriceBoardFullscreen() {
    const overlay = document.getElementById('priceboard-overlay');
    if (!overlay) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else if (overlay.requestFullscreen) {
      overlay.requestFullscreen().catch(() => {
        toast('កម្មវិធីរុករកនេះមិនគាំទ្រ Full Screen ស្វ័យប្រវត្តិទេ (សូមចុច F11)', 'warning');
      });
    } else if (overlay.webkitRequestFullscreen) {
      overlay.webkitRequestFullscreen();
    } else {
      toast('សូមចុច F11 ដើម្បីបើកពេញអេក្រង់', 'info');
    }
  }

  function syncFullscreenLabel() {
    const lbl = document.getElementById('pb-fs-label');
    if (lbl) {
      lbl.textContent = document.fullscreenElement ? 'ចេញពេញអេក្រង់' : 'ពេញអេក្រង់';
    }
  }

  const IDLE_TIMEOUT_MS = 60 * 1000; // 1 minute inactivity auto logout
  let idleLogoutTimer = null;

  function clearIdleTimer() {
    if (idleLogoutTimer) {
      clearTimeout(idleLogoutTimer);
      idleLogoutTimer = null;
    }
  }

  function isPriceBoardOpen() {
    const pb = document.getElementById('priceboard-overlay');
    return !!(pb && !pb.hidden);
  }

  function resetIdleTimer() {
    clearIdleTimer();
    if (!state.unlocked) return;
    if (!(state.data.settings.pinEnabled && state.data.settings.pinCode)) return;
    // Do not auto-logout while the Full Screen Price Board TV display is open
    if (isPriceBoardOpen()) return;
    idleLogoutTimer = setTimeout(() => {
      logoutApp(true);
    }, IDLE_TIMEOUT_MS);
  }

  function logoutApp(isAuto) {
    clearIdleTimer();
    state.unlocked = false;
    sessionStorage.removeItem(SESSION_KEY);
    closeDrawer();
    closeModal();
    closePriceBoard();
    const lockOverlay = document.getElementById('lock-overlay');
    const pinInput = document.getElementById('lock-pin-input');
    const lockError = document.getElementById('lock-error');
    const eyeIcon = document.getElementById('lock-eye-icon');
    if (lockOverlay) lockOverlay.hidden = false;
    if (lockError) lockError.textContent = '';
    if (pinInput) {
      pinInput.value = '';
      pinInput.type = 'password';
      setTimeout(() => pinInput.focus(), 120);
    }
    if (eyeIcon) {
      eyeIcon.innerHTML = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>';
    }
    if (isAuto !== true) {
      toast('បានចាកចេញពីប្រព័ន្ធ', 'info');
    }
  }

  // ============================================================================
  // App Initialization & Global Event Bindings
  // ============================================================================

  function init() {
    // Sidebar & Bottom Nav click handlers
    document.querySelectorAll('#sidebar-nav .nav-item[data-view], #bottom-nav .bottom-tab').forEach(btn => {
      btn.addEventListener('click', () => navigate(btn.dataset.view));
    });
    const pbNav = document.getElementById('nav-priceboard');
    if (pbNav) pbNav.addEventListener('click', openPriceBoard);
    document.addEventListener('fullscreenchange', syncFullscreenLabel);

    // Topbar buttons
    document.getElementById('btn-topbar-new-sale').addEventListener('click', () => navigate('pos'));
    document.getElementById('btn-converter').addEventListener('click', openWeightConverterModal);
    document.getElementById('btn-quick-rates').addEventListener('click', () => navigate('settings'));
    document.getElementById('sidebar-rate-card').addEventListener('click', () => navigate('settings'));

    // Drawer controls
    document.getElementById('btn-open-drawer').addEventListener('click', openDrawer);
    document.getElementById('btn-close-drawer').addEventListener('click', closeDrawer);
    document.getElementById('drawer-backdrop').addEventListener('click', closeDrawer);
    document.getElementById('btn-drawer-backup').addEventListener('click', exportBackupJSON);

    // Modal close
    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('modal-backdrop').addEventListener('click', e => {
      if (e.target.id === 'modal-backdrop') closeModal();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        closeModal();
        closeDrawer();
        const pb = document.getElementById('priceboard-overlay');
        if (pb && !pb.hidden && !document.fullscreenElement) {
          closePriceBoard();
        }
      }
    });

    // JSON Restore handler
    document.getElementById('restore-file-input').addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || !Array.isArray(parsed.transactions)) {
            throw new Error('ទម្រង់ឯកសារមិនត្រឹមត្រូវ');
          }
          state.data = D.normalizeData(parsed);
          persist();
          updateShellUI();
          renderCurrentView();
          toast('បាននាំចូលទិន្នន័យ Backup ជោគជ័យ!', 'success');
        } catch (err) {
          toast('មិនអាចអានឯកសារ JSON បានទេ: ' + err.message, 'error');
        }
        e.target.value = '';
      };
      reader.readAsText(file);
    });

    // Password Login & Logout handlers
    const unlockBtn = document.getElementById('btn-unlock');
    const pinInput = document.getElementById('lock-pin-input');
    const lockOverlay = document.getElementById('lock-overlay');
    const lockCard = document.getElementById('lock-card');
    const lockError = document.getElementById('lock-error');
    const togglePwdBtn = document.getElementById('btn-toggle-lock-pwd');
    const eyeIcon = document.getElementById('lock-eye-icon');

    const EYE_OPEN = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>';
    const EYE_OFF = '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>';

    if (togglePwdBtn && pinInput && eyeIcon) {
      togglePwdBtn.addEventListener('click', () => {
        const isHidden = pinInput.type === 'password';
        pinInput.type = isHidden ? 'text' : 'password';
        eyeIcon.innerHTML = isHidden ? EYE_OFF : EYE_OPEN;
        pinInput.focus();
      });
    }

    const tryUnlock = () => {
      const expected = state.data.settings.pinCode || 'admin123';
      if (pinInput.value === expected) {
        state.unlocked = true;
        sessionStorage.setItem(SESSION_KEY, '1');
        lockOverlay.hidden = true;
        lockError.textContent = '';
        pinInput.value = '';
        pinInput.type = 'password';
        if (eyeIcon) eyeIcon.innerHTML = EYE_OPEN;
        toast('សូមស្វាគមន៍ចូលមកកាន់ប្រព័ន្ធ!', 'success');
        resetIdleTimer();
      } else {
        lockError.textContent = 'ពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ! សូមព្យាយាមម្តងទៀត';
        if (lockCard) {
          lockCard.classList.remove('shake');
          void lockCard.offsetWidth;
          lockCard.classList.add('shake');
        }
        pinInput.value = '';
        pinInput.focus();
      }
    };
    unlockBtn.addEventListener('click', tryUnlock);
    pinInput.addEventListener('keydown', e => { if (e.key === 'Enter') tryUnlock(); });

    const sidebarLogout = document.getElementById('btn-sidebar-logout');
    const drawerLogout = document.getElementById('btn-drawer-logout');
    if (sidebarLogout) sidebarLogout.addEventListener('click', () => logoutApp(false));
    if (drawerLogout) drawerLogout.addEventListener('click', () => logoutApp(false));

    // Track user activity to reset 1-minute auto-logout timer
    ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click'].forEach(evt => {
      document.addEventListener(evt, resetIdleTimer, { passive: true, capture: true });
    });

    if (!state.unlocked) {
      lockOverlay.hidden = false;
      setTimeout(() => pinInput.focus(), 120);
    } else {
      resetIdleTimer();
    }

    // Initial render
    updateShellUI();
    renderCurrentView();

    // Connect Firebase real-time sync so all devices share identical data
    initFirebase();

    // Register Service Worker only on http/https origins (avoids file:// warnings)
    if ('serviceWorker' in navigator && /^https?:$/i.test(location.protocol)) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
