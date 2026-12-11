/* Public content renderer. Publishing and authentication are handled by Pages CMS.
   No passwords, API tokens, or repository write access belong in this script. */
(() => {
  'use strict';
  const dataRoot = new URL('data/', document.currentScript.src);
  const validText = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 20000;
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const all = selector => [...document.querySelectorAll(selector)];
  const valueAt = (value, path) => path.split('.').reduce((v, k) => object(v) && Object.hasOwn(v, k) ? v[k] : undefined, value);
  const element = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  };

  function appendHighlighted(node, value) {
    // Formatting is created with DOM nodes, never by interpreting editor input as HTML.
    const pattern = /\b(?:\d[\d,]*(?:-square-foot building| (?:people|food boxes|individuals))|100% donor-supported\.)/g;
    let start = 0;
    for (const match of value.matchAll(pattern)) {
      node.append(document.createTextNode(value.slice(start, match.index)), element('strong', '', match[0]));
      start = match.index + match[0].length;
    }
    node.append(document.createTextNode(value.slice(start)));
  }

  function applyText(name, data) {
    for (const node of all('[data-editor]')) {
      const [file, ...keys] = node.dataset.editor.split('.');
      if (file !== name) continue;
      const value = valueAt(data, keys.join('.'));
      if (!validText(value)) continue;
      if (node.classList.contains('donor-note')) {
        node.replaceChildren();
        appendHighlighted(node, value);
      } else node.textContent = value;
      node.style.whiteSpace = 'pre-line';
    }
    for (const node of all('[data-editor-block]')) {
      const [file, ...keys] = node.dataset.editorBlock.split('.');
      if (file !== name) continue;
      const value = valueAt(data, keys.join('.'));
      if (!validText(value)) continue;
      const paragraphs = value.split(/\r?\n\s*\r?\n/).filter(part => part.trim()).map(part => {
        const p = element('p');
        p.style.whiteSpace = 'pre-line';
        if (node.hasAttribute('data-editor-metrics')) appendHighlighted(p, part);
        else p.textContent = part;
        return p;
      });
      node.replaceChildren(...paragraphs);
    }
  }

  function applyTeam(data) {
    if (!Array.isArray(data.members) || !data.members.length || data.members.length > 40 ||
        !data.members.every(person => object(person) && validText(person.name) && validText(person.title))) return;
    for (const node of all('[data-editor-team]')) {
      node.replaceChildren(...data.members.map(person => {
        const row = element('div', 'person'), details = element('div', 'person-details');
        details.append(element('strong', '', person.name), element('span', '', person.title));
        row.append(details);
        return row;
      }));
    }
  }

  function applyStatistics(data) {
    if (!Array.isArray(data.statistics) || !data.statistics.length || data.statistics.length > 12 ||
        !data.statistics.every(stat => object(stat) && ['value', 'title', 'description'].every(key => validText(stat[key])))) return;
    for (const node of all('[data-editor-statistics]')) {
      node.replaceChildren(...data.statistics.map(stat => {
        const card = element('div', 'stat');
        card.append(element('strong', '', stat.value), element('h3', '', stat.title), element('p', '', stat.description));
        return card;
      }));
    }
  }

  function applyDistribution(data) {
    if (validText(data.day) && validText(data.frequency)) {
      for (const node of all('[data-editor-schedule]')) {
        node.replaceChildren(document.createTextNode(data.day), element('span', '', data.frequency));
      }
    }
    if (['day', 'frequency', 'hours'].every(key => validText(data[key]))) {
      for (const node of all('[data-editor-faq-schedule]')) {
        node.textContent = `Food boxes: ${data.day}, ${data.frequency}, ${data.hours}. Check the pantry’s Facebook group for schedule changes and announcements.`;
      }
    }
    if (validText(data.residency) && validText(data.income)) {
      for (const node of all('[data-editor-faq-eligibility]')) {
        node.textContent = `${data.residency} ${data.income} Check the Facebook group for the latest instructions before visiting.`;
      }
    }
  }

  function applyContact(data) {
    if (validText(data.email) && /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(data.email)) {
      for (const link of all('[data-email]')) {
        link.textContent = data.email;
        link.href = 'mailto:' + data.email;
      }
      // The existing form reads this setting when preparing the visitor's email draft.
      if (typeof SITE !== 'undefined') SITE.email = data.email;
    }
    if (validText(data.phone)) {
      const digits = data.phone.replace(/\D/g, '');
      const usNumber = digits.length === 10 ? digits : digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : '';
      if (usNumber) for (const link of all('[data-editor-phone]')) {
        link.textContent = data.phone;
        link.href = 'tel:+1' + usNumber;
      }
    }
    if (validText(data.street) && validText(data.locality)) {
      for (const node of all('[data-editor-address]')) {
        if (node.dataset.editorAddress === 'inline') {
          node.replaceChildren(element('strong', '', 'Harmontown Food Pantry'), element('br'), document.createTextNode(data.street + ', ' + data.locality));
        } else node.replaceChildren(document.createTextNode(data.street), element('br'), document.createTextNode(data.locality));
      }
      for (const link of all('[data-editor-map]')) {
        link.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(data.street + ', ' + data.locality);
      }
    }
  }

  async function initialize() {
    const needed = new Set(['contact']);
    for (const node of all('[data-editor], [data-editor-block]')) {
      needed.add((node.dataset.editor || node.dataset.editorBlock).split('.')[0]);
    }
    if (document.querySelector('[data-editor-team]')) needed.add('team');
    if (document.querySelector('[data-editor-statistics]')) needed.add('home');
    if (document.querySelector('[data-editor-faq-schedule], [data-editor-schedule]')) needed.add('distribution');
    const allowed = new Set(['team', 'contact', 'distribution', 'about', 'home']);
    await Promise.all([...needed].filter(name => allowed.has(name)).map(async name => {
      try {
        const response = await fetch(new URL(name + '.json', dataRoot), {cache: 'no-store'});
        if (!response.ok) throw new Error('Content unavailable');
        const data = await response.json();
        if (!object(data)) throw new Error('Invalid content');
        applyText(name, data);
        if (name === 'team') applyTeam(data);
        if (name === 'home') applyStatistics(data);
        if (name === 'distribution') applyDistribution(data);
        if (name === 'contact') applyContact(data);
      } catch {
        // Keep the HTML's readable fallback when a content file is missing or invalid.
        console.warn('Pantry content could not be loaded: ' + name);
      }
    }));
    document.dispatchEvent(new CustomEvent('pantry:content-ready'));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, {once: true});
  else initialize();
})();
