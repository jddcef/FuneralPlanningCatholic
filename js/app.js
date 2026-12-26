const WATERMARK_KEY = 'watermark-enabled';

// Watermark is on unless the user has switched it off.
function isWatermarkEnabled() {
  try {
    return localStorage.getItem(WATERMARK_KEY) !== 'false';
  } catch (error) {
    return true;
  }
}

function setWatermarkEnabled(enabled) {
  try {
    localStorage.setItem(WATERMARK_KEY, enabled ? 'true' : 'false');
  } catch (error) {
    console.warn('Failed to save watermark setting', error);
  }
}

// Light grey cross behind the page content, drawn as vector shapes
// (jsPDF's addImage cannot take SVG). Call before drawing page content.
function drawWatermark(doc) {
  if (!isWatermarkEnabled()) return;
  const x = 60, y = 100, size = 90, bar = size * 0.2;
  doc.saveGraphicsState();
  doc.setFillColor(234, 234, 234);
  doc.rect(x + (size - bar) / 2, y, bar, size, 'F'); // vertical bar
  doc.rect(x, y + (size - bar) / 2, size, bar, 'F'); // horizontal bar
  doc.restoreGraphicsState();
}

// Shrink the font until the text fits on one line. Returns the size used.
function fitFontSize(doc, text, maxWidth, size, minSize = 8) {
  doc.setFontSize(size);
  while (size > minSize && doc.getTextWidth(text) > maxWidth) {
    size -= 1;
    doc.setFontSize(size);
  }
  return size;
}

// Contact details as [label, value] pairs, leaving out the empty ones.
function contactRows(contactInfo) {
  return [
    [t('phone_number'), contactInfo.phone],
    [t('email_address'), contactInfo.email],
    [t('address'), contactInfo.address],
    [t('office_hours'), contactInfo.hours]
  ].filter(([, value]) => value);
}

// Break contact details into lines that fit between x and maxX. Uses the
// current font size; labels are printed on the first line of each value.
function layoutContactRows(doc, rows, x, maxX) {
  doc.setFont('helvetica', 'bold');
  const valueX = x + Math.max(0, ...rows.map(([label]) => doc.getTextWidth(`${label}:`))) + 4;
  doc.setFont('helvetica', 'normal');
  const lines = [];
  rows.forEach(([label, value]) => {
    doc.splitTextToSize(value, maxX - valueX).forEach((text, i) => {
      lines.push({ label: i === 0 ? `${label}:` : '', text });
    });
  });
  return { x, valueX, lines };
}

// Print one line from layoutContactRows.
function drawContactLine(doc, layout, line, y) {
  if (line.label) {
    doc.setFont('helvetica', 'bold');
    doc.text(line.label, layout.x, y);
  }
  doc.setFont('helvetica', 'normal');
  doc.text(line.text, layout.valueX, y);
}

// Text of an element on one line, without the line breaks used to indent the HTML.
function cleanText(node) {
  return node.textContent.replace(/\s+/g, ' ').trim();
}

// "hope, comfort" from a row of theme tags in the readings booklet.
function themeTagText(node) {
  return Array.from(node.children).map(cleanText).join(', ');
}

function showStatus(message, isError = false) {
  const $status = $('#pdf-status');
  if (!$status.length) {
    if (isError) {
      console.error(message);
    } else {
      console.log(message);
    }
    return;
  }

  $status
    .stop(true, true)
    .text(message)
    .removeClass('text-red-600 text-green-600')
    .addClass(isError ? 'text-red-600' : 'text-green-600')
    .fadeIn();

  setTimeout(() => {
    $status.fadeOut();
  }, isError ? 5000 : 3000);
}

function getStoredObject(key, fallback = {}) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.warn(`Could not parse localStorage key: ${key}`, error);
    return fallback;
  }
}

function setStoredObject(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`Could not save localStorage key: ${key}`, error);
    showStatus(t('storage_error'), true);
    return false;
  }
}

function isValidEmail(email) {
  return window.PlannerLogic ? window.PlannerLogic.isValidEmail(email) : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function hymnSearchUrl(hymn) {
  return window.PlannerLogic
    ? window.PlannerLogic.hymnSearchUrl(hymn)
    : `https://www.youtube.com/results?search_query=${encodeURIComponent(`${(hymn && hymn.title) || 'Catholic funeral'} hymn`)}`;
}

function hymnWordBlocks(hymn) {
  if (window.PlannerLogic) return window.PlannerLogic.hymnWordBlocks(hymn);
  return { copyrighted: true, blocks: [], firstLine: (hymn && hymn.firstLine) || '', credit: (hymn && hymn.copyright) || '' };
}

function isValidPhone(phone) {
  return window.PlannerLogic ? window.PlannerLogic.isValidPhone(phone) : /^[+0-9()\-\s]{6,}$/.test(phone);
}

// Utility: Group readings by type
function groupReadings(readings) {
  return window.PlannerLogic ? window.PlannerLogic.groupReadings(readings) : (() => {
    const groups = {};
    (Array.isArray(readings) ? readings : []).forEach(r => {
      if (!groups[r.type]) groups[r.type] = [];
      groups[r.type].push(r);
    });
    return groups;
  })();
}

// LocalStorage helpers
const LS_KEY = window.PlannerStorage ? window.PlannerStorage.STORAGE_KEY : "funeral-planner-v1";
function saveSelections(selections) {
  if (window.PlannerStorage) {
    const saved = window.PlannerStorage.saveSelections(selections);
    if (!saved) {
      console.warn('Failed to save selections');
      showStatus(t('storage_error'), true);
    }
    return saved;
  }

  try {
    localStorage.setItem(LS_KEY, JSON.stringify(selections));
    return true;
  } catch (error) {
    console.warn('Failed to save selections', error);
    showStatus(t('storage_error'), true);
    return false;
  }
}
function loadSelections() {
  if (window.PlannerStorage) {
    const state = window.PlannerStorage.loadSelections();
    return state && state.data ? state.data : null;
  }

  try {
    const d = localStorage.getItem(LS_KEY);
    return d ? JSON.parse(d) : null;
  } catch (error) {
    console.warn('Failed to load selections', error);
    return null;
  }
}
function clearSelections() {
  if (window.PlannerStorage) {
    return window.PlannerStorage.clearSelections();
  }

  try {
    localStorage.removeItem(LS_KEY);
    return true;
  } catch (error) {
    console.warn('Failed to clear selections', error);
    return false;
  }
}

// Semantic theme analysis using compromise.js
function analyzeThemes(text) {
  return window.PlannerLogic ? window.PlannerLogic.analyzeThemes(text) : (() => {
    if (!window.nlp) return [];

    const doc = window.nlp(text);
    const nouns = doc.nouns().out('array');
    const verbs = doc.verbs().out('array');
    const adjectives = doc.adjectives().out('array');
    void nouns; void verbs; void adjectives;

    const themes = [];
    const textLower = text.toLowerCase();

    if (textLower.includes('hope') || textLower.includes('resurrection') || textLower.includes('eternal')) {
      themes.push('hope');
    }
    if (textLower.includes('comfort') || textLower.includes('peace') || textLower.includes('consolation')) {
      themes.push('comfort');
    }
    if (textLower.includes('trust') || textLower.includes('faith') || textLower.includes('belief')) {
      themes.push('trust');
    }
    if (textLower.includes('light') || textLower.includes('salvation') || textLower.includes('deliverance')) {
      themes.push('light');
    }
    if (textLower.includes('blessed') || textLower.includes('kingdom') || textLower.includes('heaven')) {
      themes.push('blessedness');
    }
    if (textLower.includes('baptism') || textLower.includes('buried') || textLower.includes('risen')) {
      themes.push('resurrection');
    }

    return themes.length > 0 ? themes : ['general'];
  })();
}

// Populate hymn list with checkboxes and video preview
function renderHymns(saved) {
  console.log("renderHymns called with saved:", saved);
  const $list = $('#hymn-list');
  console.log("hymn-list element found:", $list.length);
  if (!$list.length) return;
  $list.empty();

  if (!window.hymns || !window.hymns.length) {
    console.warn("window.hymns is empty or undefined");
    $list.append('<p class="text-gray-500 italic">No hymns available.</p>');
    return;
  }

  console.log(`Rendering ${window.hymns.length} hymns...`);
  window.hymns.forEach((hymn, i) => {
    const checked = saved && saved.hymnIdxs && saved.hymnIdxs.includes(i);
    const searchUrl = hymnSearchUrl(hymn);
    const hymnHtml = `
      <label class="flex items-start space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
        <input type="checkbox" name="hymn" value="${i}" ${checked ? "checked" : ""} class="mt-1">
        <div class="flex-1">
          <div class="font-medium text-gray-900">${hymn.title}</div>
          <div class="text-sm text-gray-600 mb-2">${hymn.description}</div>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="watch-video-btn bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm transition-colors"
                    data-youtube="${hymn.youtube}" data-title="${hymn.title}" data-search="${searchUrl}">
              🎥 <span data-translate="watch_video">Watch Video</span>
            </button>
            <a href="${hymn.youtube}" target="_blank" rel="noopener"
               class="bg-gray-200 hover:bg-gray-300 text-gray-800 px-3 py-1 rounded text-sm transition-colors" data-translate="open_youtube">
              Open in YouTube
            </a>
            <a href="${searchUrl}" target="_blank" rel="noopener" class="hymn-search-link bg-gray-200 hover:bg-gray-300 text-gray-800 px-3 py-1 rounded text-sm transition-colors">
              🔍 <span data-translate="search_youtube">Search YouTube</span>
            </a>
          </div>
        </div>
      </label>
    `;
    $list.append(hymnHtml);
  });

  if (window.refreshPageTranslations) {
    console.log("Calling refreshPageTranslations after rendering hymns");
    window.refreshPageTranslations();
  }
}

// Get all unique themes from readings
function getAllThemes() {
  return window.PlannerLogic ? window.PlannerLogic.getAllThemes(window.readings) : (() => {
    const set = new Set();
    window.readings.forEach(r => {
      if (r.theme && Array.isArray(r.theme)) {
        r.theme.forEach(t => set.add(t));
      }
    });
    return Array.from(set).sort();
  })();
}

// Chosen reading id for each reading type. Kept here because the theme filter
// removes readings from the page, including ones that are already chosen.
let selectedReadingIds = {};

// Render reading selection, grouped by type, with radio buttons
function renderReadings(filterTheme = "") {
  console.log("renderReadings called with theme:", filterTheme);
  const $container = $('#reading-sections');
  console.log("reading-sections element found:", $container.length);
  if (!$container.length) return;
  $container.empty();

  if (!window.readings || !window.readings.length) {
    console.warn("window.readings is empty or undefined");
    $container.append('<p class="text-gray-500 italic">No readings available.</p>');
    return;
  }

  console.log(`Rendering ${window.readings.length} readings...`);

  const byType = groupReadings(window.readings);
  Object.keys(byType).forEach(type => {
    // Translate the type if possible
    const translatedType = t(type.toLowerCase().replace(/\s+/g, '_')) || type;

    const $groupDiv = $(`
      <div class="reading-group mb-6">
        <h4 class="text-lg font-semibold text-catholic-blue mb-3">${translatedType}</h4>
        <div class="space-y-3"></div>
      </div>
    `);

    const $readingsContainer = $groupDiv.find('.space-y-3');
    const group = byType[type];

    group.forEach(r => {
      // Robust theme check: r.theme could be an array OR a string
      const readingThemes = Array.isArray(r.theme) ? r.theme : (r.theme ? [r.theme] : []);
      if (filterTheme && !readingThemes.includes(filterTheme)) return;

      const id = `${type.replace(/\s+/g, "")}_${r.id}`;
      const checked = selectedReadingIds[type] === r.id;

      const readingHtml = `
        <label class="flex items-start space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
          <input type="radio" name="reading-${type}" value="${r.id}" ${checked ? "checked" : ""} class="mt-1">
          <div class="flex-1">
            <div class="font-medium text-gray-900">${r.title} <span class="text-sm text-gray-500">(${r.ref})</span></div>
            <div class="text-sm text-gray-600 mb-2">${r.text.substring(0, 100)}...</div>
            <div class="flex flex-wrap gap-1">
              ${readingThemes.map(theme =>
        `<span class="bg-catholic-blue text-white px-2 py-1 rounded text-xs">${theme}</span>`
      ).join('')}
            </div>
          </div>
        </label>
      `;
      $readingsContainer.append(readingHtml);
    });

    if ($readingsContainer.children().length > 0) {
      $container.append($groupDiv);
    }
  });

  if (window.refreshPageTranslations) {
    console.log("Calling refreshPageTranslations after rendering readings");
    window.refreshPageTranslations();
  }
}

// Populate theme filter dropdown
function renderThemeFilter() {
  const themes = getAllThemes();
  const $select = $('#theme-filter');
  $select.find('option:not(:first)').remove();

  themes.forEach(t => {
    $select.append(`<option value="${t}">${t.charAt(0).toUpperCase() + t.slice(1)}</option>`);
  });
}

// Gather selected hymns/readings and return as object
function getSelections() {
  // Hymns
  const hymnIdxs = $('input[name="hymn"]:checked').map(function () {
    return parseInt($(this).val(), 10);
  }).get();
  const hymns = hymnIdxs.map(idx => window.hymns[idx]);

  // Readings (one per type)
  const readingSelections = {};
  const readingIds = {};
  const byType = groupReadings(window.readings);

  Object.keys(byType).forEach(type => {
    const reading = byType[type].find(r => r.id === selectedReadingIds[type]);
    if (reading) {
      readingSelections[type] = reading;
      readingIds[type] = reading.id;
    }
  });

  return { hymns, hymnIdxs, readings: readingSelections, readingIds };
}

function getSavedSelections() {
  const sel = loadSelections();
  if (!sel) return { hymns: [], hymnIdxs: [], readings: {}, readingIds: {} };

  // Map indices to hymn objects for compatibility
  const hymns = (sel.hymns || []).map(idx => window.hymns[idx]);
  const readings = {};
  Object.keys(sel.readings || {}).forEach(type => {
    const r = window.readings.find(rd => rd.id === sel.readings[type]);
    if (r) readings[type] = r;
  });

  return { hymns, hymnIdxs: sel.hymns, readings, readingIds: sel.readings };
}

// Save on every selection
function attachHymnListeners() {
  $(document).on('change', 'input[name="hymn"]', function () {
    const selections = getSelections();
    saveSelections({
      hymns: selections.hymnIdxs,
      readings: selections.readingIds
    });
    displayDefaultBooklet();
  });
}

function attachReadingListeners() {
  $(document).on('change', 'input[type="radio"][name^="reading-"]', function () {
    selectedReadingIds[this.name.replace('reading-', '')] = this.value;
    const selections = getSelections();
    saveSelections({
      hymns: selections.hymnIdxs,
      readings: selections.readingIds
    });
    displayDefaultBooklet();
  });
}

// Video modal functionality
function attachVideoListeners() {
  $(document).on('click', '.watch-video-btn', function () {
    const youtubeUrl = $(this).data('youtube');
    const title = $(this).data('title');
    const videoId = youtubeUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)?.[1];
    $('#video-search-link').attr('href', $(this).data('search') || hymnSearchUrl({ title }));

    if (videoId) {
      $('#video-title').text(title);
      $('#video-container').html(`
        <iframe width="100%" height="100%" 
                src="https://www.youtube.com/embed/${videoId}" 
                frameborder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowfullscreen>
        </iframe>
      `);
      $('#video-modal').removeClass('hidden');
    }
  });

  $('#close-video').on('click', function () {
    $('#video-modal').addClass('hidden');
    $('#video-container').empty();
  });

  // Close modal when clicking outside
  $('#video-modal').on('click', function (e) {
    if (e.target === this) {
      $(this).addClass('hidden');
      $('#video-container').empty();
    }
  });
}

// Document preview functionality
function attachDocumentListeners() {
  $(document).on('click', '.download-btn', function () {
    const type = $(this).data('type');
    const format = $(this).data('format');
    const template = document.getElementById(`${type}-template`);

    if (template) {
      $('#document-content').html(template.innerHTML);

      if (type === 'readings') {
        // Populate readings
        const byType = groupReadings(window.readings);
        Object.keys(byType).forEach(readingType => {
          const containerId = `#readings-${readingType.toLowerCase().replace(/\s+/g, '-')}`;
          const $container = $(containerId);
          $container.empty();
          byType[readingType].forEach(reading => {
            const readingHtml = `
              <div class="border-l-4 border-catholic-blue pl-4 mb-4">
                <h4 class="font-medium">${reading.title}</h4>
                ${window.PlannerLogic.readingBlocks(reading).map(block =>
              `<p class="text-sm mb-2 ${block.kind === 'response' ? 'font-semibold text-gray-900' : 'text-gray-600'}">${block.text}</p>`
            ).join('')}
                <div class="reading-themes flex flex-wrap gap-1">
                  ${(reading.theme || []).map(theme =>
              `<span class="bg-catholic-blue text-white px-2 py-1 rounded text-xs">${theme}</span>`
            ).join('')}
                </div>
              </div>
            `;
            $container.append(readingHtml);
          });
        });
      }

      // "vigil_title" is the heading of the page section, not of the document
      const titleKey = type === 'vigil' ? 'vigil_title_download' : `${type}_title`;
      $('#document-title').attr('data-translate', titleKey);
      $('#generate-document-pdf')
        .attr('data-translate', `generate_${format}`)
        .off('click')
        .on('click', function () {
          const docContent = $('#document-content').html();
          if (format === 'docx') {
            generateDocumentDOCX(type, t(titleKey), docContent);
          } else {
            generateDocumentPDF(t(titleKey), docContent, type);
          }
        });

      // The templates are written in English, so translate the copy just inserted
      window.refreshPageTranslations();
      $('#document-modal').removeClass('hidden');
    }
  });

  $('#close-document').on('click', function () {
    $('#document-modal').addClass('hidden');
  });

  // Close modal when clicking outside
  $('#document-modal').on('click', function (e) {
    if (e.target === this) {
      $(this).addClass('hidden');
    }
  });
}

// Generate beautiful PDF for specific documents with rich formatting
function generateDocumentPDF(title, content, type) {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    showStatus(t('preview_error'), true);
    return;
  }

  const doc = new window.jspdf.jsPDF();
  let y = 20;

  const _addPage = () => {
    doc.addPage();
    drawWatermark(doc);
    return 20; // Return new y position
  };

  // `needed` is the space (mm) to keep free below, e.g. so that a heading
  // is not left alone at the bottom of a page.
  const _checkPageBreak = (currentY, needed = 0) => {
    if (currentY + needed > 270) {
      return _addPage();
    }
    return currentY;
  };

  // Header with beautiful styling
  doc.setFillColor(30, 58, 138); // Catholic blue
  doc.rect(0, 0, 210, 35, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  fitFontSize(doc, title, 190, 22);
  doc.text(title, 105, 22, { align: "center" });

  // Reset text style for content
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  y = 50;

  // Add watermark to first page
  drawWatermark(doc);


  // Convert HTML content to beautifully formatted text
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = content;

  // Process headings and content with rich formatting
  const processContent = (element) => {
    if (!element) return;

    if (element.nodeType === Node.TEXT_NODE) {
      const text = cleanText(element);
      if (!text) return; // indentation between tags
      const lines = doc.splitTextToSize(text, 170);
      lines.forEach(line => {
        y = _checkPageBreak(y);
        doc.text(line, 20, y);
        y += 5;
      });
      return;
    }

    const tagName = element.tagName;
    if (tagName === 'H2') {
      y = _checkPageBreak(y, 25);
      doc.setFillColor(124, 58, 237); // Catholic purple
      doc.rect(10, y - 5, 190, 10, 'F');
      doc.setFont('helvetica', 'bold');
      fitFontSize(doc, cleanText(element), 180, 18);
      doc.setTextColor(255, 255, 255);
      doc.text(cleanText(element), 105, y, { align: 'center', baseline: 'middle' });
      y += 15;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
    } else if (tagName === 'H3') {
      y = _checkPageBreak(y + 3, 25);
      doc.setFillColor(30, 58, 138); // Catholic blue
      doc.rect(15, y - 3, 180, 8, 'F');
      doc.setFont('helvetica', 'bold');
      fitFontSize(doc, cleanText(element), 170, 16);
      doc.setTextColor(255, 255, 255);
      doc.text(cleanText(element), 20, y + 1, { baseline: 'middle' });
      y += 13;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
    } else if (tagName === 'H4') {
      y = _checkPageBreak(y, 15);
      doc.setFont('helvetica', 'bold');
      fitFontSize(doc, cleanText(element), 170, 14);
      doc.setTextColor(30, 58, 138);
      doc.text(cleanText(element), 20, y);
      y += 8;
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
    } else if (tagName === 'UL') {
      y += 4;
      element.querySelectorAll('li').forEach((li) => {
        y = _checkPageBreak(y);
        doc.setFillColor(30, 58, 138); // Catholic blue instead of gold for bullets
        doc.circle(22, y - 1, 1.2, 'F');
        doc.setTextColor(0, 0, 0);
        const lines = doc.splitTextToSize(cleanText(li), 160);
        lines.forEach(line => {
          doc.text(line, 28, y);
          y += 7; // Increased spacing
          y = _checkPageBreak(y);
        });
      });
      y += 4;
    } else if (tagName === 'P') {
      y = _checkPageBreak(y);
      const lines = doc.splitTextToSize(cleanText(element), 170);
      lines.forEach(line => {
        y = _checkPageBreak(y);
        doc.text(line, 20, y);
        y += 6;
      });
      y += 4;
    } else if (element.classList.contains('reading-themes')) {
      y = _checkPageBreak(y - 2);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(100, 100, 100);
      doc.text(themeTagText(element), 20, y);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
      y += 12;
    } else {
      // Process child elements for other tags like DIV
      element.childNodes.forEach(child => {
        processContent(child);
      });
    }
  };

  processContent(tempDiv);

  // Add beautiful footer with page numbers
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    // Footer line
    doc.setDrawColor(124, 58, 237);
    doc.setLineWidth(0.5);
    doc.line(20, 280, 190, 280);

    // Page numbers with styling
    doc.setFontSize(10);
    doc.setTextColor(124, 58, 237);
    doc.text(`${t('page')} ${i} ${t('of')} ${pageCount}`, 105, 290, { align: "center" });

    // Add subtle footer watermark
    doc.setTextColor(180, 180, 180);
    doc.setFontSize(8);
    doc.text(t('catholic_funeral_planner'), 105, 295, { align: "center" });
  }

  doc.save(`${title.toLowerCase().replace(/\s+/g, '-')}.pdf`);

  // Show success message
  $('#document-modal').addClass('hidden');
  showStatus(t('pdf_generated'));
}

// Generate full planning booklet with cover page
function generateFullPlanningBooklet(outputType = 'save') {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    showStatus(t('preview_error'), true);
    return null;
  }

  const { hymns, readings } = getSelections();
  const churchName = $('#church-name').val() || t('church_name');
  const coverImage = window.coverImageData;

  const doc = new window.jspdf.jsPDF();
  let y = 20;

  const _addPage = () => {
    doc.addPage();
    drawWatermark(doc);
    return 20; // Return new y position
  };

  // `needed` is the space (mm) to keep free below, e.g. so that a heading
  // is not left alone at the bottom of a page.
  const _checkPageBreak = (currentY, needed = 0) => {
    if (currentY + needed > 270) {
      return _addPage();
    }
    return currentY;
  };

  // Beautiful cover page
  doc.setFillColor(30, 58, 138); // Catholic blue
  doc.rect(0, 0, 210, 297, 'F');

  // Add white overlay for content area
  doc.setFillColor(255, 255, 255);
  doc.rect(10, 10, 190, 277, 'F');

  // Add border
  doc.setDrawColor(217, 119, 6); // Catholic gold
  doc.setLineWidth(1.5);
  doc.rect(12, 12, 186, 273);

  // Church name at top: up to two lines, smaller if it is very long
  doc.setTextColor(30, 58, 138);
  doc.setFont('helvetica', 'bold');
  let nameSize = 28;
  doc.setFontSize(nameSize);
  let nameLines = doc.splitTextToSize(churchName, 165);
  while (nameLines.length > 2 && nameSize > 12) {
    nameSize -= 2;
    doc.setFontSize(nameSize);
    nameLines = doc.splitTextToSize(churchName, 165);
  }
  const nameLineHeight = nameSize * 0.42;
  nameLines.forEach((line, i) => {
    doc.text(line, 105, 60 + (i - (nameLines.length - 1) / 2) * nameLineHeight, { align: "center" });
  });

  // Title
  doc.setTextColor(124, 58, 237); // Catholic purple
  fitFontSize(doc, t('funeral_planning_booklet'), 165, 24);
  doc.text(t('funeral_planning_booklet'), 105, 90, { align: "center" });

  // Subtitle
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'normal');
  doc.text(t('comprehensive_guide'), 105, 110, { align: "center" });

  // The cover image and contact details share the space above the date.
  // The image gives way first; the full contact details are also on page 2.
  const coverTop = 120, coverBottom = 268, contactLineHeight = 5.5;
  const contactInfo = getContactInfo();
  const contacts = contactRows(contactInfo);
  doc.setFontSize(10);
  const coverContacts = layoutContactRows(doc, contacts, 25, 185);
  const maxContactLines = Math.floor((coverBottom - coverTop - 15 - (coverImage ? 50 : 20)) / contactLineHeight);
  const coverContactLines = coverContacts.lines.slice(0, maxContactLines);
  const contactHeight = coverContactLines.length ? 15 + coverContactLines.length * contactLineHeight : 0;

  y = 140;
  if (coverImage) {
    try {
      const { width, height } = window.coverImageSize || {};
      const box = window.PlannerLogic.fitWithin(width, height, 150, Math.min(100, coverBottom - coverTop - contactHeight - 10));
      doc.addImage(coverImage, 'JPEG', 105 - box.width / 2, coverTop, box.width, box.height);
      y = coverTop + box.height + 10;
    } catch (e) {
      console.error("Cover image error:", e);
    }
  }

  // Contact Information on cover page
  if (coverContactLines.length) {
    doc.setFillColor(124, 58, 237); // Catholic purple
    doc.rect(20, y - 5.5, 170, 8, 'F');
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text(t('contact_information'), 105, y, { align: 'center' });
    y += 10;

    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    coverContactLines.forEach(line => {
      drawContactLine(doc, coverContacts, line, y);
      y += contactLineHeight;
    });
  }

  // Date
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(128, 128, 128);
  const today = new Date().toLocaleDateString();
  doc.text(`${t('generated_on')}: ${today}`, 105, 278, { align: "center" });

  // Add new page for content
  y = _addPage();

  // Content header
  doc.setFillColor(124, 58, 237); // Catholic purple
  doc.rect(0, 0, 210, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  fitFontSize(doc, t('funeral_planning_details'), 190, 24);
  doc.text(t('funeral_planning_details'), 105, 25, { align: "center" });

  // Reset text color for content
  doc.setTextColor(0, 0, 0);
  y = 50;

  // Contact Information Section
  if (contacts.length) {
    doc.setFillColor(30, 58, 138); // Catholic blue
    doc.rect(10, y - 8, 190, 10, 'F');
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text(t('contact_information'), 15, y);
    y += 12;

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    const layout = layoutContactRows(doc, contacts, 20, 190);
    layout.lines.forEach(line => {
      y = _checkPageBreak(y);
      drawContactLine(doc, layout, line, y);
      y += 7;
    });
    y += 8;
  }

  // Order of Service Section
  y = _checkPageBreak(y);
  doc.setFillColor(124, 58, 237); // Catholic purple
  doc.rect(10, y - 8, 190, 10, 'F');
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(t('order_of_service'), 15, y);
  y += 12;

  // Funeral Mass Order
  y = _checkPageBreak(y);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 138);
  doc.text(t('funeral_mass_full_service'), 15, y);
  y += 8;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  const massOrder = [
    `1. ${t('reception_of_body')}`, `2. ${t('opening_prayer')}`, `3. ${t('liturgy_of_the_word')}`,
    `   • ${t('first_reading')}`, `   • ${t('responsorial_psalm')}`, `   • ${t('second_reading')}`,
    `   • ${t('gospel_acclamation')}`, `   • ${t('gospel_reading')}`, `   • ${t('homily')}`,
    `4. ${t('liturgy_of_the_eucharist')}`, `   • ${t('preparation_of_gifts')}`, `   • ${t('eucharistic_prayer')}`,
    `   • ${t('communion')}`, `5. ${t('final_commendation')}`, `6. ${t('procession_to_committal')}`
  ];
  massOrder.forEach(item => { y = _checkPageBreak(y); doc.text(item, item.startsWith(' ') ? 25 : 20, y); y += 5; });
  y += 8;

  // Funeral Service Order
  y = _checkPageBreak(y);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 138);
  doc.text(t('funeral_service_without_eucharist'), 15, y);
  y += 8;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  const serviceOrder = [
    `1. ${t('reception_of_body')}`, `2. ${t('opening_prayer')}`, `3. ${t('liturgy_of_the_word')}`,
    `   • ${t('first_reading')}`, `   • ${t('responsorial_psalm')}`, `   • ${t('second_reading')}`,
    `   • ${t('gospel_acclamation')}`, `   • ${t('gospel_reading')}`, `   • ${t('homily')}`,
    `4. ${t('final_commendation')}`, `5. ${t('procession_to_committal')}`
  ];
  serviceOrder.forEach(item => { y = _checkPageBreak(y); doc.text(item, item.startsWith(' ') ? 25 : 20, y); y += 5; });
  y += 8;

  // Vigil Order
  y = _checkPageBreak(y);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 138);
  doc.text(t('vigil_service_evening_before'), 15, y);
  y += 8;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  const vigilOrder = [
    `1. ${t('opening_prayer')}`, `2. ${t('scripture_reading')}`, `3. ${t('responsorial_psalm')}`,
    `4. ${t('gospel_reading')}`, `5. ${t('homily_or_reflection')}`, `6. ${t('intercessions')}`,
    `7. ${t('lords_prayer')}`, `8. ${t('final_blessing')}`
  ];
  vigilOrder.forEach(item => { y = _checkPageBreak(y); doc.text(item, 20, y); y += 5; });
  y += 8;

  // Hymns section
  y = _checkPageBreak(y, 35);
  doc.setFillColor(124, 58, 237); // Catholic purple
  doc.rect(10, y - 8, 190, 10, 'F');
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(t('selected_hymns'), 15, y);
  y += 12;

  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);

  if (hymns.length === 0) {
    y = _checkPageBreak(y);
    doc.text(t('no_hymns_selected'), 20, y);
    y += 7;
  } else {
    hymns.forEach((hymn, index) => {
      y = _checkPageBreak(y, 25);
      doc.setFillColor(217, 119, 6); // Catholic gold
      doc.rect(15, y - 5, 180, 7, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      doc.text(`${index + 1}. ${hymn.title}`, 20, y);
      y += 8;

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
      const hymnDescLines = doc.splitTextToSize(hymn.description, 170);
      hymnDescLines.forEach(line => {
        y = _checkPageBreak(y);
        doc.text(line, 25, y);
        y += 5;
      });

      // Hymn words (public domain) or copyright note
      const words = hymnWordBlocks(hymn);
      doc.setFontSize(11);
      if (!words.copyrighted) {
        words.blocks.forEach(block => {
          y += 2;
          const label = block.kind === 'refrain' ? `${t('hymn_refrain')}:` : `${block.number}.`;
          doc.setFont('helvetica', block.kind === 'refrain' ? 'italic' : 'normal');
          const textX = 25 + Math.max(15, doc.getTextWidth(label) + 2);
          block.text.split('\n').forEach((line, lineIndex) => {
            doc.splitTextToSize(line, 145).forEach((part, partIndex) => {
              y = _checkPageBreak(y);
              if (lineIndex === 0 && partIndex === 0) doc.text(label, 25, y);
              doc.text(part, textX, y);
              y += 5;
            });
          });
        });
        doc.setFont('helvetica', 'normal');
      } else {
        y += 2;
        y = _checkPageBreak(y);
        doc.setFont('helvetica', 'italic');
        doc.text(`"${words.firstLine} ..."`, 25, y);
        y += 5;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.splitTextToSize(t('hymn_copyright_note'), 165).forEach(line => {
          y = _checkPageBreak(y);
          doc.text(line, 25, y);
          y += 4.5;
        });
      }
      if (words.credit) {
        y += 1;
        y = _checkPageBreak(y);
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text(words.credit, 25, y);
        y += 5;
      }

      doc.setTextColor(128, 128, 128);
      doc.setFontSize(10);
      y = _checkPageBreak(y);
      doc.text(`YouTube: ${hymn.youtube}`, 25, y);
      y += 8;
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
    });
  }
  y += 8;

  // Readings section
  y = _checkPageBreak(y, 35);
  doc.setFillColor(30, 58, 138); // Catholic blue
  doc.rect(10, y - 8, 190, 10, 'F');
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(t('selected_readings'), 15, y);
  y += 12;

  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);

  const readingTypes = Object.keys(readings);
  if (readingTypes.length === 0) {
    y = _checkPageBreak(y);
    doc.text(t('no_readings_selected'), 20, y);
    y += 7;
  } else {
    readingTypes.forEach(type => {
      const reading = readings[type];
      if (reading) {
        y = _checkPageBreak(y, 20);
        doc.setFillColor(124, 58, 237); // Catholic purple
        doc.rect(15, y - 5, 180, 7, 'F');
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(255, 255, 255);
        doc.text(`${t(type.toLowerCase().replace(/\s/g, '_'))}: ${reading.title} (${reading.ref})`, 20, y);
        y += 8;

        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(0, 0, 0);
        window.PlannerLogic.readingBlocks(reading).forEach((block, i) => {
          if (i > 0) y += 2;
          doc.setFont('helvetica', block.kind === 'response' ? 'bold' : 'normal');
          doc.splitTextToSize(block.text, 170).forEach(line => {
            y = _checkPageBreak(y);
            doc.text(line, 20, y);
            y += 5;
          });
        });
        doc.setFont('helvetica', 'normal');
        y += 7;
      }
    });

    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.splitTextToSize(t('readings_credit'), 170).forEach(line => {
      y = _checkPageBreak(y);
      doc.text(line, 20, y);
      y += 4.5;
    });
  }

  // Beautiful footer with page numbers (not on the cover, which has its own border)
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 2; i <= pageCount; i++) {
    doc.setPage(i);
    // Footer line
    doc.setDrawColor(124, 58, 237);
    doc.setLineWidth(0.5);
    doc.line(20, 280, 190, 280);

    // Page numbers
    doc.setFontSize(10);
    doc.setTextColor(124, 58, 237);
    doc.text(`${t('page')} ${i} ${t('of')} ${pageCount}`, 105, 290, { align: "center" });

    // Footer watermark
    doc.setTextColor(180, 180, 180);
    doc.setFontSize(8);
    doc.text(t('catholic_funeral_planner'), 105, 295, { align: "center" });
  }

  if (outputType === 'save') {
    doc.save(`${churchName.replace(/\s+/g, '-')}-funeral-planning-booklet.pdf`);
    showStatus(t('full_planning_booklet_generated'));
  } else if (outputType === 'arraybuffer') {
    return doc.output('arraybuffer');
  } else {
    return doc.output('datauristring');
  }
}

// Incremented on every preview request so an older, slower render can tell
// it has been superseded and stop, instead of appending duplicate pages.
let bookletPreviewRun = 0;

async function displayDefaultBooklet() {
  const run = ++bookletPreviewRun;
  const viewer = document.getElementById('pdf-viewer');
  if (!viewer || !window.pdfjsLib) {
    if (viewer) viewer.innerHTML = '<p>Preview is not available.</p>';
    return;
  }

  viewer.innerHTML = `<div class="text-center p-8"><p class="text-lg text-gray-600">${t('generating_preview')}...</p></div>`;

  try {
    const pdfOutput = generateFullPlanningBooklet('arraybuffer');
    const loadingTask = pdfjsLib.getDocument({ data: pdfOutput });
    const pdf = await loadingTask.promise;
    if (run !== bookletPreviewRun) return;

    const pages = document.createDocumentFragment();
    const scale = 1.2;

    // Render pages in spreads (2 pages side-by-side)
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: scale });

      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;
      canvas.classList.add('shadow-xl', 'mb-4');

      const renderContext = {
        canvasContext: context,
        viewport: viewport
      };
      await page.render(renderContext).promise;
      if (run !== bookletPreviewRun) return;

      pages.appendChild(canvas);
    }

    viewer.replaceChildren(pages);
  } catch (error) {
    if (run !== bookletPreviewRun) return;
    viewer.innerHTML = `<div class="text-center p-8"><p class="text-red-600">${t('preview_error')}</p></div>`;
  }
}

// Reset functionality
function attachResetListener() {
  $('#reset-app').on('click', function (e) {
    e.preventDefault();
    clearSelections();
    selectedReadingIds = {};
    $('#theme-filter').val('');
    renderHymns();
    renderReadings();
    displayDefaultBooklet();
  });
}

// Read an uploaded image as an upright JPEG. Drawing it on a canvas applies the
// rotation stored in phone photos and turns any format the browser can open
// into one that the PDF and Word libraries accept.
function readCoverImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = function () {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d');
      context.fillStyle = '#ffffff'; // JPEG has no transparency
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve({ data: canvas.toDataURL('image/jpeg', 0.9), width: canvas.width, height: canvas.height });
    };
    image.onerror = function () {
      URL.revokeObjectURL(url);
      reject(new Error('Could not open image'));
    };
    image.src = url;
  });
}

// Take parameters out of the address bar once the user has changed what they
// set, so that reloading the page does not bring the old values back.
function forgetUrlParams(names) {
  try {
    const url = new URL(window.location.href);
    if (!names.some(name => url.searchParams.has(name))) return;
    names.forEach(name => url.searchParams.delete(name));
    window.history.replaceState(null, '', url);
  } catch (error) {
    console.warn('Could not update the page address', error);
  }
}

// Church customization functionality
function attachChurchCustomizationListeners() {
  // Cover image change
  $('#change-cover-image').on('click', function () {
    $('#cover-image-input').click();
  });

  $('#cover-image-preview').on('click', function () {
    $('#cover-image-input').click();
  });

  $('#cover-image-input').on('change', function (e) {
    const file = e.target.files[0];
    if (file) {
      readCoverImage(file).then(({ data, width, height }) => {
        $('#cover-image-preview').html(`
          <img src="${data}" alt="Cover Image" class="w-full h-full object-cover rounded-lg">
        `);
        // Store the image data
        window.coverImageData = data;
        window.coverImageSize = { width, height };
        displayDefaultBooklet();
      }).catch((error) => {
        console.warn('Cover image not used', error);
        showStatus(t('cover_image_error'), true);
      });
    }
  });

  // Save church name to localStorage
  $('#church-name').on('input', function() {
    try {
      localStorage.setItem('church-name', $(this).val());
    } catch (error) {
      console.warn('Failed to save church name', error);
      showStatus(t('storage_error'), true);
    }
    forgetUrlParams(['church_name']);
    displayDefaultBooklet();
  });

  // Watermark on/off (affects PDF downloads and the booklet preview)
  $('#watermark-toggle')
    .prop('checked', isWatermarkEnabled())
    .on('change', function () {
      setWatermarkEnabled(this.checked);
      displayDefaultBooklet();
    });

  // Load saved church name
  let savedChurchName = null;
  try {
    savedChurchName = localStorage.getItem('church-name');
  } catch (error) {
    console.warn('Failed to load church name', error);
  }
  if (savedChurchName) {
    $('#church-name').val(savedChurchName);
  }

  // Check URL parameters for church customization
  const urlParams = new URLSearchParams(window.location.search);
  const urlChurchName = urlParams.get('church_name');
  if (urlChurchName) {
    $('#church-name').val(urlChurchName);
    try {
      localStorage.setItem('church-name', urlChurchName);
    } catch (error) {
      console.warn('Failed to persist church name from URL', error);
    }
  }
}

// Contact customization functionality
function attachContactCustomizationListeners() {
  // Toggle edit mode
  $('#toggle-contact-edit').on('click', function () {
    $('#contact-view-mode').addClass('hidden');
    $('#contact-edit-mode').removeClass('hidden');
    $(this).text(t('editing'));
  });

  // Cancel edit
  $('#cancel-contact-edit').on('click', function () {
    $('#contact-edit-mode').addClass('hidden');
    $('#contact-view-mode').removeClass('hidden');
    $('#toggle-contact-edit').text(t('customize'));
    // Reset form to current values
    loadContactInfo();
  });

  // Save contact info
  $('#save-contact-info').on('click', function() {
    const email = $('#contact-email-input').val().trim();
    const phone = $('#contact-phone-input').val().trim();

    if (email && !isValidEmail(email)) {
      showStatus(t('invalid_contact_email'), true);
      return;
    }

    if (phone && !isValidPhone(phone)) {
      showStatus(t('invalid_contact_phone'), true);
      return;
    }

    const description = $('#contact-description-input').val().trim();
    const contactInfo = {
      description: isDefaultContactDescription(description) ? '' : description,
      phone,
      email,
      address: $('#contact-address-input').val().trim(),
      hours: $('#contact-hours-input').val().trim()
    };

    // Save to localStorage
    if (!setStoredObject('contact-info', contactInfo)) {
      return;
    }
    forgetUrlParams(Object.values(window.PlannerLogic.CONTACT_URL_PARAMS));

    // Update view mode
    loadContactInfo();

    // Switch back to view mode
    $('#contact-edit-mode').addClass('hidden');
    $('#contact-view-mode').removeClass('hidden');
    $('#toggle-contact-edit').text(t('customize'));

    // Show success message
    showStatus(t('contact_updated'));
    displayDefaultBooklet();
  });
}

// Helper to parse HTML to docx.js elements
function parseHTMLtoDocxElements(htmlContent) {
  const { Paragraph, TextRun, HeadingLevel } = window.docx;
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = htmlContent;
  const elements = [];

  const processNode = (node) => {
    if (node.nodeType === 3) { // Text node
      const text = cleanText(node);
      if (text) {
        elements.push(new Paragraph({
          children: [new TextRun(text)]
        }));
      }
    } else if (node.nodeType === 1) { // Element node
      const tagName = node.tagName;
      if (tagName === 'H2' || tagName === 'H3' || tagName === 'H4') {
        const level = tagName === 'H2' ? HeadingLevel.HEADING_1 : (tagName === 'H3' ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3);
        elements.push(new Paragraph({
          text: cleanText(node),
          heading: level,
          spacing: { before: 240, after: 120 }
        }));
      } else if (tagName === 'P') {
        elements.push(new Paragraph({
          children: [new TextRun(cleanText(node))],
          spacing: { after: 120 }
        }));
      } else if (tagName === 'UL') {
        node.querySelectorAll('li').forEach(li => {
          elements.push(new Paragraph({
            text: cleanText(li),
            bullet: { level: 0 },
            spacing: { after: 80 }
          }));
        });
      } else if (node.classList.contains('reading-themes')) {
        elements.push(new Paragraph({
          children: [new TextRun({ text: themeTagText(node), italics: true, color: '666666' })],
          spacing: { after: 240 }
        }));
      } else if (tagName === 'DIV' || tagName === 'SECTION') {
        Array.from(node.childNodes).forEach(child => processNode(child));
      }
    }
  };

  Array.from(tempDiv.childNodes).forEach(child => processNode(child));
  return elements;
}

// Generate DOCX for individual documents
function generateDocumentDOCX(type, title, content) {
  // Check if docx library is available
  if (!window.docx || !window.saveAs) {
    showStatus(t('docx_generation_not_available'), true);
    return;
  }

  const { Document, Paragraph, TextRun, HeadingLevel, Packer } = window.docx;

  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({
          text: title,
          heading: HeadingLevel.HEADING_1,
          spacing: { after: 400 }
        }),
        ...parseHTMLtoDocxElements(content)
      ]
    }]
  });
  
  // Generate and save the document
  window.docx.Packer.toBlob(doc)
    .then(blob => {
      const fileName = `${type}_document.docx`;
      saveAs(blob, fileName);
      showStatus(t('docx_generated'));
    })
    .catch((error) => {
      console.error('DOCX generation failed', error);
      showStatus(t('docx_generation_failed'), true);
    });
}

// Generate DOCX for full planning booklet
function generateFullPlanningBookletDOCX() {
  const { hymns, readings } = getSelections();
  const churchName = $('#church-name').val() || t('church_name');
  const contactInfo = getContactInfo();
  const coverImage = window.coverImageData;

  if (!window.docx || !window.saveAs) {
    showStatus(t('docx_generation_not_available'), true);
    return;
  }

  const { Paragraph, TextRun, HeadingLevel, AlignmentType, ShadingType, Packer, ImageRun, Document, PageBreak } = window.docx;

  const CATHOLIC_BLUE = "1e3a8a";
  const CATHOLIC_PURPLE = "7c3aed";
  const CATHOLIC_GOLD = "d97706";
  const WHITE = "FFFFFF";
  const GREY = "808080";

  const docChildren = [];

  // Helper to create a shaded title paragraph
  const createSectionTitle = (text, color) => new Paragraph({
    children: [new TextRun({ text, bold: true, size: 36, color: WHITE })],
    shading: { type: ShadingType.CLEAR, fill: color },
    spacing: { before: 400, after: 200 },
    alignment: AlignmentType.CENTER
  });

  // --- Cover Page ---
  docChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: churchName, bold: true, size: 48, color: CATHOLIC_BLUE })],
      spacing: { before: 800, after: 400 }
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: t('funeral_planning_booklet'), bold: true, size: 36, color: CATHOLIC_PURPLE })],
      spacing: { after: 200 }
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: t('comprehensive_guide'), size: 24, italics: true, color: GREY })],
      spacing: { after: 600 }
    })
  );

  // Add cover image if exists
  if (coverImage) {
    const { width, height } = window.coverImageSize || {};
    const box = window.PlannerLogic.fitWithin(width, height, 450, 300);
    docChildren.push(new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new ImageRun({
          type: 'jpg',
          data: coverImage.split(',')[1],
          transformation: { width: Math.round(box.width), height: Math.round(box.height) },
        }),
      ],
      spacing: { after: 600 }
    }));
  }

  if (contactInfo.phone || contactInfo.email || contactInfo.address || contactInfo.hours) {
    docChildren.push(
      new Paragraph({ text: t('contact_information'), bold: true, size: 28, spacing: { before: 200, after: 100 } })
    );
    if (contactInfo.phone) docChildren.push(new Paragraph({ children: [new TextRun({ text: `${t('phone_number')}: `, bold: true }), new TextRun(contactInfo.phone)] }));
    if (contactInfo.email) docChildren.push(new Paragraph({ children: [new TextRun({ text: `${t('email_address')}: `, bold: true }), new TextRun(contactInfo.email)] }));
    if (contactInfo.address) {
      docChildren.push(new Paragraph({ children: [new TextRun({ text: `${t('address')}: `, bold: true })] }));
      contactInfo.address.split('\n').forEach(line => {
        docChildren.push(new Paragraph({ text: line, indent: { left: 400 } }));
      });
    }
    if (contactInfo.hours) docChildren.push(new Paragraph({ children: [new TextRun({ text: `${t('office_hours')}: `, bold: true }), new TextRun(contactInfo.hours)] }));
  }

  docChildren.push(new Paragraph({ children: [new PageBreak()] }));

  // --- Order of Service ---
  docChildren.push(createSectionTitle(t('order_of_service'), CATHOLIC_PURPLE));

  const addServiceOutline = (title, items) => {
    docChildren.push(new Paragraph({ text: title, heading: HeadingLevel.HEADING_1, spacing: { before: 400, after: 200 }, color: CATHOLIC_BLUE }));
    items.forEach(item => {
      docChildren.push(new Paragraph({
        text: item.text,
        bullet: { level: item.level },
        spacing: { before: 100 }
      }));
    });
  };

  addServiceOutline(t('funeral_mass_full_service'), [
    { text: t('reception_of_body'), level: 0 }, { text: t('opening_prayer'), level: 0 }, { text: t('liturgy_of_the_word'), level: 0 },
    { text: t('first_reading'), level: 1 }, { text: t('responsorial_psalm'), level: 1 }, { text: t('second_reading'), level: 1 },
    { text: t('gospel_acclamation'), level: 1 }, { text: t('gospel_reading'), level: 1 }, { text: t('homily'), level: 1 },
    { text: t('liturgy_of_the_eucharist'), level: 0 }, { text: t('preparation_of_gifts'), level: 1 }, { text: t('eucharistic_prayer'), level: 1 },
    { text: t('communion'), level: 1 }, { text: t('final_commendation'), level: 0 }, { text: t('procession_to_committal'), level: 0 }
  ]);

  addServiceOutline(t('funeral_service_without_eucharist'), [
    { text: t('reception_of_body'), level: 0 }, { text: t('opening_prayer'), level: 0 }, { text: t('liturgy_of_the_word'), level: 0 },
    { text: t('first_reading'), level: 1 }, { text: t('responsorial_psalm'), level: 1 }, { text: t('second_reading'), level: 1 },
    { text: t('gospel_acclamation'), level: 1 }, { text: t('gospel_reading'), level: 1 }, { text: t('homily'), level: 1 },
    { text: t('final_commendation'), level: 0 }, { text: t('procession_to_committal'), level: 0 }
  ]);

  addServiceOutline(t('vigil_service_evening_before'), [
    { text: t('opening_prayer'), level: 0 }, { text: t('scripture_reading'), level: 0 }, { text: t('responsorial_psalm'), level: 0 },
    { text: t('gospel_reading'), level: 0 }, { text: t('homily_or_reflection'), level: 0 }, { text: t('intercessions'), level: 0 },
    { text: t('lords_prayer'), level: 0 }, { text: t('final_blessing'), level: 0 }
  ]);

  docChildren.push(new Paragraph({ children: [new PageBreak()] }));

  // --- Selections Section ---
  docChildren.push(createSectionTitle(t('hymn_selection'), CATHOLIC_GOLD));
  if (hymns.length > 0) {
    hymns.forEach(hymn => {
      docChildren.push(new Paragraph({ text: hymn.title, heading: HeadingLevel.HEADING_2, spacing: { before: 200 } }));
      const words = hymnWordBlocks(hymn);
      if (!words.copyrighted) {
        words.blocks.forEach(block => {
          const prefix = block.kind === 'refrain' ? `${t('hymn_refrain')}: ` : `${block.number}. `;
          docChildren.push(new Paragraph({
            indent: { left: 400 },
            spacing: { after: 160 },
            children: block.text.split('\n').map((line, i) => new TextRun({
              text: i === 0 ? prefix + line : line,
              italics: block.kind === 'refrain',
              ...(i > 0 ? { break: 1 } : {})
            }))
          }));
        });
      } else {
        docChildren.push(new Paragraph({
          indent: { left: 400 },
          children: [new TextRun({ text: `"${words.firstLine} ..."`, italics: true })]
        }));
        docChildren.push(new Paragraph({
          indent: { left: 400 },
          children: [new TextRun({ text: t('hymn_copyright_note'), size: 18, color: GREY })]
        }));
      }
      if (words.credit) {
        docChildren.push(new Paragraph({
          indent: { left: 400 },
          spacing: { after: 200 },
          children: [new TextRun({ text: words.credit, size: 18, color: GREY })]
        }));
      }
    });
  } else {
    docChildren.push(new Paragraph({ text: t('no_hymns_selected'), italics: true }));
  }

  docChildren.push(createSectionTitle(t('reading_selection'), CATHOLIC_BLUE));
  const readingTypes = Object.keys(readings);
  if (readingTypes.length > 0) {
    readingTypes.forEach(type => {
      const reading = readings[type];
      docChildren.push(new Paragraph({ text: `${t(type.toLowerCase().replace(/\s/g, '_'))}: ${reading.title}`, heading: HeadingLevel.HEADING_2, spacing: { before: 200 } }));
      docChildren.push(new Paragraph({ text: reading.ref, bold: true, indent: { left: 400 } }));
      window.PlannerLogic.readingBlocks(reading).forEach(block => {
        docChildren.push(new Paragraph({
          children: [new TextRun({ text: block.text, bold: block.kind === 'response' })],
          indent: { left: 400 },
          spacing: { after: 100 }
        }));
      });
    });
    docChildren.push(new Paragraph({
      spacing: { before: 200 },
      children: [new TextRun({ text: t('readings_credit'), size: 18, color: GREY })]
    }));
  } else {
    docChildren.push(new Paragraph({ text: t('no_readings_selected'), italics: true }));
  }

  const doc = new Document({
    sections: [{
      properties: {},
      children: docChildren
    }]
  });

  Packer.toBlob(doc)
    .then(blob => {
      saveAs(blob, `${churchName.replace(/\s/g, '_')}_Planning_Booklet.docx`);
      showStatus(t('docx_generated'));
    })
    .catch((error) => {
      console.error('Full DOCX generation failed', error);
      showStatus(t('docx_generation_failed'), true);
    });
}

// Contact details in use on the page and in the booklets
let currentContactInfo = {};

function getContactInfo() {
  return currentContactInfo;
}

// The standard description counts as "not set", so it follows the page language.
function isDefaultContactDescription(text) {
  return Object.values(window.translations).some(strings => strings.contact_description_text === text);
}

function fillContactForm(contactInfo) {
  $('#contact-description-input').val(contactInfo.description || t('contact_description_text'));
  $('#contact-phone-input').val(contactInfo.phone || '');
  $('#contact-email-input').val(contactInfo.email || '');
  $('#contact-address-input').val(contactInfo.address || '');
  $('#contact-hours-input').val(contactInfo.hours || '');
}

// Load contact information from localStorage and the parish link (link takes precedence)
function loadContactInfo() {
  currentContactInfo = window.PlannerLogic.mergeContactInfo(
    getStoredObject('contact-info', {}),
    window.location.search
  );
  if (isDefaultContactDescription(currentContactInfo.description)) {
    currentContactInfo.description = '';
  }

  fillContactForm(currentContactInfo);
  updateContactDisplay(currentContactInfo);
}

// Update contact display
function updateContactDisplay(contactInfo) {
  if (contactInfo.description) {
    $('#contact-description').removeAttr('data-translate').text(contactInfo.description);
  } else {
    $('#contact-description').attr('data-translate', 'contact_description_text').html(t('contact_description_text'));
  }

  if (contactInfo.phone) {
    $('#contact-phone').removeAttr('data-translate').empty().append(
      document.createTextNode('📞 '),
      $('<a class="hover:text-blue-800"></a>').attr('href', `tel:${contactInfo.phone}`).text(contactInfo.phone)
    );
  } else {
    $('#contact-phone').attr('data-translate', 'contact_view_phone').html(t('contact_view_phone'));
  }

  if (contactInfo.email) {
    $('#contact-email').removeAttr('data-translate').empty().append(
      document.createTextNode('✉️ '),
      $('<a class="hover:text-blue-800"></a>').attr('href', `mailto:${contactInfo.email}`).text(contactInfo.email)
    );
  } else {
    $('#contact-email').attr('data-translate', 'contact_view_email').html(t('contact_view_email'));
  }

  if (contactInfo.address) {
    $('#contact-address').removeAttr('data-translate').text(`📍 ${contactInfo.address}`);
  } else {
    $('#contact-address').attr('data-translate', 'contact_view_address').html(t('contact_view_address'));
  }

  if (contactInfo.hours) {
    $('#contact-hours').removeAttr('data-translate').text(`🕒 ${contactInfo.hours}`);
  } else {
    $('#contact-hours').attr('data-translate', 'contact_view_hours').html(t('contact_view_hours'));
  }
}

// Smooth scrolling navigation
function attachNavigationListeners() {
  $('a[href^="#"]').on('click', function (e) {
    e.preventDefault();
    const target = $(this.getAttribute('href'));
    if (target.length) {
      $('html, body').animate({
        scrollTop: target.offset().top - 80
      }, 800);
    }
  });

  // Mobile menu toggle
  $('#mobile-menu-btn').on('click', function () {
    $('#mobile-menu').toggleClass('hidden');
  });
}

// Initialize the application
$(document).ready(function () {
  const saved = getSavedSelections();
  selectedReadingIds = { ...saved.readingIds };

  renderHymns(saved);
  renderThemeFilter();
  renderReadings();

  attachHymnListeners();
  attachReadingListeners();
  attachResetListener();
  attachVideoListeners();
  attachNavigationListeners();
  attachDocumentListeners();
  attachChurchCustomizationListeners();
  attachContactCustomizationListeners();

  $('#download-pdf').on('click', function () { generateFullPlanningBooklet('save'); });
  $('#download-docx').on('click', generateFullPlanningBookletDOCX);

  // Theme filter change
  $('#theme-filter').on('change', function () {
    renderReadings($(this).val());
  });

  // Redraw what the translation script cannot update by itself
  $(document).on('planner:languagechange', function () {
    renderReadings($('#theme-filter').val());
    updateContactDisplay(getContactInfo());
    if ($('#contact-edit-mode').hasClass('hidden')) {
      fillContactForm(getContactInfo());
    } else {
      $('#toggle-contact-edit').text(t('editing'));
    }
    displayDefaultBooklet();
  });

  // Initialize with semantic theme analysis if compromise.js is available
  if (window.nlp) {
    // Enhance existing readings with semantic analysis
    window.readings.forEach(reading => {
      if (!reading.theme || reading.theme.length === 0) {
        reading.theme = analyzeThemes(reading.text);
      }
    });
    renderThemeFilter();
    renderReadings();
  }

  // Load saved contact info
  loadContactInfo();

  // Add URL generation button
  const urlGenButton = $('<button class="bg-catholic-purple hover:bg-purple-700 text-white px-4 py-2 rounded text-sm transition-colors" data-translate="generate_url">' + t('generate_url') + '</button>');
  $('#toggle-contact-edit').after(urlGenButton);

  // Order of Service Carousel
  const services = ['funeral-mass', 'funeral-service', 'vigil'];
  let currentServiceIndex = 0;

  function showService(serviceType, index) {
    currentServiceIndex = index;
    // Update button styles
    $('.service-type-btn').removeClass('bg-catholic-blue text-white').addClass('bg-gray-200 text-gray-700');
    $(`.service-type-btn[data-service="${serviceType}"]`).removeClass('bg-gray-200 text-gray-700').addClass('bg-catholic-blue text-white');

    // Update dot styles
    $('.carousel-dot').removeClass('bg-catholic-blue').addClass('bg-gray-400 hover:bg-gray-500');
    $(`.carousel-dot[data-service="${serviceType}"]`).removeClass('bg-gray-400 hover:bg-gray-500').addClass('bg-catholic-blue');

    // Animate transition
    const detailsContainer = $('.service-details').parent();
    detailsContainer.css('opacity', 0.5);
    setTimeout(() => {
      $('.service-details').addClass('hidden');
      $(`#${serviceType}-details`).removeClass('hidden');
      detailsContainer.css('opacity', 1);
    }, 150);
  }

  // Button clicks
  $('.service-type-btn').on('click', function () {
    const serviceType = $(this).data('service');
    const serviceIndex = services.indexOf(serviceType);
    if (serviceIndex !== -1) {
      showService(serviceType, serviceIndex);
    }
  });

  // Dot clicks
  $('.carousel-dot').on('click', function () {
    const serviceType = $(this).data('service');
    const serviceIndex = services.indexOf(serviceType);
    if (serviceIndex !== -1) {
      showService(serviceType, serviceIndex);
    }
  });

  // Swipe Gestures
  const swipeArea = document.getElementById('order-of-service');
  let touchstartX = 0;
  let touchendX = 0;
  const swipeThreshold = 50; // Minimum distance for a swipe

  swipeArea.addEventListener('touchstart', e => {
    touchstartX = e.changedTouches[0].screenX;
  }, { passive: true });

  swipeArea.addEventListener('touchend', e => {
    touchendX = e.changedTouches[0].screenX;
    const deltaX = touchendX - touchstartX;

    if (Math.abs(deltaX) > swipeThreshold) {
      if (deltaX < 0) { // Swiped left
        currentServiceIndex = (currentServiceIndex + 1) % services.length;
      } else { // Swiped right
        currentServiceIndex = (currentServiceIndex - 1 + services.length) % services.length;
      }
      showService(services[currentServiceIndex], currentServiceIndex);
    }
  });

  // PDF/DOCX menu next to each download button
  function closeFormatMenus() {
    $('.format-menu').addClass('hidden');
    $('.format-menu-btn').attr('aria-expanded', 'false');
  }

  $('.format-menu-btn').on('click', function () {
    const $menu = $(this).siblings('.format-menu');
    const wasOpen = !$menu.hasClass('hidden');
    closeFormatMenus();
    if (!wasOpen) {
      $menu.removeClass('hidden');
      $(this).attr('aria-expanded', 'true');
    }
  });

  // Any other click, or Escape, closes the menu
  $(document).on('click', function (e) {
    if (!$(e.target).closest('.format-menu-btn').length) closeFormatMenus();
  });
  $(document).on('keydown', function (e) {
    if (e.key === 'Escape') {
      const $trigger = $('.format-menu-btn[aria-expanded="true"]');
      closeFormatMenus();
      $trigger.trigger('focus');
    }
  });

  // The main button remembers the last format chosen for that document
  $(document).on('click', '.download-btn', function () {
    const format = $(this).data('format');
    const labelKey = `downloads_download_${format}`;
    $(this).closest('.flex').find('.download-btn').first()
      .data('format', format)
      .attr('data-translate', labelKey)
      .html(t(labelKey));
  });

  urlGenButton.on('click', function() {
    const contactInfo = getContactInfo();
    const churchName = $('#church-name').val();

    let customUrl = window.location.origin + window.location.pathname;
    const params = new URLSearchParams();

    if (churchName && churchName !== 'Catholic Church') {
      params.append('church_name', churchName);
    }

    if (contactInfo.description) params.append('contact_desc', contactInfo.description);
    if (contactInfo.phone) params.append('contact_phone', contactInfo.phone);
    if (contactInfo.email) params.append('contact_email', contactInfo.email);
    if (contactInfo.address) params.append('contact_address', contactInfo.address);
    if (contactInfo.hours) params.append('contact_hours', contactInfo.hours);

    if (params.toString()) {
      customUrl += '?' + params.toString();
    }

    // Copy to clipboard
    navigator.clipboard.writeText(customUrl).then(() => {
      showStatus(t('url_copied'));
    }).catch(() => {
      // Fallback: show URL in alert
      alert('Custom URL:\n' + customUrl);
    });
  });

  displayDefaultBooklet();
});
