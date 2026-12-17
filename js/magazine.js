(() => {
 const main=document.querySelector('.journal');
 if(!main)return;
 const form=main.querySelector('form'), input=form.elements.q, reset=main.querySelector('button[type=button]'), status=main.querySelector('[role=status]');
 const normalize=s=>s.normalize('NFC').toLowerCase().replace(/\s+/g,'');
 function filter(){
   const articles=[...main.querySelectorAll('article')];
   const q=normalize(input.value);
   for(const el of articles) el.hidden=!normalize(el.textContent).includes(q);
   const count=articles.filter(el=>!el.hidden).length;
   status.hidden=!!count;
   status.textContent=count?'':'검색 결과가 없습니다. 다른 단어로 검색해 보세요.';
   reset.hidden=!q;
   const url=new URL(location.href);
   if(q) url.searchParams.set('q',input.value);else url.searchParams.delete('q');
   history.replaceState(null,'',url);
 }
 form.hidden=false;
 input.value=new URLSearchParams(location.search).get('q')||'';
 form.addEventListener('submit',e=>{e.preventDefault();filter()});
 input.addEventListener('input',filter);
 reset.addEventListener('click',()=>{input.value='';filter();input.focus()});
 filter();
})();