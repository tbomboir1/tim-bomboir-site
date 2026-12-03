(function(){
  var d=document;
  d.documentElement.classList.remove('nojs');

  // fade-in on scroll
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
    d.querySelectorAll('.fade').forEach(function(el,i){el.style.transitionDelay=(i%3)*80+'ms';io.observe(el)});
  } else {
    d.querySelectorAll('.fade').forEach(function(el){el.classList.add('in')});
  }

  // mobile sticky bar: show after hero, hide while the form is in view
  var bar=d.querySelector('.sticky'),hero=d.getElementById('top'),form=d.getElementById('get-the-plan');
  if(bar&&hero&&form&&'IntersectionObserver' in window){
    var pastHero=false,inForm=false;
    var upd=function(){bar.classList.toggle('show',pastHero&&!inForm);bar.setAttribute('aria-hidden',pastHero&&!inForm?'false':'true')};
    new IntersectionObserver(function(es){pastHero=!es[0].isIntersecting&&es[0].boundingClientRect.top<0;upd()},{threshold:0}).observe(hero);
    new IntersectionObserver(function(es){inForm=es[0].isIntersecting;upd()},{threshold:0}).observe(form);
  }

  // forms
  var PHONE='306-621-9030';
  var emailRe=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  d.querySelectorAll('form[data-form]').forEach(function(f){
    var kind=f.getAttribute('data-form');
    var btn=f.querySelector('button[type=submit]');
    var msg=f.querySelector('.form-msg');
    f.setAttribute('novalidate','');
    function setErr(input,text){
      var e=d.getElementById(input.id+'-err');
      input.setAttribute('aria-invalid',text?'true':'false');
      if(e)e.textContent=text||'';
    }
    function validate(){
      var ok=true,first=null;
      f.querySelectorAll('[data-req]').forEach(function(i){
        var v=i.value.trim(),t='';
        if(!v)t='Please fill this in.';
        else if(i.type==='email'&&!emailRe.test(v))t='Please enter a valid email address.';
        setErr(i,t);
        if(t){ok=false;if(!first)first=i}
      });
      var em=f.querySelector('input[type=email]');
      if(em&&em.value.trim()&&!em.hasAttribute('data-req')&&!emailRe.test(em.value.trim())){setErr(em,'Please enter a valid email address.');ok=false;first=first||em}
      if(first)first.focus();
      return ok;
    }
    f.addEventListener('submit',function(ev){
      ev.preventDefault();
      msg.textContent='';msg.className='form-msg';
      if(!validate())return;
      var data={};new FormData(f).forEach(function(v,k){data[k]=typeof v==='string'?v.trim():v});
      btn.disabled=true;var label=btn.textContent;btn.textContent='Sending...';
      fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
        .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
        .then(function(){
          var first=(data.name||'').split(/\s+/)[0];
          var ok=d.createElement('div');ok.className='status';ok.setAttribute('role','status');ok.tabIndex=-1;
          ok.textContent=kind==='open-book-plan'
            ?'Thanks, '+first+'. The Open Book Plan is on its way to your inbox. If it doesn’t show up in a few minutes, check your junk folder or call Tim at '+PHONE+'.'
            :'Thanks. We’ll get back to you with a market-based estimate within two business days.';
          f.replaceWith(ok);ok.focus();
        })
        .catch(function(){
          btn.disabled=false;btn.textContent=label;
          msg.className='form-msg bad';msg.setAttribute('role','alert');
          msg.textContent='Something went wrong sending that. Please try again, or call Tim at '+PHONE+'.';
        });
    });
  });
})();
