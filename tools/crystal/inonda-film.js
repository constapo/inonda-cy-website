/* INONDA header film: plays once by itself, silent, no controls, and stays on the finished view.
   If a phone blocks autoplay (e.g. battery saver), the finished view is shown as a still picture. No tracking. */
(function(){'use strict';
var me=document.currentScript,body=document.body,site=body.dataset.inondaSite;
var hero=document.querySelector(site==='org'?'.living-hero':site==='homes'?'.masthead':'main>.hero');
if(!hero||!me)return;
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,small=matchMedia('(max-width:760px)').matches;
function file(n){return new URL(n,me.src).href;}
var host=document.createElement('div');host.className='inonda-film';
var v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.playsInline=true;v.preload='auto';v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.disablePictureInPicture=true;v.tabIndex=-1;v.hidden=true;
host.append(v);
var done=false,stop=0;
function still(){if(host.querySelector('img'))return;var i=new Image();i.alt='';i.src=file('header-film'+(small?'-sm':'')+'.jpg');v.hidden=true;host.append(i);}
function play(){var p=v.play();if(p)p.catch(function(e){if(e.name==='NotAllowedError')still();});}
v.addEventListener('playing',function(){var i=host.querySelector('img');if(i)i.remove();v.hidden=false;});
v.addEventListener('timeupdate',function(){if(stop&&v.currentTime>=stop)v.pause();});
v.addEventListener('ended',function(){done=true;});
v.addEventListener('error',still);
/* the service buttons show their own moment of the film */
document.addEventListener('click',function(e){var t=e.target.closest('[data-living-tab]');if(!t||calm)return;var k=t.dataset.livingTab;done=false;stop=k==='repairs'?4.6:0;v.currentTime=k==='repairs'?2.4:k==='transformation'?0:8;play();});
var copy=hero.querySelector('.living-stage');if(copy)copy.before(host);else hero.prepend(host);
body.classList.add('has-film');
if(calm){still();return;}
new IntersectionObserver(function(x){if(!x[0].isIntersecting)v.pause();else if(!done&&!(stop&&v.currentTime>=stop))play();},{threshold:.15}).observe(host);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&!done&&!v.hidden&&!stop)play();});
v.src=file('header-film'+(small?'-sm':'')+'.mp4');
})();
