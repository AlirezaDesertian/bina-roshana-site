/* Bina Roshana Fanavar — Vanilla UI, JSON catalog/services renderer, & inquiry prefill */
document.addEventListener('DOMContentLoaded', () => {
  const esc = (str) => String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  // 1. Mobile Navigation Toggle
  const toggle = document.querySelector('.menu-toggle');
  const links = document.querySelector('.navlinks');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
      toggle.setAttribute('aria-label', open ? 'بستن منو' : 'باز کردن منو');
    });
    links.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Scroll Reveal Observer
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.06 });

  const observeReveals = (root = document) => {
    root.querySelectorAll('.reveal').forEach((el) => obs.observe(el));
  };
  observeReveals();

  // 3. Footer Year
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  // 4. Form Prefill Helper (shared by services.html & contact.html)
  const applyFormPrefill = (formContainer, requestValue, itemLabel, isService = false) => {
    if (!formContainer) return;
    const select = formContainer.querySelector('select');
    const textarea = formContainer.querySelector('textarea');
    const banner = formContainer.querySelector('.prefill-banner');
    const bannerText = formContainer.querySelector('.prefill-text');

    if (select && requestValue) {
      const match = Array.from(select.options).find(
        (opt) => opt.value === requestValue || opt.textContent.trim() === requestValue
      );
      if (match) {
        select.value = match.value || match.textContent.trim();
      }
    }

    if (banner && bannerText && itemLabel) {
      bannerText.textContent = isService
        ? `آزمون انتخاب‌شده: ${itemLabel}`
        : `محصول انتخاب‌شده برای سفارش/استعلام: ${itemLabel}`;
      banner.classList.add('visible');
    }

    if (textarea && itemLabel) {
      const starter = isService
        ? `درخواست انجام تست: ${itemLabel}\nتعداد و نوع نمونه: \nتوضیحات تکمیلی پژوهش:`
        : `درخواست ثبت سفارش / استعلام محصول: ${itemLabel}\nفرمت یا تعداد درخواستی: \nتوضیحات تکمیلی پژوهش:`;
      if (!textarea.value.trim() || textarea.dataset.autofilled === 'true') {
        textarea.value = starter;
        textarea.dataset.autofilled = 'true';
      }
    }
  };

  // Clear prefill button
  document.querySelectorAll('.prefill-clear').forEach((btn) => {
    btn.addEventListener('click', () => {
      const container = btn.closest('.form-card');
      const banner = container?.querySelector('.prefill-banner');
      const textarea = container?.querySelector('textarea');
      banner?.classList.remove('visible');
      if (textarea && textarea.dataset.autofilled === 'true') {
        textarea.value = '';
        delete textarea.dataset.autofilled;
      }
    });
  });

  // Read URL Query Params for cross-page prefill (e.g. products -> contact.html)
  const params = new URLSearchParams(window.location.search);
  const urlRequest = params.get('request');
  const urlItem = params.get('item');
  if (urlRequest || urlItem) {
    const targetCard = document.querySelector('#inquiry .form-card, #request .form-card');
    applyFormPrefill(targetCard, urlRequest, urlItem || urlRequest, false);
  }

  // 5. Demo Form Handler
  document.querySelectorAll('form[data-demo]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const status = form.querySelector('.form-status');
      if (status) {
        status.textContent = 'درخواست شما در این نسخه ثبت محلی شد. در گام نهایی، خلاصه سفارش به همراه کد پیگیری یکتا برای ارسال به @Bina_Roshana تولید می‌شود.';
      }
      form.reset();
      const banner = form.closest('.form-card')?.querySelector('.prefill-banner');
      banner?.classList.remove('visible');
    });
  });

  // 6. Products Page Renderer (data/products.json)
  const productsApp = document.querySelector('#products-app');
  if (productsApp) {
    const statusLabelMap = {
      confirmed: 'مشخصات پایه تاییدشده',
      partial: 'مشخصات پایه + نمونه پژوهشی',
      sample: 'نمونه پژوهشی · نیازمند تایید نهایی'
    };

    const renderCellLineCard = (item) => {
      const orderUrl = `contact.html?request=${encodeURIComponent('استعلام محصول')}&item=${encodeURIComponent(`${item.code} - ${item.nameFa}`)}#inquiry`;
      const statusText = statusLabelMap[item.dataStatus] || statusLabelMap.sample;
      const statusClass = item.dataStatus === 'confirmed' ? 'confirmed' : 'sample';
      return `
        <article class="product-card reveal visible" data-product data-group="cellLines">
          <div class="product-media">
            <img src="${esc(item.image)}" alt="${esc(item.nameFa)} - ${esc(item.nameEn)}" loading="lazy">
            <span class="product-code-badge">${esc(item.code)}</span>
            <span class="product-ruo-badge">RUO · مصرف پژوهشی</span>
          </div>
          <div class="product-body">
            <div class="product-status-row">
              <span class="tag green">${esc(item.category)}</span>
              <span class="status-badge ${statusClass}">${esc(statusText)}</span>
            </div>
            <h3>${esc(item.nameFa)}</h3>
            <div class="product-title-en">${esc(item.nameEn)}</div>
            <div class="product-specs">
              <div class="spec-item"><span class="spec-label">منشأ و بافت</span><span class="spec-val">${esc(item.organism)} — ${esc(item.tissue)}</span></div>
              <div class="spec-item"><span class="spec-label">ریخت‌شناسی و گذر</span><span class="spec-val">${esc(item.morphology)} | ${esc(item.passage)}</span></div>
              <div class="spec-item"><span class="spec-label">فرمت و نگهداری</span><span class="spec-val">${esc(item.format)} · ${esc(item.storage)}</span></div>
              <div class="spec-item"><span class="spec-label">کاربردهای پژوهشی</span><span class="spec-val">${esc(item.applications)}</span></div>
            </div>
            ${item.codeNote ? `<div class="product-code-note">${esc(item.codeNote)}</div>` : ''}
            <div class="product-actions">
              <a class="btn outline sm" href="${esc(item.catalogPdf)}" download>دانلود کاتالوگ PDF</a>
              <a class="btn primary sm" href="${orderUrl}">ثبت سفارش ↗</a>
            </div>
          </div>
        </article>`;
    };

    const renderBioProductCard = (item, groupKey, badgeLabel) => {
      const orderUrl = `contact.html?request=${encodeURIComponent('استعلام محصول')}&item=${encodeURIComponent(`${item.code} - ${item.nameFa}`)}#inquiry`;
      return `
        <article class="product-card reveal visible" data-product data-group="${esc(groupKey)}">
          <div class="product-media">
            <img src="${esc(item.image)}" alt="${esc(item.nameFa)} - ${esc(item.nameEn)}" loading="lazy">
            <span class="product-code-badge">${esc(item.code)}</span>
            <span class="product-ruo-badge">RUO · مصرف پژوهشی</span>
          </div>
          <div class="product-body">
            <div class="product-status-row">
              <span class="tag green">${esc(badgeLabel)}</span>
              <span class="status-badge sample">نمونه پژوهشی · نیازمند تایید نهایی</span>
            </div>
            <h3>${esc(item.nameFa)}</h3>
            <div class="product-title-en">${esc(item.nameEn)}</div>
            <div class="product-specs">
              <div class="spec-item"><span class="spec-label">منبع سلولی</span><span class="spec-val">${esc(item.source)}</span></div>
              ${item.sizeRange ? `<div class="spec-item"><span class="spec-label">محدوده اندازه</span><span class="spec-val">${esc(item.sizeRange)}</span></div>` : ''}
              <div class="spec-item"><span class="spec-label">فرمت و نگهداری</span><span class="spec-val">${esc(item.format)}${item.storage ? ' · ' + esc(item.storage) : ''}</span></div>
              <div class="spec-item"><span class="spec-label">کاربردهای پژوهشی</span><span class="spec-val">${esc(item.applications)}</span></div>
            </div>
            <div class="product-actions">
              <a class="btn outline sm" href="${esc(item.catalogPdf)}" download>دانلود کاتالوگ PDF</a>
              <a class="btn primary sm" href="${orderUrl}">ثبت سفارش ↗</a>
            </div>
          </div>
        </article>`;
    };

    fetch('data/products.json')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load products.json');
        return res.json();
      })
      .then((data) => {
        const cellGrid = document.querySelector('#cellLinesGrid');
        const secGrid = document.querySelector('#secretomesGrid');
        const exoGrid = document.querySelector('#exosomesGrid');

        if (cellGrid) cellGrid.innerHTML = (data.cellLines || []).map(renderCellLineCard).join('');
        if (secGrid) secGrid.innerHTML = (data.secretomes || []).map((i) => renderBioProductCard(i, 'secretomes', 'سکرتوم (Secretome)')).join('');
        if (exoGrid) exoGrid.innerHTML = (data.exosomes || []).map((i) => renderBioProductCard(i, 'exosomes', 'اگزوزوم (Exosome)')).join('');

        let activeFilter = 'all';
        const searchInput = document.querySelector('#productSearch');
        const tabButtons = document.querySelectorAll('.tab-pill[data-filter]');
        const groups = document.querySelectorAll('.product-group[data-group]');
        const emptyState = document.querySelector('#productsEmpty');

        const applyProductFilters = () => {
          const query = (searchInput?.value || '').trim().toLowerCase();
          let totalVisible = 0;

          groups.forEach((groupEl) => {
            const gName = groupEl.dataset.group;
            const groupAllowed = activeFilter === 'all' || activeFilter === gName;
            let groupVisibleCount = 0;

            groupEl.querySelectorAll('[data-product]').forEach((card) => {
              const matchesSearch = !query || card.textContent.toLowerCase().includes(query);
              const show = groupAllowed && matchesSearch;
              card.hidden = !show;
              if (show) {
                groupVisibleCount++;
                totalVisible++;
              }
            });

            groupEl.hidden = !groupAllowed || groupVisibleCount === 0;
          });

          if (emptyState) {
            emptyState.style.display = totalVisible ? 'none' : 'block';
          }
        };

        tabButtons.forEach((btn) => {
          btn.addEventListener('click', () => {
            activeFilter = btn.dataset.filter || 'all';
            tabButtons.forEach((b) => b.classList.toggle('active', b === btn));
            applyProductFilters();
          });
        });

        if (searchInput) {
          searchInput.addEventListener('input', applyProductFilters);
        }

        // Respect anchor hashes like #secretomes or #exosomes
        const hash = window.location.hash.replace('#', '');
        if (hash === 'secretomes' || hash === 'exosomes' || hash === 'cell-lines') {
          const filterKey = hash === 'cell-lines' ? 'cellLines' : hash;
          const matchingBtn = document.querySelector(`.tab-pill[data-filter="${filterKey}"]`);
          if (matchingBtn) matchingBtn.click();
        }
      })
      .catch(() => {
        productsApp.innerHTML = '<div class="notice warn">بارگذاری کاتالوگ از فایل <code>data/products.json</code> ناموفق بود. لطفاً سایت را از طریق سرور محلی (مانند Live Server) یا هاست وب اجرا کنید.</div>';
      });
  }

  // 7. Services Page Renderer (data/services.json)
  const servicesGrid = document.querySelector('#servicesGrid');
  if (servicesGrid) {
    fetch('data/services.json')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load services.json');
        return res.json();
      })
      .then((data) => {
        const list = data.services || [];
        servicesGrid.innerHTML = list.map((srv) => `
          <article class="card service-card reveal visible" id="service-${esc(srv.id)}">
            <div class="service-media">
              <img src="${esc(srv.image)}" alt="${esc(srv.titleFa)} - ${esc(srv.titleEn)}" loading="lazy">
            </div>
            <div class="service-header-row">
              <span class="iconbox">${esc(srv.number)}</span>
              <div class="tags" style="margin:0"><span class="tag green" dir="ltr">${esc(srv.badge)}</span></div>
            </div>
            <h3>${esc(srv.titleFa)}</h3>
            <div class="service-en">${esc(srv.titleEn)}</div>
            <p>${esc(srv.summary)}</p>
            <div class="service-meta-box">
              <div><strong>روش و شرح علمی (RUO):</strong>${esc(srv.scientificDetails)}</div>
              <div><strong>اطلاعات لازم برای پذیرش نمونه:</strong>${esc(srv.sampleRequirements)}</div>
              <div><strong>خروجی و گزارش تحویلی:</strong>${esc(srv.deliverables)}</div>
            </div>
            <div class="service-actions">
              <button type="button" class="btn primary sm" data-request-service="${esc(srv.requestOption)}" data-service-title="${esc(srv.titleFa)}">درخواست انجام تست ↗</button>
            </div>
          </article>
        `).join('');

        servicesGrid.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-request-service]');
          if (!btn) return;
          const optionVal = btn.dataset.requestService;
          const title = btn.dataset.serviceTitle;
          const requestSection = document.querySelector('#request');
          const formCard = requestSection?.querySelector('.form-card');
          applyFormPrefill(formCard, optionVal, title, true);
          requestSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          setTimeout(() => {
            formCard?.querySelector('input')?.focus({ preventScroll: true });
          }, 450);
        });
      })
      .catch(() => {
        servicesGrid.innerHTML = '<div class="notice warn">بارگذاری فهرست خدمات از <code>data/services.json</code> ناموفق بود. لطفاً پروژه را روی سرور محلی یا وب‌سرور اجرا کنید.</div>';
      });
  }
});