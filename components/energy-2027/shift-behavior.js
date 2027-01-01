import { WORKBOOK_ENDPOINT, PUBLIC_ANON_KEY } from './workbook-config.js';
export function initShiftPage(root, assetBase='', options={}) {
 const $=s=>root.querySelector(s), $$=s=>root.querySelectorAll(s);
 const asset=name=>assetBase+'assets/'+name;
 const controller=new AbortController();
 const on=(el,event,fn)=>el.addEventListener(event,fn,{signal:controller.signal});
 const details={"workbook": {"title": "Өөрчлөлт 2027 ажлын дэвтэр — үнэ төлбөргүй", "html": "<p>Өнгөрсөн, одоо, ирээдүй гэсэн гурван хэсэгтэй, өөрийгөө эргэцүүлж бичих 15 хуудаст интерактив PDF.</p><ul><li>2026 оноо дүгнэж, амьдралын 10 чиглэлийн хүрдээ үнэлнэ.</li><li>Мэдрэмж, хэрэгцээ, давтагдсан бодол, өөрийг тань тэтгэдэг зүйлсээ анзаарна.</li><li>2027 оны чиглэл, өдөр тутмын хэмнэл, долоо хоногийн нэг алхмаа тодруулна.</li></ul><p class=\"detail-note\">Цахимаар бөглөж хадгалах эсвэл хэвлэж ашиглана. Амьдралын хүрдний автомат будалт нь PDF-ийн JavaScript дэмждэг уншигч шаарддаг; компьютерийн Adobe Acrobat Reader дээр ашиглах заавартай.</p>"}, "vision": {"title": "Vision Board 2027 — мөрөөдлийн самбарын апп", "html": "<p>Хүслээ үг, зургаар илэрхийлж, өөрт чухал зорилго болон хэрэгжүүлэх төлөвлөгөөтэй холбоно.</p><ul><li>100 хүртэл хүслээ бичиж, аппын санал болгосон ангилал болон давхардлыг нэгтгэх саналыг хянаж засна.</li><li>Өөрт чухал 6–9 хүслээ сонгож, утгыг нь тодруулах асуултад хариулна.</li><li>Бэлэн зураг сонгох эсвэл өөрийн зургаар коллаж мөрөөдлийн самбар бүтээнэ.</li><li>2–3 зорилгоо тодруулж, жилийн чиглэл, эхний 90 хоног болон эхний сарын төлөвлөгөөтэй холбоно.</li><li>Самбар, төлөвлөгөөгөө PDF эсвэл зураг хэлбэрээр гаргаж авна.</li></ul><p class=\"detail-note\">Эрх 1 сар. Тэмдэглэл, зураг хамгаалалттай серверт нууцлалтай хадгалагдаж, апп дотор зөвхөн танд харагдана. Зарим форматаар татахад интернэт холболт шаардлагатай. Аппын санал болгосон ангилал, төлөвлөгөөг өөрийн нөхцөлд тааруулан хянаж засна.</p>"}, "goals": {"title": "Project 90 days 2027 — өдөр тутмын төлөвлөлтийн апп", "html": "<p>Vision Board аппад тодруулсан зорилгоо энд өдөр тутмын үйлдэлтэй холбоно. Хоёр аппын тэмдэглэл тусдаа хадгалагддаг тул сонгосон зорилгоо өөрөө оруулж үргэлжлүүлнэ.</p><ul><li>Өдрийн мэдрэмж, нэг жижиг зорилго, талархлаа бичнэ.</li><li>Ажлын жагсаалтаа чухал, яаралтай байдлаар эрэмбэлнэ.</li><li>Гурав хүртэл дадлаа тэмдэглэж, хийсэн өдрүүдээ хуанлиар харна.</li><li>Зорилгодоо зориулсан цаг төлөвлөж, Google эсвэл утасны календарьт сануулга нэмнэ.</li><li>Долоо хоног, сар, улирал, жилийн дүгнэлтээ бичнэ.</li><li>Орлого, зардал, хуримтлалаа бүртгэж, нөөц хуулбар авна.</li></ul><p class=\"detail-note\">Тэмдэглэл хамгаалалттай серверт нууцлалтай хадгалагдаж, апп дотор зөвхөн танд харагдана. Календарийн сануулга болон бэлтгэсэн имэйлийг та өөрөө нээж, хадгалах эсвэл илгээх үйлдлийг баталгаажуулна.</p>"}};
 let activeDetail='';
 $$('[data-detail]').forEach(b=>on(b,'click',()=>{activeDetail=b.dataset.detail;const v=details[activeDetail];$('[data-detail-order]').textContent=activeDetail==='workbook'?'Үнэгүй ажлын дэвтрээ татах':activeDetail==='vision'?'Vision Board апп авах — 39,000₮':'Багц авах — 89,000₮';$('#detail-title').textContent=v.title;$('#detail-content').innerHTML=v.html;$('#detail-dialog').showModal()}));
 const bundleOrderText="Сайн байна уу? “Өөрчлөлт 2027” цахим багц захиалах хүсэлтэй байна.\nVision Board 2027 апп + Project 90 days 2027 апп\nАжлын дэвтрийг үнэ төлбөргүй татаж авах боломжтой.\nХямдарсан үнэ: 89,000₮ (үндсэн үнэ 169,000₮)\nНэр:\nУтас:\nИмэйл:";
 let orderText=bundleOrderText;
 const openOrder=(product='bundle')=>{
  const vision=product==='vision';
  const item=vision?{sku:'vision-board-2027',title:'Vision Board 2027',price:39000}:{sku:'oorchlolt-2027',title:'Өөрчлөлт 2027 цахим багц',price:89000,originalPrice:169000};
  orderText=vision?'Сайн байна уу? Vision Board 2027 аппыг дангаар нь захиалах хүсэлтэй байна.\nҮнэ: 39,000₮\nНэр:\nУтас:\nИмэйл:':bundleOrderText;
  if(typeof options.onCheckout==='function'){options.onCheckout(item);return;}
  $('#order-title').textContent=item.title;
  $('#order-description').textContent=vision?'Мөрөөдлийн самбар бүтээх Vision Board 2027 апп. Дангаар нь авах үнэ: 39,000₮.':'Vision Board 2027 апп + Project 90 days 2027 апп. Ажлын дэвтрийг үнэ төлбөргүй татаж авах боломжтой.';
  $('.order-price del').hidden=vision;
  $('.order-price strong').textContent=vision?'39,000₮':'89,000₮';
  $('.email-order').href='mailto:Motakenergy@gmail.com?subject='+encodeURIComponent(item.title+' захиалга')+'&body='+encodeURIComponent(orderText);
  $('#copy-status').textContent='';$('.copy-fallback')?.remove();$('#order-dialog').showModal();
 };
 $$('[data-order]').forEach(b=>on(b,'click',()=>openOrder()));
 $$('[data-vision-order]').forEach(b=>on(b,'click',()=>openOrder('vision')));
 on($('[data-detail-order]'),'click',()=>{$('#detail-dialog').close();if(activeDetail==='workbook')openDownload();else openOrder(activeDetail==='vision'?'vision':'bundle')});
 on($('[data-copy]'),'click',async()=>{
  try{await navigator.clipboard.writeText(orderText);$('#copy-status').textContent='Хууллаа. Пэйжийн чатад буулгаж илгээгээрэй.'}
  catch{let field=$('.copy-fallback');if(!field){field=document.createElement('textarea');field.className='copy-fallback';field.readOnly=true;field.setAttribute('aria-label','Хуулах захиалгын мэдээлэл');$('#copy-status').before(field)}field.value=orderText;field.focus();field.select();$('#copy-status').textContent='Энэ текстийг хуулж аваад пэйжийн чатад илгээгээрэй.'}
 });

 const freeDialog=$('#download-dialog');
 const form=$('#workbook-form');
 let requestId=null, busy=false;
 const resetId=()=>{requestId=crypto.randomUUID()};
 const openDownload=()=>{
  if(!requestId)resetId();
  $('#guide-error').hidden=true;
  freeDialog.showModal();
 };
 $$('[data-free]').forEach(button=>on(button,'click',openDownload));
 on($('#guide-done'),'click',()=>freeDialog.close());
 on(freeDialog,'close',()=>{
  if(!busy && !$('#guide-success').hidden){form.reset();form.hidden=false;$('#guide-success').hidden=true;requestId=null;}
 });
 on(form,'submit',async event=>{
  event.preventDefault();if(busy || !form.reportValidity())return;
  const fd=new FormData(form);const error=$('#guide-error');const submit=$('#guide-submit');
  let phone=String(fd.get('phone')||'').trim().replace(/[\s-]/g,'');
  if(phone.startsWith('+976'))phone=phone.slice(4);else if(/^976\d{8}$/.test(phone))phone=phone.slice(3);
  const name=String(fd.get('name')||'').trim();
  if(name.length<2){error.textContent='Нэрээ 2-оос доошгүй тэмдэгтээр оруулна уу.';error.hidden=false;$('#guide-name').focus();return}
  if(!/^\d{8}$/.test(phone)){error.textContent='Утасны 8 оронтой дугаараа оруулна уу.';error.hidden=false;$('#guide-phone').focus();return}
  busy=true;submit.disabled=true;submit.textContent='Хадгалж байна…';error.hidden=true;form.setAttribute('aria-busy','true');
  let timedOut=false;const abort=new AbortController();
  const timeout=setTimeout(()=>{timedOut=true;abort.abort()},20000);
  try{
   const response=await fetch(WORKBOOK_ENDPOINT,{method:'POST',signal:abort.signal,headers:{'Content-Type':'application/json','apikey':PUBLIC_ANON_KEY,'Authorization':'Bearer '+PUBLIC_ANON_KEY},body:JSON.stringify({name,phone,email:String(fd.get('email')||'').trim(),consent:fd.get('consent')==='on',website:String(fd.get('website')||''),request_id:requestId})});
   const result=await response.json().catch(()=>null);
   if(!response.ok || result?.ok!==true)throw new Error(result?.error || 'Мэдээллийг хадгалж чадсангүй. Дахин оролдоно уу.');
   // Only a successful server save unlocks the visible direct download link.
   const link=$('#guide-download');link.href=assetBase+'downloads/Oorchlolt_2027_Workbook.pdf?v=e6edfa2543db';
   form.hidden=true;$('#guide-success').hidden=false;
   $('#guide-success').querySelector('.success-message').textContent=freeDialog.open?'Мэдээлэл хадгалагдлаа. Дэвтрийн таталт эхэлж байна.':'Мэдээлэл хадгалагдлаа. Доорх холбоосоор дэвтрээ татаарай.';
   if(freeDialog.open){link.focus();link.click()}
  }catch(err){error.textContent=timedOut?'Холболт удааширлаа. Мэдээлэл хэвээр байна, дахин оролдоно уу.':err?.message || 'Холболтоо шалгаад дахин оролдоно уу.';error.hidden=false}
  finally{clearTimeout(timeout);busy=false;submit.disabled=false;submit.textContent='Дэвтрээ татах';form.removeAttribute('aria-busy')}
 });
 $$('dialog').forEach(d=>{on(d.querySelector('.close'),'click',()=>d.close());on(d,'click',e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}})});
 const scroll=(target)=>target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
 $$('a[href^="#"]').forEach(a=>on(a,'click',e=>{const target=$(a.getAttribute('href'));if(target){e.preventDefault();scroll(target)}}));
 return ()=>{controller.abort();$$('dialog[open]').forEach(d=>d.close())};
}
if(typeof document!=='undefined'){
 const root=document.querySelector('.s27');
 if(root && !root.hasAttribute('data-react-page')) initShiftPage(root);
}
