// Link credit labels after React opens a photo or displays a gallery caption.
(() => {
  const links = new Map([
    ["joares may", "https://www.instagram.com/mayjoares/"],
    ["felipe peters", "https://www.instagram.com/peters.felipe/"]
  ]);
  const selector = ".photocred, .detrow b, .wl-photo figcaption, .wl-cards figcaption small, .field-photo figcaption";
  function linkCredit(label) {
    if (label.closest("a,button")) return;
    const current = label.querySelector("a[data-wl-credit]");
    if (current) {
      if (current.previousSibling?.textContent === current.dataset.prefix) return;
      current.remove();
    }
    if (label.querySelector("a")) return;
    if (label.matches(".detrow b") && !/^(Foto|Photo)$/.test(label.previousElementSibling?.textContent || "")) return;
    const node = label.lastChild;
    if (!node || node.nodeType !== Node.TEXT_NODE) return;
    // Na Enciclopédia, não atribuir a um indivíduo o sufixo de um crédito coletivo.
    if (label.closest(".wl-species-page") && !["Felipe Peters","Joares May"].includes(node.data)) return;
    const match = node.data.match(/^(.*?)(Joares May|Felipe Peters)(\s*)$/i);
    if (!match || !/^\s*(?:(?:foto|photo|fotógrafo|photographer)\s*[:–—-]?\s*)?©?\s*$/i.test(match[1])) return;
    const link = document.createElement("a");
    link.dataset.wlCredit = "";
    link.dataset.prefix = match[1];
    link.href = links.get(match[2].toLowerCase());
    link.textContent = match[2];
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.style.cssText = "color:inherit;text-decoration:underline;text-underline-offset:.15em";
    node.data = match[1];
    label.append(link);
  }
  function scan(element) {
    if (element.matches(selector)) linkCredit(element);
    element.querySelectorAll(selector).forEach(linkCredit);
  }
  scan(document.body);
  new MutationObserver(records => {
    for (const record of records) {
      const parent = record.target.nodeType === Node.ELEMENT_NODE ? record.target : record.target.parentElement;
      if (parent?.matches(selector)) linkCredit(parent);
      for (const node of record.addedNodes) if (node.nodeType === Node.ELEMENT_NODE) scan(node);
    }
  }).observe(document.body, {childList:true, subtree:true, characterData:true});
})();
