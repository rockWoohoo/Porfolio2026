// 新風格（編輯式）的捲動進場：每個區塊只播一次
// 首屏只做色塊展開；其他區塊整段淡入上移。使用者偏好減少動態時，css 會直接顯示。
(function () {
  var main = document.querySelector('main');
  if (!main) return;
  var hero = main.querySelector('.cs-hero, .hero');
  var targets = [];
  if (hero) { hero.classList.add('reveal'); targets.push(hero); }
  main.querySelectorAll(':scope > section, :scope > .info, :scope > dl, :scope > .disclaimer').forEach(function (el) {
    if (el === hero) return;
    el.classList.add('reveal', 'rv');
    targets.push(el);
  });
  if (!('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.08 });
  targets.forEach(function (el) { io.observe(el); });
})();
