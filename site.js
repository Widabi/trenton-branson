const site = {
  contactEmail: document.querySelector("#footer-email span").textContent,
  newsletterAction: "",
  shopUrl: "",
};

const main = document.querySelector("main");
const homeMarkup = main.innerHTML;
const header = document.querySelector(".site-header");
const headerSocial = header.querySelector(".header-social");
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
const passingTheTorchRoute = "behind-the-image/passing-the-torch";
let activeCollection;
let photoIndex = 0;
let galleryObserver;
let cleanUpSeedPlate;
let cleanUpEarthRotation;
let cleanUpPage;

function imagePath(path) {
  return "/assets/images/" + path;
}

function collectionCards(slugs) {
  return slugs.map((slug) => {
    const { title, cover, coverAlt } = collections[slug];
    return `<a class="collection-card" href="/collections/${slug}">
      <div class="card-image"><img src="${imagePath(cover)}" alt="${coverAlt}" loading="lazy"></div>
      <span class="card-caption"><span>${title}</span><span class="arrow arrow-up-right" aria-hidden="true"></span></span>
    </a>`;
  }).join("");
}

function collectionIndex() {
  return `<section class="section shell">
    <div class="page-heading"><h1>Collections</h1></div>
    <div class="collection-grid">${collectionCards(Object.keys(collections))}</div>
  </section>`;
}

function shufflePhotos(images) {
  const shuffled = [...images];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function gallery(slug, sourceCollection = collections[slug]) {
  const isCollection = Object.hasOwn(collections, slug);
  const visibleImages = sourceCollection.images.filter(({ tags }) => !tags?.includes("removed"));
  const collection = {
    ...sourceCollection,
    images: sourceCollection.shuffleImages ? shufflePhotos(visibleImages) : visibleImages,
  };
  activeCollection = collection;
  const { href: parentHref, label: parentLabel } = collection.parent ?? { href: "/collections", label: "All collections" };
  const storyPhotoCount = collection.storyPhotoCount ?? 0;
  return `<section class="section shell">
    <div class="page-heading">
      <a class="breadcrumb" href="${parentHref}">← ${parentLabel}</a>
      <h1>${collection.title}</h1>
      ${collection.description ? `<p>${collection.description}</p>` : ""}
    </div>
    ${collection.story?.(collection) ?? ""}
    <div class="photo-grid${isCollection ? " collection-photo-grid" : ""}" data-gallery="${slug}">
      ${collection.images.slice(storyPhotoCount).map((_, index) => galleryPhoto(collection, storyPhotoCount + index)).join("")}
    </div>
    <div class="gallery-footer">
      ${isCollection ? '<p class="gallery-copyright">All photographs &copy; Trenton Branson. For image use and licensing, <a href="/contact">contact Trent</a>.</p>' : ""}
      ${collection.offerPrints === false ? "" : `<a class="button button-outline" href="/contact?collection=${slug}">Inquire about a print <span class="arrow-up-right" aria-hidden="true"></span></a>`}
      ${slug === "film-school" ? `<a class="text-link" href="/award-winning-images">Award Winning Images <span class="arrow-up-right" aria-hidden="true"></span></a>` : ""}
      <a class="text-link" href="${parentHref}">${parentLabel} <span class="arrow-up-right" aria-hidden="true"></span></a>
    </div>
  </section>`;
}

function galleryPhoto(collection, index, thumbnailSizes = collection.thumbnailSizes) {
  const image = collection.images[index];
  const label = photoLabel(collection, index);
  const thumbnail = galleryThumbnail(image, { thumbnailWidths: collection.thumbnailWidths, thumbnailSizes }, label, index);
  return `<button class="photo" type="button" data-photo="${index}" aria-label="Enlarge ${label}">${thumbnail}</button>`;
}

function galleryThumbnail({ path, width, height }, { thumbnailWidths, thumbnailSizes }, label, index) {
  const thumbnail = imagePath(path.replace("/", "/thumb-"));
  const attributes = `alt="${label}" width="${width}" height="${height}" loading="${index < 3 ? "eager" : "lazy"}" decoding="async"`;
  if (!thumbnailWidths) return `<img src="${thumbnail}" ${attributes}>`;

  const base = thumbnail.slice(0, thumbnail.lastIndexOf("."));
  const sizes = thumbnailSizes ?? "(max-width: 840px) 45vw, (max-width: 1540px) 30vw, 455px";
  const srcset = (format) => thumbnailWidths.map((size) => `${base}-${size}.${format} ${size}w`).join(", ");
  return `<picture>
    <source type="image/avif" srcset="${srcset("avif")}" sizes="${sizes}">
    <img src="${base}-${thumbnailWidths[0]}.webp" srcset="${srcset("webp")}" sizes="${sizes}" ${attributes}>
  </picture>`;
}

function observeMasonry(grid, images) {
  const photos = Array.from(grid.children);
  if (!photos.length) return;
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

    const columnGap = parseFloat(style.columnGap);
    const rowGap = parseFloat(style.rowGap);
    const columnWidth = (width - columnGap * (columns - 1)) / columns;
    const columnHeights = Array(columns).fill(0);

    photos.forEach((photo) => {
      const column = columnHeights.indexOf(Math.min(...columnHeights));
      const image = images[Number(photo.dataset.photo)];
      photo.style.width = `${columnWidth}px`;
      photo.style.left = `${column * (columnWidth + columnGap)}px`;
      photo.style.top = `${columnHeights[column]}px`;
      columnHeights[column] += columnWidth * image.height / image.width + rowGap;
    });

    grid.style.height = `${Math.max(...columnHeights) - rowGap}px`;
    grid.classList.add("masonry");
  }

  layout();
  galleryObserver = new ResizeObserver(layout);
  galleryObserver.observe(grid);
}

function initializeHero(hero) {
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

function initializeQuoteParallax(section) {
  const listeners = new AbortController();
  let frame;

  function update() {
    frame = undefined;
    const { top, height } = section.getBoundingClientRect();
    const viewport = window.innerHeight;
    const progress = (viewport - 2 * top - height) / (viewport + height);
    section.style.setProperty("--quote-parallax", `${Math.max(-1, Math.min(1, progress)) * 15}%`);
  }

  function scheduleUpdate() {
    frame ??= window.requestAnimationFrame(update);
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true, signal: listeners.signal });
  window.addEventListener("resize", scheduleUpdate, { signal: listeners.signal });
  scheduleUpdate();
  return () => {
    listeners.abort();
    if (frame !== undefined) window.cancelAnimationFrame(frame);
  };
}

function renderHeroTiles(hero, preview) {
  const tiles = Array.from(hero.querySelectorAll(".hero-slide"), (slide, index) => {
    const image = slide.querySelector("img");
    const srcset = image.getAttribute("srcset");
    const title = slide.querySelector("h1").textContent.trim();
    const lead = index === 0;
    return `<a class="hero-tile" href="${slide.getAttribute("href")}" aria-label="${title}">
      <img src="${image.getAttribute("src")}"${srcset ? ` srcset="${srcset}" sizes="(max-width: 760px) 100vw, 50vw"` : ""} alt=""${lead ? ' fetchpriority="high"' : ''} decoding="async">
    </a>`;
  });
  preview.querySelector(".hero-tiles-grid").innerHTML = tiles.join("");
  hero.remove();
  preview.hidden = false;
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
        <p>Trenton has traveled to Antarctica on multiple expeditions with environmental advocates <a href="/${passingTheTorchRoute}">Robert and Barney Swan</a>. His work with the 2041 Foundation brings photography, filmmaking, and environmental stewardship together.</p>
        <div class="story-links">
          <a class="text-link" href="/${passingTheTorchRoute}">Passing the Torch <span class="arrow-up-right" aria-hidden="true"></span></a>
          <a class="text-link" href="/collections/antarctica">View the Antarctica gallery <span class="arrow-up-right" aria-hidden="true"></span></a>
        </div>
      </div>
    </article>
    <article class="story">
      <img class="story-image" src="${imagePath("catskills.jpg")}" alt="Water flowing between moss-covered rocks in the Catskills" width="1650" height="1100" loading="lazy">
      <div class="story-text">
        <h2>Earth Reverence</h2>
        <p>A photographic essay about finding beauty in the places we already know.</p>
        <a class="text-link" href="/earth-reverence">Explore Earth Reverence <span class="arrow-up-right" aria-hidden="true"></span></a>
      </div>
    </article>
  </section>`;
}

function about() {
  return `<article class="about-page">
    <header class="about-masthead" aria-labelledby="about-title">
      <div class="shell about-masthead-inner">
        <div class="about-title">
          <h1 id="about-title">Trenton <span>Branson</span></h1>
          <h2>Creativity with Purpose</h2>
        </div>
        <figure class="about-portrait">
          <img src="${imagePath("trenton-branson-headshot-2026.jpg")}" alt="Studio portrait of Trenton Branson" width="1667" height="2500" fetchpriority="high">
        </figure>
        <div class="about-intro">
          <p>An award winning multidisciplinary creative, photographer, and entrepreneur with 20 years of experience in digital media, web architecture, and visual storytelling, he builds platforms and tells stories that move people to care.</p>
          <p>Driven by an early conviction that design should serve the greater good, he founded WiDABi (Web, Inspired Design, Advertising &amp; Brand Identity)—an agency dedicated to amplifying organizations rooted in wellness, community, the arts, and environmental stewardship.</p>
        </div>
      </div>
    </header>

    <section class="shell section about-chapter about-chapter-reversed" aria-labelledby="about-expeditions-title">
      <div class="about-prose">
        <h2 id="about-expeditions-title">From the Sierra to Antarctica</h2>
        <p>Shaped by an upbringing between the rugged granite peaks of Northern California’s Sierra Nevada and the civic pulse of the Washington, D.C. suburbs, Trenton learned early how to bridge wild spaces and public spaces. That perspective has carried his camera to the farthest reaches of the globe.</p>
        <p>Working alongside visionary nonprofits such as the Gesundheit Institute and the 2041 Foundation, he has contributed filmmaking, photography, and technical leadership in some of the world’s most challenging environments—including multiple expeditions to Antarctica with environmental advocates <a href="/${passingTheTorchRoute}">Robert and Barney Swan</a>.</p>
        <p>His eye for compelling, resonant imagery has also earned national acclaim, highlighted by a first-place finish in the Congressional Art Competition and an exhibition featuring his work inside the U.S. Capitol.</p>
        <div class="about-prose-links">
          <a class="text-link" href="/award-winning-images">Award Winning Images <span class="arrow-up-right" aria-hidden="true"></span></a>
          <a class="text-link" href="/collections/antarctica">Explore the Antarctica gallery <span class="arrow-up-right" aria-hidden="true"></span></a>
        </div>
      </div>
      <figure class="about-field-photo">
        <img src="${imagePath("antarctica-expedition.jpg")}" alt="Trenton Branson standing with his camera above the snowy Antarctic coast" width="2000" height="1333" loading="lazy" decoding="async">
        <img src="${imagePath("antarctica-iceberg.jpg")}" alt="Trenton Branson holding a telephoto camera in an inflatable boat beside an iceberg in falling snow" width="1600" height="1200" loading="lazy" decoding="async">
      </figure>
    </section>

    <section class="about-field" aria-labelledby="about-community-title">
      <div class="shell section about-chapter">
        <div class="about-prose">
          <h2 id="about-community-title">Art, Nature, and Community</h2>
          <p>At the core of Trenton’s craft is a quiet reverence for the natural world. Rather than merely documenting landscapes, he uses visual storytelling to give voice to the ecosystems and the people fighting to protect them.</p>
          <p>That same ethic anchors his work closer to home. A passionate champion of local culture &amp; community, he actively invests in his hometown regional arts—supporting independent artists and helping bring landmark initiatives to life, including the area’s first Native American Film Festival.</p>
        </div>
        <figure class="about-field-photo">
          <img class="about-community-photo" src="${imagePath("about-golden-gate.jpg")}" alt="A photographer beside a tripod overlooking the Golden Gate Bridge at dusk" width="1200" height="1600" loading="lazy" decoding="async">
        </figure>
        <svg class="sr-only" aria-hidden="true">
          <defs>
            <filter id="about-community-white-balance" color-interpolation-filters="sRGB">
              <feComponentTransfer>
                <feFuncR type="linear" slope="0.99" />
                <feFuncB type="linear" slope="1.02" />
              </feComponentTransfer>
            </filter>
          </defs>
        </svg>
      </div>
    </section>

    <section class="shell section" aria-labelledby="about-close-title">
      <div class="about-close">
        <h2 id="about-close-title">Beyond the Viewfinder</h2>
        <p>When he isn’t behind a desk or a viewfinder, Trenton can usually be found rolling up his sleeves for local conservation and community cleanup efforts, or disappearing into the backcountry.</p>
        <p>Whether kayaking alpine waters, carving down mountain trails on a bike or splitboard, or exploring unfamiliar terrain, he is rarely far from a camera—guided always by the belief that when creativity and technology align, they have the power to connect us, strengthen our communities, and deepen our awe for the world we share.</p>
      </div>
    </section>

    <section class="shell about-next" aria-labelledby="about-next-title">
      <div class="about-next-panel">
        <div class="about-next-heading">
          <div class="earth-rotation-media">
            <img src="${imagePath("nasa-apollo-17-blue-marble.jpg")}" alt="Earth from space" width="1080" height="1080" loading="lazy" decoding="async">
            <video data-src="${imagePath("nasa-blue-marble-rotation.mp4")}" width="576" height="576" muted playsinline loop preload="none" aria-hidden="true"></video>
          </div>
          <h2 id="about-next-title">Earth Reverence</h2>
        </div>
        <div class="about-next-links">
          <a class="button" href="/earth-reverence">Read Earth Reverence <span class="arrow-up-right" aria-hidden="true"></span></a>
        </div>
      </div>
    </section>
  </article>`;
}

function awardWinningImages() {
  return `<section class="section shell" aria-labelledby="awards-title">
    <div class="award-images">
      <div class="page-heading"><h1 id="awards-title">Award Winning Images</h1></div>
      <figure>
        <img src="${imagePath("film-school/enrique.jpg")}" alt="Black-and-white photograph of a man holding a megaphone at a march, with crosses behind him" width="700" height="464" fetchpriority="high">
        <figcaption>First place in the Congressional Art Competition for Virginia’s 8th Congressional District (Rep. Jim Moran).</figcaption>
      </figure>
      <figure>
        <img src="${imagePath("film-school/textures.jpg")}" alt="Black-and-white study of weathered wood and cracked masonry" width="700" height="465" loading="lazy" decoding="async">
        <figcaption>First place in the Scholastic Art &amp; Writing Awards.</figcaption>
      </figure>
    </div>
  </section>`;
}

function store() {
  return `<section class="section shell">
    <div class="page-heading">
      <h1>Store</h1>
      <p>Browse the limited edition collections and get in touch about available prints.</p>
      <a class="text-link" href="${site.shopUrl || "/contact?print=1"}">${site.shopUrl ? "Visit the shop" : "Ask about print availability"} <span class="arrow-up-right" aria-hidden="true"></span></a>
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
        <div class="contact-social" role="group" aria-label="Social profiles and newsletter">${headerSocial.innerHTML}</div>
        <figure class="contact-quote">
          <blockquote><p>“Be still with yourself until the object of your attention affirms your presence.”</p></blockquote>
          <figcaption>Minor White</figcaption>
        </figure>
        <figure class="contact-image">
          <img src="${imagePath("contact-snow-portrait.webp")}" alt="Trenton Branson in falling snow with blue ski goggles resting above his eyes" width="960" height="1445" decoding="async">
          <img src="${imagePath("contact-snow-portrait-hover.webp")}" alt="" width="960" height="1445" decoding="async">
        </figure>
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

const passingTheTorch = {
  title: "Passing the Torch",
  description: "Expedition photographs from Trenton Branson’s travels to Antarctica with Robert and Barney Swan and the 2041 Foundation.",
  parent: { href: "/behind-the-image", label: "Behind the Image" },
  thumbnailWidths: [480, 960],
  thumbnailSizes: "(max-width: 840px) 45vw, 340px",
  offerPrints: false,
  images: [
    { path: "antarctica/151645.webp", width: 2500, height: 1668, alt: "An expeditioner sits in an inflatable boat beside a sculpted iceberg" },
    { path: "antarctica/054211.webp", width: 2500, height: 1667, alt: "Robert Swan in an orange expedition jacket with snowy Antarctic peaks behind him" },
    { path: "antarctica/081339.webp", width: 2500, height: 1667, alt: "A speaker in a blue jacket and 2041 beanie gestures against a backdrop of snow and ice" },
    { path: "antarctica/080814.webp", width: 2500, height: 1667, alt: "An expedition member in a red 2041 jacket crosses a snowy slope above an iceberg-filled bay" },
    { path: "antarctica/053213.webp", width: 2500, height: 1667, alt: "An expedition member in a red 2041 jacket leans against the ship’s railing facing a flat-topped iceberg in low sunlight" },
    { path: "antarctica/081437.webp", width: 2500, height: 1667, alt: "A small Zodiac carries expedition members across a bay below fog and sunlit Antarctic peaks" },
    { path: "antarctica/134847.webp", width: 2500, height: 1667, alt: "Two expeditioners in winter jackets walk through heavy snowfall" },
    { path: "antarctica/163821.webp", width: 2500, height: 1667, alt: "Expedition members pose together on the bow of a ship surrounded by snow-covered mountains" },
    { path: "antarctica/153151.webp", width: 2500, height: 1668, alt: "Portrait of an expeditioner in front of blue ice and open water" },
  ],
  storyPhotoCount: 6,
  story: passingTheTorchStory,
};

function passingTheTorchStory(collection) {
  const wideImageSizes = "(max-width: 1150px) 90vw, 1072px";
  const pairedImageSizes = "(max-width: 560px) 90vw, (max-width: 1150px) 45vw, 525px";
  const photo = (index, sizes = wideImageSizes) => `<figure class="gallery-story-photo">
    ${galleryPhoto(collection, index, sizes)}
  </figure>`;

  return `<article class="gallery-story" aria-labelledby="passing-the-torch-story-title">
    <h2 id="passing-the-torch-story-title">From the South Pole to the Daintree</h2>
    <p>Robert Swan was the first person to reach both the North and South Poles on foot. He turned that experience into a commitment to protect Antarctica. Through the 2041 Foundation, he has brought young people south to learn about climate change and encouraged them to take what they learned back to their own communities. <a href="https://www.robertswan.com/">Robert Swan’s biography</a> · <a href="https://www.robertswan.com/2041foundation">The 2041 Foundation</a></p>
    ${photo(0)}
    <div class="gallery-story-pair">
      ${photo(1, pairedImageSizes)}
      ${photo(2, pairedImageSizes)}
    </div>
    <p>In December 2017, Robert and his son Barney set out on the South Pole Energy Challenge. An injury forced Robert to turn back, and Barney and the team continued to the Pole using renewable energy. When Robert returned to complete his Antarctic crossing in 2023, Barney helped support the expedition. <a href="https://www.robertswan.com/undaunted-2023">The Swans’ South Pole expeditions</a></p>
    <div class="gallery-story-pair">
      ${photo(3, pairedImageSizes)}
      ${photo(4, pairedImageSizes)}
    </div>
    ${photo(5)}
    <p>Barney grew up in Queensland’s Daintree region. As ClimateForce’s founder and CEO, he works with First Nations partners and others to support rainforest restoration there. Through Tropical ReGen, the team plants native trees on degraded land and monitors how biodiversity changes as the forest grows. What they learn can help other land managers restore tropical landscapes. <a href="https://theclimateforce.org/ourteam">Meet the ClimateForce team</a> · <a href="https://theclimateforce.org/faqs">About Tropical ReGen</a></p>
    <p>Robert built part of his legacy by asking people what they could do for the places they call home. Barney is taking up that challenge in the rainforest where he grew up.</p>
  </article>`;
}

const passingTheTorchPage = [passingTheTorch.title, () => gallery("passing-the-torch", passingTheTorch)];

const pages = {
  collections: ["Collections", collectionIndex],
  "behind-the-image": ["Behind the Image", behindTheImage],
  [passingTheTorchRoute]: passingTheTorchPage,
  "earth-reverence": ["Earth Reverence", earthReverence, initializeEarthReverence],
  "award-winning-images": ["Award Winning Images", awardWinningImages],
  store: ["Store", store],
  about: ["About", about, (main) => initializeEarthRotation(main.querySelector(".about-next-heading"))],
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

function canonicalPath(path) {
  path = "/" + path.replace(/^\/+|\/+$/g, "");
  if (path === "/index.html") return "/";
  if (path === "/2041-foundation") return "/" + passingTheTorchRoute;
  return path.replace(/^\/prints(?=\/|$)/, "/collections");
}

function forwardLegacyURL() {
  if (!/^#\/(?![\\/])/.test(location.hash)) return false;
  // Browsers keep fragments out of HTTP requests, so bookmark redirects happen here.
  const destination = new URL(location.hash.slice(1), location.origin);
  if (destination.origin !== location.origin) return false;
  destination.pathname = canonicalPath(destination.pathname);
  for (const [key, value] of new URLSearchParams(location.search)) {
    if (!destination.searchParams.has(key)) destination.searchParams.append(key, value);
  }
  location.replace(destination.href);
  return true;
}

function render() {
  const path = canonicalPath(location.pathname);
  if (path !== location.pathname) history.replaceState(history.state, "", path + location.search + location.hash);
  const route = path.slice(1);
  const params = new URLSearchParams(location.search);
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
    if (main.querySelector("#home-collections") === null) main.innerHTML = homeMarkup;
    const hero = main.querySelector(".hero");
    if (hero) {
      const preview = main.querySelector(".hero-tiles-preview");
      if (preview && new URLSearchParams(location.search).get("hero-preview") === "tiles") {
        renderHeroTiles(hero, preview);
      } else {
        cleanUpPage = initializeHero(hero);
      }
    }
    const stopHero = cleanUpPage;
    const stopParallax = initializeQuoteParallax(main.querySelector(".home-quote"));
    cleanUpPage = () => {
      stopHero?.();
      stopParallax();
    };
    main.querySelector("#featured-collections").innerHTML = collectionCards(["flower-study", "rock-and-sky", "antarctica"]);
    if (!cleanUpSeedPlate) cleanUpSeedPlate = initializeSeedPlate(main.querySelector(".seed-plate"));
    if (!cleanUpEarthRotation) cleanUpEarthRotation = initializeEarthRotation(main.querySelector(".home-reverence-figure"));
  } else if (page === "collections" && slug && Object.hasOwn(collections, slug) && !extra) {
    title = collections[slug].title;
    main.innerHTML = gallery(slug);
  } else if (Object.hasOwn(pages, route)) {
    const [pageTitle, content, initialize] = pages[route];
    title = pageTitle;
    main.innerHTML = content(params);
    cleanUpPage = initialize?.(main, params);
  } else {
    title = "Page not found";
    main.innerHTML = '<section class="section shell"><div class="page-heading"><h1>Page not found</h1><a class="text-link" href="/">Return home <span class="arrow-up-right" aria-hidden="true"></span></a></div></section>';
  }

  for (const link of document.querySelectorAll("a[href]")) {
    if (link.origin !== location.origin && ["http:", "https:"].includes(link.protocol)) {
      link.target = "_blank";
      link.relList.add("noopener");
    }
  }

  if (activeCollection) observeMasonry(main.querySelector(".photo-grid"), activeCollection.images);
  document.title = route ? title + " | Trenton Branson" : "Trenton Branson | " + title;
  const canonical = document.querySelector('link[rel="canonical"]') ?? document.createElement("link");
  canonical.rel = "canonical";
  canonical.href = new URL(path, "https://trentonbranson.com").href;
  if (!canonical.isConnected) document.head.append(canonical);
  document.querySelectorAll(".primary-nav a, .footer-links a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === path) link.setAttribute("aria-current", "page");
    else if (href === "/collections" && page === "collections" && activeCollection) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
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
  if (event.target.closest("a[href^='/']")) {
    setMenu(false);
    setSubmenu(false);
  }
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".prints-nav")) setSubmenu(false);
  if (!header.contains(event.target) && !newsletterDialog.contains(event.target)) setMenu(false);
  if (event.target.closest(".newsletter-trigger")) newsletterDialog.showModal();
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

window.addEventListener("hashchange", forwardLegacyURL);
window.addEventListener("pageshow", (event) => {
  if (event.persisted && activeCollection?.shuffleImages) render();
});
if (!forwardLegacyURL()) render();
