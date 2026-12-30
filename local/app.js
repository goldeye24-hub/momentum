(function(){
'use strict';
const pages=[...document.querySelectorAll('.page')], multi=pages.length>1;
const files={'index.html':'home','about.html':'about','services.html':'services','products.html':'products','education.html':'education','contact.html':'contact'};
let active='all';
const root=()=>pages.find(p=>!p.hidden)||pages[0];
const nav=document.querySelector('.nav'),toggle=document.querySelector('.menu-toggle');
toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기')});
function closeMenu(){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','메뉴 열기')}
function setProduct(name){const s=document.querySelector('#interest');if(!s)return; s.value=name && [...s.options].some(o=>o.value===name)?name:''}
function renderProducts(reset=false){
 const q=document.querySelector('#product-search');if(!q)return;
 if(reset){active='all';q.value=''}
 const query=q.value.trim().toLowerCase();let count=0;
 document.querySelectorAll('[data-filter]').forEach(b=>{const yes=b.dataset.filter===active;b.classList.toggle('active',yes);b.setAttribute('aria-pressed',String(yes))});
 document.querySelectorAll('[data-group]').forEach(g=>{
  const selected=active==='all'||active===g.dataset.group;let visible=0;
  const cards=[...g.querySelectorAll('.product')];if(cards.length){cards.forEach(c=>{const match=!query||c.textContent.toLowerCase().includes(query);c.hidden=!match;visible+=match?1:0})}
  else{const packages=[...g.querySelectorAll('.package')];packages.forEach(c=>{const match=!query||c.textContent.toLowerCase().includes(query);c.hidden=!match;visible+=match?1:0})}
  g.hidden=!selected||visible===0;if(selected)count+=visible;
 });
 document.querySelector('#empty-products').hidden=count>0;
}
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{active=b.dataset.filter;renderProducts()}));
document.querySelector('#product-search')?.addEventListener('input',()=>renderProducts());
function moveAnchor(anchor){if(!anchor){window.scrollTo(0,0);return}const el=[...root().querySelectorAll('[id]')].find(e=>e.id===anchor||e.dataset.anchor===anchor);if(el)requestAnimationFrame(()=>el.scrollIntoView({block:'start'}))}
function openRoute(){
 if(!multi)return;
 let raw=location.hash.slice(1)||'home';let [route,params='']=raw.split('?');let [page,anchor='']=route.split('/');if(!Object.values(files).includes(page))page='home';
 pages.forEach(p=>p.hidden=p.dataset.page!==page);
 document.querySelectorAll('[data-nav]').forEach(n=>n.classList.toggle('active',n.dataset.nav===page));closeMenu();
 const label={'home':'모멘텀마케팅','about':'센터 안내','services':'서비스','products':'전체 상품','education':'마케팅 교육','contact':'상담 신청'};document.title=label[page]+' | 모멘텀마케팅';
 if(page==='products'){renderProducts(true);if(anchor&&[...document.querySelectorAll('[data-filter]')].some(b=>b.dataset.filter===anchor)){active=anchor;renderProducts()}}
 if(page==='contact')setProduct(new URLSearchParams(params).get('product'));
 moveAnchor(anchor);
}
if(multi){
 document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;const href=a.getAttribute('href');if(!href||a.target==='_blank')return;
 if(href.startsWith('#')){e.preventDefault();const h='#'+root().dataset.page+'/'+href.slice(1);if(location.hash===h)openRoute();else location.hash=h;return}
 const m=href.match(/^([a-z]+\.html)(?:\?([^#]*))?(?:#(.*))?$/);if(!m||!files[m[1]])return;e.preventDefault();const hash='#'+files[m[1]]+(m[3]?'/'+m[3]:'')+(m[2]?'?'+m[2]:'');if(location.hash===hash)openRoute();else location.hash=hash;
 });
 window.addEventListener('hashchange',openRoute);openRoute()
}else{
 setProduct(new URLSearchParams(location.search).get('product'));if(root().dataset.page==='products'&&location.hash){const k=location.hash.slice(1).replace(/^products-/,'');if([...document.querySelectorAll('[data-filter]')].some(b=>b.dataset.filter===k)){active=k;renderProducts()}}
}
const form=document.querySelector('#contact-form');
if(form){
 form.querySelector('button[type="submit"]').disabled=false;
 const draft=document.querySelector('#contact-draft'),summary=document.querySelector('#contact-summary'),status=document.querySelector('#form-status'),copyStatus=document.querySelector('#contact-copy-status');
 form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const f=new FormData(form);const interest=form.querySelector('#interest');const msg=['[모멘텀마케팅 상담 문의]','업체명: '+f.get('business'),'연락처: '+f.get('phone'),'업종: '+f.get('industry'),'사업장 지역: '+(f.get('region')||'미입력'),'관심 상품: '+interest.selectedOptions[0].textContent,'문의 내용: '+f.get('message')].join('\n');draft.value=msg;const sep=/iPad|iPhone|iPod/.test(navigator.userAgent)?'&':'?';document.querySelector('#contact-sms').href='sms:01059247555'+sep+'body='+encodeURIComponent(msg);summary.hidden=false;status.textContent='상담 내용이 준비되었습니다. 아직 접수되지 않았습니다. 문자 앱에서 직접 발송해 주세요.';status.classList.add('show');copyStatus.textContent='';summary.scrollIntoView({block:'nearest'})});
 document.querySelector('#contact-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(draft.value);copyStatus.textContent='상담 내용을 복사했습니다.'}catch(e){draft.focus();draft.select();copyStatus.textContent='내용을 선택했습니다. 복사 단축키를 사용해 주세요.'}});
 form.addEventListener('input',e=>{if(!summary.hidden&&e.target!==draft){summary.hidden=true;status.classList.remove('show')}});
}
const dialog=document.getElementById('image-dialog');let zoomTrigger=null;
if(dialog){
 document.querySelectorAll('.phone-open').forEach(btn=>btn.addEventListener('click',()=>{const src=btn.closest('.phone-example').querySelector('img');zoomTrigger=btn;const target=document.getElementById('image-dialog-photo');target.src=src.src;document.getElementById('modal-screen').setAttribute('style',src.parentElement.getAttribute('style'));target.alt=btn.getAttribute('aria-label').replace(' 원본 보기','');document.getElementById('image-dialog-title').textContent=target.alt;dialog.showModal();document.getElementById('image-close').focus()}));
 document.getElementById('image-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{zoomTrigger?.focus()});
}
})();
