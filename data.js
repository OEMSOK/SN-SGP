/* ============================================================================
   SGP Gold & Platinum — Domain Constants, Khmer Weight Math & Persistence
   ============================================================================ */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'sgp_gold_platinum_v1';

  // Traditional Cambodian Gold & Platinum Weight Standards
  // 1 តម្លឹង (Tael) = 10 ជី (Chi) = 100 ហ៊ុន (Hun) = 37.5 ក្រាម (g)
  const GRAMS_PER_TAEL = 37.5;
  const GRAMS_PER_CHI = 3.75;
  const GRAMS_PER_HUN = 0.375;

  const UNIT_LABELS = {
    chi: 'ជី',
    tael: 'តម្លឹង',
    gram: 'ក្រាម',
    hun: 'ហ៊ុន'
  };

  const CATEGORIES = [
    'ចិញ្ចៀន',
    'ខ្សែក',
    'ខ្សែដៃ',
    'កងដៃ',
    'ក្រវិល',
    'បន្តោង',
    'ដុំមាស',
    'ផ្សេងៗ'
  ];

  const VILLAGES = [
    'ព្រៃម្នាស់',
    'សំឡី',
    'ត្រោក',
    'ត្នោត',
    'ស្វាយ',
    'ខ្សែត្រ',
    'ច្រេស',
    'ចន្ទ្រា',
    'ស្វាយរៀង'
  ];

  const PAYMENT_METHODS = {
    cash: { label: 'សាច់ប្រាក់', color: '#0f766e' },
    aba: { label: 'ABA / KHQR', color: '#1d4ed8' },
    bank: { label: 'ផ្ទេរប្រាក់ធនាគារ', color: '#6d28d9' },
    credit: { label: 'កក់ / ជំពាក់', color: '#b45309' }
  };

  const TX_TYPES = {
    sale: { label: 'លក់ចេញ', badge: 'badge-green' },
    buyin: { label: 'ទិញចូល', badge: 'badge-amber' },
    tradein: { label: 'ដូរចាស់យកថ្មី', badge: 'badge-blue' }
  };

  const KHMER_MONTHS = [
    'មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា',
    'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'
  ];

  const KHMER_MONTHS_SHORT = [
    'មក', 'កុ', 'មី', 'មេ', 'ឧស', 'មិ',
    'កក្', 'សី', 'កញ្', 'តុ', 'វិ', 'ធ្ន'
  ];

  // Default shop settings & metals
  function createDefaultSettings() {
    return {
      shopName: 'សុខ ស៊ីណេត',
      shopTagline: 'ជឿជាក់ ទំនុកចិត្ត តម្លៃស្តង់ដា',
      address: 'ផ្សារព្រៃម្នាស់ ឃុំសំឡី ស្រុកកំពង់រោទិ៍័ ខេត្តស្វាយរៀង',
      phone: '097 500 3990 / 097 611 1120',
      bankNote: 'AC: 0975003990 (អោក ស៊ីណេត)',
      receiptFooter: 'សូមអរគុណដែលបានគាំទ្រហាងយើងខ្ញុំ! សូមរក្សាវិក្កយបត្រនេះទុកសម្រាប់ការប្តូរ ឬលក់ត្រឡប់វិញ។ ទំនិញធានាគុណភាពទឹកមាស និងប្លាកទីនពិត 100%។',
      logoDataUrl: './icon.svg',
      exchangeRate: 4050,
      invoicePrefix: 'SN',
      pinEnabled: true,
      pinCode: 'admin123',
      lowStockThreshold: 2,
      defaultPrintFormat: 'a4',
      ratesUpdatedAt: todayISO() + 'T08:30:00'
    };
  }

  function createDefaultMetals() {
    return [
      {
        id: 'gold24',
        name: 'មាសវៀតណាម (99.99%)',
        shortName: 'មាសវៀតណាម',
        group: 'gold',
        purity: '99.99%',
        priceUnit: 'chi',
        sellRate: 445,
        buyRate: 435,
        color: '#b8860b'
      },
      {
        id: 'gold18',
        name: 'មាសគីឡូ (99.99%)',
        shortName: 'មាសគីឡូ',
        group: 'gold',
        purity: '99.99%',
        priceUnit: 'chi',
        sellRate: 435,
        buyRate: 415,
        color: '#d97706'
      },
      {
        id: 'pt950',
        name: 'ប្លាកទីនទឹក៧ (610)',
        shortName: 'ប្លាកទីនទឹក៧ (610)',
        group: 'platinum',
        purity: '610',
        priceUnit: 'chi',
        sellRate: 295,
        buyRate: 260,
        color: '#475569'
      },
      {
        id: 'pt900',
        name: 'ប្លាកទីនទឹក៧ (600-590)',
        shortName: 'ប្លាកទីនទឹក៧ (600-590)',
        group: 'platinum',
        purity: '600-590',
        priceUnit: 'chi',
        sellRate: 285,
        buyRate: 250,
        color: '#64748b'
      }
    ];
  }

  // ============================================================================
  // Weight Conversion Helpers
  // ============================================================================

  function unitToGrams(value, unit) {
    const v = Number(value) || 0;
    switch (unit) {
      case 'tael': return v * GRAMS_PER_TAEL;
      case 'chi': return v * GRAMS_PER_CHI;
      case 'hun': return v * GRAMS_PER_HUN;
      case 'gram':
      default: return v;
    }
  }

  function gramsToUnit(grams, unit) {
    const g = Number(grams) || 0;
    switch (unit) {
      case 'tael': return g / GRAMS_PER_TAEL;
      case 'chi': return g / GRAMS_PER_CHI;
      case 'hun': return g / GRAMS_PER_HUN;
      case 'gram':
      default: return g;
    }
  }

  function tjhToGrams(tael, chi, hun) {
    return (Number(tael) || 0) * GRAMS_PER_TAEL +
      (Number(chi) || 0) * GRAMS_PER_CHI +
      (Number(hun) || 0) * GRAMS_PER_HUN;
  }

  function gramsToTJH(grams) {
    const totalHun = Math.round(((Number(grams) || 0) / GRAMS_PER_HUN) * 100) / 100;
    const tael = Math.floor((totalHun + 1e-9) / 100);
    const remAfterTael = Math.max(0, totalHun - tael * 100);
    const chi = Math.floor((remAfterTael + 1e-9) / 10);
    const hun = Math.round(Math.max(0, remAfterTael - chi * 10) * 10) / 10;
    return { tael, chi, hun };
  }

  function formatWeightKhmer(grams, options) {
    const g = Number(grams) || 0;
    const opts = options || {};
    if (g <= 0.0001) return '0 ជី';
    const { tael, chi, hun } = gramsToTJH(g);
    const parts = [];
    if (tael > 0) parts.push(`${tael} តម្លឹង`);
    if (chi > 0) parts.push(`${chi} ជី`);
    if (hun > 0) parts.push(`${trimZero(hun)} ហ៊ុន`);
    const kh = parts.length ? parts.join(' ') : `${g.toFixed(2)} g`;
    if (opts.withGrams) return `${kh} (${g.toFixed(2)}g)`;
    return kh;
  }

  function formatChi(grams) {
    return `${trimZero(round2(gramsToUnit(grams, 'chi')))} ជី`;
  }

  function trimZero(n) {
    const num = Number(n) || 0;
    return Number.isInteger(num) ? String(num) : String(round2(num)).replace(/\.?0+$/, '');
  }

  function round2(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function round4(n) {
    return Math.round((Number(n) || 0) * 10000) / 10000;
  }

  function calcMetalPrice(grams, ratePerUnit, priceUnit) {
    return round2(gramsToUnit(grams, priceUnit) * (Number(ratePerUnit) || 0));
  }

  // ============================================================================
  // Formatting & Date Helpers
  // ============================================================================

  function formatUSD(amount, showSign) {
    const n = Number(amount) || 0;
    const abs = Math.abs(n).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    if (n < 0) return `-$${abs}`;
    if (showSign && n > 0) return `+$${abs}`;
    return `$${abs}`;
  }

  function formatKHR(usdAmount, exchangeRate) {
    const rate = Number(exchangeRate) || 4050;
    const khr = Math.round(((Number(usdAmount) || 0) * rate) / 100) * 100;
    return `${khr.toLocaleString('en-US')} ៛`;
  }

  function formatKHRDirect(khrAmount) {
    return `${Math.round(Number(khrAmount) || 0).toLocaleString('en-US')} ៛`;
  }

  function todayISO() {
    const d = new Date();
    return toLocalISODate(d);
  }

  function toLocalISODate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function parseISODate(str) {
    if (!str) return new Date();
    const parts = String(str).slice(0, 10).split('-').map(Number);
    return new Date(parts[0] || 2026, (parts[1] || 1) - 1, parts[2] || 1);
  }

  function formatDateDisplay(isoDate) {
    if (!isoDate) return '—';
    const d = parseISODate(isoDate);
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  }

  function formatDateKhmer(isoDate) {
    if (!isoDate) return '—';
    const d = parseISODate(isoDate);
    return `ថ្ងៃទី${String(d.getDate()).padStart(2, '0')} ខែ${KHMER_MONTHS[d.getMonth()]} ឆ្នាំ${d.getFullYear()}`;
  }

  function formatMonthKhmer(yearMonth) {
    if (!yearMonth) return '—';
    const [y, m] = yearMonth.split('-').map(Number);
    return `ខែ${KHMER_MONTHS[(m || 1) - 1]} ឆ្នាំ${y}`;
  }

  function uid(prefix) {
    return `${prefix || 'id'}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ============================================================================
  // Demo Seed Data (spans current year + previous year for rich reports)
  // ============================================================================

  function buildSeedData() {
    const settings = createDefaultSettings();
    const metals = createDefaultMetals();

    const inventory = [
      { id: 'inv_1', sku: 'G24-RG-001', name: 'ចិញ្ចៀនមាសវៀតណាម ម៉ូតផ្កា', metalId: 'gold24', category: 'ចិញ្ចៀន', weightGrams: 3.75, qty: 8, makingFee: 12, costPerUnit: 332, note: 'ទម្ងន់ 1 ជី' },
      { id: 'inv_2', sku: 'G24-NC-002', name: 'ខ្សែកមាសវៀតណាម ត្បាញ', metalId: 'gold24', category: 'ខ្សែក', weightGrams: 11.25, qty: 4, makingFee: 28, costPerUnit: 332, note: 'ទម្ងន់ 3 ជី' },
      { id: 'inv_3', sku: 'G24-BG-003', name: 'កងដៃមាសវៀតណាម រលោង', metalId: 'gold24', category: 'កងដៃ', weightGrams: 18.75, qty: 2, makingFee: 35, costPerUnit: 333, note: 'ទម្ងន់ 5 ជី' },
      { id: 'inv_4', sku: 'G24-BR-004', name: 'ដុំមាសសុទ្ធ 1 តម្លឹង', metalId: 'gold24', category: 'ដុំមាស', weightGrams: 37.5, qty: 5, makingFee: 15, costPerUnit: 335, note: 'មាសវិនិយោគ 99.99%' },
      { id: 'inv_5', sku: 'G18-NC-005', name: 'ខ្សែកមាសគីឡូ អ៊ីតាលី', metalId: 'gold18', category: 'ខ្សែក', weightGrams: 7.5, qty: 6, makingFee: 32, costPerUnit: 245, note: 'ទម្ងន់ 2 ជី' },
      { id: 'inv_6', sku: 'G18-ER-006', name: 'ក្រវិលមាសគីឡូ ដាំត្បូង', metalId: 'gold18', category: 'ក្រវិល', weightGrams: 2.625, qty: 9, makingFee: 22, costPerUnit: 244, note: 'ទម្ងន់ 7 ហ៊ុន' },
      { id: 'inv_7', sku: 'G18-BL-007', name: 'ខ្សែដៃមាសគីឡូ ម៉ូតគូ', metalId: 'gold18', category: 'ខ្សែដៃ', weightGrams: 5.625, qty: 1, makingFee: 25, costPerUnit: 246, note: 'ស្តុកទាប - 1.5 ជី' },
      { id: 'inv_8', sku: 'G18-PD-008', name: 'បន្តោងមាសគីឡូ អក្សរ', metalId: 'gold18', category: 'បន្តោង', weightGrams: 1.875, qty: 10, makingFee: 15, costPerUnit: 244, note: 'ទម្ងន់ 5 ហ៊ុន' },
      { id: 'inv_9', sku: 'PT95-RG-009', name: 'ចិញ្ចៀនគូស្នេហ៍ ប្លាកទីនទឹក៧ (610)', metalId: 'pt950', category: 'ចិញ្ចៀន', weightGrams: 4.5, qty: 7, makingFee: 35, costPerUnit: 136, note: '1 ជី 2 ហ៊ុន' },
      { id: 'inv_10', sku: 'PT95-NC-010', name: 'ខ្សែកប្លាកទីនទឹក៧ (610)', metalId: 'pt950', category: 'ខ្សែក', weightGrams: 9.375, qty: 4, makingFee: 40, costPerUnit: 136, note: '2 ជី 5 ហ៊ុន' },
      { id: 'inv_11', sku: 'PT90-BL-011', name: 'ខ្សែដៃប្លាកទីនទឹក៧ (600-590)', metalId: 'pt900', category: 'ខ្សែដៃ', weightGrams: 6.0, qty: 5, makingFee: 28, costPerUnit: 122, note: '1 ជី 6 ហ៊ុន' },
      { id: 'inv_12', sku: 'PT90-ER-012', name: 'ក្រវិលប្លាកទីនទឹក៧ (600-590)', metalId: 'pt900', category: 'ក្រវិល', weightGrams: 2.25, qty: 1, makingFee: 20, costPerUnit: 122, note: 'ស្តុកទាប - 6 ហ៊ុន' }
    ];

    const customers = [
      { id: 'cus_1', name: 'លោក សុខ វិបុល', phone: '012 345 678', address: 'ទួលគោក ភ្នំពេញ', note: 'អតិថិជនប្រចាំ' },
      { id: 'cus_2', name: 'អ្នកស្រី ចាន់ សុភាព', phone: '017 223 445', address: 'ចំការមន ភ្នំពេញ', note: 'ចូលចិត្តមាសវៀតណាម' },
      { id: 'cus_3', name: 'កញ្ញា លី ដានី', phone: '096 555 881', address: 'សែនសុខ ភ្នំពេញ', note: 'ទិញប្លាកទីនទឹក៧ (610)' },
      { id: 'cus_4', name: 'លោក ម៉េង ហេង', phone: '011 909 212', address: 'មានជ័យ ភ្នំពេញ', note: 'ទិញដុំមាសវិនិយោគ' },
      { id: 'cus_5', name: 'អ្នកស្រី ហ៊ុន ស្រីពៅ', phone: '077 889 123', address: 'កណ្តាល', note: 'ធ្លាប់ដូរចាស់យកថ្មី' }
    ];

    // Seed deterministic invoices across past 14 months up to today
    const now = new Date();
    const metalMap = {};
    metals.forEach(m => { metalMap[m.id] = m; });
    const payments = ['cash', 'aba', 'aba', 'bank', 'cash', 'credit'];

    const sampleSalesItems = [
      { invId: 'inv_1', name: 'ចិញ្ចៀនមាសវៀតណាម ម៉ូតផ្កា', metalId: 'gold24', category: 'ចិញ្ចៀន', weightGrams: 3.75, makingFee: 12, costPerUnit: 332 },
      { invId: 'inv_2', name: 'ខ្សែកមាសវៀតណាម ត្បាញ', metalId: 'gold24', category: 'ខ្សែក', weightGrams: 11.25, makingFee: 28, costPerUnit: 332 },
      { invId: 'inv_3', name: 'កងដៃមាសវៀតណាម រលោង', metalId: 'gold24', category: 'កងដៃ', weightGrams: 18.75, makingFee: 35, costPerUnit: 333 },
      { invId: 'inv_4', name: 'ដុំមាសសុទ្ធ 1 តម្លឹង', metalId: 'gold24', category: 'ដុំមាស', weightGrams: 37.5, makingFee: 15, costPerUnit: 335 },
      { invId: 'inv_5', name: 'ខ្សែកមាសគីឡូ អ៊ីតាលី', metalId: 'gold18', category: 'ខ្សែក', weightGrams: 7.5, makingFee: 32, costPerUnit: 245 },
      { invId: 'inv_6', name: 'ក្រវិលមាសគីឡូ ដាំត្បូង', metalId: 'gold18', category: 'ក្រវិល', weightGrams: 2.625, makingFee: 22, costPerUnit: 244 },
      { invId: 'inv_7', name: 'ខ្សែដៃមាសគីឡូ ម៉ូតគូ', metalId: 'gold18', category: 'ខ្សែដៃ', weightGrams: 5.625, makingFee: 25, costPerUnit: 246 },
      { invId: 'inv_9', name: 'ចិញ្ចៀនគូស្នេហ៍ ប្លាកទីនទឹក៧ (610)', metalId: 'pt950', category: 'ចិញ្ចៀន', weightGrams: 4.5, makingFee: 35, costPerUnit: 136 },
      { invId: 'inv_10', name: 'ខ្សែកប្លាកទីនទឹក៧ (610)', metalId: 'pt950', category: 'ខ្សែក', weightGrams: 9.375, makingFee: 40, costPerUnit: 136 },
      { invId: 'inv_11', name: 'ខ្សែដៃប្លាកទីនទឹក៧ (600-590)', metalId: 'pt900', category: 'ខ្សែដៃ', weightGrams: 6.0, makingFee: 28, costPerUnit: 122 }
    ];

    const transactions = [];
    let seq = 1;
    // Simple deterministic pseudo-random generator
    let seed = 20261219;
    function rand() {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    }

    function makeSaleItem(tpl, qty, rateFactor) {
      const m = metalMap[tpl.metalId];
      const rate = round2(m.sellRate * rateFactor);
      const costUnit = round2(tpl.costPerUnit * rateFactor);
      const metalAmt = calcMetalPrice(tpl.weightGrams, rate, m.priceUnit);
      const unitTotal = round2(metalAmt + tpl.makingFee);
      const lineTotal = round2(unitTotal * qty);
      const lineCost = round2(calcMetalPrice(tpl.weightGrams, costUnit, m.priceUnit) * qty);
      return {
        inventoryId: tpl.invId,
        name: tpl.name,
        metalId: tpl.metalId,
        metalName: m.shortName,
        metalGroup: m.group,
        category: tpl.category,
        weightGrams: round4(tpl.weightGrams * qty),
        unitWeightGrams: tpl.weightGrams,
        qty,
        priceUnit: m.priceUnit,
        unitRate: rate,
        costPerUnit: costUnit,
        makingFee: round2(tpl.makingFee * qty),
        metalAmount: round2(metalAmt * qty),
        total: lineTotal,
        costTotal: lineCost
      };
    }

    function makeBuyinItem(metalId, weightGrams, label, rateFactor) {
      const m = metalMap[metalId];
      const rate = round2(m.buyRate * rateFactor);
      const total = calcMetalPrice(weightGrams, rate, m.priceUnit);
      return {
        name: label,
        metalId,
        metalName: m.shortName,
        metalGroup: m.group,
        category: 'ផ្សេងៗ',
        weightGrams: round4(weightGrams),
        qty: 1,
        priceUnit: m.priceUnit,
        unitRate: rate,
        total
      };
    }

    function pushTx(dateObj, hour, min, type, cus, items, tradeins, discount, paymentMethod, paidRatio) {
      const dateStr = toLocalISODate(dateObj);
      const timeStr = `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
      const invoiceNo = `${settings.invoicePrefix}-${dateStr.replace(/-/g, '').slice(2)}-${String(seq).padStart(3, '0')}`;
      seq++;

      const salesSubtotal = round2(items.reduce((s, x) => s + x.total, 0));
      const tradeinTotal = round2(tradeins.reduce((s, x) => s + x.total, 0));
      const netTotal = type === 'buyin'
        ? tradeinTotal
        : Math.max(0, round2(salesSubtotal - discount - tradeinTotal));
      const paidAmount = round2(netTotal * paidRatio);
      const balanceDue = Math.max(0, round2(netTotal - paidAmount));

      transactions.push({
        id: `tx_${seq}`,
        invoiceNo,
        type,
        date: dateStr,
        time: timeStr,
        customerId: cus ? cus.id : '',
        customerName: cus ? cus.name : 'អតិថិជនទូទៅ',
        customerPhone: cus ? cus.phone : '',
        items,
        tradeins,
        salesSubtotal,
        tradeinTotal,
        discount: round2(discount),
        netTotal,
        paidAmount,
        balanceDue,
        paymentMethod,
        exchangeRate: settings.exchangeRate,
        status: balanceDue > 0.01 ? 'partial' : 'paid',
        note: type === 'tradein' ? 'ដូរគ្រឿងចាស់យកថ្មី' : ''
      });
    }

    // 1. Previous months of current year (Jan .. currentMonth - 1)
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();
    const curDay = now.getDate();

    for (let mIdx = 0; mIdx < curMonth; mIdx++) {
      const count = 4 + Math.floor(rand() * 3);
      const rateFactor = 0.91 + (mIdx / Math.max(1, curMonth)) * 0.09;
      for (let i = 0; i < count; i++) {
        const day = 2 + Math.floor(rand() * 25);
        const d = new Date(curYear, mIdx, day);
        const cus = customers[Math.floor(rand() * customers.length)];
        const tpl = sampleSalesItems[Math.floor(rand() * sampleSalesItems.length)];
        const pay = payments[Math.floor(rand() * (payments.length - 1))];
        const rType = rand();
        if (rType < 0.72) {
          pushTx(d, 9 + Math.floor(rand() * 9), Math.floor(rand() * 60), 'sale', cus, [makeSaleItem(tpl, 1, rateFactor)], [], rand() > 0.7 ? 5 : 0, pay, 1);
        } else if (rType < 0.88) {
          pushTx(d, 10 + Math.floor(rand() * 7), Math.floor(rand() * 60), 'tradein', cus, [makeSaleItem(tpl, 1, rateFactor)], [makeBuyinItem(tpl.metalId, tpl.weightGrams * 0.5, 'ទទួលដូរ ' + tpl.category + ' ចាស់', rateFactor)], 0, pay, 1);
        } else {
          pushTx(d, 11 + Math.floor(rand() * 6), Math.floor(rand() * 60), 'buyin', cus, [], [makeBuyinItem(rand() > 0.35 ? 'gold24' : 'pt950', 3.75, 'ទិញចូលចិញ្ចៀនចាស់', rateFactor)], 0, 'cash', 1);
        }
      }
    }

    // 2. Previous year summary entries so Yearly switcher has 2 years of data
    for (let mIdx = 0; mIdx < 12; mIdx += 2) {
      const d = new Date(curYear - 1, mIdx, 12 + Math.floor(rand() * 10));
      const tpl = sampleSalesItems[Math.floor(rand() * sampleSalesItems.length)];
      const cus = customers[Math.floor(rand() * customers.length)];
      pushTx(d, 11, 20, 'sale', cus, [makeSaleItem(tpl, 1, 0.88)], [], 0, 'aba', 1);
    }

    // 3. Earlier days of current month
    for (let day = 1; day < curDay; day += Math.max(1, Math.floor(curDay / 8))) {
      const d = new Date(curYear, curMonth, day);
      const cus = customers[Math.floor(rand() * customers.length)];
      const tpl = sampleSalesItems[Math.floor(rand() * sampleSalesItems.length)];
      const pay = payments[Math.floor(rand() * payments.length)];
      if (rand() < 0.78) {
        const isPartial = pay === 'credit';
        pushTx(d, 9 + Math.floor(rand() * 8), Math.floor(rand() * 55), 'sale', cus, [makeSaleItem(tpl, 1, 0.99)], [], 0, pay, isPartial ? 0.5 : 1);
      } else {
        pushTx(d, 14, 15, 'tradein', cus, [makeSaleItem(tpl, 1, 0.99)], [makeBuyinItem('gold18', 3.75, 'ដូរខ្សែកចាស់ 1 ជី', 0.99)], 5, 'aba', 1);
      }
    }

    // 4. Today's rich transactions (so Daily report looks vivid immediately!)
    pushTx(now, 9, 18, 'sale', customers[1], [makeSaleItem(sampleSalesItems[0], 2, 1)], [], 4, 'aba', 1);
    pushTx(now, 10, 42, 'sale', customers[2], [makeSaleItem(sampleSalesItems[7], 1, 1), makeSaleItem(sampleSalesItems[8], 1, 1)], [], 10, 'bank', 1);
    pushTx(now, 12, 15, 'tradein', customers[4], [makeSaleItem(sampleSalesItems[1], 1, 1)], [makeBuyinItem('gold24', 7.5, 'ដូរខ្សែកមាសចាស់ 2 ជី', 1)], 0, 'cash', 1);
    pushTx(now, 14, 30, 'buyin', customers[0], [], [makeBuyinItem('gold18', 3.75, 'ទិញចូលចិញ្ចៀន មាសគីឡូ (1 ជី)', 1)], 0, 'cash', 1);
    pushTx(now, 15, 10, 'sale', customers[3], [makeSaleItem(sampleSalesItems[5], 1, 1)], [], 0, 'credit', 0.6);

    // Sort newest first
    transactions.sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

    return {
      version: 7,
      settings,
      metals,
      inventory,
      customers,
      transactions,
      seqCounter: seq
    };
  }

  function createEmptyData(existingSettings, existingMetals) {
    return {
      version: 7,
      settings: existingSettings || createDefaultSettings(),
      metals: existingMetals || createDefaultMetals(),
      inventory: [],
      customers: [],
      transactions: [],
      seqCounter: 1
    };
  }

  // ============================================================================
  // Persistence Layer (localStorage)
  // ============================================================================

  function loadData() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = buildSeedData();
        saveData(seed);
        return seed;
      }
      const parsed = JSON.parse(raw);
      const normalized = normalizeData(parsed);
      if (Number(parsed.version) !== normalized.version) {
        saveData(normalized);
      }
      return normalized;
    } catch (err) {
      console.warn('Could not load saved data, initializing defaults:', err);
      return buildSeedData();
    }
  }

  function normalizeData(parsed) {
    const defSettings = createDefaultSettings();
    const defMetals = createDefaultMetals();
    const metalRenameMap = {
      gold24: {
        oldNames: ['មាស 24K (99.99%)'],
        oldShorts: ['មាស 24K'],
        name: 'មាសវៀតណាម (99.99%)',
        shortName: 'មាសវៀតណាម',
        purity: '99.99%'
      },
      gold18: {
        oldNames: ['មាស 18K (75%)'],
        oldShorts: ['មាស 18K'],
        name: 'មាសគីឡូ (99.99%)',
        shortName: 'មាសគីឡូ',
        purity: '99.99%'
      },
      pt950: {
        oldNames: ['ប្លាកទីន PT950', 'ប្លាកទីទឹក៧ (610)'],
        oldShorts: ['PT950', 'ប្លាកទីទឹក៧ (610)'],
        name: 'ប្លាកទីនទឹក៧ (610)',
        shortName: 'ប្លាកទីនទឹក៧ (610)',
        purity: '610'
      },
      pt900: {
        oldNames: ['ប្លាកទីន PT900', 'ប្លាកទីទឹក៧ (600-590)'],
        oldShorts: ['PT900', 'ប្លាកទីទឹក៧ (600-590)'],
        name: 'ប្លាកទីនទឹក៧ (600-590)',
        shortName: 'ប្លាកទីនទឹក៧ (600-590)',
        purity: '600-590'
      }
    };

    const replaceOldLabel = (text) => {
      if (typeof text !== 'string') return text;
      return text
        .replace(/មាស 24K \(99\.99%\)/g, 'មាសវៀតណាម (99.99%)')
        .replace(/មាស 24K/g, 'មាសវៀតណាម')
        .replace(/មាស 18K \(75%\)/g, 'មាសគីឡូ (99.99%)')
        .replace(/មាស 18K/g, 'មាសគីឡូ')
        .replace(/18K/g, 'មាសគីឡូ')
        .replace(/ប្លាកទីន PT950/g, 'ប្លាកទីនទឹក៧ (610)')
        .replace(/PT950/g, 'ប្លាកទីនទឹក៧ (610)')
        .replace(/ប្លាកទីន PT900/g, 'ប្លាកទីនទឹក៧ (600-590)')
        .replace(/PT900/g, 'ប្លាកទីនទឹក៧ (600-590)')
        .replace(/ប្លាកទីទឹក៧ \(610\)/g, 'ប្លាកទីនទឹក៧ (610)')
        .replace(/ប្លាកទីទឹក៧ \(600-590\)/g, 'ប្លាកទីនទឹក៧ (600-590)');
    };

    const oldRatesMap = {
      gold24: { oldSell: 345, oldBuy: 335, sellRate: 445, buyRate: 435 },
      gold18: { oldSell: 262, oldBuy: 248, sellRate: 435, buyRate: 415 },
      pt950: { oldSell: 152, oldBuy: 138, sellRate: 295, buyRate: 260 },
      pt900: { oldSell: 138, oldBuy: 124, sellRate: 285, buyRate: 250 }
    };

    const metals = (Array.isArray(parsed.metals) && parsed.metals.length ? parsed.metals : defMetals).map(m => {
      const rule = metalRenameMap[m.id];
      const updated = Object.assign({}, m);
      if (rule) {
        if (rule.oldNames.includes(updated.name)) {
          updated.name = rule.name;
          updated.purity = rule.purity;
        }
        if (rule.oldShorts.includes(updated.shortName)) {
          updated.shortName = rule.shortName;
        }
      }
      const rateRule = oldRatesMap[m.id];
      if (rateRule && Number(updated.sellRate) === rateRule.oldSell && Number(updated.buyRate) === rateRule.oldBuy) {
        updated.sellRate = rateRule.sellRate;
        updated.buyRate = rateRule.buyRate;
      }
      return updated;
    });

    const inventory = (Array.isArray(parsed.inventory) ? parsed.inventory : []).map(it =>
      Object.assign({}, it, { name: replaceOldLabel(it.name) })
    );

    const customers = (Array.isArray(parsed.customers) ? parsed.customers : []).map(c =>
      Object.assign({}, c, { note: replaceOldLabel(c.note) })
    );

    const transactions = (Array.isArray(parsed.transactions) ? parsed.transactions : []).map(tx =>
      Object.assign({}, tx, {
        items: (tx.items || []).map(it => Object.assign({}, it, {
          name: replaceOldLabel(it.name),
          metalName: replaceOldLabel(it.metalName)
        })),
        tradeins: (tx.tradeins || []).map(tr => Object.assign({}, tr, {
          name: replaceOldLabel(tr.name),
          metalName: replaceOldLabel(tr.metalName)
        }))
      })
    );

    const mergedSettings = Object.assign({}, defSettings, parsed.settings || {});
    const oldSettingsMap = {
      shopName: 'SGP ហាងមាស និងប្លាកទីន',
      address: 'ផ្ទះលេខ 88 ផ្លូវលេខ 271 សង្កាត់ទឹកថ្លា ខណ្ឌសែនសុខ រាជធានីភ្នំពេញ',
      phone: '012 888 999 / 096 777 6666',
      bankNote: 'ABA: 001 234 567 (SGP GOLD & PLATINUM)',
      invoicePrefix: 'SGP'
    };
    Object.keys(oldSettingsMap).forEach(key => {
      if (mergedSettings[key] === oldSettingsMap[key]) {
        mergedSettings[key] = defSettings[key];
      }
    });
    if (
      mergedSettings.shopTagline === 'ជឿជាក់ តម្លាភាព គុណភាពស្តង់ដារ' ||
      mergedSettings.shopTagline === 'ជឿជាក់ ទុកចិត្ត តម្លៃស្តង់ដា'
    ) {
      mergedSettings.shopTagline = defSettings.shopTagline;
    }

    if (!mergedSettings.pinCode) {
      mergedSettings.pinEnabled = true;
      mergedSettings.pinCode = 'admin123';
    }

    return {
      version: 7,
      settings: mergedSettings,
      metals,
      inventory,
      customers,
      transactions,
      seqCounter: Number(parsed.seqCounter) || (transactions.length + 1)
    };
  }

  function saveData(data) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (err) {
      console.error('Failed to save data:', err);
      return false;
    }
  }

  function exportCSV(filename, headers, rows) {
    // Include UTF-8 BOM so Microsoft Excel renders Khmer text properly
    const esc = (val) => {
      const s = String(val == null ? '' : val).replace(/"/g, '""');
      return `"${s}"`;
    };
    const lines = [headers.map(esc).join(',')];
    rows.forEach(r => lines.push(r.map(esc).join(',')));
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    triggerDownload(blob, filename);
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 200);
  }

  // Public namespace
  global.SGPData = {
    STORAGE_KEY,
    GRAMS_PER_TAEL,
    GRAMS_PER_CHI,
    GRAMS_PER_HUN,
    UNIT_LABELS,
    CATEGORIES,
    VILLAGES,
    PAYMENT_METHODS,
    TX_TYPES,
    KHMER_MONTHS,
    KHMER_MONTHS_SHORT,
    createDefaultSettings,
    createDefaultMetals,
    unitToGrams,
    gramsToUnit,
    tjhToGrams,
    gramsToTJH,
    formatWeightKhmer,
    formatChi,
    trimZero,
    round2,
    round4,
    calcMetalPrice,
    formatUSD,
    formatKHR,
    formatKHRDirect,
    todayISO,
    toLocalISODate,
    parseISODate,
    formatDateDisplay,
    formatDateKhmer,
    formatMonthKhmer,
    uid,
    escapeHtml,
    buildSeedData,
    createEmptyData,
    loadData,
    normalizeData,
    saveData,
    exportCSV,
    triggerDownload
  };
})(window);
