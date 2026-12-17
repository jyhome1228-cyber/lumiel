import {connect,configured,kst} from './db.js';
import originals from './originals.js';
const $=s=>document.querySelector(s), view=$('#view'),dlg=$('dialog'),detail=$('#detail'),notice=$('#notice');
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const types={business:'사업 문의',technology:'기술 협력',research:'공동 연구',ir:'IR 자료 요청',other:'기타·신규 산업 적용 제안'};
const interests={marine:'선박·해양',water:'정수기 필터·수처리',architecture:'건축자재·기능성 표면',living:'생활 소재',other:'기타'};
const states=['신규','검토 중','답변 완료','보관'];
const day=86400000,today=Date.parse(kst(Date.now())),stamp=t=>new Date(t+32400000).toISOString().slice(0,16).replace('T',' ');
let db,f,a,auth,tab=0,period=0,visits=[],questions=[],posts=[],subs=[],filter='',kind='',term='',epoch=0;
const tabs=[...document.querySelectorAll('nav button')];
const opts=(list,selected)=>list.map(v=>'<option '+(v===selected?'selected':'')+'>'+esc(v)+'</option>').join('');
const go=i=>{tab=i;filter=kind=term='';render()};
tabs.forEach((el,i)=>el.onclick=()=>go(i));
$('#close').onclick=()=>dlg.close();
function openDialog(title,html){$('#heading').textContent=title;$('#feedback').textContent='';detail.innerHTML=html;dlg.showModal()}
function show(){ $('#app').hidden=false;render() }
function demo(){
 $('#mode').textContent='관리자 미리보기';
 notice.textContent='Firebase 연결 전 예시 데이터입니다. 변경 사항은 새로고침하면 초기화됩니다. 실제 개인정보는 입력하지 마세요.';
 visits=Array.from({length:860},(_,i)=>({time:today-i%83*day,page:['홈','홈','기술','매거진','사업','문의','기업 소개'][i%7]}));
 questions=Object.keys(types).map((type,i)=>({id:String(i),type,name:'예시 담당자 '+(i+1),email:'demo@example.com',company:'예시 기관',industry:Object.keys(interests)[i],message:['해양 코팅 소재의 적용 가능성을 문의드립니다.','필터 소재와 광촉매의 결합 방식을 상담하고 싶습니다.','건축용 유리 코팅의 공동 연구를 제안합니다.','기업 소개 및 투자 검토용 IR 자료를 요청합니다.','생활 제품 적용을 검토하고 있습니다.'][i],time:Date.now()-i*day/2,status:states[Math.max(0,i-1)]}));
 show();
}
function chart(){
 const n=[7,6,6][period],now=new Date(today);
 const data=Array.from({length:n},(_,i)=>{
  const j=n-i-1,start=period===2?Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-j,1):today-(period===1?((now.getUTCDay()+6)%7+7*j):j)*day;
  const end=period===2?Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-j+1,1):start+(period===1?7:1)*day;
  const value=visits.filter(v=>v.time>=start-32400000&&v.time<end-32400000).length;
  return {value,label:period===2?new Date(start).getUTCMonth()+1+'월':new Date(start).toISOString().slice(5,10).replace('-','/'),start};
 });
 const max=Math.max(1,...data.map(d=>d.value)),pages={};
 visits.filter(v=>v.time>=data[0].start-32400000).forEach(v=>pages[v.page]=(pages[v.page]||0)+1);
 return '<div class="grid"><div class="panel"><div class="pair"><h2>방문 추이</h2><div class="tools">'+['일별','주별','월별'].map((v,i)=>'<button data-period="'+i+'" aria-pressed="'+(i===period)+'">'+v+'</button>').join('')+'</div></div><div class="chart">'+data.map(d=>'<div class="bar" style="height:'+d.value/max*85+'%"><b>'+d.value+'</b><span>'+d.label+'</span></div>').join('')+'</div></div><div class="panel"><h2>첫 방문 페이지</h2>'+ (Object.entries(pages).sort((a,b)=>b[1]-a[1]).map(([k,v])=>'<div class="pair">'+esc(k)+'<b>'+v+'</b></div><div class="meter"><div style="width:'+v/Math.max(...Object.values(pages))*100+'%"></div></div>').join('')||'방문 기록이 없습니다.')+'</div></div><p class="muted" style="margin-top:12px">한국 시간 기준 · 같은 탭은 하루 한 번 집계합니다. 주별 그래프는 월요일부터 시작합니다.</p>';
}
function rows(){
 const list=questions.filter(q=>(!filter||filter===q.status)&&(!kind||types[q.type]===kind)&&[q.name,q.company,q.email,q.message].join(' ').toLowerCase().includes(term.toLowerCase()));
 $('#rows').innerHTML=(tab===0?list.slice(0,5):list).map(q=>'<button class="entry" data-id="'+esc(q.id)+'"><span class="pill">'+esc(q.status)+'</span><span>'+esc(types[q.type])+'</span><strong>'+esc(q.company||q.name)+' · '+esc(q.message)+'</strong><small>'+stamp(q.time)+'</small></button>').join('')||'표시할 문의가 없습니다.';
 $('#rows').querySelectorAll('button').forEach(b=>b.onclick=()=>readQuestion(list.find(v=>v.id===b.dataset.id)));
}
function allPosts(){return [...posts,...originals.filter(o=>!posts.some(p=>p.id===o.id))]}
function render(){
 tabs.forEach((b,i)=>b.classList.toggle('active',tab===i));
 const articles=allPosts();
 view.innerHTML='<div class="row"><h1>'+tabs[tab].textContent+'</h1>'+(tab===3?'<button class="primary" id="add">새 글 작성</button>':'<small>'+kst(Date.now()).replaceAll('-','.')+'</small>')+'</div>';
 if(tab===0){
 const cards=[['오늘 방문',visits.filter(v=>kst(v.time)===kst(Date.now())).length,1],['신규 문의',questions.filter(q=>q.status==='신규').length,2],['누적 문의',questions.length,2],['매거진 글',articles.length,3]];
 view.insertAdjacentHTML('beforeend','<div class="cards">'+cards.map(([label,n,i])=>'<button data-go="'+i+'">'+label+'<b>'+n+'</b></button>').join('')+'</div>');
 view.querySelectorAll('[data-go]').forEach((btn,i)=>btn.onclick=()=>{go(+btn.dataset.go);if(i===1){filter='신규';render()}});
 }
 if(tab<=1){view.insertAdjacentHTML('beforeend',chart());view.querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>{period=+b.dataset.period;render()})}
 if(tab===0||tab===2){
 view.insertAdjacentHTML('beforeend','<div class="panel">'+(tab===0?'<div class="pair"><h2>최근 문의</h2><button id="more">모두 보기</button></div>':'<div class="tools" style="margin-bottom:16px"><input aria-label="문의 검색" type="search" placeholder="이름, 기관, 이메일, 내용" value="'+esc(term)+'"><select aria-label="문의 유형"><option value="">모든 유형</option>'+opts(Object.values(types),kind)+'</select><select aria-label="처리 상태"><option value="">모든 상태</option>'+opts(states,filter)+'</select></div>')+'<div id="rows"></div></div>');
 if(!tab)$('#more').onclick=()=>go(2);
 else{const [t,s]=view.querySelectorAll('select');t.onchange=()=>{kind=t.value;rows()};s.onchange=()=>{filter=s.value;rows()};$('input[type=search]').oninput=e=>{term=e.target.value;rows()}}
 rows();
 }
 if(tab===3){
 view.insertAdjacentHTML('beforeend','<div class="panel">'+articles.map(p=>'<button class="entry"><img src="'+esc(p.image)+'" alt=""><strong>'+esc(p.title)+'</strong><small>'+(p.updatedAt?stamp(p.updatedAt):'기존 글')+'</small>수정</button>').join('')+'</div>');
 view.querySelectorAll('.entry').forEach((b,i)=>b.onclick=()=>edit(articles[i]));$('#add').onclick=()=>edit({id:'post-'+crypto.randomUUID(),image:originals[0].image});
 }
}
async function save(fn){
 const btns=dlg.querySelectorAll('button');btns.forEach(b=>b.disabled=true);
 try{await fn();dlg.close();render()}catch{$('#feedback').textContent='저장하지 못했습니다. 연결과 권한을 확인해 주세요.'}finally{btns.forEach(b=>b.disabled=false)}
}
function readQuestion(q){
 openDialog(types[q.type],'<small>'+stamp(q.time)+' · '+esc(interests[q.industry]||'분야 미지정')+'</small><p>'+esc(q.company)+' '+esc(q.name)+'</p><a href="mailto:'+encodeURIComponent(q.email)+'">'+esc(q.email)+'</a><div class="message">'+esc(q.message)+'</div><label>처리 상태<select>'+opts(states,q.status)+'</select></label><div class="row"><button class="danger">영구 삭제</button><button class="primary">상태 저장</button></div>');
 detail.querySelector('.primary').onclick=()=>save(async()=>{
 const status=detail.querySelector('select').value;
 if(configured)await f.updateDoc(f.doc(db,'inquiries',q.id),{status});else q.status=status;
 });
 detail.querySelector('.danger').onclick=()=>{if(confirm('이 문의를 영구 삭제할까요? 삭제 후 복구할 수 없습니다.'))save(async()=>{if(configured)await f.deleteDoc(f.doc(db,'inquiries',q.id));else questions=questions.filter(v=>v!==q)})};
}
function edit(p){
 openDialog(p.title?'글 수정':'새 글 작성','<form><label>제목<input name="title" required maxlength="100" value="'+esc(p.title)+'"></label><label>소개글<input name="summary" required maxlength="240" value="'+esc(p.summary)+'"></label><label>대표 이미지<select name="image">'+originals.map(o=>'<option value="'+o.image+'" '+(o.image===p.image?'selected':'')+'>'+esc(o.title)+'</option>').join('')+'</select></label><img width="120" alt="" src="'+esc(p.image)+'"><label>본문 <small>소제목은 ## 뒤에 한 칸을 띄우세요.</small><textarea rows="10" name="body" required maxlength="40000">'+esc(p.body)+'</textarea></label><button class="primary">저장 및 게시</button></form>');
 detail.querySelector('select').onchange=e=>detail.querySelector('img').src=e.target.value;
 detail.querySelector('form').onsubmit=e=>{
 e.preventDefault();const data=Object.fromEntries(new FormData(e.target));
 if(Object.values(data).some(v=>!v.trim())){$('#feedback').textContent='빈 항목을 입력해 주세요.';return}
 data.updatedAt=Date.now();
 if(configured&&!confirm('홈페이지에 바로 게시할까요?'))return;
 save(async()=>{if(configured)await f.setDoc(f.doc(db,'stories',p.id),data);else posts=[{id:p.id,...data},...posts.filter(v=>v.id!==p.id)]});
 };
}
async function init(){
 if(!configured)return demo();
 ({db,f,a,auth}=await connect(true));
 const exit=()=>a.signOut(auth);
 $('#logout').onclick=exit;
 $('#login').onsubmit=async e=>{
 e.preventDefault();const form=e.target;notice.textContent='로그인 중입니다.';
 try{await a.signInWithEmailAndPassword(auth,form.elements.email.value.trim(),form.elements.password.value)}
 catch{notice.textContent='로그인하지 못했습니다. 계정과 연결 상태를 확인해 주세요.'}
 finally{form.reset()}
 };
 a.onAuthStateChanged(auth,async user=>{
 const token=++epoch;
 subs.splice(0).forEach(unsub=>unsub());questions=[];visits=[];posts=[];dlg.close();detail.replaceChildren();view.replaceChildren();
 $('#app').hidden=true;$('#logout').hidden=!user;$('#login').hidden=!!user;
 notice.textContent='';
 if(!user)return;
 try{
 const record=await f.getDocFromServer(f.doc(db,'admins',user.uid));
 if(token!==epoch)return;
 if(!record.exists())throw Error();
 go(0);show();
 for(const path of ['inquiries','visits','stories']){
 const source=f.collection(db,path);
 const query=path==='visits'?f.query(source,f.where('createdAt','>=',f.Timestamp.fromMillis(Date.UTC(new Date(today).getUTCFullYear(),new Date(today).getUTCMonth()-5,1)-32400000))):source;
 subs.push(f.onSnapshot(query,snap=>{
 if(token!==epoch)return;
 const items=snap.docs.map(d=>({...d.data(),id:d.id,time:d.data().createdAt?.toMillis()||Date.now()}));
 if(path==='visits')visits=items;
 if(path==='stories')posts=items.sort((x,y)=>y.updatedAt-x.updatedAt);
 if(path==='inquiries')questions=items.sort((x,y)=>y.time-x.time);
 if(tab===2)rows();else if(tab!==3||path==='stories')render();
 },()=>{if(token===epoch){$('#app').hidden=true;dlg.close();notice.textContent='데이터 접근이 차단되었습니다. 관리자 권한과 Firestore 규칙을 확인해 주세요.'}}));
 }
 }catch{notice.textContent='관리자 권한을 확인하지 못했습니다. 계정과 Firestore 설정을 확인해 주세요.'}
 });
}
init().catch(()=>notice.textContent='관리자 서비스를 불러오지 못했습니다. Firebase 설정과 네트워크를 확인해 주세요.');
