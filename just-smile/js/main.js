/* ============================================================
   JUST SMILE: BEHAVIOUR SHARED BY ALL PAGES
   ============================================================ */
(function () {
  'use strict';

  const cfg = window.JUST_SMILE || {};
  const $ = (s, root) => (root || document).querySelector(s);
  const $$ = (s, root) => Array.from((root || document).querySelectorAll(s));
  const text = v => String(v == null ? '' : v).trim();

  function el(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content != null) node.textContent = content;
    return node;
  }

  /* ---------- Placeholders: a real value, or a dashed "Add ..." label ---------- */
  function fill(node, value, label) {
    node.textContent = text(value) || 'Add ' + label;
    node.classList.toggle('todo', !text(value));
  }

  /* ---------- Icons ---------- */
  $$('[data-icon]').forEach(n => { n.innerHTML = window.JS_UI.icon(n.dataset.icon); });

  /* ---------- Toast message ---------- */
  let toastTimer;
  function toast(message) {
    const t = $('.toast');
    t.textContent = message;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 6000);
  }

  /* ---------- WhatsApp ---------- */
  function whatsappUrl(message) {
    const number = text(cfg.whatsappNumber).replace(/\D/g, '');
    if (!/^[1-9]\d{7,14}$/.test(number)) return null;
    return 'https://wa.me/' + number + '?text=' + encodeURIComponent(message || text(cfg.whatsappMessage));
  }

  $$('[data-whatsapp]').forEach(link => {
    const url = whatsappUrl(link.dataset.whatsapp);
    if (url) {
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener';
    } else {
      link.addEventListener('click', e => {
        e.preventDefault();
        toast('WhatsApp chat is not available yet. Website owner: add your number in js/config.js.');
      });
    }
  });

  /* ---------- Business details from config.js ---------- */
  const bank = cfg.bank || {};
  const DETAILS = {
    whatsapp: [cfg.whatsappNumber && '+' + text(cfg.whatsappNumber).replace(/\D/g, ''), 'WhatsApp number'],
    email: [cfg.email, 'email address'],
    supportHours: [cfg.supportHours, 'reply hours'],
    instagram: [cfg.instagram, 'Instagram link'],
    bankName: [bank.bankName, 'bank name'],
    accountTitle: [bank.accountTitle, 'account title'],
    accountNumber: [bank.accountNumber, 'account number'],
    iban: [bank.iban, 'IBAN']
  };

  $$('[data-detail]').forEach(node => {
    const key = node.dataset.detail;
    const [value, label] = DETAILS[key];
    const url = key === 'email' ? 'mailto:' + text(value) : key === 'instagram' ? text(value) : '';
    if (text(value) && /^(mailto:|https:\/\/)/.test(url)) {
      const a = el('a', '', key === 'instagram' ? 'Visit our Instagram' : text(value));
      a.href = url;
      node.replaceChildren(a);
    } else {
      fill(node, value, label);
    }
  });

  $$('[data-hide-if-empty]').forEach(n => { n.hidden = !text(DETAILS[n.dataset.hideIfEmpty][0]); });

  async function copy(value, done) {
    try {
      await navigator.clipboard.writeText(value);
    } catch (err) {
      const area = el('textarea');
      area.value = value;
      area.style.cssText = 'position:fixed;opacity:0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      if (!ok) { toast('Copying did not work. Please select the text and copy it.'); return; }
    }
    toast(done);
  }

  $$('[data-copy]').forEach(btn => {
    const [value, label] = DETAILS[btn.dataset.copy];
    btn.hidden = !text(value);
    btn.addEventListener('click', () => copy(text(value), label.charAt(0).toUpperCase() + label.slice(1) + ' copied.'));
  });

  /* ---------- Package cards (packages page) ---------- */
  const list = $('#package-list');
  if (list) {
    (cfg.packages || []).forEach(p => {
      const card = el('article', 'package' + (p.featured ? ' featured' : ''));
      if (text(p.photo)) {
        const photo = el('img');
        photo.src = p.photo;
        photo.alt = text(p.photoText);
        photo.loading = 'lazy';
        card.append(photo);
      }
      const price = el('p', 'package-price');
      const duration = el('p', 'package-time');
      const priceText = el('span');
      const timeText = el('span');
      fill(priceText, p.price, 'price');
      fill(timeText, p.duration, 'call duration');
      price.append(priceText);
      duration.innerHTML = window.JS_UI.icon('clock');
      duration.append(timeText);
      const btn = el('a', 'btn ' + (p.featured ? 'btn-gold' : 'btn-line'), 'Order Now');
      btn.href = 'order.html?package=' + encodeURIComponent(p.id);
      btn.setAttribute('aria-label', 'Order now: ' + p.name);
      card.append(el('h2', '', p.name), el('p', 'package-text', p.description), duration, price, btn);
      list.append(card);
    });
  }

  /* ---------- Mobile menu ---------- */
  const menuBtn = $('.menu-btn');
  const nav = $('.nav');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('open', open);
  }
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.header')) setMenu(false); });

  const header = $('.header');
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Gentle fade-in on scroll ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const seen = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(n => seen.observe(n));
  } else {
    reveals.forEach(n => n.classList.add('in'));
  }

  Object.assign(window.JS_UI, { cfg, $, $$, el, text, fill, copy, toast, whatsappUrl });
})();
