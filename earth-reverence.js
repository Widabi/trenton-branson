const earthObservations = [
  {
    slug: "film-school",
    heading: "Notice the light",
    copy: "Pay attention to where the light lands, not just what it’s hitting. A sliver of sun cutting through the woods changes a scene the same way late-afternoon glow sliding across your kitchen wall does. Same familiar shapes, completely different mood.",
  },
  {
    slug: "flower-study",
    heading: "Get a little closer",
    copy: "You can spend a surprising amount of time with one flower if you let yourself. Wait until you notice how a petal folds over itself, the tiny shadow pooled at its base, and the way the color shifts the second you tilt your head.",
  },
  {
    slug: "rock-and-sky",
    heading: "Look into the shade",
    copy: "Here, sandstone frames the canyon, yet half the real texture is hiding in the shadows. Try looking straight into the darkest corner of a view you think you know, and just hang tight long enough for your eyes to catch up.",
  },
  {
    slug: "baja-sur",
    heading: "Return at dusk",
    copy: "When the sun drops, palms flatten into cutouts and the whole sky takes over the color. Next time you’re near a spot you only ever see at noon, swing back around dusk. Notice what disappears, and what suddenly stays with you.",
  },
  {
    slug: "antarctica",
    heading: "Notice what changes",
    copy: "Here, cloud, water, and ice put change right in front of your face. You can’t miss it. Back home it’s quieter, just smaller: a puddle skinning over with ice, or a sudden gust flipping the leaves down your street. Same lesson, closer to home.",
  },
];

const earthVoices = [
  {
    author: "Edward Steichen",
    quote: "The use of the term 'art medium' is, to say the least, misleading, for it is the artist that creates a work of art not the medium. It is the artist in photography that gives form to content by a distillation of ideas, thought, experience, insight and understanding.",
    image: "rock-and-sky/antelope-canyon-0705.jpg",
    width: 467,
    height: 700,
    alt: "Light catching the curved sandstone walls of Antelope Canyon",
    copy: "Nothing in a photograph is accidental, even the quiet ones. Where I plant my feet, the split second I press the shutter, and everything I choose to leave outside the frame all nudge how someone else sees a place they’ve never stood in.",
  },
  {
    author: "Ansel Adams",
    quote: "A photograph is an instrument of love and revelation…",
    image: "film-school/rockcreek2.jpg",
    width: 700,
    height: 699,
    alt: "A creek flowing beneath yellow autumn leaves and a footbridge",
    copy: "Most of us walk right past the best part. I’ll stop for the autumn leaves, stay there an extra minute, and suddenly notice a strip of sky drifting through the creek underneath them. Waiting invites sensitivty, slowing down brings reverence.",
  },
  {
    author: "John Paul Caponigro",
    quote: "Is seeing believing? Is believing seeing?",
    image: "flower-study/ny-visit-sprin-21-08648.jpg",
    width: 467,
    height: 700,
    alt: "A close view of pink petals curling around an opening flower",
    copy: "Kneel beside a flower, or come back to the exact same corner after the light has shifted. Changing our gaze can rewrite whatever you thought you already knew about a place.",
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
          <blockquote><p>“${quote}”</p></blockquote>
          <figcaption>— ${author}</figcaption>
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
        <a class="text-link" href="/collections/${slug}">View ${title} <span class="arrow-up-right" aria-hidden="true"></span></a>
      </div>
    </section>`;
  }).join("");

  return `<article class="earth-page">
    <section class="earth-hero" aria-labelledby="earth-title">
      <img src="${imagePath("catskills.jpg")}" alt="A stream flowing between moss-covered rocks in the Catskills" width="1650" height="1100" fetchpriority="high">
      <div class="shell earth-hero-copy">
        <h1 id="earth-title">Earth <span>Reverence</span></h1>
        <p>Finding beauty in the places we already thought we knew.</p>
        <button class="button button-outline" type="button" data-earth-begin>Begin here <span aria-hidden="true">↓</span></button>
      </div>
    </section>

    <section class="shell section earth-essay" aria-labelledby="earth-begin" data-earth-reveal>
      <div class="earth-begin-visual">
        <h2 id="earth-begin" tabindex="-1">Begin where you are</h2>
        <img src="${imagePath("rock-and-sky/thumb-canyon-chelly-145450-october-30-2019.jpg")}" alt="A sandstone opening frames a sunlit tree at Canyon de Chelly" width="467" height="700" loading="lazy" decoding="async">
      </div>
      <div class="earth-prose">
        <p class="earth-lead">It’s a unique part of the human-experience; how far we’ll travel looking for somewhere breathtaking while barely glancing at the majestic tree standing tall outside our own back door. I catch myself doing it at times. More &amp; more, I’ve been trying to bring that wide-eyed feeling of landing somewhere brand new right back to my own doorstep.</p>
        <p>To me, a sitting place doesn’t need to be grand or remote, just close enough that you’ll actually go back. Your front steps. A bench halfway through your usual walk. A strip of shade under a tree you pass every day without thinking. Stay put long enough and the quieter revelations start showing up on their own. Rain turns a cracked patch of pavement into a mirror for the clouds. A flower opens in praise at that exact spot you rushed past all week.</p>
        <p>Going back—really going back—changes what I even notice. I start knowing which bird shows up first in the morning. I feel that faint shift in the air right before a storm rolls in or learn which fence post catches the last warm streak of sun. Slowly, those tiny details stop feeling like background noise. They make a place feel familiar in a deeper way, like somewhere I belong, a place I can nurture in my own unique way.</p>
        <p>That’s what a camera gives me more than anything else: an excuse to linger, a sensitivity to go deeper. Of course I love that a single photo can carry one quiet minute halfway across the world, past any language barrier. Even more, though, I love when it sends someone back out onto their own block looking around a little differently.</p>
      </div>
    </section>

    <section class="earth-gallery" aria-labelledby="earth-gallery-title">
      <div class="shell section">
        <div class="earth-gallery-heading" data-earth-reveal>
          <h2 id="earth-gallery-title">Five ways to look closer</h2>
          <p>These photographs come from very different corners of the world, yet the habit behind each one works just as well five minutes from your house.</p>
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
            <p class="earth-lead">We’re shaped by whatever we spend our days looking at.</p>
            <p>Knowing a photo can travel almost anywhere in seconds makes me slow down before I share it. I catch myself asking a few simple questions: <em>Did I treat the people and places in this frame with respect? And what am I actually pointing someone else toward?</em> I don’t want to add more noise. If I’m going to put an image out into the world, I hope it leaves people a little more curious, a little softer toward what’s around them, and maybe a touch more hopeful.</p>
          </div>
        </div>
        <div class="earth-voice-rows">${voiceRows}</div>
      </div>
    </section>

    <section class="shell section earth-essay earth-closing" aria-labelledby="earth-care" data-earth-reveal>
      <div class="earth-closing-copy">
        <h2 id="earth-care">Attention becomes care</h2>
        <div class="earth-prose">
          <p class="earth-lead">Making an image is a spiritual practice to me. It doesn’t start with gear or settings. It starts with sitting still long enough to stop feeling like a visitor passing through—until the water, the birds, and the simple fact that I’m fully present all belong to the same moment.</p>
          <p>I sit in stillness until I can feel the wind, listen to the voice of the water, or watch a reflection settle and sharpen. Letting the place set the pace forces me to stop rushing, and I start picking up on life I’d normally walk straight past. Sharing the image afterward feels like pulling up a chair so someone else can sit with what I saw for a second, to feel what I felt.</p>
          <p>When you really photograph one familiar tree, it stops being scenery and starts looking like a neighborhood. The next time I pass it, I’m checking for a bird returning to its nest or noticing who ducked into its shade for a moment to rest. Once you see how much life a place is quietly holding, you don’t walk through it the same way. You start wanting to look after it.</p>
          <p>So pick a sitting place close to home. If you bring a camera, leave it resting in your lap for a few minutes and just look and listen first. Come back at another hour and see who shows up this time. And see what happens if you carry that same way of paying attention with you into the rest of your day.</p>
        </div>
      </div>
      <img class="earth-closing-photo" src="${imagePath("antarctica/thumb-165238-480.webp")}" srcset="${imagePath("antarctica/thumb-165238-480.webp")} 480w, ${imagePath("antarctica/thumb-165238-960.webp")} 960w" sizes="(max-width: 720px) 90vw, (max-width: 1380px) 35vw, 432px" alt="A mushroom-shaped blue iceberg floats in dark Antarctic water" width="1668" height="2500" loading="lazy" decoding="async">
    </section>
    <img class="earth-panorama" src="${imagePath("donner-lake-panorama.webp")}" alt="A winding road crosses snowy Sierra ridges above Donner Lake at dusk" width="2000" height="420" loading="lazy" decoding="async">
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
