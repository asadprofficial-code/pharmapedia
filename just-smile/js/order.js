/* ============================================================
   JUST SMILE: ORDER FORM
   Checks the form, then sends the order in one of two ways:
     1. to the form service set as orderEndpoint in config.js, or
     2. as a ready-written WhatsApp message the customer sends.
   If neither is set up, the customer is told clearly that the
   order has NOT been sent.
   ============================================================ */
(function () {
  'use strict';

  const { cfg, $, $$, el, text, fill, copy, whatsappUrl, icon } = window.JS_UI;
  const form = $('#order-form');
  const result = $('#order-result');
  const f = form.elements;
  const packages = cfg.packages || [];
  const params = new URLSearchParams(location.search);

  /* ---------- Package choices ---------- */
  packages.forEach(p => {
    const label = el('label', 'choice');
    const input = el('input');
    input.type = 'radio';
    input.name = 'package';
    input.value = p.id;
    input.required = true;
    input.checked = params.get('package') === p.id;
    const body = el('span', 'choice-body');
    const meta = el('span', 'choice-meta');
    const time = el('span');
    const price = el('span');
    fill(time, p.duration, 'duration');
    fill(price, p.price, 'price');
    meta.append(time, price);
    body.append(el('strong', '', p.name), meta);
    label.append(input, body);
    $('#package-choices').append(label);
  });

  /* ---------- Starting values ---------- */
  function localToday() {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }
  f.callDate.min = localToday();

  const wanted = params.get('occasion');
  if (wanted === 'just-because') {
    f.occasion.value = 'Other';
    f.occasionOther.value = 'Just because';
  } else {
    const match = { birthday: 'Birthday', appreciation: 'Appreciation', surprise: 'Special Surprise' }[wanted];
    if (match) f.occasion.value = match;
  }

  /* ---------- Reading the form ---------- */
  const packageInputs = () => $$('input[name="package"]', form);
  const pickedPackage = () => {
    const on = packageInputs().find(i => i.checked);
    return on && packages.find(p => p.id === on.value);
  };

  function occasionText() {
    const other = text(f.occasionOther.value);
    return f.occasion.value === 'Other' && other ? other : f.occasion.value;
  }

  function niceDate(v) {
    if (!v) return '';
    const [y, m, d] = v.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  function niceTime(v) {
    if (!v) return '';
    const [h, m] = v.split(':').map(Number);
    return (h % 12 || 12) + ':' + String(m).padStart(2, '0') + (h < 12 ? ' am' : ' pm');
  }

  /* ---------- Live summary ---------- */
  function updateSummary() {
    $('#other-field').hidden = f.occasion.value !== 'Other';
    const p = pickedPackage();
    const rows = {
      name: text(f.recipientName.value),
      when: [niceDate(f.callDate.value), niceTime(f.callTime.value)].filter(Boolean).join(', '),
      occasion: occasionText(),
      package: p ? p.name : ''
    };
    Object.keys(rows).forEach(k => {
      const node = $('[data-sum="' + k + '"]');
      node.textContent = rows[k] || 'Not added yet';
      node.classList.toggle('empty', !rows[k]);
    });
    const price = $('[data-sum="price"]');
    if (p) fill(price, p.price, 'price');
    else { price.textContent = 'Choose a package'; price.classList.remove('todo'); }
    price.classList.toggle('empty', !p);
    $('#message-count').textContent = f.message.value.length + ' of ' + f.message.maxLength + ' characters';
  }

  /* ---------- Validation ---------- */
  const phoneOk = v => /^\+?[\d\s().-]+$/.test(v) && /^\d{8,15}$/.test(v.replace(/\D/g, ''));
  const RULES = {
    customerName: v => v ? '' : 'Please enter your name.',
    customerWhatsapp: v => !v ? 'Please enter your WhatsApp number.' : phoneOk(v) ? '' : 'Please enter a full number with country code, using digits only.',
    recipientName: v => v ? '' : 'Please enter your loved one’s name.',
    recipientPhone: v => !v ? 'Please enter the number we should call.' : phoneOk(v) ? '' : 'Please enter a full number with country code, using digits only.',
    callDate: v => !v ? 'Please choose a date for the call.' : v < localToday() ? 'Please choose today or a later date.' : '',
    callTime: v => v ? '' : 'Please choose a time for the call.',
    occasion: v => v ? '' : 'Please choose an occasion.',
    message: v => !v ? 'Please write the message you want us to share.' : v.length < 10 ? 'Please write a little more, at least 10 characters.' : '',
    package: () => pickedPackage() ? '' : 'Please choose a package.'
  };

  function controls(name) { return name === 'package' ? packageInputs() : [f[name]]; }

  function check(name) {
    const problem = RULES[name](name === 'package' ? '' : text(f[name].value));
    $('#' + name + '-error').textContent = problem;
    controls(name).forEach(c => c.setAttribute('aria-invalid', problem ? 'true' : 'false'));
    return !problem;
  }

  Object.keys(RULES).forEach(name => {
    controls(name).forEach(c => {
      c.addEventListener('blur', () => { if (name !== 'package' && text(c.value)) check(name); });
      const recheck = () => { if (c.getAttribute('aria-invalid') === 'true') check(name); };
      c.addEventListener('input', recheck);
      c.addEventListener('change', recheck);
    });
  });
  form.addEventListener('input', updateSummary);
  form.addEventListener('change', updateSummary);

  /* ---------- The order ---------- */
  function collect() {
    const p = pickedPackage();
    return {
      'Customer name': text(f.customerName.value),
      'Customer WhatsApp': text(f.customerWhatsapp.value),
      'Loved one’s name': text(f.recipientName.value),
      'Loved one’s phone': text(f.recipientPhone.value),
      'Call date': niceDate(f.callDate.value),
      'Call time': niceTime(f.callTime.value) + ' (loved one’s local time)',
      'Occasion': occasionText(),
      'Package': p.name + (text(p.price) ? ' (' + text(p.price) + ')' : ''),
      'Message': text(f.message.value)
    };
  }

  function asText(order) {
    return 'Hello Just Smile! I would like to order a surprise call.\n\n' +
      Object.keys(order).map(k => '*' + k + ':* ' + (k === 'Message' ? '\n' : '') + order[k]).join('\n') +
      '\n\nI will send my bank transfer receipt in this chat.';
  }

  /* ---------- Result messages ---------- */
  function show(kind, title, paragraphs, actions) {
    result.className = 'result ' + kind;
    const badge = el('span', 'result-icon');
    badge.innerHTML = icon(kind === 'ok' ? 'check' : kind === 'wait' ? 'whatsapp' : 'circle-alert');
    const row = el('div', 'btn-row');
    row.append(...actions);
    result.replaceChildren(badge, el('h2', '', title), ...paragraphs.map(t => el('p', '', t)), row);
    result.hidden = false;
    result.focus({ preventScroll: true });
    result.scrollIntoView({ block: 'center' });
  }

  function linkButton(label, url, style) {
    const a = el('a', 'btn ' + style, label);
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  }

  function copyButton(order) {
    const b = el('button', 'btn btn-line', 'Copy order details');
    b.type = 'button';
    b.addEventListener('click', () => copy(asText(order), 'Order details copied.'));
    return b;
  }

  async function sendToService(order) {
    const reply = await fetch(cfg.orderEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(Object.assign({}, cfg.orderEndpointFields, order))
    });
    if (!reply.ok) throw new Error('Form service replied ' + reply.status);
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = Object.keys(RULES).filter(name => !check(name));
    const note = $('#form-note');
    if (bad.length) {
      result.hidden = true;
      note.textContent = bad.length === 1 ? 'One field needs your attention.' : bad.length + ' fields need your attention.';
      controls(bad[0])[0].focus();
      return;
    }
    note.textContent = '';

    const order = collect();
    const chat = whatsappUrl(asText(order));

    if (text(cfg.orderEndpoint)) {
      const btn = $('#submit-order');
      btn.disabled = true;
      btn.textContent = 'Sending your order…';
      try {
        await sendToService(order);
        const receipt = whatsappUrl('Hello Just Smile! I have placed an order for ' + order['Loved one’s name'] + '. Here is my bank transfer receipt.');
        form.reset();
        updateSummary();
        show('ok', 'Thank you! Your order has been sent.',
          ['Next, complete your bank transfer and send us the receipt on WhatsApp.', 'After the call, we will send you the recording.'],
          receipt ? [linkButton('Send receipt on WhatsApp', receipt, 'btn-gold')] : []);
      } catch (err) {
        show('error', 'Your order was not sent.',
          ['Something went wrong while sending it. Please check your internet connection and try again. Your details are still in the form.'],
          chat ? [linkButton('Send on WhatsApp instead', chat, 'btn-gold'), copyButton(order)] : [copyButton(order)]);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Submit Order';
      }
      return;
    }

    if (chat) {
      const win = window.open(chat, '_blank');
      if (win) win.opener = null;
      show('wait', 'One last step: press Send in WhatsApp.',
        ['Your order is written and ready. We receive it only after you press Send in the WhatsApp chat.',
         'If WhatsApp did not open, use the button below.'],
        [linkButton('Open WhatsApp', chat, 'btn-gold'), copyButton(order)]);
      return;
    }

    show('error', 'Your order has not been sent.',
      ['Online ordering is not switched on yet. You can copy your order details to keep them.',
       'Website owner: add your WhatsApp number or an order service in js/config.js.'],
      [copyButton(order)]);
  });

  updateSummary();
})();
