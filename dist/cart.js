(() => {
  const prefix = 'spritzsnap-bag-v1:';
  const modelNames = new Set(typeof catalog === 'undefined' ? [] : catalog.map(model => model.name));
  const amountFormat = new Intl.NumberFormat();

  function validQuantity(quantity) {
    return Number.isSafeInteger(quantity) && quantity > 0;
  }

  function quantityOf(storage, name) {
    const quantity = Number(storage.getItem(prefix + name));
    return validQuantity(quantity) ? quantity : 0;
  }

  function read() {
    try {
      const storage = window.localStorage;
      const items = [];
      for (const name of modelNames) {
        const quantity = quantityOf(storage, name);
        if (quantity) items.push({ name, quantity });
      }
      return items;
    } catch {
      return [];
    }
  }

  function isAvailable() {
    try {
      window.localStorage.getItem(prefix);
      return true;
    } catch {
      return false;
    }
  }

  function count(items) {
    return items.reduce((sum, item) => sum + BigInt(item.quantity), 0n);
  }

  function updateHeader(items = read()) {
    const label = amountFormat.format(count(items));
    for (const badge of document.querySelectorAll('[data-bag-count]')) {
      badge.textContent = label;
    }
  }

  function setQuantity(name, quantity) {
    if (!modelNames.has(name) || (quantity !== 0 && !validQuantity(quantity))) return false;
    try {
      const storage = window.localStorage;
      if (quantity === 0) storage.removeItem(prefix + name);
      else storage.setItem(prefix + name, String(quantity));
    } catch {
      return false;
    }
    updateHeader();
    return true;
  }

  function add(name, quantity = 1) {
    if (!modelNames.has(name) || !validQuantity(quantity)) return false;
    try {
      return setQuantity(name, quantityOf(window.localStorage, name) + quantity);
    } catch {
      return false;
    }
  }

  window.spritzBag = { add, read, count, setQuantity, isAvailable, updateHeader };
  function refresh() {
    updateHeader();
    window.dispatchEvent(new Event('spritzbagchange'));
  }

  window.addEventListener('storage', event => {
    if (event.key === null || event.key.startsWith(prefix)) refresh();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) refresh();
  });
  updateHeader();
})();
