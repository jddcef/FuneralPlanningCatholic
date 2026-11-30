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

// Render reading selection, grouped by type, with radio buttons
function renderReadings(filterTheme = "", saved) {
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
      const checked = saved && saved.readingIds && saved.readingIds[type] === r.id;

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
    const $sel = $(`input[name="reading-${type}"]:checked`);
    if ($sel.length) {
      const reading = window.readings.find(r => r.id === $sel.val());
      readingSelections[type] = reading;
      readingIds[type] = $sel.val();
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
      const content = template.innerHTML;
      $('#document-content').html(content);

      if (type === 'readings') {
        // Populate readings
        const byType = groupReadings(window.readings);
        Object.keys(byType).forEach(readingType => {
          const containerId = `#readings-${readingType.toLowerCase().replace(' ', '-')}`;
          const $container = $(containerId);
          $container.empty();
          byType[readingType].forEach(reading => {
            const readingHtml = `
              <div class="border-l-4 border-catholic-blue pl-4 mb-4">
                <h4 class="font-medium">${reading.title}</h4>
                <p class="text-sm text-gray-600 mb-2">${reading.text.substring(0, 150)}...</p>
                <div class="flex flex-wrap gap-1">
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

      $('#document-title').text(t(`${type}_title`));
      $('#document-modal').removeClass('hidden');

      const title = t(`${type}_title`);
      const docContent = $('#document-content').html();

      if (format === 'pdf') {
        $('#generate-document-pdf').off('click').on('click', function () {
          generateDocumentPDF(title, docContent, type);
        });
        $('#generate-document-pdf').text('Generate PDF');
      } else if (format === 'docx') {
        $('#generate-document-pdf').off('click').on('click', function () {
          generateDocumentDOCX(type, title, docContent);
        });
        $('#generate-document-pdf').text('Generate DOCX');
      }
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

  const _checkPageBreak = (currentY) => {
    if (currentY > 270) {
      return _addPage();
    }
    return currentY;
  };

  // Header with beautiful styling
  doc.setFillColor(30, 58, 138); // Catholic blue
  doc.rect(0, 0, 210, 35, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 105, 22, { align: "center" });

  // Reset text color for content
  doc.setTextColor(0, 0, 0);
  y = 45;

  // Add watermark to first page
  drawWatermark(doc);


  // Convert HTML content to beautifully formatted text
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = content;

  // Process headings and content with rich formatting
  const processContent = (element) => {
    if (!element) return;

    if (element.nodeType === Node.TEXT_NODE) {
      const lines = doc.splitTextToSize(element.textContent, 170);
      lines.forEach(line => {
        y = _checkPageBreak(y);
        doc.text(line, 20, y);
        y += 5;
      });
      return;
    }

    const tagName = element.tagName;
    if (tagName === 'H2') {
      y = _checkPageBreak(y);
      doc.setFillColor(124, 58, 237); // Catholic purple
      doc.rect(10, y - 5, 190, 10, 'F');
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      doc.text(element.textContent, 105, y, { align: 'center', baseline: 'middle' });
      y += 15;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
    } else if (tagName === 'H3') {
      y = _checkPageBreak(y);
      doc.setFillColor(30, 58, 138); // Catholic blue
      doc.rect(15, y - 3, 180, 8, 'F');
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      doc.text(element.textContent, 20, y + 1, { baseline: 'middle' });
      y += 12;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
    } else if (tagName === 'H4') {
      y = _checkPageBreak(y);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30, 58, 138);
      doc.setFont('helvetica', 'bold');
      doc.text(element.textContent, 20, y);
      y += 10;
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
        const lines = doc.splitTextToSize(li.textContent, 160);
        lines.forEach(line => {
          doc.text(line, 28, y);
          y += 7; // Increased spacing
          y = _checkPageBreak(y);
        });
      });
      y += 4;
    } else if (tagName === 'P') {
      y = _checkPageBreak(y);
      const lines = doc.splitTextToSize(element.textContent, 170);
      lines.forEach(line => {
        doc.text(line, 20, y);
        y += 7; // Increased spacing
        y = _checkPageBreak(y);
      });
      y += 4;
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

  const _checkPageBreak = (currentY) => {
    if (currentY > 270) {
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

  // Church name at top
  doc.setTextColor(30, 58, 138);
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.text(churchName, 105, 60, { align: "center" });

  // Title
  doc.setTextColor(124, 58, 237); // Catholic purple
  doc.setFontSize(24);
  doc.text(t('funeral_planning_booklet'), 105, 90, { align: "center" });

  // Subtitle
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'normal');
  doc.text(t('comprehensive_guide'), 105, 110, { align: "center" });

  // Cover Image if provided
  if (coverImage) {
    try {
      doc.addImage(coverImage, 'JPEG', 55, 120, 100, 100);
      y = 230;
    } catch (e) {
      console.error("Cover image error:", e);
      y = 140;
    }
  } else {
    y = 140;
  }

  // Contact Information on cover page
  const contactInfo = getStoredObject('contact-info', {});
  if (contactInfo.phone || contactInfo.email || contactInfo.address || contactInfo.hours) {
    doc.setFillColor(124, 58, 237); // Catholic purple
    doc.rect(20, y - 5, 170, 8, 'F');
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text(t('contact_information'), 105, y, { align: 'center' });
    y += 15;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);

    if (contactInfo.phone) {
      doc.setFont('helvetica', 'bold');
      doc.text(`${t('phone_number')}:`, 25, y);
      doc.setFont('helvetica', 'normal');
      doc.text(contactInfo.phone, 55, y);
      y += 7;
    }
    if (contactInfo.email) {
      doc.setFont('helvetica', 'bold');
      doc.text(`${t('email_address')}:`, 25, y);
      doc.setFont('helvetica', 'normal');
      doc.text(contactInfo.email, 55, y);
      y += 7;
    }
    if (contactInfo.address) {
      const addressLines = doc.splitTextToSize(contactInfo.address, 130);
      doc.setFont('helvetica', 'bold');
      doc.text(`${t('address')}:`, 25, y);
      doc.setFont('helvetica', 'normal');
      addressLines.forEach(line => {
        doc.text(line, 55, y);
        y += 7;
      });
    }
    if (contactInfo.hours) {
      doc.setFont('helvetica', 'bold');
      doc.text(`${t('office_hours')}:`, 25, y);
      doc.setFont('helvetica', 'normal');
      doc.text(contactInfo.hours, 55, y);
      y += 7;
    }
    y += 5;
  }

  // Date
  doc.setFontSize(12);
  doc.setTextColor(128, 128, 128);
  const today = new Date().toLocaleDateString();
  doc.text(`${t('generated_on')}: ${today}`, 105, 250, { align: "center" });

  // Add new page for content
  y = _addPage();

  // Content header
  doc.setFillColor(124, 58, 237); // Catholic purple
  doc.rect(0, 0, 210, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text(t('funeral_planning_details'), 105, 25, { align: "center" });

  // Reset text color for content
  doc.setTextColor(0, 0, 0);
  y = 50;

  // Contact Information Section
  if (contactInfo.phone || contactInfo.email || contactInfo.address || contactInfo.hours) {
    doc.setFillColor(30, 58, 138); // Catholic blue
    doc.rect(10, y - 8, 190, 10, 'F');
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text(t('contact_information'), 15, y);
    y += 12;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);

    if (contactInfo.phone) {
      y = _checkPageBreak(y);
      doc.setFont('helvetica', 'bold');
      doc.text(`${t('phone_number')}:`, 20, y);
      doc.setFont('helvetica', 'normal');
      doc.text(contactInfo.phone, 55, y);
      y += 8;
    }
    if (contactInfo.email) {
      y = _checkPageBreak(y);
      doc.setFont('helvetica', 'bold');
      doc.text(`${t('email_address')}:`, 20, y);
      doc.setFont('helvetica', 'normal');
      doc.text(contactInfo.email, 55, y);
      y += 8;
    }
    if (contactInfo.address) {
      y = _checkPageBreak(y);
      const addressLines = doc.splitTextToSize(contactInfo.address, 130);
      doc.setFont('helvetica', 'bold');
      doc.text(`${t('address')}:`, 20, y);
      doc.setFont('helvetica', 'normal');
      addressLines.forEach(line => {
        doc.text(line, 55, y);
        y += 8;
        y = _checkPageBreak(y);
      });
    }
    if (contactInfo.hours) {
      y = _checkPageBreak(y);
      doc.setFont('helvetica', 'bold');
      doc.text(`${t('office_hours')}:`, 20, y);
      doc.setFont('helvetica', 'normal');
      doc.text(contactInfo.hours, 55, y);
      y += 8;
    }
    y += 4;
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
  y = _checkPageBreak(y);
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
      y = _checkPageBreak(y);
      doc.setFillColor(217, 119, 6); // Catholic gold
      doc.rect(15, y - 3, 180, 6, 'F');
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
          block.text.split('\n').forEach((line, lineIndex) => {
            doc.splitTextToSize(line, 145).forEach((part, partIndex) => {
              y = _checkPageBreak(y);
              if (lineIndex === 0 && partIndex === 0) doc.text(label, 25, y);
              doc.text(part, 40, y);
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
  y = _checkPageBreak(y);
  doc.setFillColor(30, 58, 138); // Catholic blue
  doc.rect(10, y - 8, 190, 10, 'F');
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(t('selected_readings'), 15, y);
  y += 12;

  const readingTypes = Object.keys(readings);
  if (readingTypes.length === 0) {
    y = _checkPageBreak(y);
    doc.text(t('no_readings_selected'), 20, y);
    y += 7;
  } else {
    readingTypes.forEach(type => {
      const reading = readings[type];
      if (reading) {
        y = _checkPageBreak(y);
        doc.setFillColor(124, 58, 237); // Catholic purple
        doc.rect(15, y - 3, 180, 6, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(255, 255, 255);
        doc.text(`${t(type.toLowerCase().replace(/\s/g, '_'))}: ${reading.title} (${reading.ref})`, 20, y);
        y += 8;

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(0, 0, 0);
        const lines = doc.splitTextToSize(reading.text, 170);
        lines.forEach(line => {
          y = _checkPageBreak(y);
          doc.text(line, 20, y);
          y += 5;
        });
        y += 4;
      }
    });
  }

  // Beautiful footer with page numbers
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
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
    renderHymns();
    renderReadings("", null);
    attachHymnListeners();
    attachReadingListeners();
    displayDefaultBooklet();
  });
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
      const reader = new FileReader();
      reader.onload = function (e) {
        $('#cover-image-preview').html(`
          <img src="${e.target.result}" alt="Cover Image" class="w-full h-full object-cover rounded-lg">
        `);
        // Store the image data
        window.coverImageData = e.target.result;
        displayDefaultBooklet();
      };
      reader.readAsDataURL(file);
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

    const contactInfo = {
      description: $('#contact-description-input').val().trim(),
      phone,
      email,
      address: $('#contact-address-input').val().trim(),
      hours: $('#contact-hours-input').val().trim()
    };

    // Save to localStorage
    if (!setStoredObject('contact-info', contactInfo)) {
      return;
    }
    
    // Update view mode
    updateContactDisplay(contactInfo);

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
      const text = node.textContent.trim();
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
          text: node.textContent,
          heading: level,
          spacing: { before: 240, after: 120 }
        }));
      } else if (tagName === 'P') {
        elements.push(new Paragraph({
          children: [new TextRun(node.textContent)],
          spacing: { after: 120 }
        }));
      } else if (tagName === 'UL') {
        node.querySelectorAll('li').forEach(li => {
          elements.push(new Paragraph({
            text: li.textContent,
            bullet: { level: 0 },
            spacing: { after: 80 }
          }));
        });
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
  const contactInfo = getStoredObject('contact-info', {});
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
    docChildren.push(new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new ImageRun({
          data: coverImage.split(',')[1],
          transformation: { width: 300, height: 300 },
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
      reading.text.split('\n').forEach(line => {
        docChildren.push(new Paragraph({ text: line, indent: { left: 400 }, spacing: { after: 100 } }));
      });
    });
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

// Load contact information from localStorage or URL parameters
function loadContactInfo() {
  let contactInfo = getStoredObject('contact-info', {});
  
  // Check URL parameters for contact info
  const urlParams = new URLSearchParams(window.location.search);
  const urlContactInfo = {
    description: urlParams.get('contact_desc'),
    phone: urlParams.get('contact_phone'),
    email: urlParams.get('contact_email'),
    address: urlParams.get('contact_address'),
    hours: urlParams.get('contact_hours')
  };

  // Merge URL parameters with saved info (URL takes precedence)
  contactInfo = { ...contactInfo, ...urlContactInfo };

  // Set form values
  $('#contact-description-input').val(contactInfo.description || 'For specific guidance on Catholic funeral planning, please contact your local parish priest or funeral coordinator.');
  $('#contact-phone-input').val(contactInfo.phone || '');
  $('#contact-email-input').val(contactInfo.email || '');
  $('#contact-address-input').val(contactInfo.address || '');
  $('#contact-hours-input').val(contactInfo.hours || '');

  // Update display
  updateContactDisplay(contactInfo);
}

// Update contact display
function updateContactDisplay(contactInfo) {
  $('#contact-description').text(contactInfo.description || 'For specific guidance on Catholic funeral planning, please contact your local parish priest or funeral coordinator.');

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

  renderHymns(saved);
  renderThemeFilter();
  renderReadings("", saved);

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
    const currentSelections = getSavedSelections();
    renderReadings($(this).val(), currentSelections);
    // Re-attach listeners after re-rendering
    attachReadingListeners();
    // Mark current selections as checked
    if (currentSelections && currentSelections.readings) {
      Object.values(currentSelections.readings).forEach(reading => {
        const checkbox = $(`input[value="${reading.id}"]`);
        if (checkbox.length) {
          checkbox.prop('checked', true);
        }
      });
    }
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
    renderReadings("", saved);
  }

  // Load saved contact info
  loadContactInfo();

  // Add URL generation button
  const urlGenButton = $('<button class="bg-catholic-purple hover:bg-purple-700 text-white px-4 py-2 rounded text-sm transition-colors ml-2">' + t('generate_url') + '</button>');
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

  // Download button hover functionality
  $('.download-btn').each(function () {
    const $button = $(this);
    const $dropdown = $button.closest('.flex').find('.relative');

    $dropdown.on('mouseenter', function () {
      $(this).find('.absolute').removeClass('hidden');
    });

    $dropdown.on('mouseleave', function () {
      $(this).find('.absolute').addClass('hidden');
    });
  });

  // Update download button text when format changes
  $(document).on('click', '.download-btn', function () {
    const format = $(this).data('format');
    const $mainButton = $(this).closest('.flex').find('.download-btn').first();

    if (format === 'pdf') {
      $mainButton.html('Download <span class="font-bold">PDF</span>');
    } else if (format === 'docx') {
      $mainButton.html('Download <span class="font-bold">DOCX</span>');
    }
  });

  urlGenButton.on('click', function() {
    const contactInfo = getStoredObject('contact-info', {});
    const churchName = $('#church-name').val();

    let customUrl = window.location.origin + window.location.pathname;
    const params = new URLSearchParams();

    if (churchName && churchName !== 'Catholic Church') {
      params.append('church_name', churchName);
    }

    if (contactInfo.description && contactInfo.description !== 'For specific guidance on Catholic funeral planning, please contact your local parish priest or funeral coordinator.') {
      params.append('contact_desc', contactInfo.description);
    }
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
