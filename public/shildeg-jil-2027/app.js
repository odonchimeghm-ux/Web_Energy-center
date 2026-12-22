(()=>{
'use strict';
const previews = [
  {image:'assets/reflection-5.webp',alt:'Миний амьдралын хүрд — дэвтрийн бодит хуудас',label:'ӨӨРИЙГӨӨ АНЗААРАХ',title:'Одоо би хаана байна вэ?',description:'Амьдралынхаа 10 чиглэлийг үнэлж, таны анхаарлыг татсан хэсгээ эргэцүүлнэ. Хамгийн бага оноотой чиглэлээс заавал эхлэх албагүй. Өөрт чухлыг сонгоорой.',example:'«Гэр бүлийнхэнтэйгээ хамт байгаа ч бодол минь ажил руугаа хөтлөгдөх үе олон юм. Би тэдэндээ анхаарлаа зориулах цаг гаргамаар байна.»',note:'Хүрдний автомат дүрслэлийг компьютерийн Adobe Acrobat Reader дээр ашиглах заавартай.'},
  {image:'assets/watercolor-atlas.webp',alt:'Алхам аппын самбарт ашиглах усан будгийн зургийн сан',label:'ХҮСЛЭЭ ДҮРСЛЭХ',title:'Миний хүсэж буй амьдрал',description:'Өөрт утгатай хүсэл, зургуудаа цуглуулж, амьдралдаа юунд илүү анхаарлаа төвлөрүүлэхийг хүсэж байгаагаа дүрслээрэй. Хүслийн жагсаалтаасаа одоо эхлэх нэг чиглэлээ сонгоно.',example:'«Хамтдаа инээж буй хүмүүсийн зургийг сонголоо. Энэ нь миний хувьд гэр бүлийнхэнтэйгээ анхааралтай өнгөрүүлэх цагийг илэрхийлнэ.»',note:'Зургийн сангийн жишээ. Тэмдэглэл нь хэрэглээг тайлбарлах зохиомол жишээ юм.'},
  {image:'assets/year-5.webp',alt:'Миний жилийн чиглэл — дэвтрийн бодит хуудас',label:'ҮЙЛДЭЛТЭЙ ХОЛБОХ',title:'Энэ долоо хоногт юу хийж болох вэ?',description:'Нэг чухал чиглэлээсээ одоогийн цаг, боломждоо багтах үйлдэл сонгоно. Хэзээ, хаана хийхээ тодруулж, долоо хоногийн дэвтэртээ тэмдэглээрэй.',example:'«Мягмар, Пүрэв гарагт оройн хоолны дараа 20 минут утсаа хол тавьж, хүүхдүүдээ сонсоно. Нямд юу анзаарснаа тэмдэглэнэ.»',note:'Дэвтрийн бодит хуудас. Тэмдэглэл нь хэрэглээг тайлбарлах зохиомол жишээ юм.'}
];
let activePreview=0;
function showPreview(index){
 activePreview=(index+previews.length)%previews.length;
 const item=previews[activePreview];
 document.querySelector('#preview-img').src=item.image;
 document.querySelector('#preview-img').alt=item.alt;
 for(const key of ['title','description','example','note','label']) document.querySelector('#preview-'+key).textContent=item[key];
 document.querySelector('#preview-count').textContent=`${activePreview+1} / ${previews.length}`;
}
document.querySelector('#prev').addEventListener('click',()=>showPreview(activePreview-1));
document.querySelector('#next').addEventListener('click',()=>showPreview(activePreview+1));
document.querySelectorAll('[data-preview]').forEach(button=>button.addEventListener('click',()=>{
 showPreview(Number(button.dataset.preview));
 document.querySelector('#preview').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}));
const imageDialog=document.querySelector('#image-dialog');
document.querySelector('#preview-open').addEventListener('click',()=>{
 const item=previews[activePreview];const image=document.querySelector('#large-image');
 image.src=item.image;image.alt=item.alt;imageDialog.showModal();
});
const orderDialog=document.querySelector('#order-dialog');
let orderText='';
function selectedDate(){return document.querySelector('[name="workshop-date"]:checked')?.value||'';}
// Эхлэх цаг нь өнгөрсөн өдрийг хааж, дараагийн нээлттэй өдрийг сонгоно (Улаанбаатарын цаг, UTC+8).
// Сонгосон өдөр хэвээр нээлттэй бол true буцаана.
function closePastDates(){
 const inputs=[...document.querySelectorAll('[name="workshop-date"]')];
 const before=selectedDate();
 for(const input of inputs){
  const [,y,m,d,time]=input.value.match(/^(\d{4})\.(\d{2})\.(\d{2}) · .+ · (\d{2}:\d{2})–/);
  if(input.disabled||Date.parse(`${y}-${m}-${d}T${time}:00+08:00`)>Date.now())continue;
  input.disabled=true;input.checked=false;
  const option=input.closest('.date-option');
  option.classList.add('past');
  option.querySelector('.date-info small').textContent='Бүртгэл хаагдсан';
 }
 if(before&&before===selectedDate())return true;
 const next=inputs.find(input=>!input.disabled);
 if(next)next.checked=true;
 else{const button=document.querySelector('[data-order="workshop"]');button.disabled=true;button.textContent='Бүртгэл хаагдсан';}
 document.querySelector('#selected-date').textContent=next?next.value+' · Улаанбаатар':'Workshop-ийн бүх өдрийн бүртгэл хаагдсан.';
 return false;
}
closePastDates();
document.querySelectorAll('[name="workshop-date"]').forEach(input=>input.addEventListener('change',()=>{
 document.querySelector('#selected-date').textContent=selectedDate()+' · Улаанбаатар';
}));
document.querySelectorAll('[data-order]').forEach(button=>button.addEventListener('click',()=>{
 const workshop=button.dataset.order==='workshop';
 // Хуудас нээлттэй байх зуур сонгосон өдрийн цаг өнгөрвөл шинэ сонголтыг эхлээд харуулна
 if(workshop&&!closePastDates())return;
 // Сайтын хуудсанд: сагсаар Byl-ээр төлнө. Дангаараа нээсэн index.html-д (сагсгүй) доорх цонх нээгдэнэ
 if(typeof onOrder==='function'&&onOrder(button.dataset.order,workshop?selectedDate():''))return;
 const title=workshop?'Vision Board 2027 Workshop':'Шилдэг жил 2027';
 const detail=workshop?selectedDate()+' · Улаанбаатарын цагаар':'Эргэн дүгнэх дэвтэр, Алхам аппын хувилбар, жилийн цахим багц';
 const price=workshop?'49,000₮':'89,000₮';
 document.querySelector('#order-title').textContent=title;
 document.querySelector('#order-subtitle').textContent=workshop?'Сонгосон нэг өдрийн 60 минутын уулзалт':'Бие даан ашиглах цахим багц';
 document.querySelector('#order-detail').textContent=detail;
 document.querySelector('#order-price').textContent=price;
 orderText=`Сайн байна уу? ${title} захиалах хүсэлтэй байна.\n${detail}\nТөлбөр: ${price}\nНэр:\nУтас:\nИмэйл:`;
 document.querySelector('#email-order').href=`mailto:Motakenergy@gmail.com?subject=${encodeURIComponent(title+' захиалга')}&body=${encodeURIComponent(orderText)}`;
 document.querySelector('#copy-status').textContent='';
 document.querySelector('.copy-fallback')?.remove();
 orderDialog.showModal();
}));
document.querySelector('#copy-order').addEventListener('click',async()=>{
 try{
  await navigator.clipboard.writeText(orderText);
  document.querySelector('#copy-status').textContent='Хууллаа. Пэйжийн чатад буулгаж илгээгээрэй.';
 }catch{
  let field=document.querySelector('.copy-fallback');
  if(!field){field=document.createElement('textarea');field.className='copy-fallback';field.readOnly=true;field.setAttribute('aria-label','Хуулах захиалгын мэдээлэл');document.querySelector('#copy-status').before(field);}
  field.value=orderText;field.focus();field.select();
  document.querySelector('#copy-status').textContent='Сонгосон текстийг хуулж аваарай.';
 }
});
// Үнэгүй дэвтэр: data-guide товч нэр, имэйл асуух цонх нээнэ. Бөглөсний дараа дэвтэр татагдана.
const guideDialog=document.querySelector('#guide-dialog');
const guideForm=document.querySelector('#guide-form');
const guideDone=document.querySelector('#guide-done');
const guideSubmit=guideForm.querySelector('[type="submit"]');
function guideError(name,text){
 const input=guideForm.elements[name];
 document.querySelector('#guide-'+name+'-error').textContent=text;
 if(text)input.setAttribute('aria-invalid','true');else input.removeAttribute('aria-invalid');
}
function checkGuide(name){
 const value=guideForm.elements[name].value.trim();
 const text=name==='name'?(value?'':'Нэрээ бичнэ үү.')
  :!value?'Имэйл хаягаа бичнэ үү.':/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)?'':'Имэйл хаягаа зөв бичнэ үү (жишээ нь name@gmail.com).';
 guideError(name,text);
 return !text;
}
document.querySelectorAll('[data-guide]').forEach(button=>button.addEventListener('click',event=>{
 event.preventDefault();
 guideForm.hidden=false;guideDone.hidden=true;
 guideError('name','');guideError('email','');
 guideDialog.showModal();
 guideForm.elements.name.focus();
}));
for(const name of ['name','email'])guideForm.elements[name].addEventListener('input',()=>{
 if(guideForm.elements[name].hasAttribute('aria-invalid'))checkGuide(name);
});
guideForm.addEventListener('submit',async event=>{
 event.preventDefault();
 if(guideSubmit.disabled)return;
 const wrong=['name','email'].filter(name=>!checkGuide(name));
 if(wrong.length){guideForm.elements[wrong[0]].focus();return;}
 guideSubmit.disabled=true;guideSubmit.textContent='Түр хүлээнэ үү…';
 const value=name=>guideForm.elements[name].value.trim();
 let refused='';
 try{
  const reply=await fetch('/api/guide-request',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:value('name'),email:value('email'),website:value('website')}),signal:AbortSignal.timeout(10000)});
  if(reply.status===400)refused=(await reply.json()).error||'';
 }catch{/* Сүлжээ, серверийн алдаанаас болж дэвтрээ авч чадахгүй байх ёсгүй */}
 guideSubmit.disabled=false;guideSubmit.textContent='Дэвтэр татах';
 if(refused==='bad_name'||refused==='bad_email'){
  const name=refused.slice(4);
  guideError(name,name==='name'?'Нэрээ зөв бичнэ үү.':'Имэйл хаягаа зөв бичнэ үү (жишээ нь name@gmail.com).');
  guideForm.elements[name].focus();return;
 }
 if(!guideDialog.open)return; // Хүлээх зуур цонхоо хаасан
 guideForm.hidden=true;guideDone.hidden=false;guideDone.focus();
 document.querySelector('#guide-link').click();
});
document.querySelectorAll('dialog').forEach(dialog=>{
 dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
});

// Доош гүйлгэхэд хэсгүүд зөөлөн гарч ирнэ. JS-гүй, эсвэл хөдөлгөөн багасгасан үед бүгд шууд харагдана.
if('IntersectionObserver' in window&&matchMedia('(prefers-reduced-motion: no-preference)').matches){
 const seen=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(!entry.isIntersecting)return;
  entry.target.classList.add('is-in');seen.unobserve(entry.target);
 }),{threshold:.08});
 document.querySelectorAll('.value-heading,.benefit-grid article,.audience-inner>*,.intro>*,.journey article,.section-heading,.feature-grid article,.preview-panel>*,.contents>*,.center,.offer,.workshop>*,.free-inner>*,.faq>*').forEach(item=>{
  if(item.getBoundingClientRect().top<innerHeight)return;
  item.style.setProperty('--order',[...item.parentElement.children].indexOf(item)%4);
  item.classList.add('reveal');seen.observe(item);
 });
}

// The embedded page is static: no login, checkout or personal data storage.
if(new URLSearchParams(location.search).get('embedded')==='1') {
 document.body.classList.add('embedded');
 let raf=0, previousHeight=0;
 const sendHeight=()=>{
  cancelAnimationFrame(raf);
  raf=requestAnimationFrame(()=>{
   const height=Math.ceil(document.documentElement.scrollHeight);
   if(height!==previousHeight){ previousHeight=height;parent.postMessage({type:'energy-2027:resize',height},location.origin); }
  });
 };
 new ResizeObserver(sendHeight).observe(document.body);
 window.addEventListener('load',sendHeight);
 window.addEventListener('resize',sendHeight);
 document.fonts.ready.then(sendHeight);
 sendHeight();
}

})();
