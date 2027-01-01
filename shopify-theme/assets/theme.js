(() => {
  const theme = window.theme || { routes: {}, cartType: 'drawer' };
  const desktop = window.matchMedia('(min-width: 1000px)');

  const lockScroll = (locked) => {
    document.documentElement.style.overflow = locked ? 'hidden' : '';
  };

  const parseHTML = (html) => new DOMParser().parseFromString(html, 'text/html');

  /* ------------------------------------------------------------------------
     Header: hover dropdown + mobile sidebar
     ------------------------------------------------------------------------ */
  const initHeader = () => {
    const header = document.querySelector('[data-header]');
    if (!header) return;

    // Dropdown opens on hover and closes 250ms after the pointer leaves, like the original
    header.querySelectorAll('[data-dropdown]').forEach((item) => {
      const trigger = item.querySelector(':scope > a');
      let timer;
      const setOpen = (open) => {
        item.classList.toggle('is-open', open);
        trigger?.setAttribute('aria-expanded', String(open));
      };
      item.addEventListener('mouseenter', () => {
        clearTimeout(timer);
        setOpen(true);
      });
      item.addEventListener('mouseleave', () => {
        clearTimeout(timer);
        timer = setTimeout(() => setOpen(false), 250);
      });
      item.addEventListener('focusin', () => setOpen(true));
      item.addEventListener('focusout', (event) => {
        if (!item.contains(event.relatedTarget)) setOpen(false);
      });
    });

    const sidebar = header.querySelector('#SidebarMenu');
    const toggle = header.querySelector('[data-sidebar-open]');
    const setSidebar = (open) => {
      header.classList.toggle('sidebar-open', open);
      toggle?.setAttribute('aria-expanded', String(open));
      if (sidebar) {
        sidebar.setAttribute('aria-hidden', String(!open));
        sidebar.inert = !open;
      }
      lockScroll(open);
    };
    toggle?.addEventListener('click', () => setSidebar(true));
    header.querySelectorAll('[data-sidebar-close]').forEach((button) => {
      button.addEventListener('click', () => setSidebar(false));
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && header.classList.contains('sidebar-open')) setSidebar(false);
    });
    desktop.addEventListener('change', (event) => event.matches && setSidebar(false));
  };

  /* ------------------------------------------------------------------------
     Hero: scroll to the next section
     ------------------------------------------------------------------------ */
  const initHero = (root = document) => {
    root.querySelectorAll('[data-hero-next]').forEach((button) => {
      button.addEventListener('click', () => {
        const section = button.closest('.shopify-section');
        const next = section?.nextElementSibling;
        if (!next) return;
        const headerHeight = document.querySelector('[data-header]')?.offsetHeight || 0;
        window.scrollTo({ top: next.getBoundingClientRect().top + window.scrollY - headerHeight, behavior: 'smooth' });
      });
    });
  };

  /* ------------------------------------------------------------------------
     Cart drawer
     ------------------------------------------------------------------------ */
  const cart = {
    get root() {
      return document.querySelector('[data-cart-drawer]');
    },

    get panel() {
      return this.root?.querySelector('[data-cart-panel]');
    },

    isOpen() {
      return this.root?.classList.contains('is-open');
    },

    open() {
      if (theme.cartType !== 'drawer' || !this.root) {
        window.location.href = theme.routes.cart || '/cart';
        return;
      }
      this.root.classList.add('is-open');
      this.panel.setAttribute('aria-hidden', 'false');
      this.panel.inert = false;
      lockScroll(true);
      this.panel.querySelector('[data-cart-close]')?.focus({ preventScroll: true });
    },

    close() {
      if (!this.root) return;
      this.root.classList.remove('is-open');
      this.panel.classList.remove('note-open');
      this.panel.setAttribute('aria-hidden', 'true');
      this.panel.inert = true;
      lockScroll(false);
    },

    updateDot(count) {
      document.querySelectorAll('[data-cart-dot]').forEach((dot) => dot.classList.toggle('is-visible', count > 0));
    },

    /** Swaps the drawer markup with a freshly rendered "cart-drawer" section. */
    render(sections) {
      const html = sections?.['cart-drawer'];
      if (!html || !this.root) return;
      const fresh = parseHTML(html).querySelector('[data-cart-panel]');
      if (!fresh) return;
      const open = this.isOpen();
      this.panel.className = fresh.className;
      this.panel.innerHTML = fresh.innerHTML;
      this.panel.setAttribute('aria-hidden', String(!open));
      this.panel.inert = !open;
    },

    async refresh() {
      const response = await fetch(`${theme.routes.root}?sections=cart-drawer`);
      if (!response.ok) return;
      this.render(await response.json());
      const state = await (await fetch(`${theme.routes.cart}.js`)).json();
      this.updateDot(state.item_count);
    },

    async change(line, quantity) {
      this.panel?.classList.add('is-loading');
      try {
        const response = await fetch(`${theme.routes.cartChange}.js`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ line, quantity: Math.max(0, quantity), sections: ['cart-drawer'] }),
        });
        const state = await response.json();
        if (!response.ok) throw new Error(state.description || state.message);
        this.render(state.sections);
        this.updateDot(state.item_count);
      } catch (error) {
        console.error(error);
        await this.refresh();
      } finally {
        this.panel?.classList.remove('is-loading');
      }
    },

    async saveNote(note) {
      await fetch(`${theme.routes.cartUpdate}.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ note }),
      });
    },
  };

  const initCartDrawer = () => {
    document.addEventListener('click', (event) => {
      const toggle = event.target.closest('[data-cart-toggle]');
      if (toggle && theme.cartType === 'drawer' && cart.root) {
        event.preventDefault();
        cart.open();
        return;
      }

      if (!cart.root?.contains(event.target)) return;

      if (event.target.closest('[data-cart-close]')) {
        cart.close();
        return;
      }

      const quantityButton = event.target.closest('[data-cart-quantity]');
      if (quantityButton) {
        const line = Number(quantityButton.closest('[data-line]')?.dataset.line);
        if (line) cart.change(line, Number(quantityButton.dataset.cartQuantity));
        return;
      }

      if (event.target.closest('[data-cart-note-open]')) {
        cart.panel.classList.add('note-open');
        const note = cart.panel.querySelector('[data-cart-note]');
        note?.removeAttribute('inert');
        note?.setAttribute('aria-hidden', 'false');
        note?.querySelector('textarea')?.focus({ preventScroll: true });
        return;
      }

      if (event.target.closest('[data-cart-note-save]')) {
        const note = cart.panel.querySelector('[data-cart-note]');
        cart.saveNote(note.querySelector('[data-cart-note-input]').value);
        cart.panel.classList.remove('note-open');
        note.setAttribute('inert', '');
        note.setAttribute('aria-hidden', 'true');
      }
    });

    document.addEventListener('change', (event) => {
      const input = event.target.closest('[data-cart-quantity-input]');
      if (!input || !cart.root?.contains(input)) return;
      const line = Number(input.closest('[data-line]')?.dataset.line);
      if (line) cart.change(line, Number(input.value));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && cart.isOpen()) cart.close();
    });
  };

  /* ------------------------------------------------------------------------
     Add to cart (product form + quick add)
     ------------------------------------------------------------------------ */
  const addToCart = async (form, buttons) => {
    const error = form.querySelector('[data-form-error]');
    buttons.forEach((button) => {
      button.classList.add('is-loading');
      button.setAttribute('aria-disabled', 'true');
    });
    if (error) error.hidden = true;

    try {
      const body = new FormData(form);
      if (cart.root && theme.cartType === 'drawer') body.append('sections', 'cart-drawer');
      const response = await fetch(`${theme.routes.cartAdd}.js`, {
        method: 'POST',
        headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        body,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.description || result.message);

      if (theme.cartType !== 'drawer' || !cart.root) {
        window.location.href = theme.routes.cart;
        return;
      }
      if (result.sections) cart.render(result.sections);
      else await cart.refresh();
      cart.updateDot(1);
      cart.open();
    } catch (exception) {
      if (error) {
        error.textContent = exception.message;
        error.hidden = false;
      } else {
        console.error(exception);
      }
    } finally {
      buttons.forEach((button) => {
        button.classList.remove('is-loading');
        button.removeAttribute('aria-disabled');
      });
    }
  };

  const initAddToCart = () => {
    document.addEventListener('submit', (event) => {
      const form = event.target;
      if (!form.matches('[data-product-form], [data-quick-add]')) return;
      if (event.submitter?.closest('.shopify-payment-button')) return;
      event.preventDefault();
      const buttons = form.matches('[data-quick-add]')
        ? [...form.querySelectorAll('button[type="submit"]')]
        : [...document.querySelectorAll(`[data-add-button][form="${form.id}"], #${CSS.escape(form.id)} [data-add-button]`)];
      addToCart(form, buttons);
    });
  };

  /* ------------------------------------------------------------------------
     Quantity selectors (product page, cart page)
     ------------------------------------------------------------------------ */
  const initQuantity = () => {
    document.querySelectorAll('[data-quantity]').forEach((wrapper) => {
      const input = wrapper.querySelector('input');
      const minus = wrapper.querySelector('[data-quantity-minus]');
      const plus = wrapper.querySelector('[data-quantity-plus]');
      if (!input) return;
      const min = Number(input.min || 0);
      const sync = () => {
        if (minus) minus.disabled = Number(input.value) <= Math.max(min, input.hasAttribute('data-cart-page-input') ? 0 : 1);
      };
      const set = (value) => {
        input.value = Math.max(min, value);
        sync();
        input.dispatchEvent(new Event('change', { bubbles: true }));
      };
      minus?.addEventListener('click', () => set(Number(input.value) - 1));
      plus?.addEventListener('click', () => set(Number(input.value) + 1));
      input.addEventListener('input', sync);
      sync();
    });

    // Cart page: changing a quantity updates the cart
    document.addEventListener('change', (event) => {
      const input = event.target.closest('[data-cart-page-input]');
      if (!input) return;
      clearTimeout(input.submitTimer);
      input.submitTimer = setTimeout(() => input.form?.submit(), 400);
    });
  };

  /* ------------------------------------------------------------------------
     Product gallery + lightbox
     ------------------------------------------------------------------------ */
  const initGallery = (section) => {
    const gallery = section.querySelector('[data-gallery]');
    if (!gallery) return null;
    const carousel = gallery.querySelector('[data-gallery-carousel]');
    const items = [...gallery.querySelectorAll('[data-gallery-item]')];
    const controls = [...gallery.querySelectorAll('[data-gallery-goto]')];
    const lightbox = gallery.querySelector('[data-lightbox]');
    const lightboxImage = gallery.querySelector('[data-lightbox-image]');
    const images = items.map((item) => item.querySelector('img'));
    let active = 0;
    let zoomed = 0;

    const setActive = (index) => {
      active = index;
      controls.forEach((control) => {
        control.setAttribute('aria-current', String(Number(control.dataset.galleryGoto) === index));
      });
    };

    // Track which image is in view (horizontal carousel on mobile, vertical stack on desktop)
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(Number(entry.target.dataset.index));
        });
      },
      { threshold: 0.5 },
    );
    items.forEach((item) => observer.observe(item));

    const goTo = (index) => {
      const target = items[index];
      if (!target) return;
      if (desktop.matches) {
        const headerHeight = document.querySelector('[data-header]')?.offsetHeight || 0;
        window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - headerHeight, behavior: 'smooth' });
      } else {
        carousel.scrollTo({ left: target.offsetLeft, behavior: 'smooth' });
      }
      setActive(index);
    };

    controls.forEach((control) => {
      control.addEventListener('click', () => goTo(Number(control.dataset.galleryGoto)));
    });

    const showZoomed = (index) => {
      const count = images.length;
      zoomed = (index + count) % count;
      const image = images[zoomed];
      if (!image) return;
      lightboxImage.src = image.dataset.zoomSrc || image.currentSrc || image.src;
      lightboxImage.alt = image.alt;
    };

    const openLightbox = (index) => {
      if (!lightbox || !images[index]) return;
      showZoomed(index);
      lightbox.showModal();
      lockScroll(true);
    };

    if (lightbox) {
      gallery.querySelector('[data-gallery-zoom]')?.addEventListener('click', () => openLightbox(active));
      items.forEach((item, index) => {
        item.addEventListener('click', () => desktop.matches && openLightbox(index));
      });
      lightbox.querySelector('[data-lightbox-close]')?.addEventListener('click', () => lightbox.close());
      lightbox.querySelector('[data-lightbox-prev]')?.addEventListener('click', () => showZoomed(zoomed - 1));
      lightbox.querySelector('[data-lightbox-next]')?.addEventListener('click', () => showZoomed(zoomed + 1));
      lightbox.addEventListener('click', (event) => event.target === lightbox && lightbox.close());
      lightbox.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight') showZoomed(zoomed + 1);
        if (event.key === 'ArrowLeft') showZoomed(zoomed - 1);
      });
      lightbox.addEventListener('close', () => lockScroll(false));
    }

    return {
      goToMedia(mediaId) {
        const index = items.findIndex((item) => item.dataset.mediaId === String(mediaId));
        if (index > -1) goTo(index);
      },
    };
  };

  /* ------------------------------------------------------------------------
     Product page: variants, sticky bar
     ------------------------------------------------------------------------ */
  const initVariantPicker = (section, gallery) => {
    const picker = section.querySelector('[data-variant-picker]');
    if (!picker) return;
    const variants = JSON.parse(picker.querySelector('[data-variants-json]').textContent);
    const selects = [...picker.querySelectorAll('[data-option-index]')];
    const idInput = section.querySelector('[data-variant-id]');

    picker.addEventListener('change', async () => {
      const options = selects.map((select) => select.value);
      const variant = variants.find((candidate) => candidate.options.every((value, index) => value === options[index]));
      const buttons = section.querySelectorAll('[data-add-button]');

      if (!variant) {
        buttons.forEach((button) => {
          button.disabled = true;
        });
        return;
      }

      if (idInput) idInput.value = variant.id;
      const url = new URL(window.location.href);
      url.searchParams.set('variant', variant.id);
      window.history.replaceState({}, '', url);
      if (variant.featured_media) gallery?.goToMedia(variant.featured_media.id);

      // Re-render the section for this variant to get formatted prices and button labels
      const response = await fetch(`${window.location.pathname}?variant=${variant.id}&section_id=${section.dataset.sectionId}`);
      if (!response.ok) return;
      const fresh = parseHTML(await response.text());
      const freshPrices = fresh.querySelectorAll('[data-product-price]');
      section.querySelectorAll('[data-product-price]').forEach((price, index) => {
        if (freshPrices[index]) price.innerHTML = freshPrices[index].innerHTML;
      });
      const freshButtons = fresh.querySelectorAll('[data-add-button]');
      buttons.forEach((button, index) => {
        const freshButton = freshButtons[index];
        if (!freshButton) return;
        button.disabled = freshButton.disabled;
        button.textContent = freshButton.textContent;
      });
    });
  };

  const initStickyBar = (section) => {
    const bar = section.querySelector('[data-sticky-bar]');
    const form = section.querySelector('[data-buy-buttons]');
    if (!bar || !form) return;
    const button = bar.querySelector('button');
    const footer = document.querySelector('.shopify-section-group-footer-group, footer');
    let formPassed = false;
    let footerVisible = false;

    // Visible once the product form is above the viewport, hidden again when the footer shows up
    const update = () => {
      const visible = formPassed && !footerVisible;
      bar.classList.toggle('is-visible', visible);
      bar.setAttribute('aria-hidden', String(!visible));
      button?.setAttribute('tabindex', visible ? '0' : '-1');
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.target === form) formPassed = !entry.isIntersecting && entry.boundingClientRect.bottom < 0;
        else footerVisible = entry.isIntersecting;
      });
      update();
    });
    observer.observe(form);
    if (footer) observer.observe(footer);
  };

  const initProducts = (root = document) => {
    root.querySelectorAll('[data-product-section]').forEach((section) => {
      const gallery = initGallery(section);
      initVariantPicker(section, gallery);
      initStickyBar(section);
    });
  };

  /* ------------------------------------------------------------------------
     VIP popup
     ------------------------------------------------------------------------ */
  const initVip = (root = document) => {
    root.querySelectorAll('[data-vip]').forEach((vip) => {
      const teaser = vip.querySelector('[data-vip-teaser]');
      const dialog = vip.querySelector('[data-vip-dialog]');
      const key = `vip-dismissed-${vip.dataset.sectionId}`;
      let dismissed = false;
      try {
        dismissed = window.sessionStorage.getItem(key) === '1';
      } catch (error) {
        dismissed = false;
      }

      if (teaser && !dismissed) teaser.hidden = false;

      const open = () => {
        if (!dialog.open) dialog.showModal();
      };

      vip.querySelector('[data-vip-open]')?.addEventListener('click', open);
      vip.querySelector('[data-vip-close]')?.addEventListener('click', () => dialog.close());
      dialog?.addEventListener('click', (event) => event.target === dialog && dialog.close());
      vip.querySelector('[data-vip-dismiss]')?.addEventListener('click', () => {
        teaser.hidden = true;
        try {
          window.sessionStorage.setItem(key, '1');
        } catch (error) {
          // Storage unavailable: the teaser simply comes back on the next page
        }
      });

      // Re-open the modal after the form posted, so the success or error message is visible
      if (dialog && vip.querySelector('[data-vip-success], [data-vip-error]')) open();
    });
  };

  /* ------------------------------------------------------------------------
     Collection toolbar: sort popover + layout switch
     ------------------------------------------------------------------------ */
  const initCollection = (root = document) => {
    root.querySelectorAll('[data-collection]').forEach((collection) => {
      const sort = collection.querySelector('[data-sort]');
      if (sort) {
        const toggle = sort.querySelector('[data-sort-toggle]');
        const setOpen = (open) => {
          sort.classList.toggle('is-open', open);
          toggle.setAttribute('aria-expanded', String(open));
        };
        toggle.addEventListener('click', () => setOpen(!sort.classList.contains('is-open')));
        sort.querySelectorAll('[data-sort-close]').forEach((button) => button.addEventListener('click', () => setOpen(false)));
        document.addEventListener('mousedown', (event) => {
          if (sort.classList.contains('is-open') && !sort.contains(event.target)) setOpen(false);
        });
        document.addEventListener('keydown', (event) => event.key === 'Escape' && setOpen(false));
      }

      const grid = collection.querySelector('[data-collection-grid]');
      if (!grid) return;
      ['mobile', 'desktop'].forEach((device) => {
        const buttons = collection.querySelectorAll(`[data-layout-${device}]`);
        buttons.forEach((button) => {
          button.addEventListener('click', () => {
            grid.dataset[`${device}Layout`] = button.dataset[`layout${device[0].toUpperCase()}${device.slice(1)}`];
            buttons.forEach((other) => other.classList.toggle('is-active', other === button));
          });
        });
      });
    });
  };

  /* ------------------------------------------------------------------------
     "Pair it with" tabs + carousel arrows
     ------------------------------------------------------------------------ */
  const initPairTabs = (root = document) => {
    root.querySelectorAll('[data-pair-tabs]').forEach((section) => {
      const tabs = [...section.querySelectorAll('[data-pair-tab]')];
      const panels = [...section.querySelectorAll('[data-pair-panel]')];

      tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
          tabs.forEach((other) => other.setAttribute('aria-selected', String(other === tab)));
          panels.forEach((panel, panelIndex) => {
            panel.hidden = panelIndex !== index;
          });
          panels[index]?.querySelector('[data-pair-track]')?.scrollTo({ left: 0 });
        });
      });

      panels.forEach((panel) => {
        const track = panel.querySelector('[data-pair-track]');
        panel.querySelector('[data-pair-prev]')?.addEventListener('click', () => {
          track.scrollBy({ left: -track.clientWidth, behavior: 'smooth' });
        });
        panel.querySelector('[data-pair-next]')?.addEventListener('click', () => {
          track.scrollBy({ left: track.clientWidth, behavior: 'smooth' });
        });
      });
    });
  };

  /* ------------------------------------------------------------------------
     Misc
     ------------------------------------------------------------------------ */
  const initAutoSubmit = () => {
    document.addEventListener('change', (event) => {
      if (event.target.matches('[data-auto-submit]')) event.target.form?.submit();
    });
  };

  const init = () => {
    initHeader();
    initHero();
    initCartDrawer();
    initAddToCart();
    initQuantity();
    initProducts();
    initVip();
    initCollection();
    initPairTabs();
    initAutoSubmit();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // Theme editor: re-run section scripts when a section is reloaded
  document.addEventListener('shopify:section:load', (event) => {
    const section = event.target;
    initProducts(section);
    initVip(section);
    initCollection(section);
    initPairTabs(section);
    initHero(section);
    if (section.querySelector('[data-header]')) initHeader();
  });
})();

// Rolling pre-order date inside product descriptions ("… on or before 17th January", upper-cased by CSS).
document.querySelectorAll('[data-preorder-ordinal]').forEach(function (el) {
  var days = parseInt(el.getAttribute('data-offset-days'), 10) || 16;
  var d = new Date();
  d.setDate(d.getDate() + days);
  var n = d.getDate();
  var suffix = (n >= 11 && n <= 13) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
  el.textContent = n + suffix + ' ' + d.toLocaleDateString('en-GB', { month: 'long' });
});

// Safe sticky product info: when the column is taller than the viewport,
// let it scroll until its bottom is visible instead of pinning it at the top.
(function () {
  const info = document.querySelector('.product-info');
  if (!info) return;
  const update = () => {
    if (window.innerWidth < 1000) {
      info.style.top = '';
      return;
    }
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 84;
    const topOffset = header + 20;
    const overflow = info.offsetHeight + topOffset + 20 - window.innerHeight;
    info.style.top = overflow > 0 ? `${topOffset - overflow}px` : `${topOffset}px`;
  };
  update();
  window.addEventListener('resize', update);
  new ResizeObserver(update).observe(info);
})();
