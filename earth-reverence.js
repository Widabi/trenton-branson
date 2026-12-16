const earthObservations = [
  {
    slug: "film-school",
    heading: "Notice the light",
    copy: "Watch where the light falls. A shaft of sunlight in the woods and the evening glow on a kitchen wall can give familiar shapes a different life.",
  },
  {
    slug: "flower-study",
    heading: "Get a little closer",
    copy: "A single flower can occupy your attention for a while. Notice the folds of a petal, the shadow at its base, and the way its color changes as you move.",
  },
  {
    slug: "rock-and-sky",
    heading: "Look into the shade",
    copy: "The sandstone frames a view of the canyon and holds its own detail in the shade. Try looking at the darkest part of a familiar scene and give your eyes time to adjust.",
  },
  {
    slug: "baja-sur",
    heading: "Return at dusk",
    copy: "At dusk, palms become silhouettes and the sky carries the color. Go back to a place you usually pass in daylight and see which details stay with you.",
  },
  {
    slug: "antarctica",
    heading: "Notice what changes",
    copy: "Cloud, water, and ice make change easy to see here. A puddle icing over or a gust turning the leaves on your street offers a smaller version of the same lesson.",
  },
];

const earthQuoteSource = "https://creativecamerawork.com/about-us/";
const earthVoices = [
  {
    author: "Edward Steichen",
    quote: "…gives form to content by a distillation of ideas…",
    image: "rock-and-sky/antelope-canyon-0705.jpg",
    width: 467,
    height: 700,
    alt: "Light catching the curved sandstone walls of Antelope Canyon",
    copy: "Every photograph begins with choices. Where I stand, when I press the shutter, and what I leave outside the frame shape how someone else sees the place.",
  },
  {
    author: "Ansel Adams",
    quote: "A photograph is an instrument of love and revelation…",
    image: "film-school/rockcreek2.jpg",
    width: 700,
    height: 699,
    alt: "A creek flowing beneath yellow autumn leaves and a footbridge",
    copy: "Staying with a scene a little longer can reveal what a passing glance misses. I might first notice the autumn leaves, then see a patch of sky moving in the creek below.",
  },
  {
    author: "John Paul Caponigro",
    quote: "Is seeing believing? Is believing seeing?",
    image: "flower-study/ny-visit-sprin-21-08648.jpg",
    width: 467,
    height: 700,
    alt: "A close view of pink petals curling around an opening flower",
    copy: "Kneel beside a flower or come back after the light has changed. A small shift in where you stand can change what you thought you knew about a place.",
  },
];

function earthReverence() {
  const tabs = earthObservations.map(({ slug }, index) => {
    const { title, cover } = collections[slug];
    return `<button class="earth-tab" id="earth-tab-${slug}" type="button" role="tab" aria-controls="earth-panel-${slug}" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}">
      <img src="${imagePath(cover)}" alt="" loading="lazy" decoding="async">
      <span>${title}</span>
    </button>`;
  }).join("");

  const voiceRows = earthVoices.map(({ author, quote, image, width, height, alt, copy }) => `
    <div class="earth-voice" data-earth-reveal>
      <img src="${imagePath(image)}" alt="${alt}" width="${width}" height="${height}" loading="lazy" decoding="async">
      <div class="earth-voice-copy">
        <figure>
          <blockquote cite="${earthQuoteSource}"><p>“${quote}”</p></blockquote>
          <figcaption>${author}</figcaption>
        </figure>
        <p>${copy}</p>
      </div>
    </div>`).join("");

  const panels = earthObservations.map(({ slug, heading, copy }, index) => {
    const { title, cover, coverAlt } = collections[slug];
    return `<section class="earth-observation" id="earth-panel-${slug}" role="tabpanel" aria-labelledby="earth-tab-${slug}" tabindex="0"${index === 0 ? "" : " hidden"}>
      <img class="earth-observation-image" src="${imagePath(cover)}" alt="${coverAlt}" loading="lazy" decoding="async">
      <div class="earth-observation-copy">
        <h3>${heading}</h3>
        <p>${copy}</p>
        <a class="text-link" href="#/prints/${slug}">View ${title} <span aria-hidden="true">↗</span></a>
      </div>
    </section>`;
  }).join("");

  return `<article class="earth-page">
    <section class="earth-hero" aria-labelledby="earth-title">
      <img src="${imagePath("catskills.jpg")}" alt="A stream flowing between moss-covered rocks in the Catskills" width="1650" height="1100" fetchpriority="high">
      <div class="shell earth-hero-copy">
        <h1 id="earth-title">Earth <span>Reverence</span></h1>
        <p>Finding beauty in the places we already know.</p>
        <button class="button button-outline" type="button" data-earth-begin>Begin here <span aria-hidden="true">↓</span></button>
      </div>
    </section>

    <section class="shell section earth-essay" aria-labelledby="earth-begin" data-earth-reveal>
      <h2 id="earth-begin" tabindex="-1">Begin where you are</h2>
      <div class="earth-prose">
        <p class="earth-lead">When we look thousands of miles away for beauty, it’s easy to overlook the place we call home. I want to bring the curiosity of arriving somewhere new to my own doorstep.</p>
        <p>I think of a sitting place as somewhere close enough to return to often. It might be a doorstep, a bench on your usual walk, or a patch of shade beneath a familiar tree. Sit there for a while and the place begins to show you its rhythms. Rain gives a patch of pavement a sky of its own. A flower opens where you’ve been passing all week.</p>
        <p>Returning changes what I’m able to sense. I start to hear which bird arrives first, feel when the air turns before rain, and recognize where the last light falls. Those details give me a sense of place. Over time, paying attention becomes a way of feeling that I belong.</p>
        <p>Photography gives me a reason to stay with those small changes. A photograph can let someone halfway around the world share that moment, across languages and cultures. It can also send us back to our own neighborhood with fresh eyes.</p>
      </div>
    </section>

    <section class="earth-gallery" aria-labelledby="earth-gallery-title">
      <div class="shell section">
        <div class="earth-gallery-heading" data-earth-reveal>
          <h2 id="earth-gallery-title">Five ways to look closer</h2>
          <p>These photographs come from different places. Each invites a way of looking you can practice right outside your door.</p>
        </div>
        <div class="earth-tabs" role="tablist" aria-label="Gallery photographs">${tabs}</div>
        ${panels}
      </div>
    </section>

    <section class="earth-voices" aria-labelledby="earth-voices-title">
      <div class="shell section">
        <div class="earth-essay earth-voices-intro" data-earth-reveal>
          <h2 id="earth-voices-title">What we choose to share</h2>
          <div class="earth-prose">
            <p class="earth-lead">The images we see every day shape what we pay attention to.</p>
            <p>A photograph can carry a small moment from one place to almost anywhere. When I decide what to share, I think about how I’ve treated the people and places in the frame and what I’m inviting others to notice. I want the images I put into the world to make room for curiosity, tenderness, and hope.</p>
          </div>
        </div>
        <div class="earth-voice-rows">${voiceRows}</div>
      </div>
    </section>

    <section class="shell section earth-essay earth-closing" aria-labelledby="earth-care" data-earth-reveal>
      <h2 id="earth-care">Attention becomes care</h2>
      <div class="earth-prose">
        <p class="earth-lead">For me, making a photograph can be a spiritual practice. It begins with being still long enough to feel part of the place I’m looking at.</p>
        <p>Watching otters play in a wetland brings Llewellyn Vaughan-Lee back to a sense of kinship with the living world. His account helps me understand spiritual ecology as something I can experience in an ordinary moment. In a sitting place close to home, the water, the birds, and my own presence belong to the same moment.</p>
        <p>The practice is simple. I sit long enough to hear the water as the wind lets up. I watch a reflection sharpen, then decide whether to move, make a photograph, or keep waiting. Letting the place set the pace makes me more sensitive to details I’d normally pass by. And when I share the image, someone else can spend a moment with what I saw.</p>
        <p>In the passage Creative Camera Work shares as <em>Light of Life</em>, Vaughan-Lee calls for images that give us hope and help us imagine new ways of living, grounded in everyday experience. A photograph of a familiar tree can bring its small community into view. The next time I pass it, I might look for a bird returning to its nest or notice who comes to rest in its shade. Seeing more of the life a place holds changes how I walk through it and what I feel moved to care for.</p>
        <p>Choose a sitting place close to home. If you bring a camera, give yourself a few minutes to look and listen before lifting it. Come back at another hour and see what you notice this time. Let that way of paying attention carry into the rest of your day.</p>
        <div class="earth-reading">
          <a class="text-link" href="https://kosmosjournal.org/kj_article/watching-river-otters/">Watching River Otters <span aria-hidden="true">↗</span></a>
          <a class="text-link" href="https://creativecamerawork.com/light/">Light of Life <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </section>
  </article>`;
}

function initializeEarthReverence(main) {
  const page = main.querySelector(".earth-page");
  const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  const tabList = page.querySelector(".earth-tabs");
  const tabs = Array.from(tabList.querySelectorAll("button"));
  const panels = Array.from(page.querySelectorAll(".earth-observation"));

  page.querySelector("[data-earth-begin]").addEventListener("click", () => {
    const beginning = page.querySelector("#earth-begin");
    beginning.focus({ preventScroll: true });
    beginning.scrollIntoView({ behavior: motion.matches ? "smooth" : "instant", block: "start" });
  });

  function selectTab(index) {
    panels[index].querySelector("img").loading = "eager";
    tabs.forEach((tab, position) => {
      const selected = index === position;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[position].hidden = !selected;
    });
  }

  tabList.addEventListener("click", (event) => {
    const index = tabs.indexOf(event.target.closest("button"));
    if (index !== -1) selectTab(index);
  });

  tabList.addEventListener("keydown", (event) => {
    const current = tabs.indexOf(event.target);
    if (current === -1) return;

    const destinations = {
      ArrowLeft: (current - 1 + tabs.length) % tabs.length,
      ArrowRight: (current + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    const next = destinations[event.key];
    event.preventDefault();
    selectTab(next);
    tabs[next].focus();
  });

  if (motion.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("earth-pending");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    page.querySelectorAll("[data-earth-reveal]").forEach((section) => {
      section.classList.add("earth-pending");
      observer.observe(section);
    });
    return () => observer.disconnect();
  }
}
