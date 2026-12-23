/**
 * Script injected into the marketplace page inside the on-device WebView.
 *
 * It has two jobs:
 *   1. Hook `fetch` and `XMLHttpRequest` before the marketplace's own scripts
 *      run, so the JSON the storefront fetches in the background is captured
 *      even when the listings are never written into the DOM.
 *   2. Scrape the rendered DOM as a fallback for marketplaces that render
 *      listing cards without a JSON payload.
 *
 * Captured items are posted back to React Native through
 * `window.ReactNativeWebView.postMessage`.
 *
 * The string is written with String.raw so the regular expressions keep their
 * backslashes when the template literal is evaluated.
 */
export const INJECTED_SCAN_SCRIPT = String.raw`
(function () {
  if (window.__cardedgeInstalled) return;
  window.__cardedgeInstalled = true;

  var TITLE_KEYS = ['title', 'name', 'subject', 'listing_title', 'product_title', 'item_title', 'display_name'];
  var PRICE_KEYS = ['price', 'amount', 'sale_price', 'listing_price', 'currentPrice', 'original_price', 'asking_price'];
  var URL_KEYS = ['url', 'permalink', 'listing_url', 'web_url', 'link', 'href', 'product_url'];
  var SELLER_KEYS = ['seller', 'shop', 'username', 'sellerName', 'seller_name'];

  var collected = [];
  var seen = {};

  function pick(object, keys) {
    for (var i = 0; i < keys.length; i++) {
      var value = object[keys[i]];
      if (value !== undefined && value !== null && value !== '') return value;
    }
    return undefined;
  }

  // A link that points at one specific listing, as opposed to a search page.
  var ITEM_PATH_RE = /\/(item|items|listing|listings|product|products|itm|pm|auction|p|dp)\//i;
  var ITEM_HOST_RE = /(ebay\.com\/itm|mercari\.com\/item|depop\.com\/item|poshmark\.com\/listing|vinted\.com\/item|offerup\.com\/item|whatnot\.com\/item)/i;

  function linkKind(url) {
    if (!url) return 'search';
    if (ITEM_HOST_RE.test(url)) return 'item';
    if (ITEM_PATH_RE.test(url)) return 'item';
    return 'search';
  }

  function priceOf(value) {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      var parsed = parseFloat(value.replace(/[^0-9.]/g, ''));
      return isFinite(parsed) ? parsed : 0;
    }
    if (value && typeof value === 'object') {
      return priceOf(pick(value, ['value', 'amount', 'price', 'currentPrice', 'originalPrice', 'salePrice']));
    }
    return 0;
  }

  // A placeholder price ("$1, make an offer") is not a real asking price.
  var MIN_PRICE = 2;
  var MAKE_OFFER_RE = /make\s+an?\s+offer|make\s+offer|name\s+your\s+(price|offer)|offers?\s+accepted|open\s+to\s+offers?|or\s+best\s+offer|price\s+on\s+request|contact\s+for\s+price|pm\s+for\s+price/i;
  // Rows that already sold are not opportunities any more.
  var SOLD_RE = /\b(sold|ended|previously sold|no longer available|listing ended|out of stock|this listing has ended)\b/i;

  function addItem(item) {
    if (!item || !item.title || item.title.length < 4) return;
    var price = priceOf(item.price);
    if (!(price >= MIN_PRICE)) return;
    var text = String(item.title) + ' ' + String(item.description || '');
    if (MAKE_OFFER_RE.test(text)) return;
    if (SOLD_RE.test(text)) return;
    var key = item.title + '|' + price;
    if (seen[key]) return;
    seen[key] = 1;
    item.price = price;
    item.title = String(item.title).slice(0, 200);
    item.linkKind = linkKind(item.url);
    collected.push(item);
  }

  function walk(node, depth) {
    if (depth > 12 || collected.length > 150) return;
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) walk(node[i], depth + 1);
      return;
    }
    if (!node || typeof node !== 'object') return;

    var title = pick(node, TITLE_KEYS);
    if (typeof title === 'string') {
      var price = pick(node, PRICE_KEYS);
      if (price !== undefined) {
        var url = pick(node, URL_KEYS);
        var seller = pick(node, SELLER_KEYS);
        if (seller && typeof seller === 'object') {
          seller = pick(seller, ['username', 'shop_name', 'name']);
        }
        addItem({
          title: title,
          price: price,
          url: typeof url === 'string' ? url : '',
          seller: typeof seller === 'string' ? seller : ''
        });
      }
    }

    for (var key in node) {
      if (Object.prototype.hasOwnProperty.call(node, key)) walk(node[key], depth + 1);
    }
  }

  function handleJson(payload) {
    if (payload === null || payload === undefined) return;
    var text;
    if (typeof payload === 'string') {
      text = payload;
    } else {
      try {
        text = JSON.stringify(payload);
      } catch (error) {
        return;
      }
    }
    if (!text || text.length < 20) return;
    try {
      walk(JSON.parse(text), 0);
    } catch (error) {
      /* partial payloads are ignored */
    }
  }

  var originalFetch = window.fetch;
  if (originalFetch) {
    window.fetch = function () {
      var request = originalFetch.apply(this, arguments);
      request
        .then(function (response) {
          try {
            response
              .clone()
              .text()
              .then(handleJson)
              .catch(function () {});
          } catch (error) {
            /* response body not readable */
          }
          return response;
        })
        .catch(function () {});
      return request;
    };
  }

  var originalOpen = XMLHttpRequest.prototype.open;
  var originalSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url) {
    this.__cardedgeUrl = url;
    return originalOpen.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function () {
    var request = this;
    this.addEventListener('load', function () {
      try {
        if (!request.responseType || request.responseType === 'text') {
          handleJson(request.responseText);
        } else {
          handleJson(request.response);
        }
      } catch (error) {
        /* unreadable body */
      }
    });
    return originalSend.apply(this, arguments);
  };

  var PRICE_PREFIX_RE = /([$€£¥])\s?([\d][\d.,]*)/g;
  var PRICE_SUFFIX_RE = /([\d][\d.,]*)\s?([$€£¥])/g;

  function matchPrice(text) {
    var prefix = PRICE_PREFIX_RE.exec(text);
    PRICE_PREFIX_RE.lastIndex = 0;
    var suffix = PRICE_SUFFIX_RE.exec(text);
    PRICE_SUFFIX_RE.lastIndex = 0;
    var match = prefix || suffix;
    if (!match) return null;
    var amountText = match[2];
    var currency = prefix ? match[1] : match[2];
    if (!prefix) amountText = match[1];
    var amount = parseFloat(amountText.replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'));
    if (!isFinite(amount) || amount <= 0) return null;
    return { amount: amount, currency: currency, index: match.index, length: match[0].length };
  }

  function stripNoise(title) {
    var cleaned = String(title)
      .replace(/\s+/g, ' ')
      .replace(/^\s*[a-z0-9._-]{2,20}\s+[-–|]\s+/i, '')
      .replace(/[-–|]\s*[a-z0-9._-]{2,20}\s*$/i, '')
      .replace(/^\s*\d+\s+/, '')
      .replace(/\s+(new without tags|new with tags|like new|good|fair|very good|excellent|used|new)\s*$/i, '')
      .replace(/\s*,\s*(brand|condition|size|colour|color|model)\s*:.*$/i, '')
      .trim();
    return cleaned;
  }

  function cardFor(anchor) {
    var node = anchor;
    for (var depth = 0; depth < 6 && node; depth++) {
      var text = (node.innerText || '').replace(/\s+/g, ' ').trim();
      if (text && matchPrice(text)) return node;
      node = node.parentElement;
    }
    return anchor.closest('li, article, [data-testid], [class*="card"], [class*="tile"], [class*="item"], [class*="result"]') || anchor;
  }

  function priceFromText(text) {
    var found = matchPrice(text);
    if (!found) return null;
    return found;
  }

  function leafTexts(card) {
    var leaves = [];
    var all = card.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var element = all[i];
      if (element.children.length !== 0) continue;
      var text = (element.innerText || element.textContent || '').replace(/\s+/g, ' ').trim();
      if (!text) continue;
      leaves.push(text);
    }
    return leaves;
  }

  function onlyPrice(text) {
    return /^([$€£¥]\s?[\d.,]+|[\d.,]+\s?[$€£¥])$/.test(text);
  }

  function domScrape() {
    var items = [];
    var anchors = document.querySelectorAll('a[href]');
    for (var i = 0; i < anchors.length && items.length < 90; i++) {
      var anchor = anchors[i];
      var href = anchor.getAttribute('href') || '';
      if (!/\/(item|items|listing|listings|product|products|itm|pm|auction)\//.test(href)) continue;
      var card = cardFor(anchor);
      var text = (card.innerText || anchor.innerText || '').replace(/\s+/g, ' ').trim();
      var found = priceFromText(text);
      if (!found) continue;
      // Placeholder prices are not comparable asking prices.
      if (found.amount < MIN_PRICE) continue;
      if (MAKE_OFFER_RE.test(text)) continue;
      // A listing that already sold is not an opportunity.
      if (SOLD_RE.test(text)) continue;

      var seller = '';
      var sellerAnchor = card.querySelector('a[href*="/user/"]');
      if (sellerAnchor) seller = (sellerAnchor.innerText || '').replace(/\s+/g, ' ').trim();

      var leaves = leafTexts(card);
      var title = '';
      for (var l = 0; l < leaves.length; l++) {
        var leaf = leaves[l];
        if (onlyPrice(leaf)) continue;
        if (seller && leaf === seller) continue;
        if (matchPrice(leaf) && leaf.replace(/[$€£¥\s\d.,]/g, '') === '') continue;
        if (leaf.length > title.length) title = leaf;
      }
      if (!title) title = text.slice(0, found.index).replace(/[-–|,]\s*$/, '');
      title = stripNoise(title);
      if (title.length < 6) continue;

      var absolute;
      try {
        absolute = new URL(href, location.href).toString();
      } catch (error) {
        continue;
      }
      items.push({ title: title, price: found.amount, url: absolute, seller: seller });
    }
    return items;
  }

  function post() {
    var domItems = domScrape();
    for (var i = 0; i < domItems.length; i++) addItem(domItems[i]);
    var payload = { type: 'cardedge', items: collected.slice(0, 150) };
    try {
      window.ReactNativeWebView.postMessage(JSON.stringify(payload));
    } catch (error) {
      /* bridge unavailable */
    }
  }

  function schedule() {
    setTimeout(post, 300);
    setTimeout(post, 1200);
    setTimeout(post, 2500);
    setTimeout(post, 4000);
    setTimeout(post, 7000);
  }

  if (document.readyState === 'complete') {
    schedule();
  } else {
    window.addEventListener('load', schedule);
    setTimeout(schedule, 2500);
  }
})();
true;
`;
