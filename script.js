// Capture script source immediately before it becomes null in callbacks
const appScriptSource = document.currentScript ? document.currentScript.src : null;

document.addEventListener("DOMContentLoaded", () => {
  /* ===========================
     Dynamic Greeting Update
  =========================== */
  (function updateGreeting() {
    const greetingText = document.getElementById('greeting-text');
    const currentDate = document.getElementById('current-date');
    const usdPenEl = document.getElementById('usd-pen');
    const usdEurEl = document.getElementById('usd-eur');

    if (greetingText && currentDate) {
      const now = new Date();
      const hour = now.getHours();

      // Always English greetings
      let greeting;
      if (hour < 12) {
        greeting = 'Good Morning';
      } else if (hour < 18) {
        greeting = 'Good Afternoon';
      } else {
        greeting = 'Good Evening';
      }

      // Always English date format
      const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      const locale = 'en-US';
      const dateString = now.toLocaleDateString(locale, options);

      // Update elements
      greetingText.textContent = greeting;
      currentDate.textContent = dateString;
    }

    // Fetch currency exchange rates
    if (usdPenEl && usdEurEl) {
      // Using exchangerate-api.com free tier (no API key needed for basic usage)
      fetch('https://api.exchangerate-api.com/v4/latest/USD')
        .then(response => response.json())
        .then(data => {
          const penRate = data.rates.PEN;
          const eurRate = data.rates.EUR;

          usdPenEl.textContent = `USD/PEN: ${penRate.toFixed(2)}`;
          usdEurEl.textContent = `USD/EUR: ${eurRate.toFixed(2)}`;
        })
        .catch(error => {
          console.error('Error fetching currency rates:', error);
          usdPenEl.textContent = 'USD/PEN: N/A';
          usdEurEl.textContent = 'USD/EUR: N/A';
        });
    }
  })();

  /* ===========================
     Shared Header & Social Rail Injection
     - Calculates relative paths based on current page depth
  =========================== */
  (function injectSharedHeader() {
    // Calculate depth relative to the script location (which is at project root)
    // Fallback search if currentScript was null (e.g. if loaded initially as module or some other edge case)
    let scriptUrl = appScriptSource;
    if (!scriptUrl) {
      // Fallback: try to find script by filename if capture failed
      const scripts = document.querySelectorAll('script[src*="script.js"]');
      if (scripts.length > 0) {
        scriptUrl = scripts[0].src;
      }
    }

    if (scriptUrl) scriptUrl = scriptUrl.split('?')[0];
    const scriptDir = scriptUrl ? scriptUrl.substring(0, scriptUrl.lastIndexOf('/')) : '';

    const pageUrl = window.location.href.split('?')[0].split('#')[0];
    const pageDir = pageUrl.substring(0, pageUrl.lastIndexOf('/'));

    let depth = 0;
    if (pageDir.startsWith(scriptDir)) {
      const relativePath = pageDir.substring(scriptDir.length);
      depth = relativePath.split('/').filter(p => p).length;
    }

    // Current section is the immediate parent directory (if any)
    // We assume the strict structure: root -> section -> file
    const isArchivePage = window.location.pathname.split('/').includes('archive');
    const currentSection = !isArchivePage && depth > 0 ? pageDir.split('/').pop() : null;

    const prefix = depth > 0 ? "../".repeat(depth) : "";
    const homeHref = "/";
    const imagesPrefix = depth > 0 ? prefix + "images/" : "images/";

    // Helper function to build section links
    function buildSectionLink(section, file) {
      if (!section) return prefix + file;
      return prefix + section + "/" + file;
    }

    // Detect if current page is Spanish
    const isSpanishPage = document.documentElement.lang === 'es' || document.body.getAttribute('data-lang') === 'es';

    // Pre-compute all navigation links to ensure they're evaluated correctly
    const familyLinks = {
      myStory: buildSectionLink('family', 'jorge-ranilla'),

      heritageRoots: buildSectionLink('family', 'heritage-roots'),
      familyTree: buildSectionLink('family', 'family-tree'),
      ancestry: buildSectionLink('family', 'ancestry'),
      familyLogin: buildSectionLink('', 'family-login')
    };

    // Labels based on language - User requested English labels ALWAYS
    const navLabels = {
      family: 'Family',
      myStory: 'My Story',

      heritageRoots: 'Heritage & Roots',
      familyTree: 'Family Tree',
      ancestry: 'Ancestry'
    };

    const galleryLinks = {
      familyPhotos: buildSectionLink('gallery', 'family-photos'),
      familyVideos: buildSectionLink('gallery', 'family-videos'),
      portraits: buildSectionLink('gallery', 'portraits')
    };
    const professionalLinks = {
      atAGlance: buildSectionLink('professional', 'at-a-glance'),
      development: buildSectionLink('professional', 'family-archive'),
      resume: buildSectionLink('professional', 'resume')
    };
    const blogLinks = {
      latestPosts: buildSectionLink('blog', 'latest-posts'),
      familyUpdates: buildSectionLink('blog', 'life-updates')
    };
    const shopHref = buildSectionLink('', 'shop/');

    // Social Rail HTML
    const socialRailHTML = `
    <div class="social-rail" aria-label="Social media links">
      <!-- Instagram -->
      <a href="https://www.instagram.com/jorgeranilla" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
        </svg>
      </a>

      <!-- Facebook -->
      <a href="https://www.facebook.com/jorgelranilla" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      </a>

      <!-- LinkedIn -->
      <a href="https://www.linkedin.com/in/jorgeranilla" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      </a>

      <!-- X (Twitter) -->
      <a href="https://x.com/jorgeranilla" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </a>

      <!-- YouTube -->
      <a href="https://www.youtube.com/@jorgeranilla" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      </a>
    </div>`;

    // Header HTML with dynamic paths
    const headerHTML = `
    <header class="site-header">
        <a href="${homeHref}" class="brand-container" aria-label="Go to homepage">
            <img src="${imagesPrefix}jr-logo.png" alt="JR Logo" class="logo-mark"> 
            <div class="logo-text">
                <h1 class="name">JORGE RANILLA</h1>
                <span class="tagline">FAMILY &nbsp;·&nbsp; HERITAGE &nbsp;·&nbsp; MEMORIES</span>
            </div>
        </a>

        <!-- Mobile Menu Toggle -->
        <button type="button" class="menu-toggle" aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation" onclick="toggleMobileMenu()">
            <svg viewBox="0 0 44 24" width="44" height="24" style="display: block; margin: 0 auto;">
                <!-- Hamburger Lines on the Left (shortened to make room for loop) -->
                <path fill="currentColor" d="M2 5h16v-2H2v2zm0 7h16v-2H2v2zm0 7h11v-2H2v2z"/>
                
                <!-- Search Loop (Magnifying Glass) on the Right, overlapping slightly -->
                <path fill="currentColor" transform="translate(14, 0) scale(1.1)" d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
            </svg>
            <span style="font-size: 11px; font-weight: 700; letter-spacing: 0.5px; margin-top: 2px;">MENU</span>
        </button>

        <nav class="main-nav" id="mainNav" aria-label="Primary">
          <ul class="nav-links">
            <li><a href="${homeHref}">Home</a></li>

            <li class="dropdown-item">
              <button type="button" class="dropdown-toggle">${navLabels.family} ▾</button>
              <ul class="dropdown-menu">
                <li><a href="${familyLinks.myStory}">${navLabels.myStory}</a></li>

                <li><a href="${familyLinks.heritageRoots}">${navLabels.heritageRoots}</a></li>
                <li><a href="${familyLinks.familyTree}">${navLabels.familyTree}</a></li>
                <li><a href="${familyLinks.ancestry}">${navLabels.ancestry}</a></li>
              </ul>
            </li>

            <li class="dropdown-item">
              <button type="button" class="dropdown-toggle">Gallery ▾</button>
              <ul class="dropdown-menu">
                <li><a href="${galleryLinks.familyPhotos}">Photos &amp; Videos</a></li>
                <li><a href="${galleryLinks.portraits}">Portraits</a></li>
              </ul>
            </li>

            <li class="dropdown-item">
              <button type="button" class="dropdown-toggle">Blog ▾</button>
              <ul class="dropdown-menu">
                <li><a href="${blogLinks.latestPosts}">Latest Posts</a></li>
                <li><a href="${blogLinks.familyUpdates}">Life Updates</a></li>
              </ul>
            </li>

            <li><a href="${shopHref}">Shop</a></li>

            <li class="dropdown-item">
              <button type="button" class="dropdown-toggle">Professional ▾</button>
              <ul class="dropdown-menu">
                <li><a href="${professionalLinks.atAGlance}">At a Glance</a></li>
                <li><a href="${professionalLinks.development}">Family Archive</a></li>
                <li><a href="${professionalLinks.resume}">Resume</a></li>
              </ul>
            </li>
          </ul>
          
          <div class="nav-extras">
              <!-- Search Icon -->
              <button class="search-icon-btn" aria-label="Search site" onclick="openSearchModal()">
                <svg viewBox="0 0 24 24" width="20" height="20">
                  <path fill="currentColor" d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                </svg>
              </button>

              <!-- Family Members Login (Lock Icon) -->
              <button class="search-icon-btn" aria-label="Family Members Login" title="Family Members Login" onclick="window.location.href='${familyLinks.familyLogin}'">
                <svg viewBox="0 0 24 24" width="20" height="20">
                  <path fill="currentColor" d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
                </svg>
              </button>

          </div>
        </nav>
    </header>`;

    // Inject social rail if placeholder exists
    const socialRailPlaceholder = document.getElementById("social-rail-placeholder");
    if (socialRailPlaceholder) {
      socialRailPlaceholder.outerHTML = socialRailHTML;
    }

    // Inject header if placeholder exists
    const headerPlaceholder = document.getElementById("header-placeholder");
    if (headerPlaceholder) {
      headerPlaceholder.outerHTML = headerHTML;


      const nav = document.getElementById('mainNav');
      const menu = nav.closest('header').querySelector('.menu-toggle');
      const mobile = window.matchMedia('(max-width: 900px)');
      const items = [...nav.querySelectorAll('.dropdown-item')];

      function expand(item, open) {
        item.classList.toggle('active', open);
        item.querySelector('.dropdown-toggle').setAttribute('aria-expanded', String(open));
      }
      function setMenu(open) {
        nav.classList.toggle('mobile-open', open);
        menu.setAttribute('aria-expanded', String(open));
        items.forEach(item => expand(item, open));
        if (open) nav.scrollTop = 0;
      }
      window.toggleMobileMenu = () => setMenu(!nav.classList.contains('mobile-open'));

      items.forEach((item, index) => {
        const toggle = item.querySelector('.dropdown-toggle');
        const list = item.querySelector('.dropdown-menu');
        list.id = 'nav-submenu-' + index;
        toggle.setAttribute('aria-controls', list.id);
        expand(item, false);
        function show() {
          if (!mobile.matches) items.forEach(other => expand(other, other === item));
        }
        item.addEventListener('pointerenter', event => {
          if (event.pointerType === 'mouse' && !nav.querySelector('.dropdown-menu :focus')) show();
        });
        item.addEventListener('pointerleave', () => {
          if (!mobile.matches && !item.contains(document.activeElement)) expand(item, false);
        });
        toggle.addEventListener('click', event => {
          if (mobile.matches) expand(item, !item.classList.contains('active'));
          else if ((event.detail === 0 || event.pointerType === 'touch') && item.classList.contains('active')) expand(item, false);
          else show();
        });
        item.addEventListener('focusout', event => {
          if (!mobile.matches && !item.contains(event.relatedTarget)) expand(item, false);
        });
        item.addEventListener('keydown', event => {
          if (mobile.matches) return;
          if (event.key === 'Escape') {
            expand(item, false);
            toggle.focus();
          } else if (event.target === toggle && event.key === 'ArrowDown') {
            event.preventDefault();
            show();
            list.querySelector('a').focus();
          }
        });
      });
      const header = nav.closest('header');
      header.addEventListener('keydown', event => {
        if (event.key === 'Escape' && nav.classList.contains('mobile-open')) {
          setMenu(false);
          menu.focus();
        }
      });
      header.addEventListener('focusout', event => {
        if (nav.classList.contains('mobile-open') && event.relatedTarget &&
            !nav.contains(event.relatedTarget) && event.relatedTarget !== menu) setMenu(false);
      });
      document.addEventListener('click', event => {
        if (!nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
      });
      mobile.addEventListener('change', () => setMenu(false));
    }

    // Inject search modal
    const searchModalHTML = `
    <div id="searchModal" class="search-modal">
      <div class="search-modal-content">
        <div class="search-header">
          <input type="text" id="searchInput" class="search-input" placeholder="Search the site..." autocomplete="off">
          <button class="search-close-btn" onclick="closeSearchModal()" aria-label="Close search">
            <svg viewBox="0 0 24 24" width="24" height="24">
              <path fill="currentColor" d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        </div>
        <div id="searchResults" class="search-results">
          <p class="search-hint">Start typing to search across all pages...</p>
        </div>
      </div>
    </div>`;

    document.body.insertAdjacentHTML('beforeend', searchModalHTML);

    // Inject WhatsApp floating button (if not dismissed in this session)
    const whatsappDismissed = sessionStorage.getItem('whatsappDismissed') === 'true';

    if (!whatsappDismissed && !document.getElementById('whatsappContainer')) {
      // Saved position logic
      let savedPos = { x: 0, y: 0 };
      try {
        const saved = sessionStorage.getItem('whatsappPos');
        if (saved) savedPos = JSON.parse(saved);
      } catch (e) { }

      const whatsappButtonHTML = `
      <div class="whatsapp-container" id="whatsappContainer" style="position: fixed; bottom: 30px; right: 30px; z-index: 9998; display: flex; flex-direction: column; align-items: flex-end; touch-action: none; transform: translate3d(${savedPos.x}px, ${savedPos.y}px, 0);">
        <button class="whatsapp-close" id="whatsappClose" aria-label="Close WhatsApp chat">✕</button>
        <a href="https://wa.me/18646256743?text=Hi%20Jorge%2C%20I%27m%20reaching%20out%20from%20your%20website!" 
           class="whatsapp-float" 
           target="_blank" 
           rel="noopener noreferrer" 
           aria-label="Chat on WhatsApp"
           draggable="false"
           style="position: relative; bottom: 0; right: 0;">
          <svg viewBox="0 0 24 24" aria-hidden="true" draggable="false">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
        </a>
      </div>`;

      document.body.insertAdjacentHTML('beforeend', whatsappButtonHTML);

      // Elements
      const whatsappCloseBtn = document.getElementById('whatsappClose');
      const whatsappContainer = document.getElementById('whatsappContainer');
      const whatsappFloat = whatsappContainer.querySelector('.whatsapp-float');

      if (whatsappCloseBtn && whatsappContainer) {
        // Close logic
        whatsappCloseBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          whatsappContainer.style.display = 'none';
          sessionStorage.setItem('whatsappDismissed', 'true');
        });

        // Drag Logic
        let isDragging = false;
        let hasMoved = false;
        let currentX;
        let currentY;
        let initialX;
        let initialY;
        let xOffset = typeof savedPos.x === 'number' ? savedPos.x : 0;
        let yOffset = typeof savedPos.y === 'number' ? savedPos.y : 0;

        whatsappContainer.addEventListener('mousedown', dragStart);
        whatsappContainer.addEventListener('touchstart', dragStart, { passive: false });

        document.addEventListener('mouseup', dragEnd);
        document.addEventListener('touchend', dragEnd);

        document.addEventListener('mousemove', drag);
        document.addEventListener('touchmove', drag, { passive: false });

        function dragStart(e) {
          if (e.target === whatsappCloseBtn) return;

          hasMoved = false;

          let clientX, clientY;
          if (e.type === 'touchstart') {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
          } else {
            clientX = e.clientX;
            clientY = e.clientY;
          }

          initialX = clientX - xOffset;
          initialY = clientY - yOffset;

          if (e.target.closest('.whatsapp-float') || e.target === whatsappContainer) {
            isDragging = true;
          }
        }

        function dragEnd(e) {
          initialX = currentX;
          initialY = currentY;
          isDragging = false;

          if (hasMoved) {
            // Save position end of drag
            sessionStorage.setItem('whatsappPos', JSON.stringify({ x: xOffset, y: yOffset }));
          }
        }

        function drag(e) {
          if (isDragging) {
            e.preventDefault();
            hasMoved = true;

            let clientX, clientY;
            if (e.type === 'touchmove') {
              clientX = e.touches[0].clientX;
              clientY = e.touches[0].clientY;
            } else {
              clientX = e.clientX;
              clientY = e.clientY;
            }

            currentX = clientX - initialX;
            currentY = clientY - initialY;

            xOffset = currentX;
            yOffset = currentY;

            setTranslate(currentX, currentY, whatsappContainer);
          }
        }

        function setTranslate(xPos, yPos, el) {
          el.style.transform = `translate3d(${xPos}px, ${yPos}px, 0)`;
        }

        // Prevent click if dragged
        whatsappFloat.addEventListener('click', (e) => {
          if (hasMoved) {
            e.preventDefault();
            hasMoved = false;
          }
        });
      }
    }

    // Inject footer
    if (!document.querySelector('footer.site-footer')) {
      const footerHTML = `
      <footer class="site-footer">
        <div class="footer-content">
          <p class="copyright">© 2026 Website created by Jorge Ranilla. All rights reserved.</p>
        </div>
      </footer>`;
      document.body.insertAdjacentHTML('beforeend', footerHTML);
    }

    // Inject back-to-top button
    const backToTopHTML = `
    <button class="back-to-top" id="backToTop" aria-label="Back to top">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z"/>
      </svg>
    </button>`;

    document.body.insertAdjacentHTML('beforeend', backToTopHTML);

    // Back to top button functionality
    const backToTopBtn = document.getElementById('backToTop');
    if (backToTopBtn) {

      // Show/hide button based on scroll position
      // Only show if page has significant content (600px threshold)
      window.addEventListener('scroll', () => {
        if (window.pageYOffset > 600) {
          backToTopBtn.classList.add('show');
        } else {
          backToTopBtn.classList.remove('show');
        }
      });

      // Scroll to top when clicked
      backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      });
    }
  })();

  /* ===========================
     Dynamic Breadcrumbs with Full Hierarchy
     - Reads <body data-section="Family" data-title="My Story">
     - Uses PAGE_HIERARCHY map for accurate paths
     - Non-clickable parents shown in gray
  =========================== */
  (function buildBreadcrumbs() {
    const el = document.getElementById("breadcrumbs");
    if (!el) return;

    // Calculate depth and paths
    let scriptUrl = appScriptSource;
    if (!scriptUrl) {
      const scripts = document.querySelectorAll('script[src*="script.js"]');
      if (scripts.length > 0) scriptUrl = scripts[0].src;
    }

    if (scriptUrl) scriptUrl = scriptUrl.split('?')[0];
    const scriptDir = scriptUrl ? scriptUrl.substring(0, scriptUrl.lastIndexOf('/')) : '';

    const pageUrl = window.location.href.split('?')[0].split('#')[0];
    const pageDir = pageUrl.substring(0, pageUrl.lastIndexOf('/'));

    let depth = 0;
    if (scriptDir && pageDir.startsWith(scriptDir)) {
      const relativePath = pageDir.substring(scriptDir.length);
      depth = relativePath.split('/').filter(p => p).length;
    }
    const homePrefix = depth > 0 ? "../" : "";
    const rootPrefix = depth > 0 ? "../".repeat(depth) : "";

    const path = window.location.pathname.split("/").pop();
    const file = (path ? decodeURIComponent(path).toLowerCase() : "index").replace(/\.html$/, "");
    const normalizedPath = window.location.pathname.replace(/\\/g, "/").toLowerCase();
    const hierarchyKey = normalizedPath.includes("/gallery/people/") && file === "person" ? "people-person" : file;

    // Page Hierarchy Map - defines full breadcrumb path for each page
    const PAGE_HIERARCHY = {
      // Family section - Heritage & Roots subsection
      'heritage-roots': ['Family', 'Heritage & Roots'],
      'extended-family': ['Family', 'Heritage & Roots', 'Extended Family'],
      'family-tree': ['Family', 'Heritage & Roots', 'Family Tree'],
      'ancestry': ['Family', 'Heritage & Roots', 'Ancestry'],

      // Family section - Individual pages (under Heritage & Roots)
      "alyssa-ranilla": ['Family', 'Heritage & Roots', "Alyssa Ranilla"],
      "jorge-ranilla": ['Family', 'Heritage & Roots', "Jorge Ranilla"],
      "jorge-ranilla-cateriano": ['Family', 'Heritage & Roots', "Jorge Ranilla Cateriano"],
      "maria-ranilla": ['Family', 'Heritage & Roots', "Maria Ranilla"],
      "shane-ranilla": ['Family', 'Heritage & Roots', "Shane Ranilla"],
      "sylvia-astocondor-salazar-lopez": ['Family', 'Heritage & Roots', "Sylvia Astocondor Salazar Lopez"],
      "victor-ranilla": ['Family', 'Heritage & Roots', "Victor Ranilla"],

      // Family section - Extended family pages
      "adriana-astocondor": ['Family', 'Heritage & Roots', 'Extended Family', "Adriana Astocondor"],
      "alcira-astocondor": ['Family', 'Heritage & Roots', 'Extended Family', "Alcira Astocondor"],
      "alcira-lopez-ruiz": ['Family', 'Heritage & Roots', 'Extended Family', "Alcira Lopez Ruiz"],
      "alessandra-briceno": ['Family', 'Heritage & Roots', 'Extended Family', "Alessandra Briceno"],
      "aurora-rondon-perea": ['Family', 'Heritage & Roots', 'Extended Family', "Aurora Rondon Perea"],
      "carlota-astocondor-salazar-lopez": ['Family', 'Heritage & Roots', 'Extended Family', "Carlota Astocondor Salazar Lopez"],
      "carlota-ruiz-guevara": ['Family', 'Heritage & Roots', 'Extended Family', "Carlota Ruiz Guevara"],
      "carlota-salazar-mateo": ['Family', 'Heritage & Roots', 'Extended Family', "Carlota Salazar Mateo"],
      "carolina-ranilla": ['Family', 'Heritage & Roots', 'Extended Family', "Carolina Ranilla"],
      "ernesto-herrera": ['Family', 'Heritage & Roots', 'Extended Family', "Ernesto Herrera"],
      "eugenio-astocondor": ['Family', 'Heritage & Roots', 'Extended Family', "Eugenio Astocondor"],
      "eugenio-astocondor-fuertes": ['Family', 'Heritage & Roots', 'Extended Family', "Eugenio Astocondor Fuertes"],
      "eugenio-astocondor-salazar": ['Family', 'Heritage & Roots', 'Extended Family', "Eugenio Astocondor Salazar"],
      "eugenio-astocondor-salazar-lopez": ['Family', 'Heritage & Roots', 'Extended Family', "Eugenio Astocondor Salazar Lopez"],
      "fatima-astocondor": ['Family', 'Heritage & Roots', 'Extended Family', "Fatima Astocondor"],
      "fernando-astocondor": ['Family', 'Heritage & Roots', 'Extended Family', "Fernando Astocondor"],
      "fernando-astocondor-salazar-lopez": ['Family', 'Heritage & Roots', 'Extended Family', "Fernando Astocondor Salazar Lopez"],
      "fernando-pallete": ['Family', 'Heritage & Roots', 'Extended Family', "Fernando Pallete"],
      "gabriel-astocondor": ['Family', 'Heritage & Roots', 'Extended Family', "Gabriel Astocondor"],
      "hector-briceno": ['Family', 'Heritage & Roots', 'Extended Family', "Hector Briceno"],
      "janet-ranilla-cateriano": ['Family', 'Heritage & Roots', 'Extended Family', "Janet Ranilla Cateriano"],
      "jorge-astocondor": ['Family', 'Heritage & Roots', 'Extended Family', "Jorge Astocondor"],
      "jose-dalicio-lopez-lopez": ['Family', 'Heritage & Roots', 'Extended Family', "Jose Dalicio Lopez Lopez"],
      "lorenzo-lu": ['Family', 'Heritage & Roots', 'Extended Family', "Lorenzo Lu"],
      "lucila-dongo-salcedo": ['Family', 'Heritage & Roots', 'Extended Family', "Lucila Dongo Salcedo"],
      "luis-fernando-astocondor": ['Family', 'Heritage & Roots', 'Extended Family', "Luis Fernando Astocondor"],
      "luisa-astocondor": ['Family', 'Heritage & Roots', 'Extended Family', "Luisa Astocondor"],
      "alcira-astocondor-salazar-lopez": ['Family', 'Heritage & Roots', 'Extended Family', "Alcira Astocondor Salazar Lopez"],
      "maria-jesus-cateriano-dongo": ['Family', 'Heritage & Roots', 'Extended Family', "Maria Jesus Cateriano Dongo"],
      "milagros-herrera": ['Family', 'Heritage & Roots', 'Extended Family', "Milagros Herrera"],
      "monica-astocondor": ['Family', 'Heritage & Roots', 'Extended Family', "Monica Astocondor"],
      "oscar-ranilla": ['Family', 'Heritage & Roots', 'Extended Family', "Oscar Ranilla"],
      "oscar-ranilla-cateriano": ['Family', 'Heritage & Roots', 'Extended Family', "Oscar Ranilla Cateriano"],
      "paola-pallete": ['Family', 'Heritage & Roots', 'Extended Family', "Paola Pallete"],
      "paola-ranilla": ['Family', 'Heritage & Roots', 'Extended Family', "Paola Ranilla"],
      "raul-ranilla": ['Family', 'Heritage & Roots', 'Extended Family', "Raul Ranilla"],
      "raul-ranilla-cateriano": ['Family', 'Heritage & Roots', 'Extended Family', "Raul Ranilla Cateriano"],
      "sebastian-astocondor": ['Family', 'Heritage & Roots', 'Extended Family', "Sebastian Astocondor"],
      "sergio-ranilla-ranilla": ['Family', 'Heritage & Roots', 'Extended Family', "Sergio Ranilla Ranilla"],
      "sergio-ranilla-rondon": ['Family', 'Heritage & Roots', 'Extended Family', "Sergio Ranilla Rondon"],
      "victoriano-cateriano": ['Family', 'Heritage & Roots', 'Extended Family', "Victoriano Cateriano"],

      // Family section - Other pages
      'my-story': ['Family', 'My Story'],
      'photo-tags': ['Directory Profile', 'Photo Tags'],


      // Spanish versions - mirror English hierarchy
      'heritage-roots-es': ['Family', 'Heritage & Roots'],
      'extended-family-es': ['Family', 'Heritage & Roots', 'Extended Family'],
      'ancestry-es': ['Family', 'Heritage & Roots', 'Ancestry'],
      'my-story-es': ['Family', 'My Story'],

      'jorge-ranilla-es': ['Family', 'Heritage & Roots', 'Jorge'],
      'shane-ranilla-es': ['Family', 'Heritage & Roots', 'Shane'],
      'alyssa-ranilla-es': ['Family', 'Heritage & Roots', 'Alyssa'],
      'victor-andres-ranilla-es': ['Family', 'Heritage & Roots', 'Victor Andres'],
      'maria-eugenia-ranilla-es': ['Family', 'Heritage & Roots', 'Maria Eugenia'],
      'jorge-luis-ranilla-es': ['Family', 'Heritage & Roots', 'Jorge Luis'],
      'sylvia-ines-astocondor-es': ['Family', 'Heritage & Roots', 'Sylvia Ines'],

      // Gallery section - Travel pages
      'travel': ['Gallery', 'Travel'],
      'cancun': ['Gallery', 'Travel', 'Mexico', 'Cancun'],
      'cozumel': ['Gallery', 'Travel', 'Mexico', 'Cozumel'],
      'lima': ['Gallery', 'Travel', 'Peru', 'Lima'],
      'cusco': ['Gallery', 'Travel', 'Peru', 'Cusco'],
      'tokyo': ['Gallery', 'Travel', 'Japan', 'Tokyo'],
      'osaka': ['Gallery', 'Travel', 'Japan', 'Osaka'],
      'nagoya': ['Gallery', 'Travel', 'Japan', 'Nagoya'],

      // Gallery section - Other pages
      'family': ['Gallery', 'Family Photos'],
      'family-photos': ['Gallery', 'Family Photos'],
      'person': ['Gallery', 'Family Photos', 'Photo Album'],
      'videos': ['Gallery', 'Family Videos'],
      'family-videos': ['Gallery', 'Family Videos'],
      'portraits': ['Gallery', 'Portraits'],

      // Professional section
      'at-a-glance': ['Professional', 'At a Glance'],
      'family-archive': ['Professional', 'Family Archive'],
      'resume': ['Professional', 'Resume'],

      // Baptism pages (English & Spanish, main + godparent subpages)
      'baptism': ["Alyssa's Baptism"],
      'baptism-es': ["Alyssa's Baptism"],
      'baptism-godfather': ["Alyssa's Baptism", "Letter to Godfather"],
      'baptism-godfather-es': ["Alyssa's Baptism", "Letter to Godfather"],
      'baptism-godmother': ["Alyssa's Baptism", "Letter to Godmother"],
      'baptism-godmother-es': ["Alyssa's Baptism", "Letter to Godmother"],

      // Blog section
      'latest-posts': ['Blog', 'Latest Posts'],
      'life-updates': ['Blog', 'Life Updates']
    };

    // Pages that have actual landing pages (these can be clickable)
    const CLICKABLE_PAGES = {
      'Heritage & Roots': `${homePrefix}family/heritage-roots`,
      'Extended Family': `${homePrefix}family/extended-family`,
      'Directory Profile': `${homePrefix}family-directory/`,
      'Family': null, // Has submenu items but no dedicated page
      'Gallery': null,
      'Photos & Videos': null,
      'Professional': null,
      'Blog': `${homePrefix}blog/latest-posts`,
      'Mexico': null,
      'Peru': null,
      'Japan': null
    };

    const homeHref = "/";
    const homeLink = `<a href="${homeHref}">Home</a>`;
    const sep = `<span class="separator">/</span>`;

    // Home page handling
    if (file === "index" || file === "") {
      el.innerHTML = `<span class="current-page">Home</span>`;
      return;
    }

    // Special handling for the clean /es URL
    if (file === "es") {
      const body = document.body;
      const dataTitle = (body.dataset.title || "Inicio").trim();
      el.innerHTML = `${homeLink} ${sep} <span class="current-page">${dataTitle}</span>`;
      return;
    }

    // Check if we have hierarchy data for this page
    if (PAGE_HIERARCHY[hierarchyKey]) {
      const hierarchy = PAGE_HIERARCHY[hierarchyKey];
      let breadcrumbHTML = homeLink;

      // Build breadcrumb from hierarchy
      hierarchy.forEach((item, index) => {
        const isLast = index === hierarchy.length - 1;

        if (isLast) {
          // Current page - always non-clickable and styled
          breadcrumbHTML += ` ${sep} <span class="current-page">${item}</span>`;
        } else {
          // Parent item - check if it has a clickable page
          const itemLink = CLICKABLE_PAGES[item];

          if (itemLink) {
            // Has a landing page - make it clickable
            breadcrumbHTML += ` ${sep} <a href="${itemLink}">${item}</a>`;
          } else {
            // Menu-only parent - non-clickable gray text
            breadcrumbHTML += ` ${sep} <span class="breadcrumb-parent">${item}</span>`;
          }
        }
      });

      el.innerHTML = breadcrumbHTML;
      return;
    }

    // Fallback: Use data attributes if no hierarchy mapping
    const body = document.body;
    const dataTitle = (body.dataset.title || "").trim();
    const dataSection = (body.dataset.section || "").trim();

    let currentTitle = dataTitle || "Page";
    if (!dataTitle) {
      const base = file.replace(".html", "").replace(/[-_]+/g, " ");
      currentTitle = base.replace(/\b\w/g, c => c.toUpperCase());
    }

    if (dataSection) {
      el.innerHTML = `${homeLink} ${sep} <span class="breadcrumb-parent">${dataSection}</span> ${sep} <span class="current-page">${currentTitle}</span>`;
    } else {
      el.innerHTML = `${homeLink} ${sep} <span class="current-page">${currentTitle}</span>`;
    }
  })();

  /* ===========================
     Family Bio Album Link
     - Adds a tagged-photo album link to existing pages.
  =========================== */
  (function injectFamilyBioAlbumLink() {
    return; // Photo albums retired Dec 25, 2026 for family privacy.
    if (document.body.getAttribute('data-section') !== 'Family') return;

    const path = window.location.pathname.split('/').pop() || '';
    const file = (path ? decodeURIComponent(path).toLowerCase() : "index").replace(/\.html$/, "");
    const excludedFiles = new Set([
      'ancestry',
      'baptism',
      'baptism-es',
      'baptism-godfather',
      'baptism-godfather-es',
      'baptism-godmother',
      'baptism-godmother-es',
      'extended-family',
      'family-tree',
      'heritage-roots'
    ]);

    if (excludedFiles.has(file)) return;

    const aboutText = document.querySelector('.about-text');
    if (!aboutText || aboutText.querySelector('a[href*="gallery/family"]')) return;

    const slug = file.replace(/-es$/i, '');
    const titleEl = document.querySelector('.page-title');
    const displayName = (titleEl?.textContent || document.body.getAttribute('data-title') || titleFromSlug(slug)).trim();
    const backLink = aboutText.querySelector('.heritage-read-more')?.closest('p');
    const albumAction = document.createElement('p');
    const albumLink = document.createElement('a');

    albumAction.className = 'bio-album-actions';
    albumLink.className = 'bio-album-link';
    albumLink.href = `../gallery/family/person?person=${encodeURIComponent(slug)}&name=${encodeURIComponent(displayName)}`;
    albumLink.textContent = 'View Photo Album';
    albumAction.appendChild(albumLink);

    if (backLink) {
      aboutText.insertBefore(albumAction, backLink);
    } else {
      aboutText.appendChild(albumAction);
    }

    function titleFromSlug(value) {
      return String(value || '')
        .split('-')
        .filter(Boolean)
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
    }
  })();


  /* ===========================
     Public Profile Claim Prompt
     - Adds a discreet manage-profile entry point to public profile pages.
  =========================== */
  (function injectPublicProfileClaimPrompt() {
    const pathname = window.location.pathname;
    const section = document.body.getAttribute('data-section') || '';
    const rawFile = decodeURIComponent(pathname.split('/').pop() || '').toLowerCase();
    const file = rawFile.replace(/\.html$/i, '');

    const profileConfig = (() => {
      if (/\/family\/[^/]+(?:\.html)?$/i.test(pathname) && section === 'Family') {
        return {
          source: 'family',
          albumFolder: 'family',
          excludedFiles: new Set([
            'ancestry',
            'baptism',
            'baptism-es',
            'baptism-godfather',
            'baptism-godfather-es',
            'baptism-godmother',
            'baptism-godmother-es',
            'extended-family',
            'family-tree',
            'heritage-roots'
          ])
        };
      }

      if (/\/people\/[^/]+(?:\.html)?$/i.test(pathname) && section === 'People') {
        return {
          source: 'people',
          albumFolder: 'people',
          excludedFiles: new Set(['index', 'patricia-malca-gallery'])
        };
      }

      return null;
    })();

    if (!profileConfig || profileConfig.excludedFiles.has(file)) return;

    // Check if album link already exists
    const aboutSection = document.querySelector('.about-section');
    const existingAlbumLink = aboutSection?.querySelector('.bio-album-link[href*="gallery/"]');

    const pageSlug = file.replace(/-es$/i, '');
    const titleEl = document.querySelector('.page-title');
    
    if (!aboutSection || !titleEl || document.querySelector('.bio-manage-trigger')) return;

    const claimSlugRaw = document.body.getAttribute('data-claim-id') || pageSlug;
    const claimSlug = profileConfig.source === 'people' ? claimSlugRaw.replace(/-\d+$/i, '') : claimSlugRaw;
    const displayName = (titleEl.textContent || document.body.getAttribute('data-title') || titleFromSlug(claimSlug)).trim();
    
    const fallbackAlbumHref = `../gallery/${profileConfig.albumFolder}/person?person=${encodeURIComponent(claimSlug)}&name=${encodeURIComponent(displayName)}`;
    const albumHref = existingAlbumLink?.getAttribute('href') || fallbackAlbumHref;
    const profileHref = `../family-directory/profile?claim=${encodeURIComponent(claimSlug)}&name=${encodeURIComponent(displayName)}&source=${encodeURIComponent(profileConfig.source)}`;

    const titleRow = document.createElement('div');
    titleRow.className = 'bio-title-row';
    titleEl.parentNode.insertBefore(titleRow, titleEl);
    titleRow.appendChild(titleEl);

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'bio-manage-trigger';
    editButton.setAttribute('aria-label', `Manage ${displayName}'s profile`);
    editButton.setAttribute('title', `Manage ${displayName}'s profile`);
    editButton.innerHTML = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zm2.92 2.33h-.5v-.5l8.64-8.64.5.5-8.64 8.64zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
      </svg>`;
    titleRow.appendChild(editButton);

    const modal = document.createElement('div');
    modal.className = 'bio-claim-modal';
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML = `
      <div class="bio-claim-dialog" role="dialog" aria-modal="true" aria-labelledby="bio-claim-title">
        <button type="button" class="bio-claim-close" aria-label="Close profile management prompt">&times;</button>
        <div class="bio-claim-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zm2.92 2.33h-.5v-.5l8.64-8.64.5.5-8.64 8.64zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
          </svg>
        </div>
        <p class="bio-claim-label">Profile Access</p>
        <h3 id="bio-claim-title">Manage ${escapeHtml(displayName)}'s Page</h3>
        <p class="bio-claim-copy">
          Sign in with Google to verify your identity. If your email matches this profile, the profile will link automatically and you can submit updates to this page or request photo changes.
        </p>
        <p class="bio-claim-note">All submitted changes remain pending until an admin reviews and approves them.</p>
        <div class="bio-claim-actions">
          <a class="bio-claim-primary" href="${profileHref}">Sign in to manage</a>
        </div>
      </div>`;
    document.body.appendChild(modal);

    const closeButton = modal.querySelector('.bio-claim-close');

    editButton.addEventListener('click', () => openModal());
    closeButton?.addEventListener('click', () => closeModal());
    modal.addEventListener('click', event => {
      if (event.target === modal) closeModal();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && modal.classList.contains('active')) closeModal();
    });

    function openModal() {
      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
      closeButton?.focus();
    }

    function closeModal() {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
      editButton.focus();
    }

    function titleFromSlug(value) {
      return String(value || '')
        .split('-')
        .filter(Boolean)
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
    }

    function escapeHtml(value) {
      return String(value || '').replace(/[&<>"]/g, ch => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;'
      }[ch]));
    }
  })();

  /* ===========================
       Social Rail (desktop hover edge)
    =========================== */
  const rail = document.querySelector(".social-rail");
  if (rail) {
    // Check if we are on the Home page
    const isHomePage = document.body.getAttribute('data-title') === 'Home';

    if (isHomePage) {
      // Permanently show on homepage
      rail.classList.add("show");
    } else {
      // Hide/Show on hover for all other pages
      const EDGE = 18;   // px from left edge to trigger show
      const HIDE_X = 120; // if mouse goes past this and not hovering rail, hide

      function show() {
        rail.classList.add("show");
      }
      function hide() {
        rail.classList.remove("show");
      }

      document.addEventListener("mousemove", (e) => {
        if (e.clientX <= EDGE) {
          show();
        } else if (e.clientX > HIDE_X && !rail.matches(":hover")) {
          hide();
        }
      });

      rail.addEventListener("mouseenter", show);
      rail.addEventListener("mouseleave", hide);
    }
  }

  /* ===========================
     Hero Carousel Logic with Swipe Support
  =========================== */
  const carousel = document.querySelector(".hero-carousel");
  if (carousel) {
    const slides = carousel.querySelectorAll(".slide");
    const dots = carousel.querySelectorAll(".dot");
    if (!slides.length || slides.length !== dots.length) return;
    let slideIndex = 1;
    let touchStartX = 0;
    let touchEndX = 0;
    let mouseStartX = 0;
    let mouseEndX = 0;
    let isDragging = false;

    // Function to show specific slide
    window.currentSlide = function (n) {
      showSlides(slideIndex = n);
    };

    // Function to change slide by offset (for arrows)
    window.changeSlide = function (n) {
      showSlides(slideIndex += n);
    };

    function showSlides(n) {
      if (n > slides.length) slideIndex = 1;
      if (n < 1) slideIndex = slides.length;

      const focusedSlide = document.activeElement.closest('.slide');
      const current = slideIndex - 1;
      slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === current);
        slide.inert = i !== current;
        dots[i].classList.toggle('active', i === current);
        dots[i].setAttribute('aria-current', String(i === current));
      });
      if (focusedSlide && focusedSlide !== slides[current]) {
        slides[current].querySelector('a')?.focus({ preventScroll: true });
      }
    }

    // Touch event handlers for mobile swipe

    if (carousel) {
      // Touch events
      carousel.addEventListener('touchstart', (e) => {
        if (e.target.closest('.carousel-dots')) return;
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      carousel.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
      }, { passive: true });

      // Mouse events for desktop swipe
      carousel.addEventListener('mousedown', (e) => {
        if (e.target.closest('.carousel-dots')) return;
        isDragging = true;
        mouseStartX = e.clientX;
        carousel.style.cursor = 'grabbing';
      });

      carousel.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        e.preventDefault();
      });

      carousel.addEventListener('mouseup', (e) => {
        if (!isDragging) return;
        isDragging = false;
        mouseEndX = e.clientX;
        carousel.style.cursor = 'grab';
        handleMouseSwipe();
      });

      carousel.addEventListener('mouseleave', () => {
        if (isDragging) {
          isDragging = false;
          carousel.style.cursor = 'grab';
        }
      });

      // Set initial cursor
      carousel.style.cursor = 'grab';
    }

    function handleSwipe() {
      const swipeThreshold = 50; // minimum distance for swipe
      const diff = touchStartX - touchEndX;

      if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
          // Swiped left - go to next slide
          changeSlide(1);
        } else {
          // Swiped right - go to previous slide
          changeSlide(-1);
        }
      }
    }

    function handleMouseSwipe() {
      const swipeThreshold = 50; // minimum distance for swipe
      const diff = mouseStartX - mouseEndX;

      if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
          // Dragged left - go to next slide
          changeSlide(1);
        } else {
          // Dragged right - go to previous slide
          changeSlide(-1);
        }
      }
    }

    carousel.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
          e.target.closest('input, textarea, select, [contenteditable]')) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      changeSlide(e.key === 'ArrowLeft' ? -1 : 1);
      if (e.target.closest('.dot')) dots[slideIndex - 1].focus({ preventScroll: true });
    });

    showSlides(slideIndex);
  }

});
