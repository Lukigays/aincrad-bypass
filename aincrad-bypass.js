(function(){
var S='aincrad_bypass_keys',found=[];
var P=[
 /AINCRAD-[A-Z0-9]{2,}-[A-Z0-9]{2,}/gi,
 /AINCRAD[\s_-]*[A-Z0-9][A-Z0-9_-]{3,}/gi,
 /[A-F0-9]{8}-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{12}/gi,
 /(?:^|[^A-Za-z0-9])(KEY|TOKEN|ACCESS)[\s_-]*[:=]?\s*([A-Z0-9][A-Z0-9_-]{5,})/gi
];
function save(k){try{var c=JSON.parse(localStorage.getItem(S)||'[]');if(c.indexOf(k)<0){c.push(k);localStorage.setItem(S,JSON.stringify(c));}}catch(e){}}
function copy(k){try{navigator.clipboard.writeText(k);}catch(e){try{var t=document.createElement('textarea');t.value=k;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();}catch(e){}}}
function toast(m){var d=document.getElementById('ab_toast');if(!d){d=document.createElement('div');d.id='ab_toast';d.style.cssText='position:fixed;top:16px;right:16px;z-index:2147483647;background:#0b7a2e;color:#fff;padding:12px 18px;border-radius:10px;font:bold 14px monospace;box-shadow:0 4px 16px rgba(0,0,0,.5);max-width:340px;word-break:break-all;cursor:pointer';document.documentElement.appendChild(d);d.title='Klik salin key';d.onclick=function(){copy(window.__ab_last||m);toast('Key disalin!');};}d.textContent=m;d.style.display='block';window.__ab_last=m;}
function scan(t){if(!t||typeof t!=='string'||t.length>100000)return;for(var p=0;p<P.length;p++){P[p].lastIndex=0;var m=t.match(P[p]);if(m)for(var i=0;i<m.length;i++){var k=m[i].replace(/^[A-Z]+\s*[_-]?\s*[:=]?\s*/i,'').trim();if(k.length>=5&&found.indexOf(k)<0){found.push(k);save(k);toast('KEY: '+k);copy(k);}}}}
function scanSrc(){
 try{scan(location.href);}catch(e){}
 try{scan(document.cookie);}catch(e){}
 try{for(var i=0;i<localStorage.length;i++)scan(localStorage.getItem(localStorage.key(i)));}catch(e){}
 try{for(var j=0;j<sessionStorage.length;j++)scan(sessionStorage.getItem(sessionStorage.key(j)));}catch(e){}
 try{var sc=document.querySelectorAll('script');for(var n=0;n<sc.length;n++){if(sc[n].textContent)scan(sc[n].textContent);}}catch(e){}
 try{var gv=['__NB_RESULT_KEY__','__AINCRAD_KEY__','__KEY__','getkey_key','getkey_key_expires_at'];gv.forEach(function(v){if(window[v])scan(String(window[v]));});}catch(e){}
 try{var els=document.querySelectorAll('input,textarea');for(var q=0;q<els.length;q++)scan(els[q].value||'');}catch(e){}
 try{scan(document.body?document.body.innerText:'');}catch(e){}
}
function hook(){
 var w=window;
 if(w.fetch&&!w.__ah){w.__ah=1;var f=w.fetch;w.fetch=function(u,o){return f.apply(this,arguments).then(function(r){try{r.clone().text().then(scan);}catch(e){}return r;});};}
 if(w.XMLHttpRequest&&!w.XMLHttpRequest.prototype.__ah){w.XMLHttpRequest.prototype.__ah=1;var o=w.XMLHttpRequest.prototype.open,s=w.XMLHttpRequest.prototype.send;w.XMLHttpRequest.prototype.open=function(){return o.apply(this,arguments);};w.XMLHttpRequest.prototype.send=function(){this.addEventListener('load',function(){try{scan(this.responseText);}catch(e){}});return s.apply(this,arguments);};}
 if(w.WebSocket&&!w.__ahw){w.__ahw=1;var W=w.WebSocket;w.WebSocket=function(u,pr){var s=new W(u,pr);s.addEventListener('message',function(e){try{scan(e.data);}catch(e){}});return s;};}
}
function clickStep(){
 var b=document.querySelectorAll('button,a,input[type=submit],input[type=button]');
 for(var i=0;i<b.length;i++){var e=b[i];if(!e.getClientRects().length)continue;var t=((e.textContent||'')+' '+(e.value||'')+' '+(e.getAttribute('aria-label')||'')).toLowerCase();if(/continue|next|get\s*key|unlock|claim|start|proceed|verifikasi|lanjut|step|confirm|receive/.test(t)){e.click();toast('Step diklik, nunggu key...');return;}}
}
function fill(){
 try{JSON.parse(localStorage.getItem(S)||'[]').forEach(function(k){var el=document.querySelectorAll('input[type=text],input[type=password],textarea');for(var i=0;i<el.length;i++)if(!el[i].value||el[i].value.length<4){el[i].value=k;el[i].dispatchEvent(new Event('input',{bubbles:true}));}});}catch(e){}
}
function submitForms(){
 try{var f=document.querySelectorAll('form');for(var i=0;i<f.length;i++){var btn=f[i].querySelector('button[type=submit],input[type=submit]');if(btn){btn.click();return;}if(f[i].offsetParent!==null){f[i].submit();return;}}}catch(e){}
}
hook();
fill();scanSrc();clickStep();
var n=0;var t=setInterval(function(){scanSrc();if(found.length<1){clickStep();if(++n>6){clearInterval(t);toast('Key belum muncul. Klik bookmark lagi setelah redirect balik.');}}else{fill();submitForms();}},1500);
try{new MutationObserver(function(){scanSrc();}).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}
})();
