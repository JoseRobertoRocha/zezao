
  (function ($) {
  
  "use strict";

    // MENU
    $('#sidebarMenu .nav-link').on('click',function(){
      $("#sidebarMenu").collapse('hide');
    });
    
    // CUSTOM LINK
    $('.smoothscroll').click(function(){
      var el = $(this).attr('href');
      var elWrapped = $(el);
      var header_height = $('.navbar').height();
  
      scrollToDiv(elWrapped,header_height);
      return false;
  
      function scrollToDiv(element,navheight){
        var offset = element.offset();
        var offsetTop = offset.top;
        var totalScroll = offsetTop-navheight;
  
        $('body,html').animate({
        scrollTop: totalScroll
        }, 300);
      }
    });
  
  })(window.jQuery);



// Booking modal logic
(function () {
  'use strict';

  function pad2(n) { return String(n).padStart(2, '0'); }

  function generateTimeOptions(dateObj) {
    const select = document.getElementById('bookingTime');
    if (!select || !dateObj) return;
    select.innerHTML = '<option value="" disabled selected>Selecione...</option>';

    const start = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), 8, 0, 0, 0);
    const end = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), 19, 0, 0, 0);
    const now = new Date();

    for (let t = new Date(start); t < end; t.setMinutes(t.getMinutes() + 15)) {
      const hh = pad2(t.getHours());
      const mm = pad2(t.getMinutes());
      const label = `${hh}:${mm}`;
      const opt = document.createElement('option');
      opt.value = label;
      opt.textContent = label;

      if (t.toDateString() === now.toDateString() && t <= now) {
        opt.disabled = true;
        opt.textContent = `${label} (indisponível)`;
      }
      select.appendChild(opt);
    }
  }

  function updatePrice() {
    const sel = document.getElementById('service');
    const priceField = document.getElementById('servicePrice');
    if (!sel || !priceField) return;
    const opt = sel.options[sel.selectedIndex];
    const price = opt && opt.dataset.price ? Number(opt.dataset.price) : 0;
    priceField.value = 'R$ ' + price.toFixed(2).replace('.', ',');
  }

  function buildGoogleCalendarUrl({ name, phone, service, price, dateStr, timeStr, payment }) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const [hh, mm] = timeStr.split(':').map(Number);
    const startLocal = new Date(y, m - 1, d, hh, mm, 0, 0);
    const endLocal = new Date(startLocal.getTime() + 15 * 60 * 1000);

    const fmtUTC = (dt) => {
      const Y = dt.getUTCFullYear();
      const M = pad2(dt.getUTCMonth() + 1);
      const D = pad2(dt.getUTCDate());
      const H = pad2(dt.getUTCHours());
      const Min = pad2(dt.getUTCMinutes());
      const S = pad2(dt.getUTCSeconds());
      return `${Y}${M}${D}T${H}${Min}${S}Z`;
    };

    const dates = `${fmtUTC(startLocal)}/${fmtUTC(endLocal)}`;
    const title = encodeURIComponent(`${service} - ${name}`);
    const location = encodeURIComponent('R. Trajano de Andrade, Sapeaçu - Bahia, Brasil');
    const details = encodeURIComponent(
      `Cliente: ${name}\nTelefone: ${phone || '-'}\nServiço: ${service}\nValor: R$ ${Number(price).toFixed(2).replace('.', ',')}\nPagamento: ${payment}\nDuração: 15 minutos`
    );

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;
  }

  document.addEventListener('DOMContentLoaded', function () {
    const dateInput = document.getElementById('bookingDate');
    const timeSelect = document.getElementById('bookingTime');
    const serviceSelect = document.getElementById('service');

    if (serviceSelect) {
      serviceSelect.addEventListener('change', updatePrice);
      updatePrice();
    }

    if (dateInput) {
      const today = new Date();
      const minDate = `${today.getFullYear()}-${pad2(today.getMonth() + 1)}-${pad2(today.getDate())}`;
      dateInput.min = minDate;
      if (!dateInput.value) dateInput.value = minDate;
      generateTimeOptions(new Date(dateInput.value));

      dateInput.addEventListener('change', function (e) {
        const [yy, mm, dd] = e.target.value.split('-').map(Number);
        generateTimeOptions(new Date(yy, mm - 1, dd));
        if (timeSelect) timeSelect.selectedIndex = 0;
      });
    }

    // Regenerate slots when modal opens (keeps times fresh)
    const modalEl = document.getElementById('bookingModal');
    if (modalEl) {
      modalEl.addEventListener('shown.bs.modal', function(){
        if (dateInput && dateInput.value) {
          const [yy, mm, dd] = dateInput.value.split('-').map(Number);
          generateTimeOptions(new Date(yy, mm - 1, dd));
        }
      });
    }

    const form = document.getElementById('bookingForm');
    const error = document.getElementById('bookingError');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!form.checkValidity()) {
          if (error) error.classList.remove('d-none');
          return;
        }
        if (error) error.classList.add('d-none');

        const name = (document.getElementById('clientName') || {}).value?.trim();
        const phone = (document.getElementById('clientPhone') || {}).value?.trim();
        const dateStr = (document.getElementById('bookingDate') || {}).value;
        const timeStr = (document.getElementById('bookingTime') || {}).value;
        const serviceOpt = (document.getElementById('service') || {}).selectedOptions?.[0];
        const service = serviceOpt ? serviceOpt.value : '';
        const price = serviceOpt ? (serviceOpt.dataset.price || 0) : 0;
        const paymentEl = document.querySelector('input[name="payment"]:checked');
        const payment = paymentEl ? paymentEl.value : '';

        if (!name || !dateStr || !timeStr || !service || !payment) {
          if (error) error.classList.remove('d-none');
          return;
        }

        const url = buildGoogleCalendarUrl({ name, phone, service, price, dateStr, timeStr, payment });
        window.open(url, '_blank', 'noopener');

        const modalEl = document.getElementById('bookingModal');
        if (modalEl && window.bootstrap && window.bootstrap.Modal) {
          const modal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
          modal.hide();
        }
      });
    }
  });
})();


