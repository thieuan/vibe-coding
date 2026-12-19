/*
 * Giao diện sáng/tối — dùng chung cho mọi trang.
 *
 * CSS của các bộ slide chỉ cần viết "một bản tối". File này sẽ đọc CSS đó và tự động tạo giao diện sáng.
 *   - Ở chế độ tối sẽ không thay đổi gì (giữ nguyên bản gốc).
 *   - Chỉ khi sang chế độ sáng mới chuyển đổi màu trong <style> · style="" · SVG fill/stroke theo "vai trò":
 *       Chữ    chữ sáng → màu mực đậm; màu nhấn giữ cùng sắc độ (hue) nhưng đậm hơn
 *       Nền    bề mặt tối → bề mặt trắng; nền nhấn nhạt vẫn giữ độ nhạt
 *       Bóng   bóng đen làm dịu lại, bỏ bóng chữ (text-shadow)
 *   - Không chạm vào các bề mặt vốn đã sáng (ví dụ UI minh họa) và chữ đậm phía trên chúng.
 *
 * Cách nhúng — đặt đồng bộ ngay sau thẻ <style> cuối cùng trong <head> (tránh nhấp nháy):
 *   <script src="../assets/theme.js"></script>
 *
 * Cách tùy chỉnh trong bộ slide:
 *   - CSS không được đổi màu thì bọc bằng chú thích:  / * @keep-colors * / … / * @end-keep * /
 *   - Giữ nguyên màu style="" · SVG của phần tử (và con cháu) bằng  data-keep-colors
 *     Nếu nhiều chỗ thì dùng selector như <html data-keep-in=".mock, .demo">
 *   - Nếu bộ slide vốn đã sáng và không cần chuyển đổi thì dùng  <style data-theme-skip>
 *   - Quy tắc riêng cho giao diện sáng viết dạng  html[data-theme="light"] .foo { … }  — quy tắc này sẽ không bị chuyển đổi.
 *   - Thẻ <canvas> nền trong suốt dùng  class="theme-invert"  — ở giao diện sáng chỉ đảo độ sáng tối.
 *   - Trong JS:  VibeTheme.get() / .set('light') / .toggle() ,  sự kiện 'vibe:theme' trên window
 *
 * Thứ tự ưu tiên: ?theme=light|dark (không lưu) → giá trị người dùng đã chọn (localStorage) → tối
 */
(function () {
  'use strict';
  var KEY = 'vibe-theme';
  var root = document.documentElement;

  /* ───────── Tính toán màu (OKLCH) ───────── */
  function lin(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  function gam(v) { return v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; }
  function toLch(r, g, b) {
    r = lin(r); g = lin(g); b = lin(b);
    var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    var m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    var s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    var L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    var A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    var B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return { L: L, C: Math.hypot(A, B), h: Math.atan2(B, A) };
  }
  function toRgb(L, C, h) {
    for (var k = 0; k < 24; k++, C *= 0.9) { // nếu vượt gam màu màn hình thì giảm độ bão hòa
      var a = C * Math.cos(h), b = C * Math.sin(h);
      var l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
      var m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
      var s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
      var rgb = [
        4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
      ];
      if (rgb.every(function (v) { return v >= -0.002 && v <= 1.002; })) break;
    }
    return rgb.map(function (v) { return Math.round(255 * Math.min(1, Math.max(0, gam(Math.min(1, Math.max(0, v)))))); });
  }
  function parse(str) {
    var s = str.trim().toLowerCase(), m;
    if (s === 'white') return [255, 255, 255, 1];
    if (s === 'black') return [0, 0, 0, 1];
    if (s[0] === '#') {
      var x = s.slice(1);
      if (x.length === 3 || x.length === 4) x = x.replace(/./g, '$&$&');
      if (x.length !== 6 && x.length !== 8) return null;
      return [0, 2, 4].map(function (i) { return parseInt(x.substr(i, 2), 16); })
        .concat(x.length === 8 ? parseInt(x.substr(6, 2), 16) / 255 : 1);
    }
    if ((m = s.match(/^rgba?\(([^)]*)\)$/))) {
      var p = m[1].split(/[\s,\/]+/).filter(Boolean);
      if (p.length < 3) return null;
      var v = p.map(function (t, i) { return parseFloat(t) * (/%$/.test(t) ? (i < 3 ? 2.55 : 0.01) : 1); });
      return v.slice(0, 4).some(isNaN) ? null : [v[0], v[1], v[2], v.length > 3 ? v[3] : 1];
    }
    return null;
  }

  var INK = 4.85; // góc sắc độ cho mực và bóng (xanh tím đậm) — hài hòa với giao diện hơn màu đen thuần
  var clamp = function (v, lo, hi) { return Math.min(hi, Math.max(lo, v)); };

  // Màu vàng khi làm tối sẽ ngả sang màu ô liu — xoay sang tông hổ phách cho dễ nhìn
  var amber = function (h) { return h > 1.2 && h < 1.95 ? 1.05 + (h - 1.2) * 0.2 : h; };

  // Chuyển đổi theo vai trò: (độ sáng L, độ bão hòa C, sắc độ h, độ mờ a) → [L, C, h, a] · trả null để giữ nguyên gốc
  var ROLE = {
    text: function (L, C, h, a) {
      if (L <= 0.5) return null; // chữ vốn đã đậm
      if (C < 0.03) return [Math.min(0.48, 0.21 + (1 - L) * 0.85), 0.025, INK, a];
      return [Math.min(0.49, 0.21 + (1 - L) * 0.85 + C * 1.25), C * 1.25, amber(h), a];
    },
    // Chữ gradient — thường dùng cỡ lớn nên giữ sáng và rực hơn một chút
    display: function (L, C, h, a) {
      if (L <= 0.5) return null;
      return C < 0.03 ? ROLE.text(L, C, h, a) : [0.55, Math.max(C * 1.5, 0.17), amber(h), a];
    },
    bg: function (L, C, h, a) {
      if (L < 0.08 && a < 0.8) return [0.35, 0.06, INK, a * 0.14]; // đen bán trong suốt = bề mặt lõm
      if (L < 0.42) {
        var lit = L <= 0.15 ? 0.972 : L <= 0.22 ? 0.972 + (L - 0.15) * 0.4 : 1 - (L - 0.22) * 0.3;
        if (C < 0.045) return [lit, 0.006, INK, a];
        return [lit - (C - 0.03) * 0.55, Math.min(0.05, (C - 0.015) * 0.7), h, a];
      }
      if (C < 0.045) {
        if (a >= 0.85) return L >= 0.75 ? null : [0.5 + L * 0.45, C, h, a]; // giữ nguyên bề mặt vốn đã sáng
        return [0.35, 0.06, INK, a * 0.7];
      }
      if (a < 0.45) return [Math.min(L, 0.64), C, h, a * 0.95];
      return L > 0.86 ? null : [clamp(L, 0.77, 0.86), Math.min(C, 0.16), h, a];
    },
    border: function (L, C, h, a) {
      if (L < 0.45) return [0.87, Math.min(C, 0.03), h, a];
      if (C < 0.045) return a >= 0.85 ? (L > 0.8 ? null : [0.8, C, h, a]) : [0.35, 0.06, INK, a * 0.95];
      return [Math.min(L, 0.62), C, h, Math.min(1, a * 1.05)];
    },
    fill: function (L, C, h, a) {
      if (L < 0.42) return ROLE.bg(Math.max(L, 0.09), C, h, a);
      if (C < 0.045) return ROLE.text(L, C, h, a);
      return [Math.min(L, 0.55), C * 1.1, amber(h), a];
    },
    shadow: function (L, C, h, a) {
      if (L > 0.9 && C < 0.045) return null; // viền sáng inset
      if (C < 0.06 || L < 0.35) return [0.35, 0.07, INK, a * 0.26];
      return [Math.min(L, 0.72), C, h, a * 0.6];
    },
    tshadow: function (L, C, h, a) {
      return C < 0.06 || L < 0.35 ? [1, 0, 0, 0] : [Math.min(L, 0.75), C, h, a * 0.3];
    },
    keep: function () { return null; },
  };

  var memo = {};
  function convert(str, role) {
    var key = role + '|' + str;
    if (key in memo) return memo[key];
    var c = parse(str), out = str;
    if (c && c[3] > 0) {
      var o = toLch(c[0], c[1], c[2]);
      var r = ROLE[role](o.L, o.C, o.h, c[3]);
      if (r) {
        var rgb = toRgb(r[0], r[1], r[2]);
        out = r[3] >= 0.995 ? 'rgb(' + rgb.join(',') + ')' : 'rgba(' + rgb.join(',') + ',' + (+r[3].toFixed(3)) + ')';
      }
    }
    return (memo[key] = out);
  }

  /* ───────── Chuyển đổi giá trị CSS ───────── */
  // Bỏ qua toàn bộ chuỗi ký tự và url(), chỉ bắt các giá trị màu
  var TOKEN = /"[^"]*"|'[^']*'|url\((?:"[^"]*"|'[^']*'|[^)]*)\)|#[0-9a-f]{3,8}\b|rgba?\([^()]*\)|(?:^|[\s,(])(?:white|black)(?=$|[\s,)!])/gi;
  var HAS_COLOR = /#[0-9a-f]{3,8}\b|rgba?\(|\b(?:white|black)\b|var\(--/i;
  var LITERAL = /#[0-9a-f]{3,8}\b|rgba?\(|\b(?:white|black)\b/i;

  function roleOf(prop) {
    if (/mask|^content$|^font|^transition|^animation|^will-change/.test(prop)) return null;
    if (prop === 'text-shadow') return 'tshadow';
    if (/shadow|filter/.test(prop)) return 'shadow';
    if (/^(fill|stroke|stop-color|flood-color|accent-color|scrollbar-color)$/.test(prop)) return 'fill';
    if (/^background/.test(prop)) return 'bg';
    if (/^(border|outline|column-rule)/.test(prop)) return 'border';
    if (/color$|^text-decoration|^text-emphasis|text-stroke/.test(prop)) return 'text';
    return null;
  }

  // Biến chứa màu (--accent, v.v.) được dùng chung cho chữ, nền, viền nên tạo bản sao theo từng vai trò:
  //   --accent (chữ) · --accent--bg · --accent--border · --accent--fill
  // (display không tạo bản sao mà dùng trực tiếp --accent)
  var SUFFIX = { bg: '--bg', border: '--border', fill: '--fill', shadow: '--border', tshadow: '--border' };
  var colorVars = {};
  function value(v, role) {
    v = v.replace(TOKEN, function (t) {
      if (/^["']|^url/i.test(t)) return t;
      var lead = /^[\s,(]/.test(t) ? t[0] : '';
      return lead + convert(t.slice(lead.length), role);
    });
    var suf = SUFFIX[role];
    return suf ? v.replace(/var\(\s*(--[\w-]+)/g, function (m, n) { return colorVars[n] ? 'var(' + n + suf : m; }) : v;
  }
  function defineVar(name, v, keep) {
    var out = name + ':' + (keep ? v : value(v, 'text'));
    ['bg', 'border', 'fill'].forEach(function (r) {
      out += ';' + name + SUFFIX[r] + ':' + (keep ? v : value(v, r));
    });
    return out;
  }

  var KEEP = /\/\*\s*@keep-colors[\s\S]*?\/\*\s*@end-keep\s*\*\//g;
  var DECL = /([-\w]+)\s*:\s*((?:"[^"]*"|'[^']*'|\([^()]*(?:\([^()]*(?:\([^()]*\)[^()]*)*\)[^()]*)*\)|[^;"'()])+)/g;
  var strip = function (css) { return css.replace(/\/\*[\s\S]*?\*\//g, ''); };

  function collectVars(css) {
    var found = true, re = /(--[\w-]+)\s*:\s*([^;{}]+)/g, pairs = [], m;
    css = strip(css);
    while ((m = re.exec(css))) pairs.push([m[1], m[2]]);
    while (found) { // truy vết cả các biến nối tiếp như --a: var(--b)
      found = false;
      pairs.forEach(function (p) {
        if (colorVars[p[0]]) return;
        var ref = (p[1].match(/var\(\s*(--[\w-]+)/) || [])[1];
        if ((LITERAL.test(p[1]) && !/url\(/.test(p[1])) || (ref && colorVars[ref])) { colorVars[p[0]] = true; found = true; }
      });
    }
  }

  function block(body, keep) {
    var clipped = /background-clip\s*:\s*text/.test(body);
    // "Nút nền màu + chữ trắng" nên giữ nguyên ở giao diện sáng. Nền tô bằng hsl() không bị đổi nên cũng giữ nguyên chữ
    var solid = false, m;
    if (!keep && /background[^;]*hsla?\(/.test(body)) solid = true;
    else if (!keep && (m = body.match(/(?:^|[;\s])color\s*:\s*(#[0-9a-f]{3,8}\b|white)/i))) {
      var fg = parse(m[1]), bm = body.match(/background(?:-color)?\s*:\s*(#[0-9a-f]{3,8})\b\s*(?:!important)?\s*(?:;|$)/i), bg = bm && parse(bm[1]);
      if (fg && bg) {
        var f = toLch(fg[0], fg[1], fg[2]), b = toLch(bg[0], bg[1], bg[2]);
        solid = f.L > 0.9 && b.L > 0.36 && b.L < 0.68 && b.C > 0.07;
      }
    }
    return body.replace(DECL, function (all, prop, v) {
      if (!HAS_COLOR.test(v)) return all;
      if (prop.indexOf('--') === 0) return colorVars[prop] ? defineVar(prop, v, keep) : all;
      var role = roleOf(prop);
      if (!role || keep) return all;
      if (clipped && role === 'bg') role = 'display';
      if (solid && (prop === 'color' || role === 'bg')) return all;
      return prop + ':' + value(v, role);
    });
  }

  function sheet(css) {
    var kept = [];
    css = css.replace(KEEP, function (m) { kept.push(strip(m)); return '@kept' + (kept.length - 1) + ';'; });
    css = strip(css).replace(/([^{}]*)\{([^{}]*)\}/g, function (all, sel, body) {
      return /\[data-theme=/.test(sel) && /html|:root/.test(sel) ? all : sel + '{' + block(body, false) + '}';
    });
    return css.replace(/@kept(\d+);/g, function (m, i) {
      return kept[i].replace(/\{([^{}]*)\}/g, function (all, body) { return '{' + block(body, true) + '}'; });
    });
  }

  /* ───────── Áp dụng / Khôi phục ───────── */
  var styles = [];   // { el, dark, light }
  var inline = [];   // { el, prop|attr, dark, pri, light }
  var seen = new WeakSet();
  var observer = null;
  var keepIn = '[data-keep-colors],#qa-root' + (root.dataset.keepIn ? ',' + root.dataset.keepIn : '');
  var SVG_ATTR = ['fill', 'stroke', 'stop-color'];

  function convertStyles() {
    var fresh = Array.prototype.filter.call(document.querySelectorAll('style'), function (el) {
      return !seen.has(el) && !el.hasAttribute('data-theme-skip');
    });
    fresh.forEach(function (el) { seen.add(el); collectVars(el.textContent); });
    fresh.forEach(function (el) {
      var rec = { el: el, dark: el.textContent, light: sheet(el.textContent) };
      styles.push(rec);
      rec.el.textContent = rec.light;
    });
  }

  function convertInline(scope) {
    if (!scope || scope.nodeType !== 1) return;
    var nodes = [scope].concat(Array.prototype.slice.call(
      scope.querySelectorAll('[style],[fill],[stroke],[stop-color]')));
    nodes.forEach(function (el) {
      if (seen.has(el) || el === root || !el.style) return;
      var css = el.getAttribute('style');
      var attrs = SVG_ATTR.filter(function (a) { var v = el.getAttribute(a); return v && LITERAL.test(v) && !/url\(/.test(v); });
      if (!(css && HAS_COLOR.test(css)) && !attrs.length) return;
      if (el.closest(keepIn)) return;
      seen.add(el);
      if (css) {
        var m, re = new RegExp(DECL.source, 'g'), clipped = /background-clip\s*:\s*text/.test(css);
        while ((m = re.exec(css))) {
          if (!HAS_COLOR.test(m[2])) continue;
          var prop = m[1], raw = m[2].replace(/\s*!important\s*$/, '').trim();
          var pri = /!important\s*$/.test(m[2]) ? 'important' : '';
          if (prop.indexOf('--') === 0) {
            if (!LITERAL.test(raw) && !/var\(/.test(raw)) continue;
            setInline(el, prop, raw, pri, value(raw, 'text'));
            // Gắn thêm bản sao để khi CSS tra var(--c--bg) sẽ lấy đúng giá trị của phần tử này
            ['bg', 'border', 'fill'].forEach(function (r) { setInline(el, prop + SUFFIX[r], '', pri, value(raw, r)); });
            continue;
          }
          var role = roleOf(prop);
          if (!role) continue;
          if (clipped && role === 'bg') role = 'display';
          setInline(el, prop, raw, pri, value(raw, role));
        }
      }
      attrs.forEach(function (a) {
        var v = el.getAttribute(a), light = value(v, 'fill');
        if (light === v) return;
        inline.push({ el: el, attr: a, dark: v, light: light });
        el.setAttribute(a, light);
      });
    });
  }
  function setInline(el, prop, dark, pri, light) {
    if (dark === light) return;
    inline.push({ el: el, prop: prop, dark: dark, pri: pri, light: light });
    el.style.setProperty(prop, light, pri);
  }

  // Các biến chỉ định nghĩa nội tuyến như style="--c: …" cũng cần thu thập trước khi chuyển đổi <style>
  function collectInlineVars(scope) {
    if (!scope) return;
    Array.prototype.forEach.call(scope.querySelectorAll('[style*="--"]'), function (el) { collectVars(el.getAttribute('style')); });
  }

  function restyle() { // tạo lại CSS khi phát hiện thêm biến màu mới
    styles.forEach(function (r) {
      var next = sheet(r.dark);
      if (next !== r.light) { r.light = next; r.el.textContent = next; }
    });
  }

  function refresh() {
    if (current !== 'light') return;
    var before = Object.keys(colorVars).length;
    collectInlineVars(document.body);
    convertStyles();
    if (Object.keys(colorVars).length !== before) restyle();
    convertInline(document.body);
    if (!observer && document.body && window.MutationObserver) {
      // Nội dung vẽ sau như biểu đồ — chỉ xử lý các phần tử mới được thêm (không ảnh hưởng hiệu ứng chuyển động)
      observer = new MutationObserver(function (list) {
        list.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, convertInline); });
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  function restore() {
    if (observer) { observer.disconnect(); observer = null; }
    styles.forEach(function (r) { r.el.textContent = r.dark; seen.delete(r.el); });
    inline.reverse().forEach(function (r) {
      if (r.attr) { if (r.el.getAttribute(r.attr) === r.light) r.el.setAttribute(r.attr, r.dark); }
      else if (r.dark) r.el.style.setProperty(r.prop, r.dark, r.pri);
      else r.el.style.removeProperty(r.prop);
      seen.delete(r.el);
    });
    styles = []; inline = [];
  }

  /* ───────── Trạng thái ───────── */
  var valid = function (t) { return t === 'light' || t === 'dark' ? t : null; };
  function saved() { try { return valid(localStorage.getItem(KEY)); } catch (_) { return null; } }
  var current = null;

  function apply(next) {
    if (next === current) return;
    var first = current === null;
    current = next;
    root.setAttribute('data-theme', next);
    root.style.colorScheme = next === 'light' ? 'light' : ''; // UI gốc của trình duyệt như thanh cuộn, select
    if (next === 'light') refresh();
    else if (!first) restore();
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      if (!meta.dataset.dark) meta.dataset.dark = meta.content;
      meta.content = next === 'light' ? '#F6F7FC' : meta.dataset.dark;
    }
    if (!first) window.dispatchEvent(new CustomEvent('vibe:theme', { detail: { theme: next } }));
  }

  window.VibeTheme = {
    get: function () { return current; },
    set: function (t) {
      if (!valid(t)) return;
      try { localStorage.setItem(KEY, t); } catch (_) {}
      apply(t);
    },
    toggle: function () { this.set(current === 'light' ? 'dark' : 'light'); },
    refresh: refresh,
  };

  var forced = valid(new URLSearchParams(location.search).get('theme'));
  apply(forced || saved() || 'dark');
  document.addEventListener('DOMContentLoaded', refresh);
  // Đồng bộ khi người dùng đổi giao diện ở tab khác
  window.addEventListener('storage', function (e) { if (e.key === KEY && valid(e.newValue)) apply(e.newValue); });
})();
