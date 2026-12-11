/* Arena de Cenușă — icons, portraits and the rune circle for the component previews.
   window.Arena.hydrate() fills [data-ico], [data-portrait] and [data-circle] elements. */
(function () {
  var I = {
    projectile: '<path d="M4 12h14"/><path d="M13 7l5 5-5 5"/>',
    wave: '<path d="M4 9.5c2.4-3 4.8-3 7.2 0s4.8 3 7.2 0"/><path d="M4 15.5c2.4-3 4.8-3 7.2 0s4.8 3 7.2 0"/>',
    pulse: '<circle cx="9" cy="15" r="4"/><path d="M12 12l7-7"/><path d="M13.5 16l5-5"/><path d="M8 10l5-5"/>',
    orbit: '<circle cx="12" cy="12" r="2.5"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-25 12 12)"/>',
    fire: '<path d="M12 21c4 0 7-3 7-7 0-4-3-6-4-10-2 3-3 4-3 6-1-1-2-2-2-4-3 3-5 5-5 8 0 4 3 7 7 7z"/>',
    frost: '<path d="M12 3v18"/><path d="M4.2 7.5l15.6 9"/><path d="M4.2 16.5l15.6-9"/><path d="M9.5 4.5L12 7l2.5-2.5"/><path d="M9.5 19.5L12 17l2.5 2.5"/>',
    explosion: '<path d="M12 3l1.8 5.2L19 6l-2.6 4.8L21 13l-5.2.9L17 19l-5-3-5 3 1.2-5.1L3 13l4.6-2.2L5 6l5.2 2.2z"/>',
    burn: '<circle cx="10" cy="8" r="3"/><path d="M4 21c0-3.5 2.6-6 6-6s6 2.5 6 6"/><path d="M19 3.5c1.6 1.8 2.2 3.3 1.3 4.8-.7 1-2.3 1-2.9 0-.6-1.1.3-2.7 1.6-4.8z"/>',
    pool: '<ellipse cx="12" cy="18" rx="9" ry="3"/><path d="M9.5 15c-.5-2.2 1.5-3.6 1.5-6.5 1.8 1.8 3 3.3 2.6 6.5"/><path d="M15.5 15.5c.3-1.2 1.3-1.9 1.2-3.3"/>',
    slow: '<path d="M8 21v-6.5L6 11.4a1.4 1.4 0 0 1 2.3-1.6L10 12V5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M13 9.5a1.5 1.5 0 0 1 3 0V12"/><path d="M16 11a1.5 1.5 0 0 1 3 0v4c0 3.3-2.2 6-5.5 6H8"/><path d="M19.5 2.5v4"/><path d="M17.5 4.5h4"/>',
    shield: '<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/>',
    iceShield: '<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/><path d="M12 3v18"/><path d="M5 9l7 3 7-3"/>',
    pierce: '<path d="M10 4v16"/><path d="M3 12h16"/><path d="M15 8l4 4-4 4"/>',
    volley: '<path d="M3 8h12"/><path d="M12 5l3 3-3 3"/><path d="M7 16h12"/><path d="M16 13l3 3-3 3"/>',
    dodge: '<circle cx="13" cy="7" r="3" stroke-dasharray="2 2.4"/><path d="M7 21c0-3.5 2.6-6 6-6s6 2.5 6 6" stroke-dasharray="2 2.4"/><path d="M2.5 10h3"/><path d="M1.5 14h4"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    cut: '<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8.2 8.4L20 17"/><path d="M8.2 15.6L20 7"/>',
    hourglass: '<path d="M7 3h10"/><path d="M7 21h10"/><path d="M8 3c0 4 4 5 4 9s-4 5-4 9"/><path d="M16 3c0 4-4 5-4 9s4 5 4 9"/><path d="M10 18.5h4"/>',
    cracked: '<circle cx="12" cy="12" r="8"/><path d="M12 4l-1.2 4.6 2.2 2.1-1.8 3.6 1.2 5.7"/><path d="M8.5 12.5l2.4.1"/>',
    quill: '<path d="M20 4c-7 .5-11.5 5-12.5 11.5L5 20"/><path d="M8 15.5c4.5-.2 8.4-2.6 10.2-6.5"/><path d="M12 10h5.5"/>',
    link: '<path d="M9.5 14.5l5-5"/><path d="M11 7l1.3-1.3a3.8 3.8 0 0 1 5.4 5.4L16.4 12.4"/><path d="M13 17l-1.3 1.3a3.8 3.8 0 0 1-5.4-5.4L7.6 11.6"/>',
    pip: '<path d="M12 4l6.5 8-6.5 8-6.5-8z"/>',
    log: '<path d="M6 3.5h12v17H6z"/><path d="M9 8h6"/><path d="M9 12h6"/><path d="M9 16h4"/>',
    chevron: '<path d="M8 10l4 4 4-4"/>',
    crowd: '<path d="M3 20c0-4 2-6 4-6s4 2 4 6"/><path d="M13 20c0-4 2-6 4-6s4 2 4 6"/><path d="M8 13c0-3 2-5 4-5s4 2 4 5"/>',
    crowdUp: '<path d="M3 20c0-4 2-6 4-6s4 2 4 6"/><path d="M13 20c0-4 2-6 4-6s4 2 4 6"/><path d="M8 13c0-3 2-5 4-5s4 2 4 5"/><path d="M5 11V7"/><path d="M19 11V7"/><path d="M12 6V2.5"/>'
  };

  var P = {
    ashMage:
      '<path class="pf-cloth" d="M18 98 L30 42 Q50 24 70 42 L82 98 Q50 104 18 98Z"/>' +
      '<path class="pf-dark" d="M32 46 Q34 14 50 8 Q66 14 68 46 Q50 38 32 46Z"/>' +
      '<ellipse class="pf-void" cx="50" cy="34" rx="10" ry="12"/>' +
      '<circle class="pf-magic" cx="46" cy="33" r="1.9"/><circle class="pf-magic" cx="54" cy="33" r="1.9"/>' +
      '<path class="pf-line" d="M76 98 L84 24"/>' +
      '<path class="pf-magic" d="M85 8 l6 9 -6 9 -6 -9z"/>',
    frostKnight:
      '<path class="pf-cloth" d="M12 98 L17 64 Q26 50 40 48 L60 48 Q74 50 83 64 L88 98Z"/>' +
      '<path class="pf-dark" d="M34 52 L32 25 Q50 6 68 25 L66 52 Q50 58 34 52Z"/>' +
      '<path class="pf-magic-s" d="M38 32 H62"/>' +
      '<path class="pf-line" style="stroke-width:2" d="M50 35 V50"/>' +
      '<path class="pf-line" style="stroke-width:5" d="M79 94 L87 20"/>' +
      '<path class="pf-magic-s" d="M82.5 88 L89.5 24"/>' +
      '<path class="pf-line" d="M73 86 H92"/>'
  };

  function svg(inner) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }

  var SOCKETS = [[60, 10], [110, 60], [60, 110], [10, 60]];

  function circle(el) {
    var state = el.getAttribute('data-circle') || 'channel';
    var runes = (el.getAttribute('data-runes') || '').split(',').filter(Boolean);
    var size = Number(el.getAttribute('data-size')) || 120;
    var used = Number(el.getAttribute('data-used')) || runes.length;
    var out = '<circle class="rc-ring" cx="60" cy="60" r="50"/><circle class="rc-inner" cx="60" cy="60" r="38"/>';
    for (var i = 0; i < SOCKETS.length; i++) {
      var x = SOCKETS[i][0], y = SOCKETS[i][1];
      var dim = state === 'done' && i >= used ? ' dim' : '';
      out += '<rect class="rc-sock' + dim + '" x="-8" y="-8" width="16" height="16" transform="translate(' + x + ' ' + y + ') rotate(45)"/>';
      if (runes[i] && I[runes[i]]) {
        out += '<svg class="rc-rune" x="' + (x - 7) + '" y="' + (y - 7) + '" width="14" height="14" viewBox="0 0 24 24">' + I[runes[i]] + '</svg>';
      }
    }
    out += '<circle class="rc-core" cx="60" cy="60" r="5"/>';
    if (state === 'crack') {
      out += '<path class="rc-crack" d="M63 10 L55 33 L66 45 L52 64 L61 81 L55 110"/>';
      out += '<path class="rc-spark" d="M70 40 l7 -4 M48 66 l-8 3 M64 84 l6 5 M57 22 l-6 -5"/>';
    }
    if (state === 'retract') {
      out += '<circle class="rc-ink" cx="46" cy="74" r="2.2"/><circle class="rc-ink" cx="36" cy="84" r="1.8"/><circle class="rc-ink" cx="27" cy="93" r="1.4"/><circle class="rc-ink" cx="19" cy="101" r="1"/>';
    }
    el.innerHTML = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 120 120" aria-hidden="true" focusable="false">' + out + '</svg>';
    el.classList.add('is-' + state);
  }

  function each(root, sel, fn) {
    var list = root.querySelectorAll(sel);
    for (var i = 0; i < list.length; i++) fn(list[i]);
  }

  function hydrate(root) {
    root = root || document;
    each(root, '[data-ico]', function (el) {
      el.innerHTML = svg(I[el.getAttribute('data-ico')] || '');
    });
    each(root, '[data-portrait]', function (el) {
      el.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' + (P[el.getAttribute('data-portrait')] || '') + '</svg>';
    });
    each(root, '[data-circle]', circle);
  }

  window.Arena = {
    icons: I,
    portraits: P,
    hydrate: hydrate,
    icon: function (name) { return svg(I[name] || ''); }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { hydrate(); });
  } else {
    hydrate();
  }
})();
