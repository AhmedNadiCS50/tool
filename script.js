/* ==========================================================================
   أداة دمج الصور و PDF الاحترافية - محرك المعالجة المتطور (Core Engine)
   ========================================================================== */

// 1. تسجيل الـ Service Worker لدعم العمل دون اتصال بالإنترنت (PWA)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      reg.update();
    }).catch((err) => {
      console.log('ServiceWorker error:', err);
    });
  });
}

// 2. إعداد مكتبة قراءة ملفات الـ PDF
if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

// 3. حدود الأمان والأداء
const MAX_ITEMS = 60;
const MAX_TOTAL_MB = 200;
const PREVIEW_MAX_DIM = 2400; // أقصى بعد لمعاينة الكانفاس لتوفير أعلى سلاسة وسرعة (60 FPS)

// 4. عناصر واجهة المستخدم (DOM Elements)
const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('fileInput');
const loadDemoBtn = document.getElementById('loadDemoBtn');
const thumbs = document.getElementById('thumbs');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d', { alpha: true });
const canvasWrap = document.getElementById('canvasWrap');
const canvasToolbar = document.getElementById('canvasToolbar');
const zoomInBtn = document.getElementById('zoomInBtn');
const zoomResetBtn = document.getElementById('zoomResetBtn');
const zoomOutBtn = document.getElementById('zoomOutBtn');
const emptyState = document.getElementById('emptyState');
const canvasOverlay = document.getElementById('canvasOverlay');

const status = document.getElementById('status');
const statusText = document.getElementById('statusText');
const progressFill = document.getElementById('progressFill');
const warning = document.getElementById('warning');
const warningText = document.getElementById('warningText');

const listToolbar = document.getElementById('listToolbar');
const countLabel = document.getElementById('countLabel');
const clearAllBtn = document.getElementById('clearAllBtn');
const addMoreBtn = document.getElementById('addMoreBtn');
const settingsCard = document.getElementById('settingsCard');
const statsBar = document.getElementById('statsBar');

const statFiles = document.getElementById('statFiles');
const statSize = document.getElementById('statSize');
const statDims = document.getElementById('statDims');
const statMp = document.getElementById('statMp');

const resultInfo = document.getElementById('resultInfo');
const dimensionsLabel = document.getElementById('dimensionsLabel');
const fileSizeLabel = document.getElementById('fileSizeLabel');

const downloadGroup = document.getElementById('downloadGroup');
const downloadBtn = document.getElementById('downloadBtn');
const downloadBtnText = document.getElementById('downloadBtnText');
const downloadZipBtn = document.getElementById('downloadZipBtn');
const shareBtn = document.getElementById('shareBtn');

// التبويبات (Tabs)
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

// أدوات التخطيط
const modeVerticalBtn = document.getElementById('modeVertical');
const modeHorizontalBtn = document.getElementById('modeHorizontal');
const modeGridBtn = document.getElementById('modeGrid');
const gridColsGroup = document.getElementById('gridColsGroup');
const gridColsRange = document.getElementById('gridColsRange');
const gridColsValue = document.getElementById('gridColsValue');
const gridFitGroup = document.getElementById('gridFitGroup');
const gridFitButtons = document.querySelectorAll('[data-gridfit]');

const gapRange = document.getElementById('gapRange');
const gapValue = document.getElementById('gapValue');
const paddingRange = document.getElementById('paddingRange');
const paddingValue = document.getElementById('paddingValue');

// أدوات المظهر والخلفية والإطارات
const radiusRange = document.getElementById('radiusRange');
const radiusValue = document.getElementById('radiusValue');
const colorButtons = document.querySelectorAll('.color-btn');
const customColorInput = document.getElementById('customColorInput');
const borderWidthRange = document.getElementById('borderWidthRange');
const borderWidthValue = document.getElementById('borderWidthValue');
const borderColorButtons = document.querySelectorAll('.border-color-btn');
const customBorderColorInput = document.getElementById('customBorderColorInput');
const shadowButtons = document.querySelectorAll('[data-shadow]');

// الفلاتر
const filterButtons = document.querySelectorAll('.filter-btn');

// العلامة المائية والترقيم
const pageNumbersOnBtn = document.getElementById('pageNumbersOn');
const pageNumbersOffBtn = document.getElementById('pageNumbersOff');
const watermarkTextInput = document.getElementById('watermarkTextInput');
const wmPosButtons = document.querySelectorAll('[data-wmpos]');
const watermarkOpacityRange = document.getElementById('watermarkOpacityRange');
const watermarkOpacityValue = document.getElementById('watermarkOpacityValue');

// المقاسات والقوالب
const presetButtons = document.querySelectorAll('.preset-btn');

// النصوص على الصورة
const overlayTextInput = document.getElementById('overlayTextInput');
const overlayFontFamily = document.getElementById('overlayFontFamily');
const overlayFontSize = document.getElementById('overlayFontSize');
const overlayFontSizeValue = document.getElementById('overlayFontSizeValue');
const overlayColorButtons = document.querySelectorAll('.overlay-color-btn');
const overlayColorCustom = document.getElementById('overlayColorCustom');
const overlayPosButtons = document.querySelectorAll('.overlay-pos-btn');
const overlayBgButtons = document.querySelectorAll('.overlay-bg-btn');

// التصدير
const formatPngBtn = document.getElementById('formatPng');
const formatJpgBtn = document.getElementById('formatJpg');
const formatWebpBtn = document.getElementById('formatWebp');
const formatPdfBtn = document.getElementById('formatPdf');
const pdfModeGroup = document.getElementById('pdfModeGroup');
const pdfSinglePageBtn = document.getElementById('pdfSinglePageBtn');
const pdfMultiPageBtn = document.getElementById('pdfMultiPageBtn');
const qualityGroup = document.getElementById('qualityGroup');
const qualityRange = document.getElementById('qualityRange');
const qualityValue = document.getElementById('qualityValue');

// حفظ واستعادة الإعدادات
const saveSettingsBtn = document.getElementById('saveSettingsBtn');
const resetSettingsBtn = document.getElementById('resetSettingsBtn');
const settingsSavedMsg = document.getElementById('settingsSavedMsg');

// المعاينة المكبرة (Lightbox)
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxBackdrop = document.getElementById('lightboxBackdrop');

// الثيم (Theme)
const themeToggleBtn = document.getElementById('themeToggleBtn');
const moonIcon = document.getElementById('moonIcon');
const sunIcon = document.getElementById('sunIcon');
const themeColorDots = document.querySelectorAll('.theme-color-dot');

// ==========================================================================
// 5. حالة التطبيق الشاملة (State Management)
// ==========================================================================
let items = [];
let nextId = 1;
let totalBytes = 0;
let redrawScheduled = false;
let fileSizeDebounceTimer = null;
let currentPreviewZoom = 1;

// الإعدادات القابلة للتخصيص
let mode = 'vertical';             // 'vertical' | 'horizontal' | 'grid'
let gridCols = 2;                 // 2 to 6
let gridFit = 'fit';              // 'fit' | 'fill'
let gap = 10;                     // px
let padding = 10;                 // outer padding px

let bgColor = '#ffffff';           // '#ffffff' | '#0f172a' | 'transparent' | custom
let radius = 0;                   // px
let borderWidth = 0;              // px
let borderColor = '#0f172a';
let shadow = 'none';              // 'none' | 'soft' | 'medium'

let filter = 'none';              // 'none' | 'scan' | 'grayscale' | 'vibrant' | 'sepia' | 'cold'
let pageNumbers = false;
let watermarkText = '';
let watermarkPos = 'bottom-right'; // 'bottom-right' | 'bottom-left' | 'center' | 'diagonal'
let watermarkOpacity = 0.3;

let preset = 'auto';              // 'auto' | 'a4' | 'square' | 'story' | 'fhd'

let overlayText = '';
let overlayFont = "'Cairo', sans-serif";
let overlaySize = 48;
let overlayColor = '#ffffff';
let overlayPos = 'bottom-center';   // 'bottom-center' | 'top-center' | 'center'
let overlayBg = 'none';             // 'none' | 'dark' | 'light'

let format = 'png';                // 'png' | 'jpg' | 'webp' | 'pdf'
let pdfMode = 'single';            // 'single' | 'multi'
let quality = 0.85;                // 0.2 to 1.0

let fullExportWidth = 0;
let fullExportHeight = 0;

// ==========================================================================
// 6. إدارة السمة والمظهر (Themes & Color Palettes)
// ==========================================================================
function initTheme() {
  const savedTheme = localStorage.getItem('app-theme') || 'dark';
  applyTheme(savedTheme);

  const savedColor = localStorage.getItem('app-theme-color') || 'indigo';
  applyColorTheme(savedColor);
}

function applyTheme(theme) {
  if (theme === 'dark') {
    document.body.classList.add('dark-theme');
    document.body.classList.remove('light-theme');
    if (moonIcon) moonIcon.style.display = 'none';
    if (sunIcon) sunIcon.style.display = 'block';
  } else {
    document.body.classList.add('light-theme');
    document.body.classList.remove('dark-theme');
    if (moonIcon) moonIcon.style.display = 'block';
    if (sunIcon) sunIcon.style.display = 'none';
  }
  localStorage.setItem('app-theme', theme);
}

function applyColorTheme(colorName) {
  document.body.dataset.themeColor = colorName;
  themeColorDots.forEach((dot) => {
    dot.classList.toggle('active', dot.dataset.color === colorName);
  });
  localStorage.setItem('app-theme-color', colorName);
}

themeToggleBtn.addEventListener('click', () => {
  const isDark = document.body.classList.contains('dark-theme');
  applyTheme(isDark ? 'light' : 'dark');
});

themeColorDots.forEach((dot) => {
  dot.addEventListener('click', () => {
    applyColorTheme(dot.dataset.color);
  });
});

initTheme();

// ==========================================================================
// 7. إدارة التبويبات (Tabs Navigation)
// ==========================================================================
tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    tabButtons.forEach((b) => b.classList.remove('active'));
    tabPanels.forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    const target = document.getElementById(btn.dataset.tab);
    if (target) target.classList.add('active');
  });
});

// ==========================================================================
// 8. السحب وإعادة الترتيب (SortableJS)
// ==========================================================================
let sortableInstance = null;
if (window.Sortable && thumbs) {
  sortableInstance = new Sortable(thumbs, {
    animation: 220,
    ghostClass: 'sortable-ghost',
    chosenClass: 'sortable-chosen',
    delay: 0,
    touchStartThreshold: 4,
    onEnd: () => {
      syncItemsOrderFromDOM();
      refreshOrderBadges();
      scheduleRedraw();
    }
  });
}

function syncItemsOrderFromDOM() {
  const domIds = Array.from(thumbs.children).map((el) => Number(el.dataset.id));
  const newItems = [];
  domIds.forEach((id) => {
    const found = items.find((it) => it.id === id);
    if (found) newItems.push(found);
  });
  items = newItems;
}

// ==========================================================================
// 9. رفع واستيراد الملفات (File Upload, Drag & Drop, Paste, Demo)
// ==========================================================================
dropzone.addEventListener('click', (e) => {
  if (e.target.closest('#loadDemoBtn')) return;
  fileInput.click();
});

if (addMoreBtn) {
  addMoreBtn.addEventListener('click', () => fileInput.click());
}

['dragenter', 'dragover'].forEach((evt) => {
  dropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropzone.classList.add('drag-over');
  });
});

['dragleave', 'drop'].forEach((evt) => {
  dropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropzone.classList.remove('drag-over');
  });
});

dropzone.addEventListener('drop', (e) => {
  handleFiles(Array.from(e.dataTransfer.files));
});

fileInput.addEventListener('change', (e) => {
  handleFiles(Array.from(e.target.files));
  fileInput.value = '';
});

// دعم اللصق المباشر من الحافظة (Ctrl+V)
window.addEventListener('paste', (e) => {
  const clipboardItems = e.clipboardData?.items;
  if (!clipboardItems) return;

  const files = [];
  for (let i = 0; i < clipboardItems.length; i++) {
    const it = clipboardItems[i];
    if (it.type.startsWith('image/')) {
      const file = it.getAsFile();
      if (file) files.push(file);
    }
  }

  if (files.length > 0) {
    handleFiles(files);
  }
});

// زر تجربة صور توضيحية فوراً (Demo Generator)
if (loadDemoBtn) {
  loadDemoBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    generateDemoImages();
  });
}

function generateDemoImages() {
  const demoConfigs = [
    { title: 'تصميم 1', bg: '#4f46e5', accent: '#ec4899', w: 800, h: 600, icon: '🎨' },
    { title: 'تصميم 2', bg: '#059669', accent: '#06b6d4', w: 800, h: 800, icon: '✨' },
    { title: 'تصميم 3', bg: '#e11d48', accent: '#fb923c', w: 600, h: 800, icon: '🚀' }
  ];

  clearWarning();
  showStatus(true, 'جاري توليد صور تجريبية توضيحية...');

  demoConfigs.forEach((cfg, idx) => {
    const c = document.createElement('canvas');
    c.width = cfg.w;
    c.height = cfg.h;
    const ctxDemo = c.getContext('2d');

    // تدرج لوني
    const grad = ctxDemo.createLinearGradient(0, 0, cfg.w, cfg.h);
    grad.addColorStop(0, cfg.bg);
    grad.addColorStop(1, cfg.accent);
    ctxDemo.fillStyle = grad;
    ctxDemo.fillRect(0, 0, cfg.w, cfg.h);

    // أشكال ديكورية
    ctxDemo.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctxDemo.beginPath();
    ctxDemo.arc(cfg.w * 0.85, cfg.h * 0.2, cfg.w * 0.25, 0, Math.PI * 2);
    ctxDemo.fill();

    ctxDemo.fillStyle = '#ffffff';
    ctxDemo.font = `bold ${Math.round(cfg.w * 0.08)}px 'Cairo', sans-serif`;
    ctxDemo.textAlign = 'center';
    ctxDemo.textBaseline = 'middle';
    ctxDemo.fillText(`${cfg.icon} ${cfg.title}`, cfg.w / 2, cfg.h / 2 - 20);

    ctxDemo.font = `500 ${Math.round(cfg.w * 0.04)}px 'Cairo', sans-serif`;
    ctxDemo.fillText(`${cfg.w} × ${cfg.h} px`, cfg.w / 2, cfg.h / 2 + 50);

    c.toBlob((blob) => {
      const objectUrl = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        addItem(img, objectUrl, blob.size);
        if (idx === demoConfigs.length - 1) {
          showStatus(false);
          updateUI();
          scheduleRedraw();
        }
      };
      img.src = objectUrl;
    }, 'image/png');
  });
}

async function handleFiles(files) {
  if (!files || files.length === 0) return;

  clearWarning();
  showStatus(true, 'جاري معالجة وقراءة الملفات...');
  setProgress(0);

  let processed = 0;
  const total = files.length;

  for (const file of files) {
    if (items.length >= MAX_ITEMS) {
      showWarning(`تم الوصول للحد الأقصى المسموح (${MAX_ITEMS} عنصر).`);
      break;
    }

    totalBytes += file.size;
    if (totalBytes / (1024 * 1024) > MAX_TOTAL_MB) {
      showWarning(`تجاوز الحجم الإجمالي المسموح (${MAX_TOTAL_MB}MB).`);
      totalBytes -= file.size;
      break;
    }

    try {
      if (file.type === 'application/pdf') {
        await addPdfPages(file, (done, totalPages) => {
          statusText.textContent = `تحويل صفحات PDF (${done}/${totalPages})...`;
        });
      } else if (file.type.startsWith('image/')) {
        await addImageFile(file);
      }
    } catch (err) {
      console.error('Error processing file:', err);
    }

    processed++;
    setProgress(Math.round((processed / total) * 100));
  }

  showStatus(false);
  updateUI();
  scheduleRedraw();
}

function showStatus(visible, text) {
  status.classList.toggle('visible', visible);
  if (text) statusText.textContent = text;
  if (!visible) setProgress(0);
}

function setProgress(pct) {
  progressFill.style.width = pct + '%';
}

function showWarning(msg) {
  warningText.textContent = msg;
  warning.classList.add('visible');
}

function clearWarning() {
  warning.classList.remove('visible');
  warningText.textContent = '';
}

function addImageFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      addItem(img, objectUrl, file.size);
      resolve();
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('فشل تحميل الصورة'));
    };
    img.src = objectUrl;
  });
}

async function addPdfPages(file, onProgress) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      if (items.length >= MAX_ITEMS) break;

      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 2.0 }); // دقة عالية ونقية

      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = viewport.width;
      tempCanvas.height = viewport.height;
      const tempCtx = tempCanvas.getContext('2d', { alpha: false });

      await page.render({ canvasContext: tempCtx, viewport }).promise;

      const blob = await new Promise((res) => tempCanvas.toBlob(res, 'image/jpeg', 0.94));
      const objectUrl = URL.createObjectURL(blob);

      const img = new Image();
      await new Promise((res) => {
        img.onload = res;
        img.src = objectUrl;
      });

      addItem(img, objectUrl, blob.size);
      if (onProgress) onProgress(pageNum, pdf.numPages);
    }
  } catch (err) {
    showWarning('حدث خطأ أثناء فك ومعالجة صفحات ملف الـ PDF.');
  }
}

// ==========================================================================
// 10. بطاقات الصور المصغرة والتحكم الفردي (Thumbnails & Actions)
// ==========================================================================
function addItem(img, objectUrl, sizeBytes = 0) {
  const item = {
    id: nextId++,
    img: img,
    objectUrl: objectUrl,
    sizeBytes: sizeBytes,
    rotation: 0,
    flipH: false,
    flipV: false,
    naturalWidth: img.naturalWidth || img.width,
    naturalHeight: img.naturalHeight || img.height,
    el: null
  };
  items.push(item);
  item.el = createThumb(item);
  thumbs.appendChild(item.el);
  refreshOrderBadges();
}

function createThumb(item) {
  const wrap = document.createElement('div');
  wrap.className = 'thumb';
  wrap.dataset.id = item.id;

  const imgWrap = document.createElement('div');
  imgWrap.className = 'thumb-img-wrap';

  const imgEl = document.createElement('img');
  imgEl.src = item.img.src;
  imgEl.loading = 'lazy';
  imgWrap.appendChild(imgEl);

  const badge = document.createElement('span');
  badge.className = 'order-badge';

  const actions = document.createElement('div');
  actions.className = 'thumb-actions';

  // تدوير لليمين
  const rotRightBtn = document.createElement('button');
  rotRightBtn.className = 'thumb-action-btn';
  rotRightBtn.title = 'تدوير مع عقارب الساعة 90°';
  rotRightBtn.innerHTML = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`;
  rotRightBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    rotateItem(item.id, 90);
  });

  // انعكاس أفقي
  const flipHBtn = document.createElement('button');
  flipHBtn.className = 'thumb-action-btn';
  flipHBtn.title = 'انعكاس أفقي (مرآة)';
  flipHBtn.innerHTML = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3"/><path d="M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3"/><line x1="12" y1="2" x2="12" y2="22"/></svg>`;
  flipHBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    flipItem(item.id, 'H');
  });

  // تكرار العنصر
  const dupBtn = document.createElement('button');
  dupBtn.className = 'thumb-action-btn';
  dupBtn.title = 'تكرار الصورة';
  dupBtn.innerHTML = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5"><rect width="13" height="13" x="9" y="9" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
  dupBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    duplicateItem(item.id);
  });

  // حذف العنصر
  const removeBtn = document.createElement('button');
  removeBtn.className = 'thumb-action-btn remove-btn';
  removeBtn.title = 'حذف الصورة';
  removeBtn.innerHTML = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
  removeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    removeItem(item.id);
  });

  actions.appendChild(rotRightBtn);
  actions.appendChild(flipHBtn);
  actions.appendChild(dupBtn);
  actions.appendChild(removeBtn);

  wrap.appendChild(imgWrap);
  wrap.appendChild(badge);
  wrap.appendChild(actions);

  return wrap;
}

function updateThumbTransform(item) {
  const imgEl = item.el.querySelector('img');
  if (!imgEl) return;
  const sx = item.flipH ? -1 : 1;
  const sy = item.flipV ? -1 : 1;
  imgEl.style.transform = `rotate(${item.rotation}deg) scale(${sx}, ${sy})`;
}

function rotateItem(id, deg) {
  const it = items.find((item) => item.id === id);
  if (!it) return;
  it.rotation = (it.rotation + deg + 360) % 360;
  updateThumbTransform(it);
  scheduleRedraw();
}

function flipItem(id, axis) {
  const it = items.find((item) => item.id === id);
  if (!it) return;
  if (axis === 'H') it.flipH = !it.flipH;
  if (axis === 'V') it.flipV = !it.flipV;
  updateThumbTransform(it);
  scheduleRedraw();
}

function duplicateItem(id) {
  const it = items.find((item) => item.id === id);
  if (!it || items.length >= MAX_ITEMS) return;

  const newItem = {
    id: nextId++,
    img: it.img,
    objectUrl: null, // نشارك مرجع الصورة
    sizeBytes: it.sizeBytes,
    rotation: it.rotation,
    flipH: it.flipH,
    flipV: it.flipV,
    naturalWidth: it.naturalWidth,
    naturalHeight: it.naturalHeight,
    el: null
  };

  const idx = items.findIndex((item) => item.id === id);
  items.splice(idx + 1, 0, newItem);
  newItem.el = createThumb(newItem);
  updateThumbTransform(newItem);
  thumbs.insertBefore(newItem.el, it.el.nextSibling);

  refreshOrderBadges();
  updateUI();
  scheduleRedraw();
}

function removeItem(id) {
  const idx = items.findIndex((it) => it.id === id);
  if (idx === -1) return;

  const item = items[idx];
  totalBytes = Math.max(0, totalBytes - item.sizeBytes);

  if (item.objectUrl) {
    URL.revokeObjectURL(item.objectUrl);
  }

  items.splice(idx, 1);
  item.el.remove();

  refreshOrderBadges();
  updateUI();
  scheduleRedraw();
}

clearAllBtn.addEventListener('click', () => {
  items.forEach((it) => {
    if (it.objectUrl) URL.revokeObjectURL(it.objectUrl);
    it.el.remove();
  });
  items = [];
  totalBytes = 0;
  clearWarning();
  updateUI();
  scheduleRedraw();
});

function refreshOrderBadges() {
  items.forEach((it, i) => {
    const badge = it.el.querySelector('.order-badge');
    if (badge) badge.textContent = i + 1;
  });
}

function updateUI() {
  const count = items.length;
  listToolbar.hidden = count === 0;
  settingsCard.hidden = count === 0;
  statsBar.hidden = count === 0;
  canvasToolbar.style.display = count > 0 ? 'flex' : 'none';
  countLabel.textContent = `${count} ${count === 1 ? 'عنصر' : 'عناصر'}`;
  updateStatsBar();
}

function updateStatsBar() {
  const count = items.length;
  if (count === 0) return;

  statFiles.textContent = `${count} ${count === 1 ? 'ملف' : 'ملفات'}`;

  const totalMb = totalBytes / (1024 * 1024);
  statSize.textContent = totalMb >= 1 ? `${totalMb.toFixed(1)} MB` : `${Math.round(totalBytes / 1024)} KB`;

  if (fullExportWidth > 0 && fullExportHeight > 0) {
    statDims.textContent = `${fullExportWidth} × ${fullExportHeight} px`;
    const mp = (fullExportWidth * fullExportHeight) / 1000000;
    statMp.textContent = `${mp.toFixed(1)} MP`;
  } else {
    statDims.textContent = '-- × --';
    statMp.textContent = '0 MP';
  }
}

// ==========================================================================
// 11. ربط وتفعيل كافة أدوات الإعدادات والتخصيص
// ==========================================================================

// نمط الدمج
[modeVerticalBtn, modeHorizontalBtn, modeGridBtn].forEach((btn) => {
  btn.addEventListener('click', () => {
    mode = btn.dataset.mode;
    [modeVerticalBtn, modeHorizontalBtn, modeGridBtn].forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    gridColsGroup.style.display = mode === 'grid' ? 'flex' : 'none';
    gridFitGroup.style.display = mode === 'grid' ? 'flex' : 'none';
    scheduleRedraw();
  });
});

gridColsRange.addEventListener('input', (e) => {
  gridCols = Number(e.target.value);
  gridColsValue.textContent = `${gridCols} أعمدة`;
  scheduleRedraw();
});

gridFitButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    gridFitButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    gridFit = btn.dataset.gridfit;
    scheduleRedraw();
  });
});

// المسافات والهوامش
gapRange.addEventListener('input', (e) => {
  gap = Number(e.target.value);
  gapValue.textContent = `${gap} px`;
  scheduleRedraw();
});

paddingRange.addEventListener('input', (e) => {
  padding = Number(e.target.value);
  paddingValue.textContent = `${padding} px`;
  scheduleRedraw();
});

// الحواف والخلفية والإطارات
radiusRange.addEventListener('input', (e) => {
  radius = Number(e.target.value);
  radiusValue.textContent = `${radius} px`;
  scheduleRedraw();
});

colorButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    colorButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    bgColor = btn.dataset.color;
    scheduleRedraw();
  });
});

customColorInput.addEventListener('input', (e) => {
  colorButtons.forEach((b) => b.classList.remove('active'));
  bgColor = e.target.value;
  scheduleRedraw();
});

borderWidthRange.addEventListener('input', (e) => {
  borderWidth = Number(e.target.value);
  borderWidthValue.textContent = `${borderWidth} px`;
  scheduleRedraw();
});

borderColorButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    borderColorButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    borderColor = btn.dataset.color;
    scheduleRedraw();
  });
});

customBorderColorInput.addEventListener('input', (e) => {
  borderColorButtons.forEach((b) => b.classList.remove('active'));
  borderColor = e.target.value;
  scheduleRedraw();
});

shadowButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    shadowButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    shadow = btn.dataset.shadow;
    scheduleRedraw();
  });
});

// الفلاتر
filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    filter = btn.dataset.filter;
    scheduleRedraw();
  });
});

// الترقيم والعلامة المائية
pageNumbersOnBtn.addEventListener('click', () => {
  pageNumbers = true;
  pageNumbersOnBtn.classList.add('active');
  pageNumbersOffBtn.classList.remove('active');
  scheduleRedraw();
});

pageNumbersOffBtn.addEventListener('click', () => {
  pageNumbers = false;
  pageNumbersOffBtn.classList.add('active');
  pageNumbersOnBtn.classList.remove('active');
  scheduleRedraw();
});

watermarkTextInput.addEventListener('input', (e) => {
  watermarkText = e.target.value.trim();
  scheduleRedraw();
});

wmPosButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    wmPosButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    watermarkPos = btn.dataset.wmpos;
    scheduleRedraw();
  });
});

watermarkOpacityRange.addEventListener('input', (e) => {
  const val = Number(e.target.value);
  watermarkOpacity = val / 100;
  watermarkOpacityValue.textContent = `${val}%`;
  scheduleRedraw();
});

// القوالب الجاهزة
presetButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    presetButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    preset = btn.dataset.preset;
    scheduleRedraw();
  });
});

// النص على الصورة
overlayTextInput.addEventListener('input', (e) => {
  overlayText = e.target.value;
  scheduleRedraw();
});

overlayFontFamily.addEventListener('change', (e) => {
  overlayFont = e.target.value;
  scheduleRedraw();
});

overlayFontSize.addEventListener('input', (e) => {
  overlaySize = Number(e.target.value);
  overlayFontSizeValue.textContent = `${overlaySize} px`;
  scheduleRedraw();
});

overlayColorButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    overlayColorButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    overlayColor = btn.dataset.color;
    overlayColorCustom.value = overlayColor;
    scheduleRedraw();
  });
});

overlayColorCustom.addEventListener('input', (e) => {
  overlayColorButtons.forEach((b) => b.classList.remove('active'));
  overlayColor = e.target.value;
  scheduleRedraw();
});

overlayPosButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    overlayPosButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    overlayPos = btn.dataset.pos;
    scheduleRedraw();
  });
});

overlayBgButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    overlayBgButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    overlayBg = btn.dataset.bg;
    scheduleRedraw();
  });
});

// التصدير والدقة
[formatPngBtn, formatJpgBtn, formatWebpBtn, formatPdfBtn].forEach((btn) => {
  btn.addEventListener('click', () => {
    format = btn.dataset.format;
    [formatPngBtn, formatJpgBtn, formatWebpBtn, formatPdfBtn].forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    qualityGroup.style.display = (format === 'jpg' || format === 'webp') ? 'flex' : 'none';
    pdfModeGroup.style.display = format === 'pdf' ? 'flex' : 'none';

    if (format === 'pdf') {
      downloadBtnText.textContent = 'تنزيل ملف الـ PDF المدمج';
    } else if (format === 'jpg') {
      downloadBtnText.textContent = 'تنزيل الصورة (JPG مضغوط)';
    } else if (format === 'webp') {
      downloadBtnText.textContent = 'تنزيل الصورة (WebP فائق السرعة)';
    } else {
      downloadBtnText.textContent = 'تنزيل الصورة (PNG دقة قصوى)';
    }

    debounceFileSizeCalculation();
  });
});

pdfSinglePageBtn.addEventListener('click', () => {
  pdfMode = 'single';
  pdfSinglePageBtn.classList.add('active');
  pdfMultiPageBtn.classList.remove('active');
});

pdfMultiPageBtn.addEventListener('click', () => {
  pdfMode = 'multi';
  pdfMultiPageBtn.classList.add('active');
  pdfSinglePageBtn.classList.remove('active');
});

qualityRange.addEventListener('input', (e) => {
  const val = Number(e.target.value);
  quality = val / 100;
  qualityValue.textContent = `${val}%`;
  debounceFileSizeCalculation();
});

// حفظ / استعادة الإعدادات
const SETTINGS_KEY = 'photo-pdf-merger-v4-settings';

function collectSettings() {
  return {
    mode, gridCols, gridFit, gap, padding, bgColor, radius, borderWidth, borderColor,
    shadow, filter, watermarkText, watermarkPos, watermarkOpacity, pageNumbers,
    preset, overlayText, overlayFont, overlaySize, overlayColor, overlayPos, overlayBg,
    format, pdfMode, quality
  };
}

function applySettings(s) {
  if (!s) return;
  if (s.mode) {
    mode = s.mode;
    [modeVerticalBtn, modeHorizontalBtn, modeGridBtn].forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
    gridColsGroup.style.display = mode === 'grid' ? 'flex' : 'none';
    gridFitGroup.style.display = mode === 'grid' ? 'flex' : 'none';
  }
  if (s.gridCols !== undefined) {
    gridCols = s.gridCols;
    gridColsRange.value = gridCols;
    gridColsValue.textContent = `${gridCols} أعمدة`;
  }
  if (s.gridFit) {
    gridFit = s.gridFit;
    gridFitButtons.forEach((b) => b.classList.toggle('active', b.dataset.gridfit === gridFit));
  }
  if (s.gap !== undefined) {
    gap = s.gap;
    gapRange.value = gap;
    gapValue.textContent = `${gap} px`;
  }
  if (s.padding !== undefined) {
    padding = s.padding;
    paddingRange.value = padding;
    paddingValue.textContent = `${padding} px`;
  }
  if (s.bgColor) {
    bgColor = s.bgColor;
    colorButtons.forEach((b) => b.classList.toggle('active', b.dataset.color === bgColor));
  }
  if (s.radius !== undefined) {
    radius = s.radius;
    radiusRange.value = radius;
    radiusValue.textContent = `${radius} px`;
  }
  if (s.borderWidth !== undefined) {
    borderWidth = s.borderWidth;
    borderWidthRange.value = borderWidth;
    borderWidthValue.textContent = `${borderWidth} px`;
  }
  if (s.borderColor) {
    borderColor = s.borderColor;
    borderColorButtons.forEach((b) => b.classList.toggle('active', b.dataset.color === borderColor));
  }
  if (s.shadow) {
    shadow = s.shadow;
    shadowButtons.forEach((b) => b.classList.toggle('active', b.dataset.shadow === shadow));
  }
  if (s.filter) {
    filter = s.filter;
    filterButtons.forEach((b) => b.classList.toggle('active', b.dataset.filter === filter));
  }
  if (s.watermarkText !== undefined) {
    watermarkText = s.watermarkText;
    watermarkTextInput.value = watermarkText;
  }
  if (s.watermarkPos) {
    watermarkPos = s.watermarkPos;
    wmPosButtons.forEach((b) => b.classList.toggle('active', b.dataset.wmpos === watermarkPos));
  }
  if (s.watermarkOpacity !== undefined) {
    watermarkOpacity = s.watermarkOpacity;
    const pct = Math.round(watermarkOpacity * 100);
    watermarkOpacityRange.value = pct;
    watermarkOpacityValue.textContent = `${pct}%`;
  }
  if (s.pageNumbers !== undefined) {
    pageNumbers = s.pageNumbers;
    pageNumbersOnBtn.classList.toggle('active', pageNumbers);
    pageNumbersOffBtn.classList.toggle('active', !pageNumbers);
  }
  if (s.preset) {
    preset = s.preset;
    presetButtons.forEach((b) => b.classList.toggle('active', b.dataset.preset === preset));
  }
  if (s.overlayText !== undefined) {
    overlayText = s.overlayText;
    overlayTextInput.value = overlayText;
  }
  if (s.overlayFont) {
    overlayFont = s.overlayFont;
    overlayFontFamily.value = overlayFont;
  }
  if (s.overlaySize !== undefined) {
    overlaySize = s.overlaySize;
    overlayFontSize.value = overlaySize;
    overlayFontSizeValue.textContent = `${overlaySize} px`;
  }
  if (s.overlayColor) {
    overlayColor = s.overlayColor;
    overlayColorButtons.forEach((b) => b.classList.toggle('active', b.dataset.color === overlayColor));
  }
  if (s.overlayPos) {
    overlayPos = s.overlayPos;
    overlayPosButtons.forEach((b) => b.classList.toggle('active', b.dataset.pos === overlayPos));
  }
  if (s.overlayBg) {
    overlayBg = s.overlayBg;
    overlayBgButtons.forEach((b) => b.classList.toggle('active', b.dataset.bg === overlayBg));
  }
  if (s.format) {
    format = s.format;
    [formatPngBtn, formatJpgBtn, formatWebpBtn, formatPdfBtn].forEach((b) => b.classList.toggle('active', b.dataset.format === format));
    qualityGroup.style.display = (format === 'jpg' || format === 'webp') ? 'flex' : 'none';
    pdfModeGroup.style.display = format === 'pdf' ? 'flex' : 'none';
  }
  if (s.pdfMode) {
    pdfMode = s.pdfMode;
    pdfSinglePageBtn.classList.toggle('active', pdfMode === 'single');
    pdfMultiPageBtn.classList.toggle('active', pdfMode === 'multi');
  }
  if (s.quality !== undefined) {
    quality = s.quality;
    const qVal = Math.round(quality * 100);
    qualityRange.value = qVal;
    qualityValue.textContent = `${qVal}%`;
  }
}

try {
  const savedSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY));
  if (savedSettings) applySettings(savedSettings);
} catch (e) { /* ignore */ }

saveSettingsBtn.addEventListener('click', () => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(collectSettings()));
    settingsSavedMsg.classList.add('visible');
    setTimeout(() => settingsSavedMsg.classList.remove('visible'), 2200);
  } catch (e) { /* ignore */ }
});

resetSettingsBtn.addEventListener('click', () => {
  localStorage.removeItem(SETTINGS_KEY);
  mode = 'vertical'; gridCols = 2; gridFit = 'fit'; gap = 10; padding = 10;
  bgColor = '#ffffff'; radius = 0; borderWidth = 0; borderColor = '#0f172a';
  shadow = 'none'; filter = 'none'; watermarkText = ''; watermarkPos = 'bottom-right';
  watermarkOpacity = 0.3; pageNumbers = false; preset = 'auto';
  overlayText = ''; overlayFont = "'Cairo', sans-serif"; overlaySize = 48;
  overlayColor = '#ffffff'; overlayPos = 'bottom-center'; overlayBg = 'none';
  format = 'png'; pdfMode = 'single'; quality = 0.85;

  applySettings(collectSettings());
  scheduleRedraw();
});

// ==========================================================================
// 12. محرك حساب أبعاد وتخطيط الكانفاس (Layout Engine)
// ==========================================================================
function getItemDimensions(item) {
  const isRotated = item.rotation === 90 || item.rotation === 270;
  return {
    w: isRotated ? item.naturalHeight : item.naturalWidth,
    h: isRotated ? item.naturalWidth : item.naturalHeight
  };
}

function calculateLayoutData() {
  if (items.length === 0) {
    return { itemLayouts: [], finalWidth: 0, finalHeight: 0, offsetX: 0, offsetY: 0 };
  }

  const dims = items.map((it) => getItemDimensions(it));
  let contentWidth = 0;
  let contentHeight = 0;
  const itemLayouts = [];

  if (mode === 'vertical') {
    const targetWidth = Math.max(...dims.map((d) => d.w));
    let y = padding;

    items.forEach((item, i) => {
      const d = dims[i];
      const scaledH = Math.round(d.h * (targetWidth / d.w));
      itemLayouts.push({ item, x: padding, y: y, w: targetWidth, h: scaledH, index: i });
      y += scaledH + gap;
    });

    contentWidth = targetWidth + padding * 2;
    contentHeight = y - gap + padding;
  } else if (mode === 'horizontal') {
    const targetHeight = Math.max(...dims.map((d) => d.h));
    let x = padding;

    items.forEach((item, i) => {
      const d = dims[i];
      const scaledW = Math.round(d.w * (targetHeight / d.h));
      itemLayouts.push({ item, x: x, y: padding, w: scaledW, h: targetHeight, index: i });
      x += scaledW + gap;
    });

    contentWidth = x - gap + padding;
    contentHeight = targetHeight + padding * 2;
  } else if (mode === 'grid') {
    const cols = Math.min(gridCols, items.length);
    const avgWidth = Math.round(dims.reduce((acc, d) => acc + d.w, 0) / dims.length);
    const colWidth = Math.max(500, avgWidth);

    const rows = [];
    for (let i = 0; i < items.length; i += cols) {
      rows.push(items.slice(i, i + cols));
    }

    let y = padding;
    let maxRowWidth = 0;

    rows.forEach((rowItems, rowIndex) => {
      const rowDims = rowItems.map((it) => getItemDimensions(it));
      let rowHeight;

      if (gridFit === 'fill') {
        // ارتفاع موحد للصف لملء منتظم
        const avgRowH = Math.round(rowDims.reduce((acc, d) => acc + d.h * (colWidth / d.w), 0) / rowDims.length);
        rowHeight = avgRowH;
      } else {
        // ارتفاع يتناسب مع أطول صورة
        const scaledHeights = rowDims.map((d) => Math.round(d.h * (colWidth / d.w)));
        rowHeight = Math.max(...scaledHeights);
      }

      let x = padding;
      rowItems.forEach((item, colIndex) => {
        const itemIdx = rowIndex * cols + colIndex;
        const d = rowDims[colIndex];
        let itemW = colWidth;
        let itemH = Math.round(d.h * (colWidth / d.w));
        let itemY = y + Math.round((rowHeight - itemH) / 2);

        if (gridFit === 'fill') {
          itemH = rowHeight;
          itemY = y;
        }

        itemLayouts.push({ item, x: x, y: itemY, w: itemW, h: itemH, index: itemIdx });
        x += colWidth + gap;
      });

      maxRowWidth = Math.max(maxRowWidth, x - gap + padding);
      y += rowHeight + gap;
    });

    contentWidth = maxRowWidth;
    contentHeight = y - gap + padding;
  }

  // تطبيق القوالب والمقاسات (Presets Framing)
  let finalWidth = contentWidth;
  let finalHeight = contentHeight;
  let offsetX = 0;
  let offsetY = 0;

  if (preset === 'square') {
    const maxSide = Math.max(contentWidth, contentHeight);
    finalWidth = maxSide;
    finalHeight = maxSide;
    offsetX = Math.round((finalWidth - contentWidth) / 2);
    offsetY = Math.round((finalHeight - contentHeight) / 2);
  } else if (preset === 'story') {
    // 9:16
    const targetRatio = 9 / 16;
    if (contentWidth / contentHeight > targetRatio) {
      finalWidth = contentWidth;
      finalHeight = Math.round(contentWidth / targetRatio);
    } else {
      finalHeight = contentHeight;
      finalWidth = Math.round(contentHeight * targetRatio);
    }
    offsetX = Math.round((finalWidth - contentWidth) / 2);
    offsetY = Math.round((finalHeight - contentHeight) / 2);
  } else if (preset === 'fhd') {
    // 16:9
    const targetRatio = 16 / 9;
    if (contentWidth / contentHeight > targetRatio) {
      finalWidth = contentWidth;
      finalHeight = Math.round(contentWidth / targetRatio);
    } else {
      finalHeight = contentHeight;
      finalWidth = Math.round(contentHeight * targetRatio);
    }
    offsetX = Math.round((finalWidth - contentWidth) / 2);
    offsetY = Math.round((finalHeight - contentHeight) / 2);
  } else if (preset === 'a4') {
    // A4 Portrait: 1 : 1.4142
    const targetRatio = 1 / 1.4142;
    if (contentWidth / contentHeight > targetRatio) {
      finalWidth = contentWidth;
      finalHeight = Math.round(contentWidth / targetRatio);
    } else {
      finalHeight = contentHeight;
      finalWidth = Math.round(contentHeight * targetRatio);
    }
    offsetX = Math.round((finalWidth - contentWidth) / 2);
    offsetY = Math.round((finalHeight - contentHeight) / 2);
  }

  return { itemLayouts, finalWidth, finalHeight, offsetX, offsetY };
}

// ==========================================================================
// 13. المعالجة الرسومية والرسم على Canvas (Rendering Pipeline)
// ==========================================================================
function scheduleRedraw() {
  if (redrawScheduled) return;
  redrawScheduled = true;
  requestAnimationFrame(() => {
    redrawScheduled = false;
    drawLivePreview();
  });
}

function applyFilterToContext(targetCtx) {
  if (filter === 'scan') {
    targetCtx.filter = 'contrast(170%) brightness(112%) grayscale(60%)';
  } else if (filter === 'grayscale') {
    targetCtx.filter = 'grayscale(100%)';
  } else if (filter === 'vibrant') {
    targetCtx.filter = 'saturate(190%) contrast(110%)';
  } else if (filter === 'sepia') {
    targetCtx.filter = 'sepia(90%)';
  } else if (filter === 'cold') {
    targetCtx.filter = 'hue-rotate(180deg) saturate(80%)';
  } else {
    targetCtx.filter = 'none';
  }
}

function createRoundedRectPath(targetCtx, x, y, w, h, r) {
  targetCtx.beginPath();
  if (r <= 0) {
    targetCtx.rect(x, y, w, h);
    return;
  }
  const maxR = Math.min(w / 2, h / 2);
  const rad = Math.min(r, maxR);
  targetCtx.moveTo(x + rad, y);
  targetCtx.lineTo(x + w - rad, y);
  targetCtx.arcTo(x + w, y, x + w, y + rad, rad);
  targetCtx.lineTo(x + w, y + h - rad);
  targetCtx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  targetCtx.lineTo(x + rad, y + h);
  targetCtx.arcTo(x, y + h, x, y + h - rad, rad);
  targetCtx.lineTo(x, y + rad);
  targetCtx.arcTo(x, y, x + rad, y, rad);
  targetCtx.closePath();
}

function drawItemWithEffects(targetCtx, item, x, y, w, h, index) {
  targetCtx.save();

  // 1. رسم الظل الخارجي فقط إذا كان هناك ظل
  if (shadow === 'soft') {
    targetCtx.save();
    targetCtx.shadowColor = 'rgba(0, 0, 0, 0.22)';
    targetCtx.shadowBlur = 18;
    targetCtx.shadowOffsetY = 8;
    targetCtx.fillStyle = 'rgba(0, 0, 0, 0.01)';
    createRoundedRectPath(targetCtx, x, y, w, h, radius);
    targetCtx.fill();
    targetCtx.restore();
  } else if (shadow === 'medium') {
    targetCtx.save();
    targetCtx.shadowColor = 'rgba(0, 0, 0, 0.4)';
    targetCtx.shadowBlur = 30;
    targetCtx.shadowOffsetY = 12;
    targetCtx.fillStyle = 'rgba(0, 0, 0, 0.01)';
    createRoundedRectPath(targetCtx, x, y, w, h, radius);
    targetCtx.fill();
    targetCtx.restore();
  }

  // 2. قص حواف الصورة (Clipping)
  createRoundedRectPath(targetCtx, x, y, w, h, radius);
  targetCtx.clip();

  // 3. تطبيق الفلتر
  applyFilterToContext(targetCtx);

  // 4. تطبيق التدوير والانعكاس
  targetCtx.translate(x + w / 2, y + h / 2);
  const rot = item.rotation;
  targetCtx.rotate((rot * Math.PI) / 180);

  const sx = item.flipH ? -1 : 1;
  const sy = item.flipV ? -1 : 1;
  targetCtx.scale(sx, sy);

  if (rot === 90 || rot === 270) {
    targetCtx.drawImage(item.img, -h / 2, -w / 2, h, w);
  } else {
    targetCtx.drawImage(item.img, -w / 2, -h / 2, w, h);
  }

  targetCtx.restore();

  // 5. رسم الإطار الخارجي
  if (borderWidth > 0) {
    targetCtx.save();
    createRoundedRectPath(targetCtx, x, y, w, h, radius);
    targetCtx.lineWidth = borderWidth * 2;
    targetCtx.strokeStyle = borderColor;
    targetCtx.stroke();
    targetCtx.restore();
  }

  // 6. شارة ترقيم الصور
  if (pageNumbers) {
    drawPageNumberBadge(targetCtx, x, y, w, h, index + 1);
  }
}

function drawPageNumberBadge(targetCtx, x, y, w, h, num) {
  targetCtx.save();
  const badgeSize = Math.max(26, Math.min(48, Math.round(w * 0.075)));
  const bx = x + w - badgeSize - 10;
  const by = y + h - badgeSize - 10;

  targetCtx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  targetCtx.beginPath();
  targetCtx.arc(bx + badgeSize / 2, by + badgeSize / 2, badgeSize / 2, 0, Math.PI * 2);
  targetCtx.fill();

  targetCtx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  targetCtx.lineWidth = 2;
  targetCtx.stroke();

  targetCtx.fillStyle = '#ffffff';
  targetCtx.font = `bold ${Math.round(badgeSize * 0.52)}px 'Cairo', sans-serif`;
  targetCtx.textAlign = 'center';
  targetCtx.textBaseline = 'middle';
  targetCtx.fillText(String(num), bx + badgeSize / 2, by + badgeSize / 2);
  targetCtx.restore();
}

function drawWatermarkOverlay(targetCtx, canvasW, canvasH) {
  if (!watermarkText) return;

  targetCtx.save();
  targetCtx.fillStyle = `rgba(255, 255, 255, ${watermarkOpacity})`;
  targetCtx.strokeStyle = `rgba(0, 0, 0, ${watermarkOpacity * 0.8})`;

  if (watermarkPos === 'bottom-right') {
    const fontSize = Math.max(18, Math.min(48, Math.round(canvasW * 0.032)));
    targetCtx.font = `bold ${fontSize}px 'Cairo', sans-serif`;
    targetCtx.textAlign = 'right';
    targetCtx.textBaseline = 'bottom';
    const pad = Math.max(20, canvasW * 0.025);

    targetCtx.lineWidth = 3;
    targetCtx.strokeText(watermarkText, canvasW - pad, canvasH - pad);
    targetCtx.fillText(watermarkText, canvasW - pad, canvasH - pad);
  } else if (watermarkPos === 'bottom-left') {
    const fontSize = Math.max(18, Math.min(48, Math.round(canvasW * 0.032)));
    targetCtx.font = `bold ${fontSize}px 'Cairo', sans-serif`;
    targetCtx.textAlign = 'left';
    targetCtx.textBaseline = 'bottom';
    const pad = Math.max(20, canvasW * 0.025);

    targetCtx.lineWidth = 3;
    targetCtx.strokeText(watermarkText, pad, canvasH - pad);
    targetCtx.fillText(watermarkText, pad, canvasH - pad);
  } else if (watermarkPos === 'center') {
    const fontSize = Math.max(26, Math.min(84, Math.round(canvasW * 0.065)));
    targetCtx.font = `bold ${fontSize}px 'Cairo', sans-serif`;
    targetCtx.textAlign = 'center';
    targetCtx.textBaseline = 'middle';

    targetCtx.lineWidth = 4;
    targetCtx.strokeText(watermarkText, canvasW / 2, canvasH / 2);
    targetCtx.fillText(watermarkText, canvasW / 2, canvasH / 2);
  } else if (watermarkPos === 'diagonal') {
    const fontSize = Math.max(20, Math.min(52, Math.round(canvasW * 0.04)));
    targetCtx.font = `bold ${fontSize}px 'Cairo', sans-serif`;
    targetCtx.textAlign = 'center';
    targetCtx.textBaseline = 'middle';
    targetCtx.lineWidth = 2.5;

    const stepX = 300;
    const stepY = 200;

    targetCtx.rotate((-25 * Math.PI) / 180);
    for (let x = -canvasW * 1.5; x < canvasW * 2.5; x += stepX) {
      for (let y = -canvasH * 1.5; y < canvasH * 2.5; y += stepY) {
        targetCtx.strokeText(watermarkText, x, y);
        targetCtx.fillText(watermarkText, x, y);
      }
    }
  }

  targetCtx.restore();
}

function drawOverlayText(targetCtx, canvasW, canvasH) {
  if (!overlayText || overlayText.trim() === '') return;

  targetCtx.save();
  const lines = overlayText.split('\n');
  const baseFontSize = Math.max(16, Math.min(overlaySize * (canvasW / 1000), canvasH * 0.2));
  const lineHeight = baseFontSize * 1.35;

  targetCtx.font = `bold ${baseFontSize}px ${overlayFont}`;
  targetCtx.textBaseline = 'middle';
  targetCtx.textAlign = 'center';

  let maxTextWidth = 0;
  lines.forEach((line) => {
    const w = targetCtx.measureText(line).width;
    if (w > maxTextWidth) maxTextWidth = w;
  });

  const totalTextHeight = lines.length * lineHeight;
  const padX = baseFontSize * 0.85;
  const padY = baseFontSize * 0.55;
  const boxW = maxTextWidth + padX * 2;
  const boxH = totalTextHeight + padY * 2;

  let tx = canvasW / 2;
  let ty;
  const margin = Math.max(25, canvasW * 0.03);

  if (overlayPos === 'top-center') {
    ty = margin + boxH / 2;
  } else if (overlayPos === 'center') {
    ty = canvasH / 2;
  } else {
    // bottom-center
    ty = canvasH - margin - boxH / 2;
  }

  // رسم خلفية النص
  if (overlayBg !== 'none') {
    const bgX = tx - boxW / 2;
    const bgY = ty - boxH / 2;

    if (overlayBg === 'dark') {
      targetCtx.fillStyle = 'rgba(15, 23, 42, 0.75)';
    } else if (overlayBg === 'light') {
      targetCtx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    }

    createRoundedRectPath(targetCtx, bgX, bgY, boxW, boxH, boxH * 0.2);
    targetCtx.fill();
  }

  // رسم أسطر النص
  targetCtx.fillStyle = overlayColor;
  targetCtx.shadowColor = 'rgba(0, 0, 0, 0.6)';
  targetCtx.shadowBlur = 6;
  targetCtx.shadowOffsetY = 2;

  const startY = ty - totalTextHeight / 2 + lineHeight / 2;
  lines.forEach((line, idx) => {
    targetCtx.fillText(line, tx, startY + idx * lineHeight);
  });

  targetCtx.restore();
}

// ==========================================================================
// 14. المعاينة المباشرة التفاعلية (Interactive Live Preview)
// ==========================================================================
function drawLivePreview() {
  if (items.length === 0) {
    canvas.classList.remove('visible');
    emptyState.style.display = 'flex';
    downloadGroup.hidden = true;
    resultInfo.hidden = true;
    fullExportWidth = 0;
    fullExportHeight = 0;
    return;
  }

  emptyState.style.display = 'none';
  downloadGroup.hidden = false;
  resultInfo.hidden = false;

  const layout = calculateLayoutData();
  fullExportWidth = layout.finalWidth;
  fullExportHeight = layout.finalHeight;

  // نسبة تصغير المعاينة لتكون فائقة السلاسة (60 FPS)
  const maxDim = Math.max(fullExportWidth, fullExportHeight);
  const previewScale = maxDim > PREVIEW_MAX_DIM ? PREVIEW_MAX_DIM / maxDim : 1;

  canvas.width = Math.round(fullExportWidth * previewScale);
  canvas.height = Math.round(fullExportHeight * previewScale);

  ctx.save();
  ctx.scale(previewScale, previewScale);

  // ملء الخلفية
  ctx.clearRect(0, 0, fullExportWidth, fullExportHeight);
  if (bgColor !== 'transparent') {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, fullExportWidth, fullExportHeight);
  }

  // رسم جميع الصور
  layout.itemLayouts.forEach((entry) => {
    drawItemWithEffects(
      ctx,
      entry.item,
      entry.x + layout.offsetX,
      entry.y + layout.offsetY,
      entry.w,
      entry.h,
      entry.index
    );
  });

  // رسم العلامة المائية والنص
  drawWatermarkOverlay(ctx, fullExportWidth, fullExportHeight);
  drawOverlayText(ctx, fullExportWidth, fullExportHeight);

  ctx.restore();

  canvas.classList.add('visible');
  dimensionsLabel.textContent = `${fullExportWidth} × ${fullExportHeight} px`;

  updateStatsBar();
  debounceFileSizeCalculation();
}

// تحكم الزووم المباشر على المعاينة
zoomInBtn.addEventListener('click', () => {
  currentPreviewZoom = Math.min(currentPreviewZoom + 0.25, 2.5);
  canvas.style.transform = `scale(${currentPreviewZoom})`;
});

zoomResetBtn.addEventListener('click', () => {
  currentPreviewZoom = 1;
  canvas.style.transform = `scale(1)`;
});

zoomOutBtn.addEventListener('click', () => {
  currentPreviewZoom = Math.max(currentPreviewZoom - 0.25, 0.4);
  canvas.style.transform = `scale(${currentPreviewZoom})`;
});

function debounceFileSizeCalculation() {
  if (items.length === 0) return;

  if (fileSizeDebounceTimer) {
    clearTimeout(fileSizeDebounceTimer);
  }

  const mp = (fullExportWidth * fullExportHeight) / 1000000;
  let roughMb = (format === 'jpg' || format === 'webp') ? mp * 0.22 * quality : mp * 0.75;
  if (roughMb < 0.1) roughMb = 0.1;
  fileSizeLabel.textContent = roughMb >= 1 ? `~ ${roughMb.toFixed(1)} MB` : `~ ${Math.round(roughMb * 1024)} KB`;

  fileSizeDebounceTimer = setTimeout(() => {
    const mimeType = format === 'jpg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
    const q = (format === 'jpg' || format === 'webp') ? quality : undefined;
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const sizeMb = blob.size / (1024 * 1024);
        const sizeText = sizeMb >= 1 ? `${sizeMb.toFixed(2)} MB` : `${Math.round(blob.size / 1024)} KB`;
        fileSizeLabel.textContent = `~ ${sizeText}`;
      },
      mimeType,
      q
    );
  }, 300);
}

// ==========================================================================
// 15. توليد الكانفاس بالدقة الأصلية الكاملة 100% للتصدير
// ==========================================================================
function createFullResolutionCanvas() {
  const layout = calculateLayoutData();
  const fullCanvas = document.createElement('canvas');
  fullCanvas.width = layout.finalWidth;
  fullCanvas.height = layout.finalHeight;
  const fullCtx = fullCanvas.getContext('2d', { alpha: true });

  if (bgColor !== 'transparent') {
    fullCtx.fillStyle = bgColor;
    fullCtx.fillRect(0, 0, fullCanvas.width, fullCanvas.height);
  }

  layout.itemLayouts.forEach((entry) => {
    drawItemWithEffects(
      fullCtx,
      entry.item,
      entry.x + layout.offsetX,
      entry.y + layout.offsetY,
      entry.w,
      entry.h,
      entry.index
    );
  });

  drawWatermarkOverlay(fullCtx, fullCanvas.width, fullCanvas.height);
  drawOverlayText(fullCtx, fullCanvas.width, fullCanvas.height);

  return fullCanvas;
}

// ==========================================================================
// 16. التنزيل والتصدير (PNG, JPG, WebP, PDF Single/Multi, ZIP)
// ==========================================================================
downloadBtn.addEventListener('click', async () => {
  if (items.length === 0) return;

  downloadBtn.disabled = true;
  const origText = downloadBtnText.textContent;
  downloadBtnText.textContent = 'جاري التصدير والمعالجة...';

  try {
    if (format === 'pdf') {
      await exportToPdf();
    } else {
      const fullCanvas = createFullResolutionCanvas();
      const mimeType = format === 'jpg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
      const q = (format === 'jpg' || format === 'webp') ? quality : undefined;
      const ext = format === 'jpg' ? 'jpg' : format === 'webp' ? 'webp' : 'png';

      const blob = await new Promise((resolve) => fullCanvas.toBlob(resolve, mimeType, q));
      triggerDownload(blob, `merged-image.${ext}`);
    }
  } catch (err) {
    console.error(err);
    showWarning('حدث خطأ أثناء حفظ وتصدير الملف.');
  } finally {
    downloadBtn.disabled = false;
    downloadBtnText.textContent = origText;
  }
});

async function exportToPdf() {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    showWarning('مكتبة PDF غير متاحة حالياً.');
    return;
  }

  const { jsPDF } = window.jspdf;

  if (pdfMode === 'single') {
    // تصدير التصميم المدمج كصفحة واحدة
    const fullCanvas = createFullResolutionCanvas();
    const orientation = fullCanvas.width > fullCanvas.height ? 'landscape' : 'portrait';

    const doc = new jsPDF({
      orientation: orientation,
      unit: 'px',
      format: [fullCanvas.width, fullCanvas.height]
    });

    const imgData = fullCanvas.toDataURL('image/jpeg', 0.94);
    doc.addImage(imgData, 'JPEG', 0, 0, fullCanvas.width, fullCanvas.height);
    doc.save('merged-single-page.pdf');
  } else {
    // تصدير مستند متعدد الصفحات (كل صورة في صفحة منفصلة)
    const firstDims = getItemDimensions(items[0]);
    const firstOrient = firstDims.w > firstDims.h ? 'landscape' : 'portrait';

    const doc = new jsPDF({
      orientation: firstOrient,
      unit: 'px',
      format: [firstDims.w, firstDims.h]
    });

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const dims = getItemDimensions(item);
      const orient = dims.w > dims.h ? 'landscape' : 'portrait';

      if (i > 0) {
        doc.addPage([dims.w, dims.h], orient);
      }

      const tempC = document.createElement('canvas');
      tempC.width = dims.w;
      tempC.height = dims.h;
      const tCtx = tempC.getContext('2d');

      applyFilterToContext(tCtx);
      tCtx.translate(dims.w / 2, dims.h / 2);
      tCtx.rotate((item.rotation * Math.PI) / 180);
      const sx = item.flipH ? -1 : 1;
      const sy = item.flipV ? -1 : 1;
      tCtx.scale(sx, sy);

      if (item.rotation === 90 || item.rotation === 270) {
        tCtx.drawImage(item.img, -dims.h / 2, -dims.w / 2, dims.h, dims.w);
      } else {
        tCtx.drawImage(item.img, -dims.w / 2, -dims.h / 2, dims.w, dims.h);
      }

      const imgData = tempC.toDataURL('image/jpeg', 0.94);
      doc.addImage(imgData, 'JPEG', 0, 0, dims.w, dims.h);
    }

    doc.save('multi-page-document.pdf');
  }
}

// تنزيل جميع الصور كملف ZIP
downloadZipBtn.addEventListener('click', async () => {
  if (items.length === 0) return;

  if (!window.JSZip) {
    showWarning('مكتبة ZIP غير متاحة.');
    return;
  }

  downloadZipBtn.disabled = true;
  const originalText = downloadZipBtn.innerHTML;
  downloadZipBtn.textContent = 'جاري ضغط الملفات...';

  try {
    const zip = new JSZip();

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const dims = getItemDimensions(item);

      const singleCanvas = document.createElement('canvas');
      singleCanvas.width = dims.w;
      singleCanvas.height = dims.h;
      const sCtx = singleCanvas.getContext('2d');

      applyFilterToContext(sCtx);
      sCtx.translate(dims.w / 2, dims.h / 2);
      sCtx.rotate((item.rotation * Math.PI) / 180);
      const sx = item.flipH ? -1 : 1;
      const sy = item.flipV ? -1 : 1;
      sCtx.scale(sx, sy);

      if (item.rotation === 90 || item.rotation === 270) {
        sCtx.drawImage(item.img, -dims.h / 2, -dims.w / 2, dims.h, dims.w);
      } else {
        sCtx.drawImage(item.img, -dims.w / 2, -dims.h / 2, dims.w, dims.h);
      }

      const blob = await new Promise((res) => singleCanvas.toBlob(res, 'image/png'));
      const numStr = String(i + 1).padStart(2, '0');
      zip.file(`image_${numStr}.png`, blob);
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    triggerDownload(zipBlob, 'all-images-archive.zip');
  } catch (err) {
    console.error(err);
    showWarning('حدث خطأ أثناء تجميع ملف الـ ZIP.');
  } finally {
    downloadZipBtn.disabled = false;
    downloadZipBtn.innerHTML = originalText;
  }
});

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

// زر المشاركة المباشرة
shareBtn.addEventListener('click', async () => {
  if (items.length === 0) return;

  if (format === 'pdf') {
    exportToPdf();
    return;
  }

  const ext = format === 'jpg' ? 'jpg' : format === 'webp' ? 'webp' : 'png';
  const mimeType = format === 'jpg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';

  const fullCanvas = createFullResolutionCanvas();
  const blob = await new Promise((resolve) => fullCanvas.toBlob(resolve, mimeType, quality));

  if (navigator.canShare && navigator.share) {
    try {
      const file = new File([blob], `merged-image.${ext}`, { type: mimeType });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'الصورة المدمجة',
          text: 'تم إنشاء وتصميم هذه الصورة بواسطة أداة دمج الصور و PDF الاحترافية'
        });
        return;
      }
    } catch (err) {
      // تجاهل
    }
  }

  triggerDownload(blob, `merged-image.${ext}`);
});

// ==========================================================================
// 17. المعاينة المكبرة بملء الشاشة (Lightbox Modal)
// ==========================================================================
canvasOverlay.addEventListener('click', () => {
  if (items.length === 0) return;
  lightboxImg.src = canvas.toDataURL();
  lightbox.style.display = 'flex';
  document.body.style.overflow = 'hidden';
});

function closeLightbox() {
  lightbox.style.display = 'none';
  document.body.style.overflow = '';
}

lightboxClose.addEventListener('click', closeLightbox);
lightboxBackdrop.addEventListener('click', closeLightbox);

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && lightbox.style.display === 'flex') {
    closeLightbox();
  }
});
