// 新風格（編輯式）的捲動進場：每個區塊只播一次
// 首屏做色塊展開，手機圖同時原地淡入；其他區塊整段淡入上移。使用者偏好減少動態時，css 會直接顯示。
(function () {
  var main = document.querySelector('main');
  if (!main) return;
  var hero = main.querySelector('.cs-hero, .hero');
  var targets = [];
  if (hero) { hero.classList.add('reveal'); }
  main.querySelectorAll(':scope > section, :scope > .info, :scope > dl, :scope > .disclaimer').forEach(function (el) {
    if (el === hero) return;
    el.classList.add('reveal', 'rv');
    targets.push(el);
  });
  if (!('IntersectionObserver' in window)) {
    if (hero) hero.classList.add('in');
    targets.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.08 });
  targets.forEach(function (el) { io.observe(el); });

  // 首屏：等手機圖全部載好才進場，避免兩支手機先後冒出來；最多等 3 秒，圖壞掉也不會一直空著
  if (hero) {
    var phones = Array.prototype.map.call(hero.querySelectorAll('.cs-media .ph'), function (img) {
      return img.decode ? img.decode().catch(function () {}) : null;
    });
    var timeout = new Promise(function (resolve) { setTimeout(resolve, 3000); });
    Promise.race([Promise.all(phones), timeout]).then(function () { io.observe(hero); });
  }
})();

// 避頭尾：每段最後幾個字綁在一起，不讓一兩個字單獨掉到下一行（含手動斷行前的那一段）
// 中文在字與字之間插入不佔寬度的「字詞連接符」，英文把最後兩個單字用不斷行空格連起來
(function () {
  var SELECTOR = 'main h2, main h3, main h4, main p, main dd, main dt, main li, main figcaption';
  var PUNCT = /[。，、；：！？「」『』（）().,:;!?～…·・\-—]/;
  var CJK = /[㐀-鿿]/;
  var JOINER = '⁠';

  function segmentsOf(el) {
    var segs = [[]];
    (function walk(node) {
      node.childNodes.forEach(function (n) {
        if (n.nodeName === 'BR' || (n.classList && n.classList.contains('p-gap'))) segs.push([]);
        else if (n.nodeType === 3) { if (n.data.trim()) segs[segs.length - 1].push(n); }
        else if (n.nodeType === 1 && n.tagName !== 'SMALL') walk(n);
      });
    })(el);
    return segs;
  }

  function glue(nodes) {
    var text = nodes.map(function (n) { return n.data; }).join('').trim();
    if (text.length < 8 || text.indexOf(JOINER) > -1) return;
    var tail = text.replace(new RegExp(PUNCT.source + '+$'), '');
    if (!CJK.test(tail.slice(-1))) {
      // 英文結尾：最後兩個單字不拆開
      var last = nodes[nodes.length - 1];
      last.data = last.data.replace(/(\S{1,14}) (\S{1,10}\s*)$/, '$1 $2');
      return;
    }
    var need = 3;   // 最後一行至少帶 3 個字
    for (var i = nodes.length - 1; i >= 0 && need > 0; i--) {
      var chars = nodes[i].data.split('');
      for (var j = chars.length - 1; j >= 0 && need > 0; j--) {
        if (/\s/.test(chars[j])) { if (j < chars.length - 1) chars[j] = ' '; continue; }
        if (!PUNCT.test(chars[j])) need--;
        if (need > 0) chars[j] = JOINER + chars[j];
      }
      nodes[i].data = chars.join('');
    }
  }

  function run() {
    document.querySelectorAll(SELECTOR).forEach(function (el) {
      if (el.querySelector('p, li, dd, div, ul, ol, dl')) return;
      segmentsOf(el).forEach(function (nodes) { if (nodes.length) glue(nodes); });
    });
  }

  run();
  // 切換語言會重寫文字，之後再跑一次（site.js 的監聽器較早註冊，會先執行）
  document.querySelectorAll('[data-lang]').forEach(function (s) {
    s.addEventListener('click', run);
    s.addEventListener('keydown', run);
  });
})();
