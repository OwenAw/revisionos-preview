const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
one("aside").hidden = !SITE_CONFIG.PREVIEW;

function configureLinks() {
  all("[data-link]").forEach(link => {
    const url = SITE_CONFIG[link.dataset.link];
    if (!url?.startsWith("https://") || url.includes("-TBC")) return;
    if (link.tagName !== "A") {
      const anchor = document.createElement("a");
      for (const attr of link.attributes) anchor.setAttribute(attr.name, attr.value);
      anchor.removeAttribute("aria-disabled");
      anchor.append(...link.childNodes);
      link.replaceWith(anchor);
      link = anchor;
    }
    link.href = url;
  });
}

function navigation() {
  const button = one(".menu");
  const close = () => button.setAttribute("aria-expanded","false");
  button.onclick = () => button.setAttribute("aria-expanded",button.getAttribute("aria-expanded") !== "true");
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
      close();
      button.focus();
    }
  });
  document.addEventListener("click", event => {
    if (!event.target.closest("nav") || event.target.closest("a")) close();
  });
  document.addEventListener("focusin", event => {
    if (!event.target.closest("#links,.menu")) close();
  });
  matchMedia("(min-width:1050px)").addEventListener("change", close);
}

function workbook() {
  const cards = all(".case");
  const dialog = one("dialog");
  const viewer = one(".viewer");
  const zoom = one(".viewer button");
  const [prev,next,close] = all(".tools button");
  let index = 0;
  const title = i => cards[i].querySelector("strong").textContent;
  const source = i => cards[i].querySelector("img").src;
  function show(i) {
    index = (i + cards.length) % cards.length;
    zoom.setAttribute("aria-pressed","false");
    one("#current").textContent = title(index);
    one(".viewer img").src = source(index);
    one(".viewer img").alt = title(index);
    if (!dialog.open) dialog.showModal();
    viewer.scrollTo(0,0);
  }
  zoom.onclick = () => zoom.setAttribute("aria-pressed",zoom.getAttribute("aria-pressed") !== "true");
  cards.forEach((card,i) => card.onclick = () => show(i));
  prev.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  close.onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  dialog.onkeydown = e => {
    if (e.key === "ArrowLeft") prev.click();
    if (e.key === "ArrowRight") next.click();
  };
  let start;
  viewer.ontouchstart = e => start = e.touches[0];
  viewer.ontouchend = e => {
    if (!start || zoom.getAttribute("aria-pressed") === "true") return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(45,Math.abs(dy))) show(index + Math.sign(-dx));
  };
}

navigation();
document.addEventListener('languagechange', configureLinks);
catalogue.then(() => {
  configureLinks();
  if (one(".case")) workbook();
});

// Keep visited sections rendered for backtracking, find-in-page and full-page captures.
function renderSections() {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("rendered");
      observer.unobserve(entry.target);
    }
  }, {rootMargin:"600px"});
  all("main > section").forEach(el => observer.observe(el));
}
renderSections();
