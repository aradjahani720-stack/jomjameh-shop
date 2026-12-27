(function () {
  'use strict';

  // ۱. دسته‌بندی‌ها (آیکون وکتور از تب‌ها حذف شد و فقط متن و شمارنده ماند)
  var CATS = [
    { id: 'halfboot', name: 'نیم‌بوت' },
    { id: 'jordan', name: 'جردن' },
    { id: 'tallboot', name: 'بوت بلند' },
    { id: 'ortho', name: 'کفش طبی' },
    { id: 'sneaker', name: 'کتونی' }
  ];

  var SIZES = [37, 38, 39, 40];

  // ۲. محصولات: از این به بعد خیلی ساده آدرس عکس خودت رو توی فیلد img بذار:
  // می‌تونی عکس‌ها رو کنار index.html توی پوشه‌ای به اسم images بذاری (مثلاً images/jordan1.jpg)
  var PRODUCTS = [
    // نیم‌بوت‌ها
    { id: 'p1', title: 'نیم‌بوت چرم قهوه‌ای', cat: 'halfboot', price: 2150000, img: 'images/halfboot1.jpg' },
    { id: 'p2', title: 'نیم‌بوت زنانه مشکی', cat: 'halfboot', price: 1890000, img: 'images/halfboot2.jpg' },
    { id: 'p3', title: 'نیم‌بوت جیر عسلی', cat: 'halfboot', price: 2390000, img: 'images/halfboot3.jpg' },

    // جردن‌ها
    { id: 'p4', title: 'جردن ۱ رترو قرمز', cat: 'jordan', price: 4200000, img: "images/IMG_0401.jpeg"},
    { id: 'p5', title: 'جردن لو سفید و آبی', cat: 'jordan', price: 3650000, img: 'images/jordan2.jpg' },
    { id: 'p6', title: 'جردن مشکی طوسی', cat: 'jordan', price: 3980000, img: 'images/jordan3.jpg' },

    // بوت بلند
    { id: 'p7', title: 'بوت بلند چرم مشکی', cat: 'tallboot', price: 3100000, img: 'images/tallboot1.jpg' },
    { id: 'p8', title: 'بوت بلند کوهنوردی', cat: 'tallboot', price: 3480000, img: 'images/tallboot2.jpg' },
    { id: 'p9', title: 'بوت بلند زنانه شرابی', cat: 'tallboot', price: 3250000, img: 'images/tallboot3.jpg' },

    // کفش طبی
    { id: 'p10', title: 'کفش طبی روزمره', cat: 'ortho', price: 1450000, img: 'images/ortho1.jpg' },
    { id: 'p11', title: 'کفش طبی راحتی', cat: 'ortho', price: 1290000, img: 'images/ortho2.jpg' },
    { id: 'p12', title: 'کفش طبی ضدلغزش', cat: 'ortho', price: 1590000, img: 'images/ortho3.jpg' },

    // کتونی
    { id: 'p13', title: 'کتونی پیاده‌روی سبک', cat: 'sneaker', price: 1650000, img: 'images/sneaker1.jpg' },
    { id: 'p14', title: 'کتونی اسپرت خاکستری', cat: 'sneaker', price: 1980000, img: 'images/sneaker2.jpg' },
    { id: 'p15', title: 'کتونی سفید کلاسیک', cat: 'sneaker', price: 1750000, img: 'images/sneaker3.jpg' }
  ];

  var KEY = 'shoe_cart_v2';
  var $ = function (s) { return document.querySelector(s); };
  var fmt = function (n) { return Number(n).toLocaleString('fa-IR'); };
  var find = function (id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; };
  var catName = function (id) { return CATS.filter(function (c) { return c.id === id; })[0].name; };
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  var cat = 'halfboot', pending = null, size = null, tt, lastFocus = null;

  function saveCart() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('show'); }, 2600); }

  // رندر تب‌ها (عکس دسته بندی کاملاً پاک شد)
  function renderTabs() {
    $('#tabs').innerHTML = CATS.map(function (c) {
      var n = PRODUCTS.filter(function (p) { return p.cat === c.id; }).length;
      return '<button class="tab" role="tab" data-act="tab" data-id="' + c.id + '" aria-selected="' + (c.id === cat) + '"><span>' + c.name + ' <small>(' + fmt(n) + ')</small></span></button>';
    }).join('');
  }

  // رندر باکس محصولات
  function renderGrid() {
    $('#grid').innerHTML = PRODUCTS.filter(function (p) { return p.cat === cat; }).map(function (p) {
      return '<article class="card"><div class="pic" data-act="detail" data-id="' + p.id + '"><img loading="lazy" alt="' + p.title + '" src="' + p.img + '" onerror="this.src=\'https://placehold.co/400x260?text=Shoe+Image\'"></div><div class="body"><h3>' + p.title + '</h3><div class="price">' + fmt(p.price) + ' <span>تومان</span></div><div class="acts"><button class="btn" data-act="add" data-id="' + p.id + '" type="button">افزودن به سبد خرید</button><button class="btn ghost" style="color:var(--brand)" data-act="detail" data-id="' + p.id + '" type="button">مشاهده جزئیات</button></div></div></article>';
    }).join('');
  }

  function renderCart() {
    var count = cart.reduce(function (s, i) { return s + i.qty; }, 0);
    $('#cartCount').textContent = fmt(count);
    if (!cart.length) { $('#cartList').innerHTML = '<div class="empty">سبد خرید شما خالی است.</div>'; return; }
    var total = 0;
    $('#cartList').innerHTML = cart.map(function (i, k) {
      var p = find(i.id); total += p.price * i.qty;
      return '<div class="li"><img alt="" src="' + p.img + '"><div class="t"><b>' + p.title + '</b><small>سایز ' + fmt(i.size) + ' · ' + fmt(p.price * i.qty) + ' تومان</small></div><div class="qty"><button data-act="dec" data-k="' + k + '" aria-label="کم کردن" type="button">−</button><span>' + fmt(i.qty) + '</span><button data-act="inc" data-k="' + k + '" aria-label="زیاد کردن" type="button">+</button></div></div>';
    }).join('') + '<div class="total"><span>جمع کل</span><span>' + fmt(total) + ' تومان</span></div><button class="btn dark full" data-act="checkout" type="button">ثبت سفارش</button>';
  }

  function open(id) { lastFocus = document.activeElement; var o = $('#' + id); o.classList.add('open'); o.setAttribute('aria-hidden', 'false'); }
  function closeAll() {
    document.querySelectorAll('.ov').forEach(function (o) { o.classList.remove('open'); o.setAttribute('aria-hidden', 'true'); });
    pending = null; size = null; if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function openSize(id) {
    pending = id; size = null; $('#sizeErr').textContent = '';
    $('#sizeName').textContent = find(id).title;
    $('#sizes').innerHTML = SIZES.map(function (s) { return '<button class="chip" role="radio" aria-checked="false" data-act="size" data-s="' + s + '" type="button">' + fmt(s) + '</button>'; }).join('');
    open('sizeM'); $('#sizes .chip').focus();
  }

  function confirmAdd() {
    if (!size) { $('#sizeErr').textContent = 'لطفاً یک سایز انتخاب کنید.'; return; }
    var p = find(pending), hit = cart.filter(function (i) { return i.id === pending && i.size === size; })[0];
    if (hit) hit.qty++; else cart.push({ id: pending, size: size, qty: 1 });
    saveCart(); renderCart(); var msg = p.title + ' - سایز ' + fmt(size) + ' به سبد خرید اضافه شد';
    closeAll(); toast(msg);
  }

  $('#confirmBtn').addEventListener('click', confirmAdd);

  document.addEventListener('click', function (e) {
    if (e.target.classList.contains('ov')) { closeAll(); return; }
    var el = e.target.closest('[data-act]'); if (!el) return;
    var a = el.dataset.act, id = el.dataset.id, k = Number(el.dataset.k);
    if (a === 'tab') { cat = id; renderTabs(); renderGrid(); var t = $('.tab[aria-selected="true"]'); if (t.scrollIntoView) t.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }
    else if (a === 'close') closeAll();
    else if (a === 'add') { if ($('#detailM').classList.contains('open')) $('#detailM').classList.remove('open'); openSize(id); }
    else if (a === 'size') {
      size = Number(el.dataset.s); $('#sizeErr').textContent = '';
      document.querySelectorAll('#sizes .chip').forEach(function (c) { c.setAttribute('aria-checked', String(c === el)); });
    }
    else if (a === 'openCart') { renderCart(); open('cartM'); }
    else if (a === 'inc') { cart[k].qty++; saveCart(); renderCart(); }
    else if (a === 'dec') { cart[k].qty--; if (cart[k].qty <= 0) cart.splice(k, 1); saveCart(); renderCart(); }
    else if (a === 'checkout') { cart = []; saveCart(); renderCart(); closeAll(); toast('سفارش شما ثبت شد. سپاس از خرید شما!'); }
    else if (a === 'detail') {
      var p = find(id);
      $('#detailBody').innerHTML = '<img class="dimg" alt="' + p.title + '" src="' + p.img + '"><h3 style="margin:.8rem 0 .2rem">' + p.title + '</h3><p class="sub" style="margin:0">دسته‌بندی: ' + catName(p.cat) + ' · سایزهای ۳۷ تا ۴۰</p><div class="price" style="margin:.6rem 0">' + fmt(p.price) + ' <span>تومان</span></div><button class="btn dark full" data-act="add" data-id="' + p.id + '" type="button">افزودن به سبد خرید</button>';
      open('detailM');
    }
  });

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });

  $('#zipBtn').addEventListener('click', function () {
    if (typeof JSZip === 'undefined' || typeof saveAs === 'undefined') { toast('کتابخانه‌های ZIP بارگذاری نشده‌اند؛ اتصال اینترنت را بررسی کنید.'); return; }
    var body = document.body.cloneNode(true);
    body.querySelectorAll('[data-dyn]').forEach(function (n) { n.innerHTML = ''; });
    body.querySelectorAll('script').forEach(function (n) { n.remove(); });
    body.querySelectorAll('.open').forEach(function (n) { n.classList.remove('open'); });
    body.querySelector('#toast').className = 'toast';
    var html = '<!DOCTYPE html>\n<html lang="fa" dir="rtl">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>کفش‌سرا | فروشگاه آنلاین کفش</title>\n<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;700;800&display=swap" rel="stylesheet">\n<link rel="stylesheet" href="style.css">\n</head>\n<body>\n' + body.innerHTML + '\n<script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"><\/script>\n<script src="https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js"><\/script>\n<script src="app.js"><\/script>\n</body>\n</html>\n';
    var z = new JSZip(); z.file('signup.html', html); z.file('style.css', $('#src-css') ? $('#src-css').textContent : ''); z.file('app.js', $('#src-js') ? $('#src-js').textContent : '');
    z.generateAsync({ type: 'blob' }).then(function (b) { saveAs(b, 'shoe-store.zip'); toast('فایل ZIP آماده دانلود شد.'); });
  });

  renderTabs(); renderGrid(); renderCart();
})();
