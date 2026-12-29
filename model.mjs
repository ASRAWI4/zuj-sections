export const courses = [
 ['0112342','إدارة قواعد البيانات',5,0],['0112310','شبكات الحاسوب',3,0],
 ['0112216','برمجة #C',2,0],['0112360','التفاعل بين الإنسان والحاسوب',1,0],
 ['0112211','تراكيب البيانات',1,0],['0112312','تصميم وتحليل الخوارزميات',1,0],
 ['0420115','الاتصال والتواصل باللغة العربية',5,0],['0420123','الاتصال والتواصل باللغة الإنجليزية',5,0],
 ['0420101','العلوم العسكرية',2,0],['0420151','التربية الوطنية',2,0],['0420171','مهارات حياتية',2,0],
 ['0420241','القيادة والمسؤولية المجتمعية',3,0],['0420261','الريادة والابتكار',3,0],['0420112','الثقافة الإسلامية',1,0],
 ['0420134','الرياضة والصحة',2,0],['0420142','الحضارة الإسلامية',1,0],['0420172','الثقافة الرقمية',2,0],
 ['0420201','الإسعافات الأولية',2,0],['0420392','أساسيات علم النفس',1,0],['0420808','إحصاء حيوي للعلوم الطبية',2,0],['0420809','الفيزياء العامة لطلبة العلوم الطبية',2,0]
].map(([id,name,sections,others],index)=>({id,name,sections,others,college:index<6?'تكنولوجيا المعلومات':'الآداب',hours:3}));
export const course=id=>courses.find(c=>c.id===id);
export const active=r=>r.status!=='cancelled';
export const mine=(s,id)=>s.requests.find(r=>r.course===id&&active(r));
export const demand=(s,c)=>s.requests.filter(r=>r.course===c.id&&active(r)).length;
export function initial(){
 return {version:5,alerts:true,updated:new Date().toISOString(),decisions:{},requests:[],messages:[]};
}
export function apply(s,a){
 const fail=m=>{throw Error(m)};
 const c=course(a.course),now=new Date().toISOString();
 const decision=s.decisions[a.course],r=s.requests.find(x=>x.id===a.id);
 if(a.type==='new'||a.type==='edit'){
  if(!c||decision)fail('انتهت مراجعة هذا المقرر. راجع الحالة الحالية.');
  if(!Number.isInteger(a.section)||a.section<1||a.section>c.sections)fail('اختر شعبة صحيحة.');
  if(typeof a.notes!=='string'||a.notes.length>250)fail('يجب ألا تتجاوز الملاحظات 250 حرفاً.');
  const data={section:a.section,notes:a.notes.trim(),notify:!!a.notify};
  if(a.type==='new'){
   if(mine(s,c.id))fail('لديك طلب لهذا المقرر. يمكنك متابعته من صفحة طلباتي.');
   s.requests.unshift({id:crypto.randomUUID(),course:c.id,status:'pending',at:now,...data});
  } else {if(!r||r.course!==c.id||r.status!=='pending')fail('لم يعد هذا الطلب متاحاً للتعديل.');Object.assign(r,data);}
 } else if(a.type==='cancel'){
  if(r?.status!=='pending')fail('يمكن إلغاء الطلبات قيد المراجعة فقط.');
  r.status='cancelled';
 } else if(['approved','rejected'].includes(a.type)){
  if(!c||decision)fail('سبق اتخاذ قرار بشأن هذا المقرر.');
  if(a.type==='approved'&&(!Number.isInteger(a.capacity)||a.capacity<1||a.capacity>200))fail('أدخل سعة صحيحة بين 1 و200 مقعد.');
  if(a.type==='rejected'&&(!a.reason?.trim()||a.reason.length>250))fail('أدخل سبب الرفض في حدود 250 حرفاً.');
  s.decisions[c.id]=a.type==='approved'?{type:a.type,capacity:a.capacity,section:c.sections+4}:{type:a.type,reason:a.reason.trim()};
  for(const req of s.requests.filter(x=>x.course===c.id&&x.status==='pending')){
   req.status=a.type;
   if(a.type==='approved'&&req.notify&&s.alerts&&!s.messages.some(m=>m.requestId===req.id))s.messages.unshift({id:crypto.randomUUID(),requestId:req.id,course:c.id,section:s.decisions[c.id].section,at:now,read:false});
  }
 } else if(a.type==='undo'){
  if(!c||!decision||!['approved','rejected'].includes(decision.type))fail('لا يوجد قرار يمكن التراجع عنه.');
  const affected=s.requests.filter(x=>x.course===c.id&&(x.status===decision.type||(decision.type==='approved'&&x.status==='registered')));
  if(!affected.length)fail('لا يوجد طلب مرتبط بهذا القرار.');
  const requestIds=new Set(affected.map(x=>x.id));
  affected.forEach(x=>{x.status='pending'});
  s.messages=s.messages.filter(m=>!requestIds.has(m.requestId)&&!(decision.type==='approved'&&m.course===c.id&&m.section===decision.section));
  delete s.decisions[c.id];
 } else if(a.type==='register'){
  if(r?.status!=='approved'||!s.decisions[r.course]?.capacity)fail('الشعبة غير متاحة للتسجيل.');
  r.status='registered';
 } else if(a.type==='read'){s.messages.forEach(m=>m.read=true);}
 else if(a.type==='alerts'){s.alerts=!!a.value;}
 else fail('تعذّر تنفيذ الإجراء.');
 s.updated=now;
 return s;
}
