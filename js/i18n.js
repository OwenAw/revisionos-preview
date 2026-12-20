// English HTML mirrors the catalogue for first paint and offline reading.
async function loadEnglish() {
  const response = await fetch("i18n/en.json");
  if (!response.ok) throw Error("English catalogue unavailable");
  const copy = await response.json();
  const text = (tag, value) => {
    const element = document.createElement(tag);
    element.textContent = value;
    return element;
  };
  function format(node, key, value) {
    let match, tag;
    if (key === "hero.title") [match, tag] = [copy["hero.highlight"], "mark"];
    else if (key.endsWith("brand") || key === "brand") [match, tag] = ["OS", "span"];
    else if (key.endsWith(".custom")) [match, tag] = ["Message us", "a"];
    else if (value.includes("@Jz_2062") && node.tagName !== "A") [match, tag] = ["@Jz_2062", "a"];
    if (!match || !value.includes(match)) {
      if (node.textContent !== value) node.textContent = value;
      return;
    }
    const index = value.indexOf(match);
    const inline = text(tag, match);
    if (tag === "a") inline.dataset.link = "TELEGRAM_CONTACT";
    node.replaceChildren(value.slice(0,index), inline, value.slice(index + match.length));
  }
  document.querySelectorAll("[data-i18n]").forEach(node => {
    const key = node.dataset.i18n;
    const value = copy[key];
    if (Array.isArray(value)) {
      if (!value.some(item => item.includes("@Jz_2062")) && value.every((item,i) => node.children[i]?.textContent === item) && value.length === node.children.length) return;
      node.replaceChildren(...value.map(item => {
        const li = document.createElement("li");
        format(li, key, item);
        return li;
      }));
    } else if (typeof value === "string") format(node, key, value);
  });
  document.querySelectorAll("[data-aria]").forEach(el => el.setAttribute("aria-label",copy[el.dataset.aria]));
  document.querySelectorAll("[data-alt]").forEach(el => el.alt = copy[el.dataset.alt]);
  document.documentElement.lang = "en";
  return copy;
}
window.catalogue = loadEnglish().catch(error => {
  console.warn(error.message);
  return {};
});
