(() => {
  const modelLimit = 3;
  const modelNames = new Set(catalog.map(model => model.name));
  const categoryRules = [
    ['Small spaces', /\b(?:small|compact|bedroom|desk|chot[aeiy]|chhot[aeiy])\b/],
    ['Medium spaces', /\b(?:medium|mid[- ]size[ds]?|office|meeting room|darmiyan[aeiy])\b/],
    ['Large spaces', /\b(?:large|big|hall|lobby|warehouse|bar[aeiy]|barr[aeiy])\b/],
    ['Smart series', /\b(?:smart|lcd)\b/],
    ['Car & home', /\b(?:car|home|vehicle|ghar|gari|gaari)\b/],
    ['Commercial displays', /\b(?:commercial|display|displays|showroom|retail)\b/]
  ];
  const romanUrdu = /\b(?:k(?:e|ay)? liye|batao|batain|chahiye|chaiye|kitn[aeiy]|kaise|kese|kysy|karna|krna|karo|karun|kaun|kon|konsa|konsi|ghar|gaari|gari|chot[aeiy]|chhot[aeiy]|bar[aeiy]|qeemat|keemat|kya|kahan)\b/;
  const link = (label, href) => ({ label, href });
  const collection = link('Browse machines', 'collection.html#machines');
  const guide = link('Buyer’s guide', 'guide.html');
  const bag = link('Open your bag', 'bag.html');
  const checkout = link('Quote checkout', 'checkout.html');

  function codePattern(name) {
    const parts = name.toLowerCase().match(/[a-z]+|\d+/g);
    return new RegExp(`\\b${parts.join('[-_ ().]*')}\\b`, 'g');
  }

  const matchers = catalog.flatMap(model => {
    const base = model.name.split(/\s*\(/)[0];
    const names = base !== model.name && !modelNames.has(base) ? [model.name, base] : [model.name];
    return names.map(name => ({ model, pattern: codePattern(name) }));
  });

  function findModels(query) {
    const found = matchers.flatMap(({ model, pattern }) =>
      Array.from(query.matchAll(pattern), match => ({
        model,
        start: match.index,
        end: match.index + match[0].length
      }))
    );
    const full = found.filter(match => !found.some(other =>
      other.start <= match.start && other.end >= match.end &&
      other.end - other.start > match.end - match.start
    ));
    if (full.length) return [...new Set(full.map(match => match.model))].slice(0, modelLimit);

    if (!/^(?:[a-z]{1,3}[ -]*\d[a-z0-9-]*|\d{3,5})$/.test(query)) return [];
    const fragment = query.replace(/[ -]/g, '');
    return catalog.filter(model => {
      const code = model.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      return /^\d/.test(fragment) ? code.includes(fragment) : code.startsWith(fragment);
    }).slice(0, modelLimit);
  }

  function productLink(model) {
    return link(model.name, `product.html?model=${encodeURIComponent(model.name)}`);
  }

  function reply(message) {
    const query = (typeof message === 'string' ? message : '').slice(0, 500)
      .normalize('NFKC').toLowerCase().trim()
      .replace(/[‐‑‒–—−]/g, '-')
      .replace(/\b(?:no[ -]+lcd|w\/o\s+lcd|lcd (?:ke|k) baghair)\b/g, 'without lcd');
    const roman = romanUrdu.test(query);
    const models = findModels(query);
    const price = /\b(?:prices?|pricing|costs?|rates?|currency|pkr|usd|rupees?|qeemat|keemat|kimat|how much|kitn[aei] k[ai])\b/.test(query);
    const shipping = /\b(?:shipping|delivery|ship|deliver|shipment|dispatch|parcel)\b/.test(query);

    if (price || shipping) {
      const topic = price && shipping ? 'Pricing and shipping details' : price ? 'Pricing details' : 'Shipping details';
      const romanTopic = price && shipping ? 'Qeemat aur delivery details' : price ? 'Qeemat' : 'Delivery details';
      const text = roman
        ? `${romanTopic} abhi confirm nahi. Model bag mein add karke checkout se quote request download karein.`
        : `${topic} are currently unconfirmed. Add your models to the bag and download a quote request at checkout.`;
      return { text, links: [...models.slice(0, 1).map(productLink), bag, checkout] };
    }

    if (/\b(?:checkout|quote|pay|payments?|orders?|buy|purchase|card|cash|cod|bags?|kharidna|kharid)\b/.test(query)) {
      const text = roman
        ? 'Bag mein models aur quantities select karein. Checkout se quote request download hoti hai. Online payment abhi available nahi hai.'
        : 'Add your models and quantities to the bag. Checkout prepares a downloadable quote request. Online payment and order submission are currently unavailable.';
      return { text, links: [...models.slice(0, 1).map(productLink), bag, checkout] };
    }

    if (/\b(?:packaging|packing|package|box|labels?|carton|dabba)\b/.test(query)) {
      const model = models[0];
      const href = model ? `collection.html?model=${encodeURIComponent(model.name)}#packaging` : 'collection.html#packaging';
      const text = roman
        ? 'Packaging mein SpritzSnap box aur label ka digital preview hai. Apna model select karke dekh sakte hain.'
        : 'Preview the SpritzSnap carton and model label in the packaging section. The preview is a digital concept.';
      return { text, links: [link(model ? `Preview ${model.name} packaging` : 'Preview packaging', href)] };
    }

    if (/\b(?:reviews?|ratings?|stars?|feedback)\b/.test(query)) {
      const text = roman
        ? 'Reviews anonymous hain aur sirf isi browser mein save hotay hain.'
        : 'Reviews and star ratings are anonymous and stored in this browser.';
      return { text, links: [link('Open reviews', 'collection.html#reviews')] };
    }

    if (models.length) {
      const names = models.map(model => `${model.name} (${model.category})`).join(', ');
      const text = roman ? `Catalog mein ${names} milay.` : `I found ${names} in the catalog.`;
      return { text, links: models.map(productLink) };
    }

    const categories = categoryRules.filter(([, pattern]) => pattern.test(query))
      .map(([name]) => name).slice(0, modelLimit);
    if (categories.length) {
      const categoryLinks = categories.map(name =>
        link(name, `collection.html?category=${encodeURIComponent(name)}#machines`)
      );
      const names = categories.join(', ');
      const text = roman
        ? `Aap ${names} mein models dekh sakte hain.`
        : `Browse ${names} for options that fit your space.`;
      return { text, links: categoryLinks };
    }

    const text = roman
      ? 'Model number ya space batayein. Misal ke taur par GAS-50N, choti room, packaging ya quote.'
      : 'I can help you find a diffuser by model or space, preview packaging, or prepare a quote request. Try “GAS-50N” or “small spaces.”';
    return { text, links: [collection, guide] };
  }

  window.spritzAdvisor = { reply };
})();
