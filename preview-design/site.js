(() => {
  'use strict';
  const toggle = document.querySelector('.menu-toggle');
  const mobile = document.getElementById('mobile-nav');
  if (toggle && mobile) {
    toggle.hidden = false;
    mobile.hidden = true;
    const closeMenu = () => { mobile.hidden = true; toggle.setAttribute('aria-expanded', 'false'); toggle.firstChild.textContent = 'Menu '; toggle.lastElementChild.textContent = '+'; };
    toggle.addEventListener('click', () => {
      if (toggle.getAttribute('aria-expanded') === 'true') { closeMenu(); return; }
      mobile.hidden = false; toggle.setAttribute('aria-expanded', 'true'); toggle.firstChild.textContent = 'Close '; toggle.lastElementChild.textContent = '−';
    });
    mobile.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !mobile.hidden) { closeMenu(); toggle.focus(); } });
    matchMedia('(min-width:801px)').addEventListener('change', e => { if (e.matches) closeMenu(); });
  }
  // A small amount of motion to introduce the editorial composition; never hide content.
  const motionPreference = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  if (motionPreference && !motionPreference.matches && typeof IntersectionObserver !== 'undefined') {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add(entry.target.tagName === 'IMG' ? 'motion-image' : 'motion-in');
        observer.unobserve(entry.target);
      });
    }, {threshold: 0.2});
    document.querySelectorAll('.section-intro, .spread-copy, .spread-image img, .wide-photo img')
      .forEach(element => observer.observe(element));
    const mark = document.querySelector('.folio-mark');
    if (mark && typeof window !== 'undefined') {
      let frame = 0;
      const move = () => {
        frame = 0;
        mark.style.setProperty('--folio-drift', Math.min(24, window.scrollY * 0.045) + 'px');
      };
      window.addEventListener('scroll', () => { if (!frame && window.scrollY < 900) frame = requestAnimationFrame(move); }, {passive:true});
      motionPreference.addEventListener('change', e => { if (e.matches) mark.style.removeProperty('--folio-drift'); });
    }
  }
  // One open work engagement at a time. Native details preserve keyboard and no-JS behavior.
  const workRows = [...document.querySelectorAll('.work-row')];
  workRows.forEach(row => row.addEventListener('toggle', () => {
    if (row.open) workRows.forEach(other => { if (other !== row) other.open = false; });
  }));
  document.querySelectorAll('[data-deck]').forEach(deck => {
    const tabs = [...deck.querySelectorAll('[data-file]')];
    const panels = [...deck.querySelectorAll('[data-file-panel]')];
    deck.querySelector('.file-tabs').setAttribute('role','tablist');
    deck.querySelector('.file-tabs').setAttribute('aria-orientation','vertical');
    tabs.forEach(t => t.setAttribute('role','tab'));
    panels.forEach((p,i) => {p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',tabs[i].id);p.tabIndex = 0;});
    let active = -1;
    function select(index, focus=false) {
      if (index === active) { if (focus) tabs[index].focus(); return; }
      active=index;
      tabs.forEach((tab,i) => {
        tab.setAttribute('aria-selected', String(i===index)); tab.tabIndex=i===index?0:-1;
        const panel=panels[i];
        panel.hidden=i!==index;
        panel.classList.remove('is-opening');
      });
      const panel=panels[index];
      panel.classList.add('is-opening');
      if (focus) tabs[index].focus();
    }
    tabs.forEach((tab,index) => {
      tab.addEventListener('click', () => select(index));
      tab.addEventListener('keydown', e => {
        let target;
        if (['ArrowDown','ArrowRight'].includes(e.key)) target=(index+1)%tabs.length;
        else if (['ArrowUp','ArrowLeft'].includes(e.key)) target=(index-1+tabs.length)%tabs.length;
        else if (e.key==='Home') target=0;
        else if (e.key==='End') target=tabs.length-1;
        else return;
        e.preventDefault(); select(target,true);
      });
    });
    deck.classList.add('enhanced');select(0);
    deck.querySelectorAll('.file-panel a[href="#contact"]').forEach(a => a.addEventListener('click', () => {
      const interest=document.getElementById('interest');if(interest)interest.value='Consultation';
    }));
  });
  const form = document.getElementById('contact-form');
  if (form) {
    const status=form.querySelector('.form-status');
    const button=form.querySelector('button[type="submit"]');
    let busy=false;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (busy || !form.reportValidity()) return;
      busy=true;button.disabled=true;status.classList.remove('error');status.textContent='Sending your message…';
      try {
        const result=await fetch('https://formsubmit.co/ajax/admin@myriadlc.org',{
          method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
          body:JSON.stringify(Object.fromEntries(new FormData(form).entries()))
        });
        if(!result.ok)throw new Error('Submission failed');
        const data=await result.json();
        if(data.success===false||data.success==='false')throw new Error('Submission rejected');
        form.reset();status.textContent='Message sent. Thank you for reaching out.';
      } catch {
        status.classList.add('error');status.textContent='We couldn’t send your message. Please try again or email admin@myriadlc.org directly.';
      } finally {busy=false;button.disabled=false;}
    });
  }
})();
