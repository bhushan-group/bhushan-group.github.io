/*
 * Umami click events. Load on every page after nav.js.
 *
 * Tags links with data-umami-event attributes as the page loads, and again
 * whenever links are added later (news.js and people.js build parts of the
 * page from data files), so new publications and news are tracked without
 * edits. A data-umami-event written by hand on a link takes precedence.
 *
 * Events and their properties:
 *   doi-click           doi      a DOI link (doi.org)
 *   email-click         place    a mailto: link
 *   join-click          place    a link to join.html
 *   biomic-click        place    a link to a BIOMIC page
 *   linkedin-click      place    a LinkedIn link
 *   video-click         video    a YouTube link (video id)
 *   program-info-click  url      an Illinois Tech program page (bulletin, Armour summer programs)
 *   outbound-click      url      any other link to another site
 * place is nav, footer or page.
 */
(function () {
  function place(a) {
    if (a.closest('.site-nav, .site-header')) return 'nav';
    if (a.closest('.site-footer')) return 'footer';
    return 'page';
  }

  function videoId(url) {
    if (/youtu\.be$/i.test(url.hostname)) return url.pathname.slice(1).split('/')[0];
    return url.searchParams.get('v') || url.pathname.split('/').pop();
  }

  function classify(a) {
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#') return null;
    if (/^mailto:/i.test(href)) return ['email-click', 'place', place(a)];

    var url;
    try { url = new URL(href, window.location.href); } catch (e) { return null; }
    var host = url.hostname.replace(/^www\./i, '').toLowerCase();
    var internal = url.origin === window.location.origin;

    if (internal) {
      var page = url.pathname.split('/').pop();
      if (page === 'join.html') return ['join-click', 'place', place(a)];
      if (/^biomic/i.test(page)) return ['biomic-click', 'place', place(a)];
      return null;
    }
    if (host === 'doi.org' || host === 'dx.doi.org') {
      return ['doi-click', 'doi', decodeURIComponent(url.pathname.replace(/^\//, ''))];
    }
    if (/(^|\.)linkedin\.com$/.test(host)) return ['linkedin-click', 'place', place(a)];
    if (host === 'youtu.be' || /(^|\.)youtube\.com$/.test(host)) return ['video-click', 'video', videoId(url)];
    if (host === 'bulletin.iit.edu' || (host === 'iit.edu' && /\/armour-programs\//.test(url.pathname))) {
      return ['program-info-click', 'url', url.href];
    }
    if (/^https?:$/.test(url.protocol)) return ['outbound-click', 'url', url.href];
    return null;
  }

  function tag(root) {
    var links = root.querySelectorAll ? root.querySelectorAll('a[href]') : [];
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (a.hasAttribute('data-umami-event')) continue;
      var ev = classify(a);
      if (!ev) continue;
      a.setAttribute('data-umami-event', ev[0]);
      a.setAttribute('data-umami-event-' + ev[1], ev[2]);
    }
  }

  tag(document);

  if ('MutationObserver' in window) {
    new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var added = mutations[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var node = added[j];
          if (node.nodeType !== 1) continue;
          if (node.tagName === 'A') tag(node.parentNode || document);
          else tag(node);
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  }
})();
