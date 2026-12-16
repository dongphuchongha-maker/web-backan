/* Đồng phục Bắc Kạn: menu điện thoại, form báo giá, chép nội dung sang Zalo. */
(function () {
  'use strict';

  // ---------- Menu điện thoại ----------
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('menu-chinh');
  if (toggle && menu) {
    var setOpen = function (open) {
      menu.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
    };
    toggle.addEventListener('click', function () { setOpen(!menu.classList.contains('is-open')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
    });
  }

  // ---------- Chép nội dung ----------
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function wireSent(root) {
    var pre = root.querySelector('[data-zalo-text]');
    var status = root.querySelector('[data-copy-status]');
    var say = function (ok) {
      if (!status) return;
      status.textContent = ok
        ? 'Đã chép nội dung. Mở khung chat Zalo, nhấn giữ (hoặc Ctrl+V) để dán rồi gửi.'
        : 'Trình duyệt không cho chép tự động. Bạn bôi đen đoạn nội dung ở trên để chép.';
    };
    var openBtn = root.querySelector('[data-open-zalo]');
    if (openBtn) openBtn.addEventListener('click', function () { copyText(pre.textContent).then(say); });
    var copyBtn = root.querySelector('[data-copy]');
    if (copyBtn) copyBtn.addEventListener('click', function () { copyText(pre.textContent).then(say); });
  }
  document.querySelectorAll('[data-sent-static]').forEach(wireSent);

  // ---------- Form báo giá ----------
  document.querySelectorAll('[data-quote-form]').forEach(function (form) {
    var sent = form.parentElement.querySelector('[data-quote-sent]');
    var formError = form.querySelector('[data-form-error]');
    var submit = form.querySelector('[data-submit]');
    if (sent) wireSent(sent);

    function setFieldError(name, msg) {
      var input = form.elements[name];
      var slot = form.querySelector('[data-error-for="' + name + '"]');
      if (slot) slot.textContent = msg || '';
      if (input) {
        if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', name + '-err'); }
        else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
      }
    }

    function checkLocal() {
      var errors = {};
      if (form.elements.ten.value.trim().length < 2) errors.ten = 'Nhập họ và tên để nhân viên biết cách xưng hô.';
      var d = form.elements.sdt.value.replace(/[\s.\-()]/g, '').replace(/^\+84/, '0');
      if (!/^0\d{9,10}$/.test(d)) errors.sdt = 'Số điện thoại chưa đúng. Nhập 10 số, ví dụ 0968 947 251.';
      if (!form.elements.loai.value) errors.loai = 'Chọn loại đồng phục bạn cần.';
      if (!form.elements.soluong.value) errors.soluong = 'Chọn số lượng dự kiến.';
      return errors;
    }

    function showErrors(errors) {
      ['ten', 'sdt', 'loai', 'soluong'].forEach(function (n) { setFieldError(n, errors[n]); });
      var first = Object.keys(errors)[0];
      if (first && form.elements[first]) form.elements[first].focus();
    }

    // Xóa lỗi khi người dùng sửa
    ['ten', 'sdt', 'loai', 'soluong'].forEach(function (n) {
      var el = form.elements[n];
      if (el) el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', function () {
        if (el.getAttribute('aria-invalid')) setFieldError(n, '');
      });
    });

    form.addEventListener('submit', function (e) {
      if (!window.fetch) return; // trình duyệt cũ: gửi form thường
      e.preventDefault();
      formError.hidden = true;
      var errors = checkLocal();
      if (Object.keys(errors).length) { showErrors(errors); return; }

      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      submit.disabled = true;
      var label = submit.textContent;
      submit.textContent = 'Đang gửi…';

      fetch('/api/bao-gia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      })
        .then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); })
        .then(function (res) {
          if (res.body.ok) {
            sent.querySelector('[data-zalo-text]').textContent = res.body.zaloText;
            sent.querySelector('[data-sent-code]').textContent = res.body.ma || '';
            form.hidden = true;
            sent.hidden = false;
            sent.focus();
            return;
          }
          if (res.body.errors) { showErrors(res.body.errors); return; }
          formError.textContent = res.body.message || 'Chưa gửi được yêu cầu. Hãy thử lại hoặc nhắn Zalo.';
          formError.hidden = false;
        })
        .catch(function () {
          formError.textContent = 'Mất kết nối, chưa gửi được. Kiểm tra mạng rồi bấm gửi lại, hoặc nhắn Zalo cho chúng tôi.';
          formError.hidden = false;
        })
        .then(function () { submit.disabled = false; submit.textContent = label; });
    });
  });
})();

// Trang "Mẫu đã may" trên điện thoại: cuộn hàng danh mục tới mục đang chọn.
(function () {
  var cur = document.querySelector('.mau-cats a[aria-current]');
  var row = cur && cur.closest('.mau-cats');
  if (!row || row.scrollWidth <= row.clientWidth) return;
  var c = cur.getBoundingClientRect(), r = row.getBoundingClientRect();
  row.scrollLeft += (c.left - r.left) - (r.width - c.width) / 2;
})();
