/* 暖石板琥珀：圖示按鈕的提示、更多選單的定位。掛在 document 上，之後才加進來的元件也有效 */
(() => {
  if (window.slComponents) return;
  window.slComponents = true;

  const place = (box, anchor, prefer) => {
    const a = anchor.getBoundingClientRect(), b = box.getBoundingClientRect(), gap = 4;
    const above = a.top - b.height - gap, below = a.bottom + gap;
    let top = prefer === 'above' ? above : below;
    if (top < gap) top = below;
    if (top + b.height > innerHeight - gap) top = Math.max(gap, above);
    const left = prefer === 'above' ? a.left + a.width / 2 - b.width / 2 : a.right - b.width;
    box.style.top = `${top}px`;
    box.style.left = `${Math.max(gap, Math.min(left, innerWidth - b.width - gap))}px`;
  };

  /* 提示：文字取自按鈕裡的名稱，只有一份，不會兩邊不一致 */
  const tip = document.createElement('div');
  tip.className = 'sl-tip';
  tip.popover = 'manual';
  tip.setAttribute('aria-hidden', 'true');
  let timer, owner;
  const hide = () => { clearTimeout(timer); owner = null; if (tip.matches(':popover-open')) tip.hidePopover(); };
  const hideSoon = () => { clearTimeout(timer); timer = setTimeout(hide, 150); };
  const show = (btn) => {
    clearTimeout(timer);
    if (owner === btn) return;
    const text = btn.querySelector('.sl-icon-btn-label')?.firstChild?.textContent.trim();
    if (!text) return;
    hide();
    if (!tip.isConnected) document.body.append(tip);
    tip.textContent = text;
    tip.showPopover();
    place(tip, btn, 'above');
    owner = btn;
  };
  const buttonOf = (e) => e.target.closest?.('.sl-icon-btn');
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return;
    if (e.target === tip) return clearTimeout(timer);
    const btn = buttonOf(e);
    if (btn) show(btn);
  });
  document.addEventListener('pointerout', (e) => { if (e.target === tip || buttonOf(e)) hideSoon(); });
  document.addEventListener('focusin', (e) => { const btn = buttonOf(e); if (btn?.matches(':focus-visible')) show(btn); });
  document.addEventListener('focusout', (e) => { if (buttonOf(e)) hide(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  document.addEventListener('click', hide);

  /* 選單：開關與 Esc 由瀏覽器的 popover 處理，這裡只負責位置與選完後收起 */
  const openMenus = () => document.querySelectorAll('.sl-menu:popover-open');
  document.addEventListener('beforetoggle', (e) => {
    if (e.newState !== 'open' || !e.target.matches?.('.sl-menu')) return;
    const menu = e.target, btn = document.querySelector(`[popovertarget="${CSS.escape(menu.id)}"]`);
    if (btn) requestAnimationFrame(() => place(menu, btn, 'below'));
  }, true);
  document.addEventListener('click', (e) => { if (e.target.closest?.('.sl-menu-item')) e.target.closest('.sl-menu').hidePopover(); });
  document.addEventListener('scroll', (e) => { hide(); openMenus().forEach((m) => { if (!m.contains(e.target)) m.hidePopover(); }); }, true);
  addEventListener('resize', () => { hide(); openMenus().forEach((m) => m.hidePopover()); });
})();
