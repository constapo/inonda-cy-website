/* INONDA interactive header film: plays once, then visitors drag it between before and after.
   Nothing changes on the page until the film has really loaded. No tracking, no network calls beyond the film. */
(function(){'use strict';
var me=document.currentScript,body=document.body,site=body.dataset.inondaSite;
var hero=document.querySelector(site==='org'?'.living-hero':site==='homes'?'.masthead':'main>.hero');
if(!hero||!me)return;
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
var host=document.createElement('div');host.className='inonda-film';
var v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.tabIndex=-1;
var bar=document.createElement('input');bar.type='range';bar.min=0;bar.max=1000;bar.value=0;bar.id='inonda-film-bar';
host.append(v,bar);
var target=0,now=0,auto=true,live=false,seen=false,raf=0,last=0;
function note(){var c=document.querySelector('[data-future-label="1"],.living-caption');return c&&c.textContent?c.textContent.split(' · ')[0]:'INONDA';}
function loop(t){raf=0;if(!live||!seen||document.hidden){last=0;return;}
 var dt=last?Math.min(.05,(t-last)/1000):0;last=t;
 if(auto){target=Math.min(1,target+dt/Math.max(6,v.duration*.9));if(target>=1)auto=false;}
 now+=(target-now)*(1-Math.exp(-dt*9));if(Math.abs(target-now)<.0006)now=target;
 var at=now*(v.duration-.05);if(!v.seeking&&Math.abs(v.currentTime-at)>.012)v.currentTime=at;
 if(document.activeElement!==bar||auto)bar.value=Math.round(now*1000);bar.style.setProperty('--p',(now*100).toFixed(1)+'%');
 if(auto||now!==target||Math.abs(v.currentTime-at)>.03)raf=requestAnimationFrame(loop);else last=0;}
function wake(){if(!raf){last=0;raf=requestAnimationFrame(loop);}}
function to(p){auto=false;target=Math.max(0,Math.min(1,p));if(calm)now=target;wake();}
v.addEventListener('loadeddata',function(){if(live||!(v.duration>1))return;live=true;body.classList.add('has-film');bar.setAttribute('aria-label',note());if(calm){auto=false;target=now=1;}wake();});
v.addEventListener('error',function(){host.remove();body.classList.remove('has-film');});
bar.addEventListener('input',function(){to(bar.value/1000);});
/* drag anywhere on the picture; vertical scrolling on phones stays free */
var drag=null,rtl=document.documentElement.dir==='rtl';
hero.addEventListener('pointerdown',function(e){if(!live||e.button||e.target===bar||e.target.closest('a,button,input,p,h1,h2,[role=tabpanel],figure'))return;drag={x:e.clientX,p:target,id:e.pointerId,go:false};});
addEventListener('pointermove',function(e){if(!drag||e.pointerId!==drag.id)return;var d=e.clientX-drag.x;if(!drag.go&&Math.abs(d)<6)return;if(!drag.go){drag.go=true;host.classList.add('is-drag');}if(getSelection)getSelection().removeAllRanges();to(drag.p+(rtl?-d:d)/(hero.clientWidth*.5));});
function end(){drag=null;host.classList.remove('is-drag');}addEventListener('pointerup',end);addEventListener('pointercancel',end);
/* the service buttons show their own moment of the film */
document.addEventListener('click',function(e){var t=e.target.closest('[data-living-tab]');if(!t||!live)return;var k=t.dataset.livingTab;if(k==='transformation'&&!calm){target=now=0;auto=true;wake();}else to(k==='repairs'?.42:1);});
var copy=hero.querySelector('.living-stage');if(copy)copy.before(host);else hero.prepend(host);
new IntersectionObserver(function(x){seen=x[0].isIntersecting;if(seen)wake();}).observe(host);
document.addEventListener('visibilitychange',wake);
var small=matchMedia('(max-width:760px)').matches;
function load(){v.src=new URL('header-film'+(small?'-sm':'')+'.mp4',me.src).href;v.load();}
if(document.readyState==='complete')setTimeout(load,60);else addEventListener('load',function(){setTimeout(load,60);});
})();
