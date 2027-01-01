/* INONDA header film: plays once by itself, silent, without any buttons, and stays on the finished view.
   Phones get a moving picture (animated WebP), never a video, so browsers cannot block it or lay play/pause signs over it.
   Larger screens paint the film on a canvas; if that is refused they use the same moving picture. No tracking. */
(function(){'use strict';
var me=document.currentScript,body=document.body,site=body.dataset.inondaSite;
var hero=document.querySelector(site==='org'?'.living-hero':site==='homes'?'.masthead':'main>.hero');
if(!hero||!me)return;
hero.querySelectorAll('video.bg-video').forEach(function(o){o.remove();}); /* the old header video must not load behind the film */
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,small=matchMedia('(max-width:760px)').matches;
var host=document.createElement('div');host.className='inonda-film';
var seen=false,moving=false,data=null,shown='',img=null,player=null,asked=0,drawn=0;
function file(n){return new URL('header-film'+n,me.src).href;}
function picture(src){var i=new Image(),k=++asked;i.alt='';i.decoding='async';i.onload=function(){if(k<drawn)return;drawn=k;if(img)img.remove();img=i;host.append(i);if(player)player.c.hidden=true;};i.src=src;}
function end(){picture(file(small?'-sm.jpg':'.jpg'));}
function roll(){if(!data||!seen)return;if(shown)URL.revokeObjectURL(shown);shown=URL.createObjectURL(data);picture(shown);}
function picturefilm(){if(moving)return;moving=true;picture(file('-start.jpg'));
 fetch(file('.webp')).then(function(r){if(!r.ok)throw 0;return r.blob();}).then(function(b){data=b;roll();}).catch(end);}
function canvasfilm(){
 var v=document.createElement('video'),c=document.createElement('canvas'),g=c.getContext('2d'),raf=0,p={c:c,stop:0,done:false};
 v.muted=true;v.defaultMuted=true;v.playsInline=true;v.preload='auto';v.disableRemotePlayback=true;c.hidden=true;c.setAttribute('aria-hidden','true');host.append(c);
 function paint(){if(moving||v.readyState<2)return;if(c.width!==v.videoWidth){c.width=v.videoWidth;c.height=v.videoHeight;}g.drawImage(v,0,0,c.width,c.height);c.hidden=false;}
 function loop(){raf=0;paint();if(!v.paused&&!v.ended)raf=requestAnimationFrame(loop);}
 function refuse(){if(!moving){v.pause();picturefilm();}}
 p.play=function(){if(moving||p.done||(p.stop&&v.currentTime>=p.stop))return;var q=v.play();if(q)q.catch(function(e){if(e.name!=='AbortError')refuse();});};
 p.pause=function(){v.pause();};
 p.go=function(a,b){p.done=false;p.stop=b;v.currentTime=a;p.play();};
 v.addEventListener('playing',function(){if(!raf)raf=requestAnimationFrame(loop);});
 v.addEventListener('timeupdate',function(){if(p.stop&&v.currentTime>=p.stop)v.pause();});
 v.addEventListener('seeked',paint);v.addEventListener('ended',function(){p.done=true;paint();});v.addEventListener('error',refuse);
 v.src=file('.mp4');return p;}
/* the service buttons show their own moment of the film */
document.addEventListener('click',function(e){var t=e.target.closest('[data-living-tab]');if(!t||calm)return;var k=t.dataset.livingTab;
 if(moving){if(k==='maintenance')end();else roll();}
 else if(k==='repairs')player.go(2.4,4.6);else player.go(k==='transformation'?0:8,0);});
var copy=hero.querySelector('.living-stage');if(copy)copy.before(host);else hero.prepend(host);
body.classList.add('has-film');
/* phones: the Ask/WhatsApp/call row steps aside while one of the header's main buttons is under it */
if(small){var under=new Set(),strip=new IntersectionObserver(function(x){x.forEach(function(e){if(e.isIntersecting)under.add(e.target);else under.delete(e.target);});body.classList.toggle('row-busy',under.size>0);},{rootMargin:-Math.max(0,innerHeight-64)+'px 0px 0px 0px'});hero.querySelectorAll('a,button').forEach(function(b){strip.observe(b);});}
if(calm){end();return;}
if(small)picturefilm();else player=canvasfilm();
new IntersectionObserver(function(x){var on=x[0].isIntersecting;if(moving){if(on&&!seen){seen=true;roll();}}else{seen=on;if(on)player.play();else player.pause();}},{threshold:.35}).observe(host);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&!moving&&seen)player.play();});
})();
