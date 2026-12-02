(() => {
  if (!window.IntersectionObserver || !Element.prototype.animate) return;

  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const selector = "h1,h2,h3,p,a,button,label,summary,dt,dd,span,strong,small";
  // Select the outer text element once, including its styled inline children.
  const elements = [...document.body.querySelectorAll(selector)].filter(element =>
    element.textContent.trim() && !element.parentElement.closest(selector)
  );
  const sentences = new Map();
  const segmenter = typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter("en", { granularity: "sentence" }) : null;
  for (const el of elements) {
    // Separate prose into sentences without disturbing links or live updates.
    if (!segmenter || el.tagName !== "P" || el.children.length || el.hasAttribute("aria-live")) continue;
    const parts = [...segmenter.segment(el.textContent)];
    if (parts.length < 2) continue;
    const spans = parts.map(({ segment }) => {
      const span = document.createElement("span");
      span.textContent = segment;
      span.style.position = "relative";
      return span;
    });
    el.replaceChildren(...spans);
    sentences.set(el, spans);
  }

  const active = new Map();
  function play(el, delay = 0, inline = false) {
    if (preference.matches) return;
    active.get(el)?.cancel();
    const from = inline ? { opacity: .25, top: "0.3em" }
      : { opacity: .28, transform: "translateY(0.45em)" };
    const to = inline ? { opacity: 1, top: "0em" } : { opacity: 1, transform: "none" };
    const animation = el.animate([from, to], {
      duration: 490, delay, fill: "backwards", easing: "cubic-bezier(.2,.7,.25,1)",
    });
    active.set(el, animation);
    animation.finished.then(() => active.delete(el), () => {});
  }

  const observer = new IntersectionObserver(entries => {
    let order = 0;
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting || !target.getClientRects().length) continue;
      const disclosure = target.closest("details");
      if (disclosure && !disclosure.open && !target.closest("summary")) continue;
      observer.unobserve(target);
      const delay = Math.min(order++, 4) * 32;
      const spans = sentences.get(target);
      if (spans) spans.forEach((span, index) => play(span, delay + index * 95, true));
      else play(target, delay);
    }
  });
  elements.forEach(el => observer.observe(el));
  preference.addEventListener("change", () => {
    if (preference.matches) {
      for (const animation of active.values()) animation.cancel();
      active.clear();
    }
  });

  // Highlight recalculated text with the same transition as the inputs change.
  const updates = new MutationObserver(records => {
    for (const el of new Set(records.map(record => record.target))) play(el);
  });
  document.querySelectorAll("#estimate-result, #subtotal, #order-status").forEach(el =>
    updates.observe(el, { childList: true })
  );
})();
