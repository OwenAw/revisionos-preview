const languageTags = {en:"en", ms:"ms", zh:"zh-Hans"};
const languageButtons = document.querySelectorAll("[data-language]");
const catalogues = new Map();
const preference = "revision-language";
let selection = 0;

function loadCatalogue(lang) {
  if (!catalogues.has(lang)) {
    const request = fetch("i18n/" + lang + ".json").then(response => {
      if (!response.ok) throw Error("Could not load " + lang);
      return response.json();
    }).catch(error => {
      catalogues.delete(lang);
      throw error;
    });
    catalogues.set(lang, request);
  }
  return catalogues.get(lang);
}

function renderLanguage(copy, lang) {
  const text = (tag, value) => {
    const element = document.createElement(tag);
    element.textContent = value;
    return element;
  };
  function format(node, key, value) {
    let match, tag;
    if (key === "hero.title") [match, tag] = [copy["hero.highlight"], "mark"];
    else if (key.endsWith("brand") || key === "brand") [match, tag] = ["OS", "span"];
    else if (key === "faq.a1" || key === "faq.a4") [match, tag] = ["Telegram", "a"];
    else if (key.endsWith(".custom")) [match, tag] = [copy["contact.message"], "a"];
    else if (value.includes("@Jz_2062") && node.tagName !== "A") [match, tag] = ["@Jz_2062", "a"];
    if (!match || !value.includes(match)) {
      if (node.textContent !== value) node.textContent = value;
      return;
    }
    const index = value.indexOf(match);
    const inline = text(tag, match);
    if (tag === "a") {
      inline.dataset.link = match === "Telegram" ? "TELEGRAM_BOT" : "TELEGRAM_CONTACT";
      inline.href = SITE_CONFIG[inline.dataset.link];
    }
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
  document.documentElement.lang = languageTags[lang];
  languageButtons.forEach(button => button.setAttribute("aria-pressed",button.dataset.language === lang));
  const notice = document.querySelector(".prevails");
  if (notice) notice.hidden = lang === "en";

  const page = document.body.dataset.page;
  const title = page === "404" ? copy["404.title"] : copy["footer." + page];
  document.title = page === "index" ? copy["meta.title"] : title + " | " + copy.brand;
  const description = copy[page + ".intro"] || copy["meta.description"];
  document.querySelector('meta[name="description"]').content = description;
  document.querySelector('meta[property="og:description"]').content = description;
  document.querySelector('meta[property="og:title"]').content = document.title;
}

// Keep the section under the sticky header in view as translations reflow.
function switchText(copy,lang) {
  const top = document.querySelector("header").getBoundingClientRect().bottom;
  const anchor = [...document.querySelectorAll("main > section, .trust, .legal h2, footer")]
    .filter(el => el.getBoundingClientRect().top <= top + 50).pop();
  const before = anchor?.getBoundingClientRect().top;
  renderLanguage(copy,lang);
  document.dispatchEvent(new Event("languagechange"));
  if (anchor) window.scrollBy(0,anchor.getBoundingClientRect().top - before);
}

async function selectLanguage(lang, initial = false) {
  const request = ++selection;
  let copy;
  try {
    copy = await loadCatalogue(lang);
  } catch (error) {
    console.warn(error.message);
    if (initial && lang !== "en" && request === selection) return selectLanguage("en",true);
    return;
  }
  if (request !== selection) return;
  if (initial) {
    renderLanguage(copy,lang);
    return copy;
  }
  const apply = () => {
    if (request !== selection) return;
    switchText(copy,lang);
    try { localStorage.setItem(preference,lang); } catch {}
  };
  if (document.startViewTransition) document.startViewTransition(apply);
  else apply();
}

let saved;
try { saved = localStorage.getItem(preference); } catch {}
window.catalogue = selectLanguage(Object.hasOwn(languageTags,saved) ? saved : "en",true);
languageButtons.forEach(button => {
  button.addEventListener("click", () => selectLanguage(button.dataset.language));
});
