(() => {
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const fine = matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
  const list = selector => [...document.querySelectorAll(selector)];
  function onEntry(selector, fn) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        observer.unobserve(entry.target);
        if (!reduced.matches) fn(entry.target);
      }
    });
    list(selector).forEach(el => observer.observe(el));
  }

  function assembleHero() { document.body.classList.add("assembly"); }
  function floatMascots() { document.body.classList.add("floating"); }
  function wobbleMonsters() { document.querySelector(".monsters")?.classList.add("wobble"); }
  function connectSteps() { onEntry(".steps", el => el.classList.add("draw")); }
  function revealSections() {
    onEntry(".group > *, section h2, .trust > *, .features li", el => {
      const index = el.matches("h2") ? 0 : [...el.parentElement.children].indexOf(el);
      el.animate([{opacity:.25,transform:"translateY(16px)"},{opacity:1,transform:getComputedStyle(el).transform}],
        {duration:460,delay:80*index,easing:"ease-out",fill:"backwards"});
    });
  }
  function countPrices() {
    onEntry(".price", el => {
      const price = el.textContent;
      const value = Number(price.slice(2));
      const start = performance.now();
      el.setAttribute("aria-label",price);
      function tick(now) {
        const progress = Math.min(1,Math.max(0,(now-start)/700));
        if (reduced.matches || progress === 1) { el.textContent = price; return; }
        el.textContent = "RM" + Math.round(value*(1-(1-progress)**3));
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }
  function trackPointer(selector, effect) {
    list(selector).forEach(el => {
      const clear = () => el.style.transform = "";
      el.addEventListener("pointermove", event => {
        if (!fine.matches || event.pointerType === "touch") return;
        const rect = el.getBoundingClientRect();
        effect(el,event.clientX-rect.left-rect.width/2,event.clientY-rect.top-rect.height/2,rect);
      });
      el.addEventListener("pointerleave",clear);
      fine.addEventListener("change",clear);
    });
  }
  function magneticButtons() {
    trackPointer(".actions > [data-link]",(el,x,y) => {
      const pull = 8/Math.max(25,Math.hypot(x,y));
      el.style.transform = "translate("+x*pull+"px,"+y*pull+"px)";
    });
  }
  function tiltCases() {
    trackPointer(".case",(el,x,y,rect) => {
      const clamp = n => Math.max(-.5,Math.min(.5,n));
      const u = clamp(x/rect.width), v = clamp(y/rect.height);
      el.style.transform = "perspective(950px) rotateX("+(-10*v)+"deg) rotateY("+(10*u)+"deg)";
      el.style.setProperty("--x",50+u*100+"%");
      el.style.setProperty("--y",50+v*100+"%");
    });
  }
  function cursorRing() {
    const ring = document.querySelector("#ring");
    ring.classList.add("active");
    document.addEventListener("pointermove",event => {
      if (!fine.matches || event.pointerType === "touch") return;
      const view = !!event.target.closest(".thumb");
      const hot = !!event.target.closest("a[href],button,summary");
      ring.classList.toggle("view",view);
      ring.classList.toggle("hot",hot);
      ring.style.opacity = 1;
      ring.style.transform = "translate("+event.clientX+"px,"+event.clientY+"px) scale("+(view?1.8:hot?1.35:1)+")";
    });
    document.documentElement.onpointerleave = () => ring.style.opacity = 0;
  }
  function navigationMotion() {
    document.body.classList.add("animated-logo");
    const header = document.querySelector("header");
    const update = () => header.classList.toggle("compact",scrollY > 65 && !reduced.matches);
    window.addEventListener("scroll",update,{passive:true});
    reduced.addEventListener("change", update);
    update();
  }
  function parallaxGrid() {
    const panels = list(".night");
    window.addEventListener("scroll",() => {
      if (!fine.matches) return;
      panels.forEach(panel => {
        const top = panel.getBoundingClientRect().top;
        panel.style.setProperty("--offset",Math.min(80,Math.max(-80,top*.04))+"px");
      });
    },{passive:true});
  }
  function crossfadeLanguage() {
    document.addEventListener("languagechange", () => {
      if (!document.startViewTransition) document.querySelector("main").animate(
        [{opacity:.65},{opacity:1}],{duration:180});
    });
  }
  assembleHero();
  floatMascots();
  navigationMotion();
  catalogue.then(magneticButtons);
  cursorRing();
  tiltCases();
  connectSteps();
  revealSections();
  parallaxGrid();
  wobbleMonsters();
  crossfadeLanguage();
  catalogue.then(countPrices);
})();
