/* Blog post gallery: turns consecutive photos in a Blogger post into an
   album grid with a lightbox (only that post's photos), and YouTube links
   into embedded players. Style lives here only; posts need no editing. */
(function () {
  var css = [
    '.post-content p:empty,.post-content br{display:none}',
    '.post-content,.post-content p,.post-content span,.post-content div{font-family:inherit!important;font-size:inherit!important;line-height:inherit!important;color:inherit!important}',
    '.post-gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:1rem 0}',
    '.post-gallery img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;cursor:pointer;margin:0!important}',
    '.post-gallery.single{grid-template-columns:1fr}',
    '.post-gallery.single img{aspect-ratio:auto;max-height:520px;object-fit:contain;background:#111}',
    '.post-video{position:relative;padding-top:56.25%;margin:1rem 0;border-radius:12px;overflow:hidden;background:#000}',
    '.post-video iframe{position:absolute;inset:0;width:100%;height:100%;border:0}',
    '.post-lightbox{display:none;position:fixed;inset:0;background:rgba(0,0,0,.93);z-index:9999;align-items:center;justify-content:center;flex-direction:column}',
    '.post-lightbox.open{display:flex}',
    '.post-lightbox img{max-width:94%;max-height:78%;border-radius:12px;object-fit:contain}',
    '.post-lightbox-bar{margin-top:14px;display:flex;gap:10px;align-items:center}',
    '.post-lightbox-bar button{padding:8px 18px;border-radius:20px;border:0;background:#fff;font-size:16px;cursor:pointer}',
    '.post-lightbox-bar .close{background:#dc2626;color:#fff;font-size:14px}',
    '.post-lightbox-count{color:#fff;font-size:13px}'
  ].join('');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function youtubeId(url) {
    var m = String(url).match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
    return m ? m[1] : null;
  }

  function enhance(root) {
    if (!root || root.dataset.galleryDone) return;
    root.dataset.galleryDone = '1';

    // YouTube links -> embedded player
    root.querySelectorAll('a[href]').forEach(function (a) {
      var id = youtubeId(a.href);
      if (!id || a.querySelector('img')) return;
      var wrap = document.createElement('div');
      wrap.className = 'post-video';
      wrap.innerHTML = '<iframe src="https://www.youtube.com/embed/' + id +
        '" title="YouTube video" allowfullscreen loading="lazy"></iframe>';
      a.replaceWith(wrap);
    });

    // Collect this post's photos only
    var imgs = Array.prototype.slice.call(root.querySelectorAll('img'));
    if (!imgs.length) return;
    var photos = imgs.map(function (img) {
      var full=(img.closest('a')&&img.closest('a').href)||img.src; return { src: full, alt: img.alt || '' };
    });

    // Group consecutive images (allowing wrappers / empty separators between)
    var groups = [], current = null;
    imgs.forEach(function (img) {
      var node = img.closest('a') || img;
      var block = node.parentElement && node.parentElement !== root &&
        node.parentElement.children.length === 1 && !node.parentElement.querySelector('img') ? node.parentElement : (node.parentElement.classList && node.parentElement.classList.contains('separator') ? node.parentElement : node);
      var sib=current?current.last.nextElementSibling:null; while(sib&&(sib.tagName==='BR'||(sib.tagName==='P'&&!sib.textContent.trim()&&!sib.querySelector('img')))) sib=sib.nextElementSibling; if (current && sib === block) {
        current.items.push(img); current.blocks.push(block); current.last = block;
      } else {
        current = { items: [img], blocks: [block], last: block };
        groups.push(current);
      }
    });

    groups.forEach(function (g) {
      var grid = document.createElement('div');
      grid.className = 'post-gallery' + (g.items.length === 1 ? ' single' : '');
      g.blocks[0].parentNode.insertBefore(grid, g.blocks[0]);
      g.items.forEach(function (img) {
        var idx = imgs.indexOf(img);
        img.addEventListener('click', function () { open(idx); });
        grid.appendChild(img);
      });
      g.blocks.forEach(function (b) { if (b.parentNode && !b.contains(grid)) b.remove(); });
    });

    // Lightbox scoped to this post's photos
    var lb = document.createElement('div');
    lb.className = 'post-lightbox';
    lb.innerHTML = '<img alt=""><div class="post-lightbox-bar">' +
      '<button data-nav="-1" aria-label="Previous">‹</button>' +
      '<span class="post-lightbox-count"></span>' +
      '<button data-nav="1" aria-label="Next">›</button>' +
      '<button class="close">Close</button></div>';
    document.body.appendChild(lb);
    var lbImg = lb.querySelector('img'), count = lb.querySelector('.post-lightbox-count'), cur = 0;
    function show() {
      lbImg.src = photos[cur].src; lbImg.alt = photos[cur].alt;
      count.textContent = (cur + 1) + ' / ' + photos.length;
    }
    function open(i) { cur = i; show(); lb.classList.add('open'); }
    lb.querySelectorAll('[data-nav]').forEach(function (b) {
      b.addEventListener('click', function () {
        cur = (cur + Number(b.dataset.nav) + photos.length) % photos.length; show();
      });
    });
    lb.querySelector('.close').addEventListener('click', function () { lb.classList.remove('open'); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.classList.remove('open'); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') lb.classList.remove('open');
      if (e.key === 'ArrowRight') { cur = (cur + 1) % photos.length; show(); }
      if (e.key === 'ArrowLeft') { cur = (cur - 1 + photos.length) % photos.length; show(); }
    });
  }

  function scan() {
    document.querySelectorAll('.post-content').forEach(enhance);
  }
  // Post content is injected after the Blogger feed loads; watch for it.
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();
})();
