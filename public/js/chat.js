/* Khung chat tư vấn: hỏi loại đồng phục, số lượng, xin SĐT Zalo rồi gửi về /api/chat (website gửi mail cho chủ shop). */
(function () {
  'use strict';

  var root = document.querySelector('[data-chat]');
  if (!root || !window.fetch) return;

  var LOAI = JSON.parse(root.getAttribute('data-loai') || '[]');
  var SOLUONG = JSON.parse(root.getAttribute('data-soluong') || '[]');
  var ZALO = root.getAttribute('data-zalo');
  var ZALO_DISPLAY = root.getAttribute('data-zalo-display');
  var HOURS = root.getAttribute('data-hours');

  var panel = root.querySelector('[data-chat-panel]');
  var log = root.querySelector('[data-chat-log]');
  var chips = root.querySelector('[data-chat-chips]');
  var form = root.querySelector('[data-chat-form]');
  var input = root.querySelector('[data-chat-input]');
  var launcher = root.querySelector('.chat-launcher');
  var teaser = root.querySelector('[data-chat-teaser]');

  var store = {
    get: function (k) { try { return sessionStorage.getItem('dpbk-chat-' + k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem('dpbk-chat-' + k, v); } catch (e) { /* chế độ ẩn danh */ } },
  };

  // Trạng thái hội thoại
  var buoc = 'loai'; // loai → soluong → sdt → xong
  var dl = { loai: '', soluong: '', tinnhan: [] };
  var started = false;
  var busy = false;

  root.hidden = false;
  if (location.pathname.indexOf('/quan-tri') === 0) { root.hidden = true; return; }

  // ---------- Hiển thị ----------
  function scrollEnd() { log.scrollTop = log.scrollHeight; }

  function bubble(who, text, extra) {
    var p = document.createElement('div');
    p.className = 'chat-msg chat-' + who;
    var span = document.createElement('span');
    span.className = 'visually-hidden';
    span.textContent = who === 'bot' ? 'Tư vấn: ' : 'Bạn: ';
    p.appendChild(span);
    p.appendChild(document.createTextNode(text));
    if (extra) p.appendChild(extra);
    log.appendChild(p);
    scrollEnd();
    return p;
  }

  function zaloLink(label) {
    var a = document.createElement('a');
    a.className = 'btn btn-zalo chat-zalo';
    a.href = ZALO;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = label || 'Nhắn Zalo ' + ZALO_DISPLAY;
    return a;
  }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Bot "gõ" một chút rồi mới hiện tin, cho giống người trả lời
  function botSay(lines, then) {
    lines = [].concat(lines);
    var i = 0;
    (function next() {
      if (i >= lines.length) { if (then) then(); return; }
      var line = lines[i++];
      var typing = document.createElement('div');
      typing.className = 'chat-msg chat-bot chat-typing';
      typing.setAttribute('aria-hidden', 'true');
      typing.innerHTML = '<i></i><i></i><i></i>';
      log.appendChild(typing);
      scrollEnd();
      setTimeout(function () {
        typing.remove();
        if (typeof line === 'string') bubble('bot', line);
        else bubble('bot', line.text, line.extra);
        next();
      }, reduce ? 0 : Math.min(400 + (line.text || line).length * 12, 1100));
    })();
  }

  function setChips(list, onPick) {
    chips.innerHTML = '';
    list.forEach(function (label) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chat-chip';
      b.textContent = label;
      b.addEventListener('click', function () { if (!busy) onPick(label); });
      chips.appendChild(b);
    });
    chips.hidden = !list.length;
  }

  function hoiSdt() {
    buoc = 'sdt';
    setChips([], null);
    input.type = 'tel';
    input.setAttribute('inputmode', 'tel');
    input.setAttribute('autocomplete', 'tel');
    input.placeholder = 'Số điện thoại Zalo của anh/chị';
    botSay('Anh/chị cho em xin số điện thoại Zalo, nhân viên sẽ gửi mẫu kèm bảng giá để mình tham khảo ạ.', function () { input.focus(); });
  }

  function hoiSoLuong() {
    buoc = 'soluong';
    botSay('Dạ, anh/chị dự kiến may khoảng bao nhiêu áo ạ?', function () {
      setChips(SOLUONG, function (v) { bubble('user', v); dl.soluong = v; hoiSdt(); });
    });
  }

  function batDau() {
    started = true;
    var daGui = store.get('sdt');
    if (daGui) {
      buoc = 'xong';
      botSay([
        'Em đã nhận số ' + daGui + ' của anh/chị, nhân viên sẽ nhắn Zalo trong giờ làm việc (' + HOURS + ') ạ.',
        { text: 'Cần gấp anh/chị nhắn thẳng Zalo giúp em nhé. ', extra: zaloLink() },
      ]);
      return;
    }
    botSay(['Chào anh/chị, Đồng phục Bắc Kạn xin nghe ạ.', 'Anh/chị cần may loại đồng phục nào ạ?'], function () {
      setChips(LOAI, function (v) { bubble('user', v); dl.loai = v; setChips([], null); hoiSoLuong(); });
    });
  }

  // ---------- Gửi số điện thoại ----------
  function timSdt(text) {
    var m = text.replace(/[\s.\-()]/g, '').match(/(?:\+?84|0)\d{9,10}/);
    if (!m) return '';
    var d = m[0].replace(/^\+?84/, '0');
    return /^0\d{9,10}$/.test(d) ? d : '';
  }

  function tieuDeTrang() {
    if (!/^\/(mau-dong-phuc|san-pham)\/[^/]+\/[^/]+/.test(location.pathname)) return '';
    var h1 = document.querySelector('main h1, h1');
    return h1 ? h1.textContent.trim().slice(0, 150) : '';
  }

  function guiSdt(sdt) {
    busy = true;
    var dep = sdt.length === 10 ? sdt.slice(0, 4) + ' ' + sdt.slice(4, 7) + ' ' + sdt.slice(7) : sdt;
    fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        sdt: sdt,
        loai: dl.loai,
        soluong: dl.soluong,
        tinnhan: dl.tinnhan.join('\n'),
        trang: location.pathname + location.search,
        tieude: tieuDeTrang(),
        website: form.elements.website.value,
      }),
    })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, j: j }; }); })
      .then(function (res) {
        busy = false;
        if (res.j && res.j.ok) {
          buoc = 'xong';
          store.set('sdt', dep);
          input.type = 'text';
          input.removeAttribute('inputmode');
          input.placeholder = 'Nhập tin nhắn…';
          botSay([
            'Em cảm ơn anh/chị! Nhân viên sẽ nhắn Zalo số ' + dep + ' để gửi mẫu và báo giá ạ.',
            'Giờ làm việc ' + HOURS + '. Ngoài giờ, em sẽ liên hệ lại ngay đầu giờ sáng hôm sau ạ.',
          ]);
          if (window.gtag) window.gtag('event', 'generate_lead', { method: 'chat' });
        } else if (res.status === 422) {
          botSay('Số này chưa đúng ạ. Anh/chị nhập giúp em 10 số, ví dụ ' + ZALO_DISPLAY + '.', function () { input.focus(); });
        } else {
          botSay({ text: (res.j && res.j.message) || 'Em chưa gửi được ạ. Anh/chị nhắn Zalo giúp em nhé. ', extra: zaloLink() });
        }
      })
      .catch(function () {
        busy = false;
        botSay({ text: 'Mạng đang chập chờn nên em chưa nhận được ạ. Anh/chị thử lại hoặc nhắn Zalo giúp em nhé. ', extra: zaloLink() });
      });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    var text = input.value.trim();
    if (!text) { input.focus(); return; }
    input.value = '';
    bubble('user', text);

    if (buoc === 'xong') {
      botSay({ text: 'Dạ, để nhân viên trả lời nhanh nhất anh/chị nhắn tiếp qua Zalo giúp em nhé. ', extra: zaloLink() });
      return;
    }
    var sdt = timSdt(text);
    if (sdt) {
      var conLai = text.replace(/[+\d][\d\s.\-()]{8,}\d/, '').trim();
      if (conLai.length > 1) dl.tinnhan.push(conLai);
      setChips([], null);
      guiSdt(sdt);
      return;
    }
    if (buoc === 'sdt') {
      if (/\d{5,}/.test(text.replace(/[\s.\-()]/g, ''))) {
        botSay('Số này chưa đúng ạ. Anh/chị nhập giúp em 10 số, ví dụ ' + ZALO_DISPLAY + '.');
      } else {
        dl.tinnhan.push(text);
        botSay('Dạ em ghi lại rồi ạ. Anh/chị để lại số điện thoại Zalo để nhân viên tư vấn kỹ hơn nhé.');
      }
      return;
    }
    // Khách gõ tự do ở bước chọn loại / số lượng: ghi lại rồi xin SĐT luôn
    dl.tinnhan.push(text);
    if (buoc === 'loai') setChips([], null);
    hoiSdt();
  });

  // ---------- Mở, đóng ----------
  function open() {
    hideTeaser(true);
    panel.hidden = false;
    root.classList.add('is-open');
    launcher.setAttribute('aria-expanded', 'true');
    if (!started) batDau();
    // Điện thoại: không tự bật bàn phím, chỉ đưa tiêu điểm vào khung chat
    var desktop = window.matchMedia('(min-width: 641px)').matches;
    setTimeout(function () {
      var first = chips.querySelector('button');
      var target = !desktop ? root.querySelector('[data-chat-close]') : (buoc === 'sdt' || !first ? input : first);
      target.focus({ preventScroll: true });
    }, reduce ? 0 : 50);
  }
  function close() {
    panel.hidden = true;
    root.classList.remove('is-open');
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus();
  }
  function hideTeaser(remember) {
    teaser.hidden = true;
    if (remember) store.set('teaser', '1');
  }

  root.querySelectorAll('[data-chat-open]').forEach(function (b) {
    b.addEventListener('click', function () { panel.hidden ? open() : close(); });
  });
  root.querySelector('[data-chat-close]').addEventListener('click', close);
  root.querySelector('[data-chat-teaser-close]').addEventListener('click', function () { hideTeaser(true); });
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  // Lời mời nhỏ cạnh nút chat sau vài giây (máy tính, mỗi phiên một lần, chưa để SĐT)
  if (!store.get('teaser') && !store.get('sdt') && window.matchMedia('(min-width: 641px)').matches) {
    setTimeout(function () { if (panel.hidden) teaser.hidden = false; }, 6000);
  }
})();
