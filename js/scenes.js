/*
 * Illustrated scenes for each procedure. Each scene is one drawing with named zones
 * (<g class="zone" data-zone="...">); a slide highlights its zone and dims the rest.
 */
(function () {
  const K = '#232823';            // outline ink
  const sw = 'stroke="' + K + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
  const lbl = (x, y, t, anchor, size) =>
    '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" class="sc-label" font-size="' + (size || 13) + '">' + t + '</text>';
  const bg = '<rect x="0" y="0" width="600" height="360" rx="18" fill="#F3F5EE"/>' +
    '<path d="M0 322h600" stroke="#D5DACB" stroke-width="3"/>' +
    '<g opacity=".5" stroke="#E4E8DC" stroke-width="1">' +
    Array.from({ length: 11 }, (_, i) => '<path d="M' + (i * 60) + ' 0v322"/>').join('') + '</g>';

  function badge(x, y, name, color) {
    return '<g transform="translate(' + (x - 22) + ',' + (y - 22) + ')">' +
      '<circle cx="22" cy="22" r="22" fill="#fff" ' + sw + '/>' +
      '<g transform="translate(9,9) scale(.54)" style="color:' + (color || K) + '">' +
      window.icon(name).replace('<svg ', '<svg width="48" height="48" ') + '</g></g>';
  }

  const scenes = {
    moulding: function () {
      return '<svg viewBox="0 0 600 360" class="scene" role="img" aria-label="Injection moulding machine">' + bg +
        // base
        '<rect x="40" y="238" width="470" height="76" rx="8" fill="#DCE1D5" ' + sw + '/>' +
        '<rect x="62" y="256" width="64" height="38" rx="4" fill="#fff" ' + sw + '/>' +
        '<rect x="420" y="256" width="70" height="38" rx="4" fill="#fff" ' + sw + '/>' +
        // ZONE part (clamp + mould + first-off check)
        '<g class="zone" data-zone="part">' +
          '<rect x="64" y="112" width="24" height="126" rx="3" fill="#B7BFAE" ' + sw + '/>' +
          '<rect x="178" y="112" width="24" height="126" rx="3" fill="#B7BFAE" ' + sw + '/>' +
          '<path d="M88 130h90M88 220h90" stroke="#6E776B" stroke-width="6"/>' +
          '<rect x="112" y="140" width="32" height="72" rx="3" fill="#8D99A6" ' + sw + '/>' +
          '<rect x="146" y="140" width="32" height="72" rx="3" fill="#A6B1BC" ' + sw + '/>' +
          '<path d="M144 160v32" stroke="#F2B84B" stroke-width="5"/>' +
          '<g transform="translate(44,14)">' +
            '<rect width="176" height="82" rx="12" fill="#fff" ' + sw + '/>' +
            '<path d="M16 66V44c0-14 10-22 24-22h22v44z" fill="#F2B84B" ' + sw + '/>' +
            '<path d="M98 66V44c0-14 10-22 24-22h22v44z" fill="#F2B84B" ' + sw + '/>' +
            '<circle cx="40" cy="44" r="15" fill="none" stroke="#1F7A4D" stroke-width="3"/><path d="M51 55l9 9" stroke="#1F7A4D" stroke-width="4" stroke-linecap="round"/>' +
            '<path d="M70 44h22" stroke="' + K + '" stroke-width="2.5" stroke-dasharray="4 4"/>' +
            lbl(40, 80, '1st PART', 'middle', 10) + lbl(121, 80, 'MASTER', 'middle', 10) +
            '<circle cx="160" cy="16" r="11" fill="#5DBB46" ' + sw + '/><path d="M155 16l4 4 6-7" stroke="#fff" stroke-width="2.5" fill="none"/>' +
          '</g>' +
        '</g>' +
        // ZONE barrel (injection unit)
        '<g class="zone" data-zone="barrel">' +
          '<path d="M216 168l-14 6v8l14 6z" fill="#8D99A6" ' + sw + '/>' +
          '<rect x="216" y="162" width="208" height="32" rx="6" fill="#C5CCD4" ' + sw + '/>' +
          [236, 272, 308, 380].map(x => '<rect x="' + x + '" y="157" width="18" height="42" rx="3" fill="#E8833A" ' + sw + '/>').join('') +
          '<path d="M350 162v-14h-20l-16-64h92l-16 64h-20v14" fill="#E7EBE1" ' + sw + '/>' +
          '<g fill="#F2B84B">' + [[338, 100], [352, 108], [366, 98], [344, 118], [372, 114], [358, 126], [380, 104]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4"/>').join('') + '</g>' +
          lbl(360, 78, 'HOPPER', 'middle', 11) +
          '<rect x="424" y="150" width="76" height="58" rx="6" fill="#B7BFAE" ' + sw + '/>' +
          '<g transform="translate(226,206)"><rect width="104" height="34" rx="17" fill="#fff" ' + sw + '/>' +
            '<path d="M22 8v14" stroke="#E8833A" stroke-width="5" stroke-linecap="round"/><circle cx="22" cy="24" r="5" fill="#E8833A"/>' +
            '<text x="64" y="23" text-anchor="middle" class="sc-label" font-size="15" font-weight="700">230°C</text></g>' +
          lbl(320, 186, 'BARREL', 'middle', 11) +
        '</g>' +
        // ZONE safety (guard, E-stop, PPE)
        '<g class="zone" data-zone="safety">' +
          '<rect x="54" y="104" width="160" height="140" rx="6" fill="rgba(122,181,29,.12)" stroke="#4E8A12" stroke-width="2.5" stroke-dasharray="8 5"/>' +
          lbl(134, 236, 'GUARD DOOR', 'middle', 11) +
          '<rect x="533" y="150" width="10" height="170" fill="#9AA39A" ' + sw + '/>' +
          '<rect x="506" y="40" width="76" height="116" rx="8" fill="#2A302A" ' + sw + '/>' +
          '<rect x="515" y="50" width="58" height="36" rx="3" fill="#9FD356"/>' +
          '<path d="M521 76l10-10 8 6 12-14 14 10" stroke="#2A302A" stroke-width="2" fill="none"/>' +
          '<circle cx="544" cy="122" r="18" fill="#FFD23F" ' + sw + '/><circle cx="544" cy="122" r="11" fill="#D93A3A" ' + sw + '/>' +
          lbl(544, 172, 'E-STOP', 'middle', 11) +
          badge(258, 36, 'goggles') + badge(308, 36, 'gloves') + badge(458, 36, 'person') +
        '</g>' +
        '</svg>';
    },

    leak: function () {
      const lampSmall = (x, y, c) => '<g transform="translate(' + x + ',' + y + ')"><path d="M0 34V20C0 8 8 0 20 0h18c4 0 6 2 6 6v28z" fill="#F7F7F1" ' + sw + '/><circle cx="20" cy="18" r="7" fill="#E5E9EF" ' + sw + '/><rect x="6" y="40" width="34" height="16" rx="8" fill="' + c + '"/></g>';
      return '<svg viewBox="0 0 600 360" class="scene" role="img" aria-label="Headlamp leak test station">' + bg +
        // bench
        '<rect x="24" y="236" width="410" height="16" rx="4" fill="#CDBB9E" ' + sw + '/>' +
        '<rect x="44" y="252" width="12" height="70" fill="#A8977B" ' + sw + '/><rect x="402" y="252" width="12" height="70" fill="#A8977B" ' + sw + '/>' +
        // tester table + body (neutral)
        '<rect x="440" y="226" width="140" height="10" rx="3" fill="#B7BFAE" ' + sw + '/>' +
        '<path d="M450 236v86M570 236v86" ' + sw + '/>' +
        '<rect x="446" y="74" width="128" height="152" rx="10" fill="#E1E6DA" ' + sw + '/>' +
        lbl(510, 66, 'LEAK TESTER', 'middle', 11) +
        '<circle cx="540" cy="186" r="19" fill="#fff" ' + sw + '/><path d="M540 186l-10-8" ' + sw + '/>' +
        // ZONE prep: masters shelf + calibration sticker + seal
        '<g class="zone" data-zone="prep">' +
          '<rect x="24" y="118" width="128" height="8" rx="3" fill="#B7BFAE" ' + sw + '/>' +
          lampSmall(30, 58, '#5DBB46') + lampSmall(92, 58, '#D93A3A') +
          '<text x="53" y="111" text-anchor="middle" class="sc-label sc-white" font-size="10" font-weight="700">OK</text>' +
          '<text x="115" y="111" text-anchor="middle" class="sc-label sc-white" font-size="10" font-weight="700">NG</text>' +
          lbl(88, 144, 'MASTER SAMPLES', 'middle', 10) +
          '<g transform="translate(458,166)"><rect width="56" height="38" rx="4" fill="#FFD23F" ' + sw + '/>' +
            '<text x="28" y="16" text-anchor="middle" class="sc-label" font-size="10" font-weight="800">CAL ✓</text>' +
            '<text x="28" y="30" text-anchor="middle" class="sc-label" font-size="9">03/2027</text></g>' +
        '</g>' +
        // ZONE test: fixture, lamp, two-hand buttons
        '<g class="zone" data-zone="test">' +
          '<rect x="168" y="200" width="176" height="36" rx="4" fill="#8D99A6" ' + sw + '/>' +
          '<path d="M186 200v-22c0-38 26-58 64-58h66c10 0 14 4 14 14v66z" fill="#F7F7F1" ' + sw + '/>' +
          '<circle cx="246" cy="164" r="26" fill="#E5E9EF" ' + sw + '/><circle cx="246" cy="164" r="11" fill="#FFF6C9" ' + sw + '/>' +
          '<path d="M300 140h26M300 156h26M300 172h26" stroke="#C8CDD3" stroke-width="3"/>' +
          '<path d="M330 120V96h-92v18" fill="none" stroke="#555D55" stroke-width="7" stroke-linecap="round"/>' +
          '<rect x="226" y="108" width="26" height="12" rx="3" fill="#555D55"/>' +
          '<rect x="86" y="214" width="44" height="22" rx="4" fill="#2A302A"/><circle cx="108" cy="212" r="12" fill="#5DBB46" ' + sw + '/>' +
          '<rect x="364" y="214" width="44" height="22" rx="4" fill="#2A302A"/><circle cx="386" cy="212" r="12" fill="#5DBB46" ' + sw + '/>' +
          lbl(108, 274, 'START', 'middle', 10) + lbl(386, 274, 'START', 'middle', 10) +
          '<path d="M108 262v-14M386 262v-14" stroke="' + K + '" stroke-width="2" marker-end=""/>' +
        '</g>' +
        // ZONE result: display + bins
        '<g class="zone" data-zone="result">' +
          '<rect x="460" y="88" width="100" height="56" rx="5" fill="#16220F" ' + sw + '/>' +
          '<text x="510" y="126" text-anchor="middle" font-size="30" font-weight="800" fill="#9FD356" font-family="Inter, sans-serif">OK</text>' +
          '<path d="M462 256h44l-5 62h-34z" fill="#5DBB46" ' + sw + '/>' + '<text x="484" y="294" text-anchor="middle" class="sc-label sc-white" font-size="12" font-weight="800">OK</text>' +
          '<path d="M516 256h44l-5 62h-34z" fill="#D93A3A" ' + sw + '/>' + '<text x="538" y="294" text-anchor="middle" class="sc-label sc-white" font-size="12" font-weight="800">NG</text>' +
          '<path d="M556 262l14-8 8 12-14 8z" fill="#fff" stroke="#D93A3A" stroke-width="2.5"/>' +
        '</g>' +
        '</svg>';
    },

    loto: function () {
      return '<svg viewBox="0 0 600 360" class="scene" role="img" aria-label="Lockout tagout at machine isolator">' + bg +
        // air pipe (neutral)
        '<path d="M460 262h130" stroke="#8D99A6" stroke-width="10" stroke-linecap="round"/>' +
        // ZONE when: machine with conveyor + jam
        '<g class="zone" data-zone="when">' +
          '<rect x="30" y="206" width="236" height="110" rx="8" fill="#DCE1D5" ' + sw + '/>' +
          '<rect x="30" y="184" width="236" height="22" rx="11" fill="#5B635B" ' + sw + '/>' +
          [52, 92, 132, 172, 212, 244].map(x => '<circle cx="' + x + '" cy="195" r="6" fill="#B7BFAE"/>').join('') +
          '<path d="M60 90h70v94H60z" fill="#B7BFAE" ' + sw + '/>' +
          '<path d="M78 130h34v54H78z" fill="#8D99A6" ' + sw + '/>' +
          '<path d="M150 184l10-22 14 8 10-14 8 28z" fill="#F2B84B" ' + sw + '/>' +
          '<path d="M171 104l22 38h-44z" fill="#FFD23F" ' + sw + '/><path d="M171 118v12M171 135v1" ' + sw + '/>' +
          lbl(170, 160, 'JAM', 'middle', 11) +
          lbl(148, 268, 'MACHINE', 'middle', 12) +
        '</g>' +
        // ZONE verify: control station + gauge
        '<g class="zone" data-zone="verify">' +
          '<rect x="290" y="150" width="8" height="170" fill="#9AA39A" ' + sw + '/>' +
          '<rect x="268" y="90" width="52" height="70" rx="6" fill="#2A302A" ' + sw + '/>' +
          '<circle cx="294" cy="110" r="10" fill="#5DBB46" ' + sw + '/><circle cx="294" cy="140" r="10" fill="#D93A3A" ' + sw + '/>' +
          '<path d="M246 110h12M252 104l6 6-6 6" stroke="' + K + '" stroke-width="2.5" fill="none"/>' +
          lbl(294, 80, 'TRY START', 'middle', 10) +
          '<path d="M556 262v-36" stroke="#8D99A6" stroke-width="6"/>' +
          '<circle cx="556" cy="200" r="28" fill="#fff" ' + sw + '/>' +
          '<path d="M536 210a24 24 0 0 1 40 0" fill="none" stroke="#C8CDD3" stroke-width="3"/>' +
          '<path d="M556 200l-16 10" stroke="#D93A3A" stroke-width="3" stroke-linecap="round"/>' +
          '<text x="556" y="192" text-anchor="middle" class="sc-label" font-size="12" font-weight="800">0 bar</text>' +
        '</g>' +
        // ZONE isolate: electrical panel + isolator + lock + tag + air valve
        '<g class="zone" data-zone="isolate">' +
          '<rect x="340" y="54" width="120" height="186" rx="8" fill="#E1E6DA" ' + sw + '/>' +
          '<path d="M352 66h96" stroke="#C3C9BC" stroke-width="3"/>' +
          '<path d="M386 74l8-14 8 14" fill="#FFD23F" ' + sw + '/>' +
          '<circle cx="400" cy="128" r="32" fill="#FFD23F" ' + sw + '/>' +
          '<rect x="372" y="121" width="56" height="14" rx="7" fill="#D93A3A" ' + sw + '/>' +
          '<text x="400" y="90" text-anchor="middle" class="sc-label" font-size="10" font-weight="700">ON</text>' +
          '<text x="440" y="132" text-anchor="start" class="sc-label" font-size="10" font-weight="800">OFF</text>' +
          '<path d="M392 162v-6a8 8 0 0 1 16 0v6" fill="none" stroke="#4A4F4A" stroke-width="4"/>' +
          '<rect x="386" y="162" width="28" height="24" rx="4" fill="#D93A3A" ' + sw + '/>' +
          '<path d="M408 186l4 8" ' + sw + '/>' +
          '<g transform="translate(398,194) rotate(-6)"><rect width="52" height="64" rx="5" fill="#fff" stroke="#D93A3A" stroke-width="3"/>' +
            '<rect x="0" y="0" width="52" height="16" rx="4" fill="#D93A3A"/>' +
            '<text x="26" y="12" text-anchor="middle" class="sc-label sc-white" font-size="8" font-weight="800">DANGER</text>' +
            '<text x="26" y="30" text-anchor="middle" class="sc-label" font-size="7" font-weight="700">DO NOT</text>' +
            '<text x="26" y="40" text-anchor="middle" class="sc-label" font-size="7" font-weight="700">OPERATE</text>' +
            '<path d="M8 52h36" stroke="' + K + '" stroke-width="1.5"/><text x="26" y="50" text-anchor="middle" font-size="7" fill="#1F4FBF" font-family="cursive">R. Kumar</text></g>' +
          '<rect x="486" y="248" width="34" height="28" rx="4" fill="#5B8DEF" ' + sw + '/>' +
          '<path d="M503 248v-18h22" stroke="' + K + '" stroke-width="5" stroke-linecap="round" fill="none"/>' +
          '<rect x="494" y="278" width="18" height="16" rx="3" fill="#D93A3A" ' + sw + '/>' +
          lbl(503, 312, 'AIR VALVE', 'middle', 10) +
        '</g>' +
        '</svg>';
    }
  };

  window.Scenes = {
    render: function (id) { return scenes[id](); },
    // Highlight a zone: dim the others and draw a pulsing frame around the active one.
    activate: function (host, zone) {
      const svg = host.querySelector('svg.scene');
      if (!svg) return;
      svg.querySelectorAll('.zone').forEach(g => g.classList.toggle('on', g.dataset.zone === zone));
      svg.setAttribute('data-active', zone || '');
      const old = svg.querySelector('.zone-frame'); if (old) old.remove();
      const g = svg.querySelector('.zone[data-zone="' + zone + '"]');
      if (!g) return;
      try {
        const b = g.getBBox(); const p = 10;
        const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        r.setAttribute('class', 'zone-frame');
        r.setAttribute('x', Math.max(4, b.x - p)); r.setAttribute('y', Math.max(4, b.y - p));
        r.setAttribute('width', Math.min(592 - b.x + p, b.width + 2 * p)); r.setAttribute('height', Math.min(352 - b.y + p, b.height + 2 * p));
        r.setAttribute('rx', 14);
        svg.appendChild(r);
      } catch (e) { /* getBBox can fail if hidden */ }
    }
  };
})();
