import {configured,connect,kst} from './db.js';
const $=s=>document.querySelector(s);
const file=location.pathname.split('/').pop()||'index.html';
const page={'index.html':'홈','company.html':'기업 소개','technology.html':'기술','business.html':'사업','news.html':'매거진','contact.html':'문의'}[file]||(file.startsWith('magazine-')?'매거진':null);
async function start(){
 if(!configured||!page)return;
 const {db,f}=await connect();
 try{
  const key='lumiel:visit:'+kst(Date.now());
  if(!sessionStorage.getItem(key)){
   const id=crypto.randomUUID();
   sessionStorage.setItem(key,id);
   f.setDoc(f.doc(db,'visits',id),{createdAt:f.serverTimestamp(),page}).catch(()=>sessionStorage.removeItem(key));
  }
 }catch{}
 if(page==='문의'){
  // Retain the draft/copy interface until public Firestore reads are available.
  try {
   await f.getDocFromServer(f.doc(db,'stories','contact-readiness'));
   inquiry(db,f);
  } catch (error) { console.warn('Online inquiries unavailable',error.code); }
 }
 if(page==='매거진'&&!isPost)await magazine(db,f);
}
function inquiry(db,f){
 const box=$('#inquiry-form'),msg=box.querySelector('textarea'),type=box.querySelector('[name=type]');
 $('.proposal-head span').textContent='온라인 접수';
 $('#draft-info').textContent='답변을 받으실 이름과 이메일을 입력해 주세요.';
 box.insertAdjacentHTML('afterbegin','<label class="field">이름<input name="person" required maxlength="60" autocomplete="name"></label><label class="field">이메일<input name="email" type="email" required maxlength="254" pattern=".+@.+[.].+" autocomplete="email"></label><label class="field full">기업·기관명 (선택)<input name="company" maxlength="100" autocomplete="organization"></label>');
 box.insertAdjacentHTML('beforeend','<label class="full" style="font-size:14px"><input style="width:auto;height:auto" type="checkbox" required> 문의 답변을 위해 이름, 이메일, 기업·기관명(선택), 문의 내용을 수집하고 이용하는 데 동의합니다. 문의 처리 목적을 달성하면 파기합니다. 동의를 거부할 수 있으며 이 경우 온라인 접수가 어렵습니다.</label>');
 type.required=msg.required=true;
 const send=$('#copy-proposal'),status=$('#contact-status');
 const btn=send.cloneNode(false);btn.removeAttribute('id');btn.hidden=false;btn.textContent='문의 접수하기';send.replaceWith(btn);
 btn.onclick=async()=>{
  const controls=[...box.querySelectorAll('input,textarea,select')];
  for(const el of controls){el.value=el.value.trim();if(!el.reportValidity())return}
  const val=n=>box.querySelector('[name='+n+']').value;
  const data={name:val('person'),email:val('email'),company:val('company'),industry:val('industry'),type:type.value,message:msg.value,consent:true,status:'신규',createdAt:f.serverTimestamp()};
  btn.disabled=true;controls.forEach(el=>el.disabled=true);status.textContent='접수 중입니다.';
  try{
   await f.addDoc(f.collection(db,'inquiries'),data);
   controls.forEach(el=>el.type==='checkbox'?el.checked=false:el.value='');
   type.dispatchEvent(new Event('change'));
   status.textContent='문의가 접수되었습니다.';
  }catch{status.textContent='접수하지 못했습니다. 잠시 후 다시 시도해 주세요.'}
  finally{btn.disabled=false;controls.forEach(el=>el.disabled=false)}
 };
}
function fill(el,d){
 const img=el.querySelector('img');img.removeAttribute('srcset');if(img.getAttribute('src')!==d.image)img.alt='';img.src=d.image;
 el.querySelector('h1,h2').textContent=d.title;el.querySelector('.deck,p').textContent=d.summary;
}
async function magazine(db,f){
 if($('.journal-list')){
  const list=$('.journal-list'),template=list.firstElementChild.cloneNode(true);
  const docs=await f.getDocs(f.collection(db,'stories'));
  for(const doc of docs.docs.sort((a,b)=>a.data().updatedAt-b.data().updatedAt)){
   const original=[...list.children].find(el=>el.querySelector('a').getAttribute('href')===doc.id+'.html');
   const el=original||template.cloneNode(true);
   if(!original){el.querySelector('a').href='news.html?story='+encodeURIComponent(doc.id);list.prepend(el)}
   fill(el,doc.data());
  }
  $('.journal input').dispatchEvent(new Event('input'));return;
 }
 const doc=await f.getDoc(f.doc(db,'stories',file.replace('.html','')));
 if(doc.exists())render(doc.data());
}
function render(d){
 const article=$('.reading article');
 fill(article,d);document.title=d.title+' | 루미엘 매거진';
 const body=article.querySelectorAll('.prose')[1],aside=body.querySelector('aside');
 body.replaceChildren();
 for(const line of d.body.split('\n').filter(s=>s.trim())){
  const el=document.createElement(line.startsWith('## ')?'h2':'p');el.textContent=line.replace(/^## /,'');body.append(el);
 }
 if(aside)body.append(aside);
}
const story=new URLSearchParams(location.search).get('story');
const isPost=configured&&file==='news.html'&&/^post-[a-z0-9-]{36}$/.test(story);
if(isPost){
 const main=$('main');main.className='wrap reading';
 main.innerHTML='<article><div class="prose"><a href="news.html" class="eyebrow">루미엘 매거진</a><h1>글을 불러오는 중입니다.</h1><p class="deck"></p></div><figure><img alt="" hidden></figure><div class="prose"></div></article>';
 (async()=>{const {db,f}=await connect();const doc=await f.getDoc(f.doc(db,'stories',story));if(!doc.exists())throw Error();render(doc.data());$('figure img').hidden=false})().catch(()=>$('h1').textContent='글을 불러올 수 없습니다.');
}
start().catch(()=>{});
