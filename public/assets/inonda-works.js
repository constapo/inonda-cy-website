/* INONDA footer film: real jobs by the company, before and after, with Greek and English captions in the picture.
   Endless, silent, drawn on a canvas like the header film: no video element, no buttons. Loads only near the footer. */
(function(){'use strict';
var me=document.currentScript,foot=document.querySelector('footer.site,footer.site-footer,body>footer');
if(!me||!foot)return;
var T={el:'Οι δουλειές μας',en:'Our work',ru:'Наши работы',uk:'Наші роботи',he:'העבודות שלנו',ro:'Lucrările noastre'};
var L=document.documentElement.lang.slice(0,2),small=matchMedia('(max-width:760px)').matches;
function file(n){return new URL('footer-works'+n,me.src).href+new URL(me.src).search;}
var host=document.createElement('section');host.className='inonda-works';host.setAttribute('data-no-i18n','');
var title=document.createElement('p');title.textContent=T[L]||T.en;host.setAttribute('aria-label',title.textContent);
var box=document.createElement('div'),first=new Image(),c=document.createElement('canvas'),g=c.getContext('2d');
first.loading='lazy';first.alt='Πριν και μετά / Before and after: INONDA LTD';first.src=file(small?'-start.jpg':'-wide-start.jpg');
c.hidden=true;c.setAttribute('aria-hidden','true');box.append(first,c);host.append(title,box);foot.prepend(host);
var frames=[],total=0,fps=12,ready={},now=0,due=0,seen=false,tries=0,begun=false;
function decode(i){if(ready[i]||!frames[i])return;var s=ready[i]={bmp:null};createImageBitmap(frames[i]).then(function(b){s.bmp=b;}).catch(function(){delete ready[i];});}
function tick(t){if(!seen)return;requestAnimationFrame(tick);
 if(!total||document.hidden){due=0;return;}
 for(var k=0;k<4;k++)decode((now+k)%total);
 if(t<due)return;
 var s=ready[now];if(!s||!s.bmp)return; /* wait for the network instead of skipping */
 if(c.width!==s.bmp.width){c.width=s.bmp.width;c.height=s.bmp.height;}
 g.drawImage(s.bmp,0,0);c.hidden=false;s.bmp.close();delete ready[now];
 now=(now+1)%total;due=(due&&t-due<250?due:t)+1000/fps;}
/* file: frame count, frames per second, frame sizes, then the frames (WebP) one after another */
function load(){fetch(file(small?'.bin':'-wide.bin')).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer();}).then(function(b){
 var d=new DataView(b),q=d.getUint32(0,true),at=8+4*q;fps=d.getUint32(4,true);
 for(var i=0;i<q;i++){var n=d.getUint32(8+4*i,true);frames.push(new Blob([new Uint8Array(b,at,n)],{type:'image/webp'}));at+=n;}
 total=q;}).catch(function(){frames=[];if(tries++<3)setTimeout(load,1500*tries);});}
new IntersectionObserver(function(x,o){if(x[0].isIntersecting&&!begun){begun=true;o.disconnect();load();}},{rootMargin:'900px'}).observe(box);
new IntersectionObserver(function(x){var s=x[x.length-1].isIntersecting;if(s&&!seen){seen=true;requestAnimationFrame(tick);}seen=s;}).observe(box);
/* phones: the Ask/WhatsApp/call row steps aside while the film is under it */
if(small)new IntersectionObserver(function(x){document.body.classList.toggle('row-busy',x[x.length-1].isIntersecting);},{rootMargin:-Math.max(0,innerHeight-70)+'px 0px 0px 0px'}).observe(box);
})();
