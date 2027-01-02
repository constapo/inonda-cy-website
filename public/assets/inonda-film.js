/* INONDA header film: an endless, silent moving picture without any buttons.
   The page draws it itself, frame by frame, on a canvas. There is no video on the page, and nothing that
   autoplay blocking, battery saver or "pause animated images" settings could stop. No tracking. */
(function(){'use strict';
var me=document.currentScript,body=document.body,site=body.dataset.inondaSite;
var hero=document.querySelector(site==='org'?'.living-hero':site==='homes'?'.masthead':'main>.hero');
if(!hero||!me)return;
hero.querySelectorAll('video.bg-video').forEach(function(o){o.remove();}); /* the old header video must not load behind the film */
var small=matchMedia('(max-width:760px)').matches;
var host=document.createElement('div');host.className='inonda-film';
var first=new Image();first.alt='';first.src=file(small?'-start.jpg':'-start-wide.jpg');
var c=document.createElement('canvas'),g=c.getContext('2d');c.hidden=true;c.setAttribute('aria-hidden','true');
host.append(first,c);
function file(n){return new URL('header-film'+n,me.src).href+new URL(me.src).search;}
var copy=hero.querySelector('.living-stage');if(copy)copy.before(host);else hero.prepend(host);
body.classList.add('has-film');
/* phones: the Ask/WhatsApp/call row steps aside while one of the header's main buttons is under it */
if(small){var under=new Set(),strip=new IntersectionObserver(function(x){x.forEach(function(e){if(e.isIntersecting)under.add(e.target);else under.delete(e.target);});body.classList.toggle('row-busy',under.size>0);},{rootMargin:-Math.max(0,innerHeight-64)+'px 0px 0px 0px'});hero.querySelectorAll('a,button,h1').forEach(function(b){strip.observe(b);});}
/* file: frame count, frames per second, frame sizes, then the frames (WebP) one after another */
var frames=[],total=0,fps=16,ready={},now=0,due=0,seen=true;
function decode(i){if(ready[i]||!frames[i])return;var s=ready[i]={bmp:null};createImageBitmap(frames[i]).then(function(b){s.bmp=b;}).catch(function(){delete ready[i];});}
function tick(t){requestAnimationFrame(tick);
 if(!total||!seen||document.hidden){due=0;return;}
 for(var k=0;k<4;k++)decode((now+k)%total);
 if(t<due)return;
 var s=ready[now];if(!s||!s.bmp)return; /* wait for the network instead of skipping */
 if(c.width!==s.bmp.width){c.width=s.bmp.width;c.height=s.bmp.height;}
 g.drawImage(s.bmp,0,0);c.hidden=false;s.bmp.close();delete ready[now];
 now=(now+1)%total;due=(due&&t-due<250?due:t)+1000/fps;}
function load(){fetch(file(small?'.bin':'-wide.bin')).then(function(r){if(!r.ok)throw 0;
 var rd=r.body.getReader(),buf=new Uint8Array(0),sizes=null,n=0;
 return rd.read().then(function step(x){
  if(x.value){var m=new Uint8Array(buf.length+x.value.length);m.set(buf);m.set(x.value,buf.length);buf=m;}
  var d=new DataView(buf.buffer,buf.byteOffset,buf.byteLength),at=0;
  if(!sizes&&buf.length>=8){var q=d.getUint32(0,true);if(buf.length>=8+4*q){fps=d.getUint32(4,true);sizes=[];for(var i=0;i<q;i++)sizes.push(d.getUint32(8+4*i,true));at=8+4*q;}}
  if(sizes){while(n<sizes.length&&buf.length-at>=sizes[n]){frames.push(new Blob([buf.slice(at,at+sizes[n])],{type:'image/webp'}));at+=sizes[n++];}buf=buf.slice(at);total=sizes.length;}
  if(!x.done)return rd.read().then(step);});
 }).catch(function(){if(frames.length<(total||1)&&tries++<3){frames=[];ready={};now=0;total=0;setTimeout(load,1500*tries);}});}
var tries=0;
new IntersectionObserver(function(x){seen=x[0].isIntersecting;}).observe(host);
requestAnimationFrame(tick);load();
})();
