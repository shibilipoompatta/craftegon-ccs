/**
 * ============================================================================
 * CRAFTEGON CCS - AEO, GEO & SCHEMA.ORG STRUCTURED DATA UPGRADER
 * ============================================================================
 * Idempotently upgrades JSON-LD schemas across:
 *   1. index.html (Organization CCS alternateName, LLPIN identifier, knowsAbout,
 *      WebSite SearchAction, WebPage SpeakableSpecification, DOM-grounded FAQPage)
 *   2. All 57 canonical service pages in data/service-registry.json
 *      (price-free @type: "Service", DOM-grounded @type: "FAQPage",
 *      @type: "WebPage" with SpeakableSpecification & #organization CCS identity)
 *   3. Core hub & location pages (CCS alternateName entity linking + WebSite ref)
 *
 * Strictly forbids inventing FAQs or emitting unapproved Offer / price metadata.
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');
const SITE_ORIGIN = 'https://ccs.craftegon.com';
const ORG_ID = `${SITE_ORIGIN}/#organization`;
const WEBSITE_ID = `${SITE_ORIGIN}/#website`;

const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'service-registry.json'), 'utf8'));
const verticals = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'verticals.json'), 'utf8'));
const verticalMap = new Map(verticals.map(v => [v.vertical_id, v]));

const SERVICE_ALTERNATES = ['CCS', 'CraftEgon CCS', 'CraftEgon LLP'];

function cleanText(raw) {
  return String(raw || '').replace(/\s+/g, ' ').trim();
}

function cleanQuestionText(raw) {
  const s = cleanText(raw);
  const stripped = s.replace(/^[Q0-9.\)\s:-]+(?=[A-Za-z])/i, '').trim();
  return stripped.length >= 8 ? stripped : s;
}

function extractDomFaqs(doc) {
  const pairs = [];
  const seen = new Set();

  const add = (q, a) => {
    const qc = cleanQuestionText(q);
    const ac = cleanText(a);
    if (qc.length >= 8 && ac.length >= 15 && !seen.has(qc.toLowerCase())) {
      seen.add(qc.toLowerCase());
      pairs.push({ q: qc, a: ac });
    }
  };

  doc.querySelectorAll('.if-faq-item').forEach(el => {
    const q = el.querySelector('.if-faq-question, summary, h3, h4')?.textContent;
    const a = el.querySelector('.if-faq-answer')?.textContent ||
      [...el.querySelectorAll('p, li')].map(p => p.textContent).join(' ');
    add(q, a);
  });

  doc.querySelectorAll('.faq-item, details').forEach(el => {
    if (el.closest('#global-navbar, #global-footer, .nav-wrapper')) return;
    const q = el.querySelector('.faq-question, summary, h3, h4')?.textContent;
    const a = el.querySelector('.faq-answer')?.textContent ||
      [...el.querySelectorAll('p, li')].map(p => p.textContent).join(' ');
    if (q && (q.includes('?') || el.classList.contains('faq-item') || el.closest('#faq, #founder-faqs, .faq-section, [id*="faq"]'))) {
      add(q, a);
    }
  });

  doc.querySelectorAll('section, .card, .if-section, .svc-section').forEach(sec => {
    const h2 = sec.querySelector(':scope > h2, :scope > div > h2');
    if (h2 && /frequently asked|\bfaq\b|\bfaqs\b/i.test(h2.textContent)) {
      sec.querySelectorAll('h3, h4').forEach(h => {
        if (/frequently asked|\bfaq\b/i.test(h.textContent)) return;
        const nextEl = h.nextElementSibling;
        if (nextEl && ['P', 'DIV', 'UL'].includes(nextEl.tagName)) {
          add(h.textContent, nextEl.textContent);
        }
      });
    }
  });

  return pairs;
}

function getSpeakableSelectors(doc, defaults) {
  const candidates = Array.isArray(defaults) ? defaults : [
    'h1',
    '.svc-hero-subtitle',
    '.if-service-hero p',
    '.service-lead',
    '.if-faq-question',
    '.if-faq-answer',
    '.faq-question',
    '.faq-answer'
  ];
  const matched = candidates.filter(sel => {
    try {
      return doc.querySelector(sel) !== null;
    } catch (_) {
      return false;
    }
  });
  return matched.length > 0 ? matched : ['h1'];
}

function buildOrgStub(name) {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: name || 'CraftEgon Corporate Services (CCS)',
    alternateName: SERVICE_ALTERNATES,
    url: `${SITE_ORIGIN}/`,
    logo: `${SITE_ORIGIN}/assets/images/favicon-192x192.png`
  };
}

function enrichProvider(provider) {
  if (!provider || typeof provider !== 'object') return buildOrgStub();
  const next = { ...provider };
  if (!next['@type']) next['@type'] = 'Organization';
  if (!next['@id']) next['@id'] = ORG_ID;
  if (!next.name) next.name = 'CraftEgon Corporate Services (CCS)';
  if (!next.url) next.url = `${SITE_ORIGIN}/`;
  const existingAlt = Array.isArray(next.alternateName)
    ? next.alternateName
    : next.alternateName
      ? [next.alternateName]
      : [];
  const merged = Array.from(new Set([...existingAlt, ...SERVICE_ALTERNATES]));
  next.alternateName = merged;
  return next;
}

function replaceJsonLdBlock(html, schemaObj) {
  const formatted = JSON.stringify(schemaObj, null, 2);
  const block = `<script type="application/ld+json">\n${formatted}\n  </script>`;
  const re = /<script\s+type=["']application\/ld\+json["']\s*>[\s\S]*?<\/script>/i;
  if (re.test(html)) {
    return html.replace(re, () => block);
  }
  return html.replace(/<\/head>/i, `  ${block}\n</head>`);
}

function parseHeadSchema(doc) {
  const script = doc.querySelector('script[type="application/ld+json"]');
  if (!script) return null;
  try {
    return JSON.parse(script.textContent);
  } catch (err) {
    throw new Error(`Invalid existing JSON-LD: ${err.message}`);
  }
}

function ensureGraphStructure(rawSchema) {
  if (!rawSchema) {
    return { '@context': 'https://schema.org', '@graph': [] };
  }
  if (Array.isArray(rawSchema['@graph'])) {
    return {
      '@context': rawSchema['@context'] || 'https://schema.org',
      '@graph': rawSchema['@graph'].map(n => ({ ...n }))
    };
  }
  const clone = { ...rawSchema };
  delete clone['@context'];
  return {
    '@context': rawSchema['@context'] || 'https://schema.org',
    '@graph': [clone]
  };
}

function upgradeIndexPage() {
  const filePath = path.join(ROOT, 'index.html');
  const html = fs.readFileSync(filePath, 'utf8');
  const doc = new JSDOM(html).window.document;
  const schema = ensureGraphStructure(parseHeadSchema(doc));
  const graph = schema['@graph'];

  const orgNode = graph.find(n => n['@type'] === 'Organization' || n['@id'] === ORG_ID);
  if (orgNode) {
    orgNode.name = 'CraftEgon Corporate Services (CCS)';
    orgNode.legalName = 'CraftEgon LLP';
    orgNode.alternateName = [
      'CCS',
      'CraftEgon CCS',
      'CraftEgon Corporate Services',
      'CraftEgon Corporate Services (CCS)',
      'CCS Kerala',
      'CraftEgon LLP'
    ];
    orgNode.identifier = {
      '@type': 'PropertyValue',
      propertyID: 'LLPIN',
      value: 'ACO-0239'
    };
    orgNode.knowsAbout = [
      'Companies Act 2013 Incorporation & MCA V3 Filings',
      'Limited Liability Partnership (LLP) Act 2008 Compliance',
      'RoC Secretarial Compliance (AOC-4, MGT-7, DIR-3 KYC, DPT-3)',
      'SARAL Keralam Act 2026 & K-SWIFT Kerala Single-Window Facilitation',
      'Kerala Clinical Establishments, KSPCB BMW, FSSAI & LSGD Compliance',
      'Income Tax (ITR-6, ITR-7, Form 3CEB, Form 10B) & GST Annual Returns (GSTR-9/9C)',
      'RBI FEMA Compliance (FC-GPR, FC-TRS, ODI, FLA Return)',
      'Trade Marks Act 1999 & IP India Filings',
      'Digital Personal Data Protection (DPDP) Act 2023 & CERT-In Reporting',
      'MSMED Act 2006 & Section 43B(h) Delayed Payment Compliance'
    ];
  }

  const webNode = graph.find(n => n['@type'] === 'WebSite' || n['@id'] === WEBSITE_ID);
  if (webNode) {
    webNode.name = 'CraftEgon Corporate Services (CCS)';
    webNode.alternateName = [
      'CCS',
      'CraftEgon CCS',
      'CraftEgon Corporate Services',
      'CCS Corporate Services',
      'ccs.craftegon.com'
    ];
    webNode.potentialAction = {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_ORIGIN}/services.html?q={search_term_string}`
      },
      'query-input': 'required name=search_term_string'
    };
  }

  const localNode = graph.find(n => n['@type'] === 'ProfessionalService');
  if (localNode) {
    localNode.alternateName = ['CCS', 'CraftEgon CCS', 'CraftEgon Corporate Services (CCS)'];
  }

  const pageTitle = cleanText(doc.querySelector('title')?.textContent);
  const pageDesc = cleanText(doc.querySelector('meta[name="description"]')?.getAttribute('content'));
  const speakableSelectors = getSpeakableSelectors(doc, ['.hero-headline', '.hero-lead', '.faq-question', '.faq-answer']);

  let webPageNode = graph.find(n => n['@type'] === 'WebPage');
  const nextWebPage = {
    '@type': 'WebPage',
    '@id': `${SITE_ORIGIN}/#webpage`,
    url: `${SITE_ORIGIN}/`,
    name: pageTitle,
    description: pageDesc,
    inLanguage: 'en-IN',
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORG_ID },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: speakableSelectors
    }
  };
  if (webPageNode) {
    Object.assign(webPageNode, nextWebPage);
  } else {
    graph.push(nextWebPage);
  }

  const faqs = [...doc.querySelectorAll('#founder-faqs .faq-item')].map(el => ({
    q: cleanText(el.querySelector('.faq-question')?.textContent),
    a: cleanText(el.querySelector('.faq-answer')?.textContent)
  })).filter(x => x.q && x.a);

  if (faqs.length === 0) {
    throw new Error('Expected #founder-faqs items on index.html');
  }

  const faqNode = {
    '@type': 'FAQPage',
    '@id': `${SITE_ORIGIN}/#faq`,
    mainEntity: faqs.map(item => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a
      }
    }))
  };

  const existingFaqIdx = graph.findIndex(n => n['@type'] === 'FAQPage');
  if (existingFaqIdx >= 0) {
    graph[existingFaqIdx] = faqNode;
  } else {
    graph.push(faqNode);
  }

  const updatedHtml = replaceJsonLdBlock(html, schema);
  if (updatedHtml !== html) {
    fs.writeFileSync(filePath, updatedHtml, 'utf8');
    return { updated: true, faqs: faqs.length };
  }
  return { updated: false, faqs: faqs.length };
}

function upgradeServicePages() {
  const serviceEntries = registry.filter(r => r.canonical_route && r.canonical_route.startsWith('/services/'));
  let updatedCount = 0;
  let servicesAdded = 0;
  let faqsAdded = 0;
  let totalFaqPairs = 0;

  for (const entry of serviceEntries) {
    const relPath = entry.canonical_route.replace(/^\/+/, '');
    const filePath = path.join(ROOT, relPath);
    const html = fs.readFileSync(filePath, 'utf8');
    const doc = new JSDOM(html).window.document;
    const schema = ensureGraphStructure(parseHeadSchema(doc));
    const graph = schema['@graph'];

    const canonicalUrl = `${SITE_ORIGIN}${entry.canonical_route}`;
    const h1Text = cleanText(doc.querySelector('h1')?.textContent) || entry.service_name;
    const pageTitle = cleanText(doc.querySelector('title')?.textContent) || entry.service_name;
    const metaDesc = cleanText(doc.querySelector('meta[name="description"]')?.getAttribute('content'));
    const vObj = verticalMap.get(entry.primary_vertical_id);
    const verticalName = vObj ? vObj.vertical_name : 'Corporate & Regulatory Compliance';
    const speakableSelectors = getSpeakableSelectors(doc);
    const mentionsKerala = /\bkerala\b|\bksum\b|\bsaral keralam\b|\bk-swift\b/i.test(doc.body?.textContent || '');

    // 1. Ensure WebPage with SpeakableSpecification & #website / #organization links
    let webPageNode = graph.find(n => n['@type'] === 'WebPage');
    if (webPageNode) {
      webPageNode.isPartOf = webPageNode.isPartOf || { '@id': WEBSITE_ID };
      webPageNode.about = { '@id': ORG_ID };
      webPageNode.inLanguage = 'en-IN';
      webPageNode.speakable = {
        '@type': 'SpeakableSpecification',
        cssSelector: speakableSelectors
      };
      if (webPageNode.publisher) {
        webPageNode.publisher = enrichProvider(webPageNode.publisher);
      }
    } else {
      graph.push({
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: pageTitle,
        description: metaDesc,
        inLanguage: 'en-IN',
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': ORG_ID },
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: speakableSelectors
        }
      });
    }

    // 2. Ensure @type: "Service" (price-free unless already preserved on source)
    let serviceNode = graph.find(n => n['@type'] === 'Service');
    if (serviceNode) {
      serviceNode.provider = enrichProvider(serviceNode.provider);
      if (!serviceNode.url) serviceNode.url = canonicalUrl;
      if (!serviceNode.category) serviceNode.category = verticalName;
    } else {
      serviceNode = {
        '@type': 'Service',
        '@id': `${canonicalUrl}#service`,
        name: entry.service_name,
        serviceType: `${verticalName} & Compliance Coordination`,
        category: verticalName,
        url: canonicalUrl,
        description: metaDesc,
        provider: buildOrgStub('CraftEgon Corporate Services (CCS)'),
        areaServed: mentionsKerala
          ? [{ '@type': 'Country', name: 'India' }, { '@type': 'State', name: 'Kerala' }]
          : { '@type': 'Country', name: 'India' }
      };
      if (h1Text && h1Text.toLowerCase() !== entry.service_name.toLowerCase()) {
        serviceNode.alternateName = [h1Text];
      }
      graph.push(serviceNode);
      servicesAdded++;
    }

    // 3. Ensure @type: "FAQPage" strictly from visible DOM FAQs
    const domFaqs = extractDomFaqs(doc);
    totalFaqPairs += domFaqs.length;
    if (domFaqs.length === 0) {
      throw new Error(`No DOM FAQs extracted for ${relPath}`);
    }

    const existingFaq = graph.find(n => n['@type'] === 'FAQPage');
    if (!existingFaq) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        mainEntity: domFaqs.map(item => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a
          }
        }))
      });
      faqsAdded++;
    }

    const updatedHtml = replaceJsonLdBlock(html, schema);
    if (updatedHtml !== html) {
      fs.writeFileSync(filePath, updatedHtml, 'utf8');
      updatedCount++;
    }
  }

  return { total: serviceEntries.length, updatedCount, servicesAdded, faqsAdded, totalFaqPairs };
}

function upgradeHubAndLocationPages() {
  const targets = [
    'about.html',
    'contact.html',
    'services.html',
    'services/index.html',
    'conversion/index.html',
    'conversion/calculator.html',
    'conversion/retainer-desk.html',
    'search/index.html',
    'categories/index.html',
    'verticals/index.html',
    'locations/kozhikode-corporate-services.html',
    'locations/malappuram-nri-business-desk.html'
  ];

  // Include all verticals/01..14 and knowledge guides
  for (const dir of ['verticals', 'knowledge']) {
    const abs = path.join(ROOT, dir);
    for (const file of fs.readdirSync(abs)) {
      if (file.endsWith('.html') && file !== 'index.html') {
        targets.push(`${dir}/${file}`);
      }
    }
  }

  let updated = 0;
  for (const rel of Array.from(new Set(targets))) {
    const filePath = path.join(ROOT, rel);
    if (!fs.existsSync(filePath)) continue;
    const html = fs.readFileSync(filePath, 'utf8');
    const doc = new JSDOM(html).window.document;
    const parsed = parseHeadSchema(doc);
    if (!parsed) continue;

    let changed = false;
    if (Array.isArray(parsed['@graph'])) {
      for (const node of parsed['@graph']) {
        if (node['@type'] === 'Organization') {
          node.alternateName = Array.from(new Set([...(Array.isArray(node.alternateName) ? node.alternateName : node.alternateName ? [node.alternateName] : []), ...SERVICE_ALTERNATES]));
          node.legalName = node.legalName || 'CraftEgon LLP';
          changed = true;
        }
        if (node.publisher) {
          node.publisher = enrichProvider(node.publisher);
          changed = true;
        }
        if (node.provider) {
          node.provider = enrichProvider(node.provider);
          changed = true;
        }
        if (node.parentOrganization) {
          node.parentOrganization = enrichProvider(node.parentOrganization);
          changed = true;
        }
        if ((node['@type'] === 'WebPage' || node['@type'] === 'CollectionPage' || node['@type'] === 'ContactPage') && !node.speakable) {
          node.speakable = {
            '@type': 'SpeakableSpecification',
            cssSelector: getSpeakableSelectors(doc)
          };
          changed = true;
        }
      }
    } else if (parsed['@type'] === 'ProfessionalService') {
      parsed.alternateName = Array.from(new Set([...(Array.isArray(parsed.alternateName) ? parsed.alternateName : parsed.alternateName ? [parsed.alternateName] : []), ...SERVICE_ALTERNATES]));
      if (parsed.parentOrganization) {
        parsed.parentOrganization = enrichProvider(parsed.parentOrganization);
      }
      changed = true;
    }

    if (changed) {
      const updatedHtml = replaceJsonLdBlock(html, parsed);
      if (updatedHtml !== html) {
        fs.writeFileSync(filePath, updatedHtml, 'utf8');
        updated++;
      }
    }
  }
  return updated;
}

const idxRes = upgradeIndexPage();
const svcRes = upgradeServicePages();
const hubUpdated = upgradeHubAndLocationPages();

console.log('=== AEO / GEO / SCHEMA UPGRADE COMPLETE ===');
console.log(`index.html: updated=${idxRes.updated}, FAQPage items=${idxRes.faqs}`);
console.log(`services/*.html: processed=${svcRes.total}, updated=${svcRes.updatedCount}, Service nodes added=${svcRes.servicesAdded}, FAQPage nodes added=${svcRes.faqsAdded}, total DOM FAQ pairs=${svcRes.totalFaqPairs}`);
console.log(`Hubs / Locations / Verticals / Knowledge updated: ${hubUpdated}`);
