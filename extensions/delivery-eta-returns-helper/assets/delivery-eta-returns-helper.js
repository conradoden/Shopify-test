(() => {
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const ceilToInt = (value) => Math.ceil(Number(value) || 0);

  const addDays = (date, days) => {
    const copy = new Date(date);
    copy.setDate(copy.getDate() + days);
    return copy;
  };

  const formatShortDate = (date) => `${date.getDate()} ${monthNames[date.getMonth()]}`;

  const createRange = (fromDate, toDate) => `Arrives between ${formatShortDate(fromDate)}-${formatShortDate(toDate)}`;

  const parsePayload = (container) => {
    const node = container.querySelector('[data-eta-payload]');
    if (!node) return null;
    try {
      return JSON.parse(node.textContent);
    } catch (_error) {
      return null;
    }
  };

  const selectedVariantFromProductForm = () => {
    const input = document.querySelector('form[action*="/cart/add"] [name="id"]');
    return input ? String(input.value || "") : "";
  };

  const getRegionRule = (rules, regionCode) => {
    if (!rules || !rules.regions) return null;
    return rules.regions[regionCode] || rules.regions[rules.fallbackRegion] || null;
  };

  const isPreorder = (variant, productTags) => {
    if (!variant) return false;
    const byInventory = variant.available === false;
    const tagSet = new Set((productTags || []).map((tag) => String(tag).toLowerCase()));
    return byInventory || tagSet.has("preorder");
  };

  const computeDays = ({ baseLeadDays, preorderExtraDays, cutoffHour, regionOffsetDays, preorder }) => {
    const now = new Date();
    const cutoffAdjustment = now.getHours() >= cutoffHour ? 1 : 0;
    const preorderAdjustment = preorder ? preorderExtraDays : 0;
    return ceilToInt(baseLeadDays) + ceilToInt(regionOffsetDays) + ceilToInt(preorderAdjustment) + cutoffAdjustment;
  };

  const render = ({ container, etaText, messageText }) => {
    const eta = container.querySelector('[data-eta-output]');
    const message = container.querySelector('[data-region-message]');
    if (eta) eta.textContent = etaText;
    if (message) message.textContent = messageText;
  };

  const initWidget = async (container) => {
    const payload = parsePayload(container);
    if (!payload) {
      render({ container, etaText: "ETA unavailable", messageText: "Unable to read product metadata." });
      return;
    }

    let regionRules;
    try {
      const response = await fetch(payload.regionRulesUrl, { method: "GET" });
      regionRules = await response.json();
    } catch (_error) {
      render({ container, etaText: "ETA unavailable", messageText: "Unable to load regional rules." });
      return;
    }

    const regionSelect = container.querySelector('[data-region-code]');
    const postcodeInput = container.querySelector('[data-postcode]');

    const update = () => {
      const regionCode = String((regionSelect && regionSelect.value) || "").trim().toUpperCase();
      const rule = getRegionRule(regionRules, regionCode);
      if (!rule) {
        render({ container, etaText: "ETA unavailable", messageText: "Region not supported yet." });
        return;
      }

      const selectedVariantId = selectedVariantFromProductForm();
      const variant = (payload.variants || []).find((item) => String(item.id) === selectedVariantId) || null;
      if (!variant) {
        render({ container, etaText: "Select a variant to view ETA.", messageText: rule.message });
        return;
      }

      const preorder = isPreorder(variant, payload.productTags);
      const leadDays = computeDays({
        baseLeadDays: payload.settings.baseLeadTimeDays,
        preorderExtraDays: payload.settings.preorderExtraDays,
        cutoffHour: payload.settings.cutoffHour,
        regionOffsetDays: rule.leadTimeOffsetDays,
        preorder
      });

      const start = addDays(new Date(), leadDays);
      const end = addDays(start, ceilToInt(rule.dateWindowDays));
      const postcode = String((postcodeInput && postcodeInput.value) || "").trim();
      const postcodeSuffix = postcode ? ` (${postcode})` : "";

      render({
        container,
        etaText: `${createRange(start, end)}${postcodeSuffix}`,
        messageText: rule.message
      });
    };

    if (regionSelect) regionSelect.addEventListener("change", update);
    if (postcodeInput) postcodeInput.addEventListener("input", update);
    document.addEventListener("change", (event) => {
      const target = event.target;
      if (target && target.matches('form[action*="/cart/add"] [name="id"]')) update();
    });

    update();
  };

  document.querySelectorAll('[data-delivery-eta-helper]').forEach((container) => {
    initWidget(container);
  });
})();
