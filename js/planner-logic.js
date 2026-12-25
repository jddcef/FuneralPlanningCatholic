(function (global) {
  function groupReadings(readings) {
    const groups = {};
    (Array.isArray(readings) ? readings : []).forEach(r => {
      if (!groups[r.type]) groups[r.type] = [];
      groups[r.type].push(r);
    });
    return groups;
  }

  function analyzeThemes(text) {
    if (!text || typeof text !== 'string') {
      return [];
    }

    const nlp = global.nlp || globalThis.nlp;
    if (!nlp) {
      const textLower = text.toLowerCase();
      const themes = [];

      if (textLower.includes('hope') || textLower.includes('resurrection') || textLower.includes('eternal')) themes.push('hope');
      if (textLower.includes('comfort') || textLower.includes('peace') || textLower.includes('consolation')) themes.push('comfort');
      if (textLower.includes('trust') || textLower.includes('faith') || textLower.includes('belief')) themes.push('trust');
      if (textLower.includes('light') || textLower.includes('salvation') || textLower.includes('deliverance')) themes.push('light');
      if (textLower.includes('blessed') || textLower.includes('kingdom') || textLower.includes('heaven')) themes.push('blessedness');
      if (textLower.includes('baptism') || textLower.includes('buried') || textLower.includes('risen')) themes.push('resurrection');

      return themes.length > 0 ? themes : ['general'];
    }

    const doc = nlp(text);
    const nouns = doc.nouns().out('array');
    const verbs = doc.verbs().out('array');
    const adjectives = doc.adjectives().out('array');
    void nouns; void verbs; void adjectives;

    const themes = [];
    const textLower = text.toLowerCase();

    if (textLower.includes('hope') || textLower.includes('resurrection') || textLower.includes('eternal')) themes.push('hope');
    if (textLower.includes('comfort') || textLower.includes('peace') || textLower.includes('consolation')) themes.push('comfort');
    if (textLower.includes('trust') || textLower.includes('faith') || textLower.includes('belief')) themes.push('trust');
    if (textLower.includes('light') || textLower.includes('salvation') || textLower.includes('deliverance')) themes.push('light');
    if (textLower.includes('blessed') || textLower.includes('kingdom') || textLower.includes('heaven')) themes.push('blessedness');
    if (textLower.includes('baptism') || textLower.includes('buried') || textLower.includes('risen')) themes.push('resurrection');

    return themes.length > 0 ? themes : ['general'];
  }

  function getAllThemes(readings) {
    const set = new Set();
    (Array.isArray(readings) ? readings : []).forEach(r => {
      if (r.theme && Array.isArray(r.theme)) {
        r.theme.forEach(t => set.add(t));
      }
    });
    return Array.from(set).sort();
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function isValidPhone(phone) {
    return /^[+0-9()\-\s]{6,}$/.test(phone);
  }

  // Backup link for when a hymn's chosen video is removed from YouTube.
  // A hymn may set `search` to override the default "<title> hymn" query.
  function hymnSearchUrl(hymn) {
    const query = (hymn && (hymn.search || (hymn.title ? `${hymn.title} hymn` : ''))) || 'Catholic funeral hymn';
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  }

  // What a booklet should print for a hymn.
  // Public-domain hymns: verses (refrain printed once, after verse 1) + credit.
  // Copyrighted hymns: no verses, just the first line and copyright credit.
  function hymnWordBlocks(hymn) {
    const words = hymn && hymn.words;
    if (!words || !Array.isArray(words.verses) || words.verses.length === 0) {
      return {
        copyrighted: true,
        blocks: [],
        firstLine: (hymn && hymn.firstLine) || '',
        credit: (hymn && hymn.copyright) || ''
      };
    }

    const blocks = [];
    words.verses.forEach((text, index) => {
      blocks.push({ kind: 'verse', number: index + 1, text });
      if (index === 0 && words.refrain) {
        blocks.push({ kind: 'refrain', text: words.refrain });
      }
    });
    return { copyrighted: false, blocks, firstLine: hymn.firstLine || '', credit: words.credit || '' };
  }

  // A reading as paragraphs to print. A psalm's response comes first and again
  // after each verse; other readings are only their text.
  function readingBlocks(reading) {
    const verses = String((reading && reading.text) || '').split(/\n\s*\n/).map(v => v.trim()).filter(Boolean);
    const blocks = verses.map(text => ({ kind: 'text', text }));
    if (!reading || !reading.response) return blocks;
    const response = { kind: 'response', text: `R. ${reading.response}` };
    return [response, ...blocks.flatMap(block => [block, response])];
  }

  // Which link parameter fills in which contact field.
  const CONTACT_URL_PARAMS = {
    description: 'contact_desc',
    phone: 'contact_phone',
    email: 'contact_email',
    address: 'contact_address',
    hours: 'contact_hours'
  };

  // Saved contact details, with any details from a parish link on top.
  // Parameters that are absent or blank leave the saved value alone.
  function mergeContactInfo(saved, search) {
    const info = { ...(saved && typeof saved === 'object' ? saved : {}) };
    const params = new URLSearchParams(search || '');
    Object.entries(CONTACT_URL_PARAMS).forEach(([field, param]) => {
      const value = (params.get(param) || '').trim();
      if (value) info[field] = value;
    });
    return info;
  }

  // Largest width and height that fit in the box without stretching the image.
  function fitWithin(width, height, maxWidth, maxHeight) {
    if (!(width > 0) || !(height > 0)) return { width: maxWidth, height: maxHeight };
    const scale = Math.min(maxWidth / width, maxHeight / height);
    return { width: width * scale, height: height * scale };
  }

  const api = {
    CONTACT_URL_PARAMS,
    mergeContactInfo,
    fitWithin,
    groupReadings,
    analyzeThemes,
    getAllThemes,
    isValidEmail,
    isValidPhone,
    hymnSearchUrl,
    hymnWordBlocks,
    readingBlocks
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }

  global.PlannerLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
