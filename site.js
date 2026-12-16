const site = {
  contactEmail: document.querySelector("#footer-email span").textContent,
  newsletterAction: "",
  shopUrl: "",
};

const main = document.querySelector("main");
const homeMarkup = main.innerHTML;
const header = document.querySelector(".site-header");
const menu = document.querySelector(".menu-toggle");
const printsNav = header.querySelector(".prints-nav");
const submenu = printsNav.querySelector(".submenu-toggle");
const collectionMenu = printsNav.querySelector(".submenu");
const rolloverMenu = window.matchMedia("(width > 1140px) and (any-hover: hover)");
const newsletterDialog = document.querySelector("#newsletter-dialog");
const viewer = document.querySelector(".lightbox");
const viewerImage = viewer.querySelector("img");
const viewerStatus = viewer.querySelector('[role="status"]');
const previousPhoto = viewer.querySelector(".lightbox-prev");
const nextPhoto = viewer.querySelector(".lightbox-next");
let activeCollection;
let photoIndex = 0;
let galleryObserver;
let cleanUpSeedPlate;
let cleanUpEarthRotation;
let cleanUpPage;

function imagePath(path) {
  return "assets/images/" + path;
}

function collectionCards(slugs) {
  return slugs.map((slug) => {
    const { title, cover, coverAlt } = collections[slug];
    return `<a class="collection-card" href="#/prints/${slug}">
      <div class="card-image"><img src="${imagePath(cover)}" alt="${coverAlt}" loading="lazy"></div>
      <span class="card-caption"><span>${title}</span><span class="arrow" aria-hidden="true">↗</span></span>
    </a>`;
  }).join("");
}

function collectionIndex() {
  return `<section class="section shell">
    <div class="page-heading"><h1>Limited Edition Prints</h1></div>
    <div class="collection-grid">${collectionCards(Object.keys(collections))}</div>
  </section>`;
}

function gallery(slug) {
  const collection = collections[slug];
  activeCollection = collection;
  return `<section class="section shell">
    <div class="page-heading">
      <a class="breadcrumb" href="#/prints">← All collections</a>
      <h1>${collection.title}</h1>
    </div>
    <div class="photo-grid" data-gallery="${slug}">
      ${collection.images.map((image, index) => {
        const label = photoLabel(collection, index);
        return `<button class="photo" type="button" data-photo="${index}" aria-label="Enlarge ${label}">${galleryThumbnail(image, collection.thumbnailWidths, label, index)}</button>`;
      }).join("")}
    </div>
    <div class="gallery-footer">
      ${slug === "antarctica" ? "" : `<a class="button button-outline" href="#/contact?collection=${slug}">Inquire about a print <span aria-hidden="true">↗</span></a>`}
      <a class="text-link" href="#/prints">All collections <span aria-hidden="true">↗</span></a>
    </div>
  </section>`;
}

function galleryThumbnail({ path, width, height }, thumbnailWidths, label, index) {
  const thumbnail = imagePath(path.replace("/", "/thumb-"));
  const attributes = `alt="${label}" width="${width}" height="${height}" loading="${index < 3 ? "eager" : "lazy"}" decoding="async"`;
  if (!thumbnailWidths) return `<img src="${thumbnail}" ${attributes}>`;

  const base = thumbnail.slice(0, thumbnail.lastIndexOf("."));
  const sizes = "(max-width: 560px) 90vw, (max-width: 1540px) 45vw, 682px";
  const srcset = (format) => thumbnailWidths.map((size) => `${base}-${size}.${format} ${size}w`).join(", ");
  return `<picture>
    <source type="image/avif" srcset="${srcset("avif")}" sizes="${sizes}">
    <img src="${base}-${thumbnailWidths[0]}.webp" srcset="${srcset("webp")}" sizes="${sizes}" ${attributes}>
  </picture>`;
}

function observeMasonry(grid, images) {
  const photos = Array.from(grid.children);
  let previousWidth = 0;

  function layout() {
    const width = grid.getBoundingClientRect().width;
    if (!width || width === previousWidth) return;
    previousWidth = width;

    const style = getComputedStyle(grid);
    const columns = Number(style.getPropertyValue("--masonry-columns"));
    if (columns === 1 && grid.dataset.gallery === "baja-sur") {
      if (grid.classList.contains("masonry")) {
        grid.classList.remove("masonry");
        grid.style.removeProperty("height");
        for (const photo of photos) {
          photo.style.removeProperty("width");
          photo.style.removeProperty("left");
          photo.style.removeProperty("top");
        }
      }
      return;
    }

    const gap = parseFloat(style.columnGap);
    const columnWidth = (width - gap * (columns - 1)) / columns;
    const columnHeights = Array(columns).fill(0);

    photos.forEach((photo, index) => {
      const column = columnHeights.indexOf(Math.min(...columnHeights));
      const image = images[index];
      photo.style.width = `${columnWidth}px`;
      photo.style.left = `${column * (columnWidth + gap)}px`;
      photo.style.top = `${columnHeights[column]}px`;
      columnHeights[column] += columnWidth * image.height / image.width + gap;
    });

    grid.style.height = `${Math.max(...columnHeights) - gap}px`;
    grid.classList.add("masonry");
  }

  layout();
  galleryObserver = new ResizeObserver(layout);
  galleryObserver.observe(grid);
}

function initializeHero(hero) {
  const existingLinks = new Set(Array.from(hero.querySelectorAll(".hero-slide"), (slide) => slide.getAttribute("href")));
  const collectionSlides = Object.entries(collections).map(([slug, { title, cover, coverAlt, heroImage }]) => {
    const href = "#/prints/" + slug;
    if (existingLinks.has(href)) return "";

    return `<a class="hero-slide hero-slide-collection" href="${href}" aria-labelledby="hero-title-${slug} hero-action-${slug}" inert>
      <img class="hero-image" src="${imagePath(cover)}" alt="${coverAlt}" fetchpriority="low"${heroImage ? ` srcset="${imagePath(cover)} ${heroImage.coverWidth}w, ${imagePath(heroImage.path)} ${heroImage.width}w" sizes="100vw"` : ""}>
      <div class="hero-inner">
        <p class="eyebrow">Fine art photography</p>
        <h1 id="hero-title-${slug}">${title}</h1>
        <span class="button button-outline" id="hero-action-${slug}">View the collection <span aria-hidden="true">↗</span></span>
      </div>
    </a>`;
  }).join("");
  hero.querySelector(".hero-slide-catskills").insertAdjacentHTML("beforebegin", collectionSlides);

  const slides = Array.from(hero.querySelectorAll(".hero-slide"));
  let current = slides.findIndex((slide) => slide.classList.contains("is-active"));
  const interval = window.setInterval(() => {
    if (document.hidden || hero.contains(document.activeElement)) return;

    const next = (current + 1) % slides.length;
    const image = slides[next].querySelector("img");
    if (!image.complete || !image.naturalWidth) return;

    slides[current].classList.remove("is-active");
    slides[current].inert = true;
    slides[next].classList.add("is-active");
    slides[next].inert = false;
    current = next;
  }, 4000);
  return () => window.clearInterval(interval);
}

function observeOrbit(panel) {
  const threshold = .15;
  const observer = new IntersectionObserver(([entry]) => {
    panel.classList.toggle("orbit-in-view", entry.intersectionRatio >= threshold);
  }, { threshold });

  observer.observe(panel);
  return () => observer.disconnect();
}

function behindTheImage() {
  return `<section class="section shell">
    <div class="page-heading"><h1>Behind the Image</h1></div>
    <article class="story">
      <img class="story-image" src="${imagePath("antarctica-expedition.jpg")}" alt="Trenton Branson holding a camera above the Antarctic coastline" width="2000" height="1333">
      <div class="story-text">
        <h2>Antarctica</h2>
        <p>Trenton has traveled to Antarctica on multiple expeditions with environmental advocates Robert and Barney Swan. His work with the 2041 Foundation brings photography, filmmaking, and environmental stewardship together.</p>
        <a class="text-link" href="#/prints/antarctica">View the Antarctica gallery <span aria-hidden="true">↗</span></a>
      </div>
    </article>
    <article class="story">
      <img class="story-image" src="${imagePath("catskills.jpg")}" alt="Water flowing between moss-covered rocks in the Catskills" width="1650" height="1100" loading="lazy">
      <div class="story-text">
        <h2>Earth Reverence</h2>
        <p>A photographic essay about finding beauty in the places we already know.</p>
        <a class="text-link" href="#/earth-reverence">Explore Earth Reverence <span aria-hidden="true">↗</span></a>
      </div>
    </article>
  </section>`;
}

function about() {
  return `<article class="about-page">
    <header class="about-masthead" aria-labelledby="about-title">
      <div class="shell about-masthead-inner">
        <div class="about-intro">
          <h1 id="about-title">Trenton <span>Branson</span></h1>
          <p class="about-role">Photographer, filmmaker, and founder of WiDABi.</p>
          <p>Trenton uses visual storytelling to share the beauty of the natural world and the work of people who care for it.</p>
        </div>
        <figure class="about-portrait">
          <img src="${imagePath("headshot.jpg")}" alt="Studio portrait of Trenton Branson" width="867" height="1300" fetchpriority="high">
        </figure>
      </div>
    </header>

    <div class="shell section about-chapters">
      <section class="about-chapter about-chapter-with-photo" aria-labelledby="about-roots">
        <div class="about-prose">
          <h2 id="about-roots">Rooted in place</h2>
          <p>Trenton grew up between the Sierra Nevada mountains of Northern California and the suburbs of Washington, D.C. He developed an early appreciation for nature and community involvement. Both still guide what he photographs and the organizations he works with.</p>
          <p>His photography brings that curiosity to places near and far. A camera gives him a reason to stay with a scene long enough to see what’s changing and to share details someone else might have passed by.</p>
        </div>
        <figure class="about-field-photo">
          <img src="${imagePath("antarctica-expedition.jpg")}" alt="Trenton Branson standing with his camera above the snowy Antarctic coast" width="2000" height="1333" loading="lazy" decoding="async">
        </figure>
      </section>
      <section class="about-chapter" aria-labelledby="about-widabi">
        <h2 id="about-widabi">Building WiDABi</h2>
        <div class="about-prose">
          <p>Trenton founded WiDABi (Web, Inspired Design, Advertising &amp; Brand Identity) at a young age to support organizations working in community, wellness, the arts, and environmental stewardship.</p>
          <p>With over 15 years of experience in web management, digital media, and visual storytelling, he has worked behind the camera and behind the scenes. His work often brings those skills together, from making photographs and films to helping organizations share them through the websites they rely on.</p>
        </div>
      </section>
    </div>

    <section class="about-field" aria-labelledby="about-field-title">
      <div class="shell section about-field-inner">
        <div class="about-prose">
          <h2 id="about-field-title">In the field</h2>
          <p class="about-lead">A camera is rarely far away when Trenton is outdoors, whether he’s kayaking, mountain biking, splitboarding, or exploring somewhere new.</p>
          <p>His work with the Gesundheit Institute and the 2041 Foundation has taken him around the world, contributing photography, filmmaking, web management, and technical expertise. He has traveled to Antarctica on multiple expeditions with environmental advocates Robert and Barney Swan.</p>
          <a class="text-link" href="#/prints/antarctica">Explore the Antarctica gallery <span aria-hidden="true">↗</span></a>
        </div>
        <figure class="about-field-photo">
          <img src="${imagePath("antarctica-iceberg.jpg")}" alt="Trenton Branson holding a telephoto camera in an inflatable boat beside an iceberg in falling snow" width="1600" height="1200" loading="lazy" decoding="async">
        </figure>
      </div>
    </section>

    <section class="shell section about-chapter about-community" aria-labelledby="about-community-title">
      <h2 id="about-community-title">Art and community</h2>
      <div class="about-prose">
        <p>Closer to home, Trenton supports local artists and cultural initiatives, including the region’s first Native American Film Festival. He believes art can bring joy, open up new perspectives, and give people a reason to gather. His commitment to place also takes practical form through conservation work and community cleanups.</p>
        <p class="about-recognition"><strong>Congressional Art Competition</strong>Trenton’s photography earned first place in the competition and was displayed in the U.S. Capitol.</p>
      </div>
    </section>

    <section class="shell about-next" aria-labelledby="about-next-title">
      <div class="about-next-panel">
        <div>
          <h2 id="about-next-title">Earth Reverence</h2>
          <p>A photographic essay about paying closer attention to the places we call home.</p>
        </div>
        <div class="about-next-links">
          <a class="button button-gold" href="#/earth-reverence">Read Earth Reverence <span aria-hidden="true">↗</span></a>
          <a class="text-link" href="https://creativecamerawork.com/trenton-branson/">Creative Camera Work <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </section>
  </article>`;
}

function store() {
  return `<section class="section shell">
    <div class="page-heading">
      <h1>Store</h1>
      <p>Browse the limited edition collections and get in touch about available prints.</p>
      <a class="text-link" href="${site.shopUrl || "#/contact?print=1"}">${site.shopUrl ? "Visit the shop" : "Ask about print availability"} <span aria-hidden="true">↗</span></a>
    </div>
    <div class="collection-grid">${collectionCards(Object.keys(collections).filter((slug) => slug !== "antarctica"))}</div>
  </section>`;
}

function contact(params) {
  const collectionSlug = params.get("collection");
  const collection = Object.hasOwn(collections, collectionSlug) ? collections[collectionSlug] : null;
  const plantingSelected = params.get("plant-tree") === "1";
  const printInquiry = collection || plantingSelected || params.get("print") === "1";
  const heading = collection ? `Inquire about ${collection.title} prints`
    : printInquiry ? "Inquire about a limited edition print" : "Thanks for visiting";
  return `<section class="section shell" aria-labelledby="contact-title">
    <div class="page-heading contact-heading">
      <h1 id="contact-title">Get in Touch</h1>
      <h2>${heading}</h2>
      <p>I’d love to hear from you about prints, photo licensing, collaborations, or any thoughts you’d like to share.</p>
    </div>
    <div class="contact-layout">
      <div class="contact-details">
        <p>Grass Valley, California</p>
        <p class="contact-address">${site.contactEmail}</p>
        <figure class="contact-quote">
          <blockquote cite="https://creativecamerawork.com/contact-us/"><p>“Be still with yourself until the object of your attention affirms your presence.”</p></blockquote>
          <figcaption><a href="https://creativecamerawork.com/contact-us/">Minor White</a></figcaption>
        </figure>
        <img class="contact-image" src="${imagePath("grubb-hut.jpg")}" alt="Trenton Branson in the snowy backcountry" width="933" height="1400">
      </div>
      <section class="contact-message" aria-labelledby="contact-message-title">
        <h2 id="contact-message-title">Write a message</h2>
        <p>Copy your message when you’re ready to send it by email.</p>
        <form id="contact-form">
          <div class="contact-fields">
            <label for="contact-name">Name<input id="contact-name" name="name" autocomplete="name" required></label>
            <label for="contact-email">Email<input id="contact-email" name="email" type="email" autocomplete="email" required></label>
          </div>
          <label for="contact-message">Message<textarea id="contact-message" name="message" rows="5" required></textarea></label>
          ${printInquiry ? `<label class="contact-planting"><input type="checkbox" name="plant-tree"${plantingSelected ? " checked" : ""}> I’d like ClimateForce to plant a tree with my print purchase</label>` : ""}
          <button class="button button-gold" type="submit">Copy message</button>
          <p id="contact-status" role="status"></p>
          <label for="contact-draft" id="contact-draft-label" hidden>Message to copy<textarea id="contact-draft" rows="5" readonly></textarea></label>
        </form>
      </section>
    </div>
  </section>`;
}

function initializeContact(main, params) {
  const form = main.querySelector("#contact-form");
  const status = form.querySelector("#contact-status");
  const draft = form.querySelector("#contact-draft");
  const draftLabel = form.querySelector("#contact-draft-label");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const fields = new FormData(form);
    const collectionSlug = params.get("collection");
    const collection = Object.hasOwn(collections, collectionSlug) ? collections[collectionSlug] : null;
    const details = [
      collection && `Print collection: ${collection.title}`,
      fields.has("plant-tree") && "I’d like to have a tree planted through ClimateForce with my print purchase.",
      fields.get("message"),
    ].filter(Boolean).join("\n\n");
    const message = `To: ${site.contactEmail}\nFrom: ${fields.get("name")} <${fields.get("email")}>\n\n${details}`;
    try {
      await navigator.clipboard.writeText(message);
      draftLabel.hidden = true;
      status.textContent = "Message copied. Paste it into your email when you’re ready to send.";
    } catch {
      draft.value = message;
      draftLabel.hidden = false;
      status.textContent = "Your message is ready to select and copy below.";
      draft.focus();
      draft.select();
    }
  });
}

const pages = {
  prints: ["Limited Edition Prints", collectionIndex],
  "behind-the-image": ["Behind the Image", behindTheImage],
  "earth-reverence": ["Earth Reverence", earthReverence, initializeEarthReverence],
  store: ["Store", store],
  about: ["About", about],
  contact: ["Get in Touch", contact, initializeContact],
};

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  header.classList.toggle("menu-open", open);
}

function setSubmenu(open) {
  submenu.setAttribute("aria-expanded", String(open));
  collectionMenu.hidden = !open;
}

function initializeEarthRotation(figure) {
  const video = figure.querySelector("video");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const listeners = new AbortController();
  const { signal } = listeners;
  let inView = false;

  function syncPlayback() {
    if (reducedMotion.matches) figure.classList.remove("is-rotating");
    if (!inView || reducedMotion.matches || document.hidden) {
      video.pause();
      return;
    }
    if (!video.hasAttribute("src")) video.src = video.dataset.src;
    video.play().catch(() => {});
  }

  video.muted = true;
  video.addEventListener("playing", () => {
    if (!reducedMotion.matches) figure.classList.add("is-rotating");
  }, { signal });
  video.addEventListener("error", () => {
    figure.classList.remove("is-rotating");
  }, { signal });
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .2;
    syncPlayback();
  }, { threshold: .2 });
  observer.observe(figure);
  reducedMotion.addEventListener("change", syncPlayback, { signal });
  document.addEventListener("visibilitychange", syncPlayback, { signal });

  return () => {
    listeners.abort();
    video.pause();
    observer.disconnect();
  };
}

function render({ moveFocus = false } = {}) {
  const hash = location.hash;
  if (hash && !hash.startsWith("#/")) return;

  const [path, query] = hash.slice(2).split("?", 2);
  const route = path.replace(/\/$/, "");
  const params = new URLSearchParams(query);
  const [page, slug, extra] = route.split("/");
  cleanUpPage?.();
  cleanUpPage = undefined;
  if (route) {
    cleanUpSeedPlate?.();
    cleanUpSeedPlate = undefined;
    cleanUpEarthRotation?.();
    cleanUpEarthRotation = undefined;
  }
  if (viewer.open) viewer.close();
  if (newsletterDialog.open) newsletterDialog.close();
  galleryObserver?.disconnect();
  galleryObserver = undefined;
  activeCollection = undefined;
  setSubmenu(false);
  setMenu(false);

  let title = "Fine Art Photography";
  if (!route) {
    if (main.querySelector(".hero") === null) main.innerHTML = homeMarkup;
    cleanUpPage = initializeHero(main.querySelector(".hero"));
    main.querySelector("#featured-collections").innerHTML = collectionCards(["flower-study", "rock-and-sky", "baja-sur"]);
    if (!cleanUpSeedPlate) cleanUpSeedPlate = initializeSeedPlate(main.querySelector(".seed-plate"));
    if (!cleanUpEarthRotation) cleanUpEarthRotation = initializeEarthRotation(main.querySelector(".home-reverence-figure"));
  } else if (page === "prints" && slug && Object.hasOwn(collections, slug) && !extra) {
    title = collections[slug].title;
    main.innerHTML = gallery(slug);
    observeMasonry(main.querySelector(".photo-grid"), activeCollection.images);
  } else if (!slug && Object.hasOwn(pages, page)) {
    const [pageTitle, content, initialize] = pages[page];
    title = pageTitle;
    main.innerHTML = content(params);
    cleanUpPage = initialize?.(main, params);
  } else {
    title = "Page not found";
    main.innerHTML = '<section class="section shell"><div class="page-heading"><h1>Page not found</h1><a class="text-link" href="#/">Return home <span aria-hidden="true">↗</span></a></div></section>';
  }

  document.title = route ? title + " | Trenton Branson" : "Trenton Branson | " + title;
  document.querySelectorAll(".primary-nav a, .footer-links a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === "#/" + route) link.setAttribute("aria-current", "page");
    else if (href === "#/prints" && page === "prints" && activeCollection) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });

  if (moveFocus) {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}

function photoLabel(collection, index) {
  const { images, title, cover, coverAlt } = collection;
  const { path, alt } = images[index];
  if (path === cover) return coverAlt;
  return alt || `${title} photograph ${index + 1}`;
}

function showPhoto(index) {
  const { images, title } = activeCollection;
  photoIndex = (index + images.length) % images.length;
  const { path: source } = images[photoIndex];
  viewerImage.src = imagePath(source);
  viewerImage.alt = photoLabel(activeCollection, photoIndex);
  viewerStatus.textContent = images.length > 1 ? `${title} · ${photoIndex + 1} of ${images.length}` : title;
  previousPhoto.hidden = nextPhoto.hidden = images.length < 2;
}

menu.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  setMenu(open);
  if (!open) setSubmenu(false);
});
submenu.addEventListener("click", () => setSubmenu(collectionMenu.hidden));
printsNav.addEventListener("pointerenter", (event) => {
  if (rolloverMenu.matches && event.pointerType === "mouse") setSubmenu(true);
});
printsNav.addEventListener("pointerleave", (event) => {
  if (rolloverMenu.matches && event.pointerType === "mouse" && !collectionMenu.contains(document.activeElement)) {
    setSubmenu(false);
  }
});
printsNav.addEventListener("focusout", (event) => {
  if (rolloverMenu.matches && !printsNav.contains(event.relatedTarget) && !printsNav.matches(":hover")) {
    setSubmenu(false);
  }
});
header.addEventListener("click", (event) => {
  if (event.target.closest("a[href^='#/']")) {
    setMenu(false);
    setSubmenu(false);
  }
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".prints-nav")) setSubmenu(false);
  if (!header.contains(event.target) && !newsletterDialog.contains(event.target)) setMenu(false);
});
document.addEventListener("contextmenu", (event) => event.preventDefault());
document.addEventListener("dragstart", (event) => {
  if (event.target instanceof Element && event.target.matches("img, :is(a, button):has(img)")) {
    event.preventDefault();
  }
});
document.addEventListener("keydown", (event) => {
  if (newsletterDialog.open) return;
  if (viewer.open) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      showPhoto(photoIndex + (event.key === "ArrowLeft" ? -1 : 1));
    }
    return;
  }

  if (event.key !== "Escape") return;
  if (!collectionMenu.hidden) {
    setSubmenu(false);
    submenu.focus();
  } else if (menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});

main.addEventListener("click", (event) => {
  const button = event.target.closest("[data-photo]");
  if (button && activeCollection) {
    showPhoto(Number(button.dataset.photo));
    viewer.showModal();
  }
});
previousPhoto.addEventListener("click", () => showPhoto(photoIndex - 1));
nextPhoto.addEventListener("click", () => showPhoto(photoIndex + 1));
viewer.querySelector(".lightbox-close").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", (event) => {
  if (event.target === viewer) viewer.close();
});

header.querySelector(".newsletter-trigger").addEventListener("click", () => newsletterDialog.showModal());
newsletterDialog.querySelector(".newsletter-close").addEventListener("click", () => newsletterDialog.close());
document.querySelectorAll(".newsletter-form").forEach((form) => {
  if (site.newsletterAction) {
    form.action = site.newsletterAction;
    form.method = "post";
  } else {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      form.querySelector('[role="status"]').textContent = "Newsletter signup is coming soon.";
    });
  }
});

const footerOrbit = document.querySelector(".footer-orbit");
observeOrbit(footerOrbit);

window.addEventListener("hashchange", () => render({ moveFocus: true }));
render();
