import {courses,course,active,mine,demand,initial,apply} from './model.mjs';
import {i,esc,btn,attr,tbl,stamp,toggle,badge} from './ui.mjs';
const $=s=>document.querySelector(s), dialog=$('#dialog'), key='zuj.hci.additional-sections.v5';
let storageIssue=false;
function read(){
 try{const raw=localStorage.getItem(key);if(!raw)return initial();const x=JSON.parse(raw);if(x.version!==5||!Array.isArray(x.requests)||!x.decisions||!Array.isArray(x.messages))throw Error();return x}
 catch{storageIssue=true;return initial()}
}
let state=read(), selected='0420115', page=1, group='all', formState=null, timer, lastTrigger=null;
const routes=['chief','tracking','catalog'];
const route=()=>routes.includes(location.hash.slice(1))?location.hash.slice(1):'chief';
const go=r=>{if(dialog.open)dialog.close();if(route()===r){render();$('#main').focus()}else location.hash=r};
const note=t=>{clearTimeout(timer);$('#notice').textContent=t;timer=setTimeout(()=>$('#notice').textContent='',5000)};
const activeCourses=()=>courses.filter(c=>state.requests.some(r=>r.course===c.id&&active(r)));
const approved=()=>Object.values(state.decisions).filter(d=>d.type==='approved');
function status(c){
 const d=state.decisions[c.id];if(d?.type==='approved')return badge('approved',i('check')+' تم الموافقة — تم فتح شعبة '+d.section);
 if(d?.type==='rejected')return badge('rejected','تم رفض الطلب');
 return badge('pending','قيد المراجعة')
}
function chrome(chief){
 localStorage.removeItem('zuj.hci.additional-sections.v1');
 localStorage.removeItem('zuj.hci.additional-sections.v2');
 localStorage.removeItem('zuj.hci.additional-sections.v3');
 localStorage.removeItem('zuj.hci.additional-sections.v4');
 for(let index=sessionStorage.length-1;index>=0;index--){const storageKey=sessionStorage.key(index);if(storageKey?.startsWith('zuj.hci.additional-sections.'))sessionStorage.removeItem(storageKey)}
 const unread=chief?0:state.messages.filter(m=>!m.read).length;
 const iconButton=(a,k,l,n)=>btn(a,i(k)+`<span class="counter">${n}</span>`,'topicon',`aria-label="${l} (${n})" title="${l}"`);
 $('#header').innerHTML=`<div class="brand">${chief?btn('menu',i('menu'),'mobileNav','aria-label="فتح قائمة التنقل" aria-controls="side" aria-expanded="false"'):''}<img src="ZUJ.png" alt="شعار جامعة الزيتونة الأردنية"><div><strong>${chief?'البوابة الإلكترونية':'جامعة الزيتونة الأردنية'}</strong>${chief?'':'<small>البوابة الإلكترونية</small>'}</div></div><div class="account"><b dir="ltr">202211461</b>${btn('role',i('user')+(chief?'رئيس القسم':'طالب'),'rolebtn','title="تبديل الواجهة" aria-label="تبديل الواجهة بين الطالب ورئيس القسم"')}<div class="accountControls">${iconButton('notifications','bell','الإشعارات',unread)}${iconButton('inbox','mail','البريد الإلكتروني',unread)}</div></div>`;
 const nav=[['chief','home','الصفحة الرئيسية'],['chief','list','طلبات الشعب الإضافية'],['reports','chart','تقارير القسم'],['courses','book','المواد'],['sections','users','الشعب'],['settings','gear','الإعدادات']];
 $('#side').innerHTML=chief?'<nav>'+nav.map(([a,k,l],n)=>btn(a,i(k)+l,'',n===1?'aria-current="page"':'')).join('')+'</nav><hr>'+btn('student',i('swap')+'واجهة الطالب'):'';
}
function chiefView(){
 const list=activeCourses(), top=list.reduce((a,b)=>!a||demand(state,b)>demand(state,a)?b:a,null);
 const metric=(icon,value,label,color)=>`<article class="metric" style="--ink:${color}">${i(icon)}<strong>${value}</strong><span>${label}</span></article>`;
 const rows=list.map((c,n)=>{const decision=state.decisions[c.id],d=attr('course',c.id);return [n+1,c.id,c.name,demand(state,c),c.sections+' شعب مغلقة',status(c),'<div class="actions">'+(decision?btn('detail',i('eye')+(decision.type==='approved'?'عرض الشعبة المفتوحة':'عرض القرار'),'compact',d)+btn('undo',i('refresh')+'التراجع عن القرار','compact',d):btn('approve',i('plus')+'الموافقة وفتح شعبة جديدة','green compact',d)+btn('decision',i('gear')+'تعديل الحالة','compact',d))+'</div>']});
 return `<section class="hero"><h1>طلبات فتح شعب إضافية للمواد المغلقة</h1><p>إحصائيات وطلبات الطلبة للشعب المغلقة خلال فترة التسجيل الحالية</p></section><div class="metrics">${metric('plusUser',top?demand(state,top)+' طالب':0,top?'الأكثر طلباً: '+top.name+'<small>('+top.id+')</small>':'لا توجد طلبات حالياً','#b78316')}${metric('users',approved().length,'شعب تمت الموافقة عليها','#258b59')}${metric('file',list.length,'مواد مغلقة مطلوبة','#8e42b4')}${metric('users',list.reduce((t,c)=>t+demand(state,c),0),'إجمالي طلبات الطلاب','#3679c0')}</div><section class="panel"><h2>جدول طلبات فتح شعب إضافية وإدارة القرارات</h2><div class="tablewrap chiefTable" tabindex="0" aria-label="طلبات المقررات">${rows.length?tbl(['#','رمز المقرر','اسم المقرر','عدد الطلاب الراغبين','الشعب الحالية','الحالة المعروضة للطلاب','الإجراء / القرار'],rows):'<table><thead><tr><th>#</th><th>رمز المقرر</th><th>اسم المقرر</th><th>عدد الطلاب الراغبين</th><th>الشعب الحالية</th><th>الحالة المعروضة للطلاب</th><th>الإجراء / القرار</th></tr></thead><tbody><tr><td colspan="7" class="empty-state">لا توجد طلبات حالياً</td></tr></tbody></table>'}</div><div class="panelFoot">${btn('export',i('down')+'تصدير طلبات الشعب (CSV)','green')}${btn('refresh',i('refresh')+'آخر تحديث للطلبات: '+stamp(state.updated),'textBtn muted')}</div></section>`;
}
function trackView(){
 const rows=state.requests.map((r,n)=>{const c=course(r.course), d=state.decisions[c.id],key=attr('id',r.id);
 const labels={pending:i('clock')+' قيد المراجعة [انتظار قرار رئيس القسم]',approved:i('check')+' تم الموافقة — تم فتح شعبة جديدة (شعبة '+d?.section+')',registered:'تم التسجيل في الشعبة الجديدة',rejected:'تم رفض الطلب',cancelled:'تم إلغاء الطلب'};
 return [n+1,c.id,c.name,stamp(r.at),badge(r.status,labels[r.status]),`<div class="actions">${r.status==='pending'?btn('edit','مراجعة وتعديل','textBtn compact',key)+btn('cancel','إلغاء الطلب','textBtn compact',key):r.status==='approved'?btn('register','تسجيل الآن','green',key):r.status==='rejected'?btn('detail','سبب الرفض','compact',attr('course',c.id)):'—'}</div>`]});
 return `<section class="panel tracking studentMain"><h1 class="bar">متابعة طلبات الشعب الإضافية للمواد المغلقة</h1><div class="trackBody"><div class="info">${i('info')} يمكنك هنا متابعة حالة طلباتك لفتح شعب إضافية للمواد التي كانت مغلقة، والاطلاع على قرارات رئيس القسم.</div><div class="tablewrap" tabindex="0" aria-label="حالة طلباتي">${rows.length?tbl(['#','رمز المقرر','اسم المقرر','تاريخ ووقت الطلب','الحالة','الإجراء'],rows):'<p class="empty-state" role="status">لا توجد طلبات حالياً</p>'}</div></div><div class="panelFoot">${btn('catalog',i('back')+'العودة إلى صفحة التسجيل الرئيسية')}${toggle('alerts','إرسال إشعار فوري فور فتح أي شعبة جديدة للمواد المطلوبة (عبر البريد الإلكتروني والإشعارات)',state.alerts)}</div></section>`;
}
function catalogView(){
 const sequence=['0420101','0420115','0420123',...courses.slice(9).map(c=>c.id),...courses.slice(0,6).map(c=>c.id)];
 const list=sequence.map(course).filter(c=>group==='all'||c.college===group);
 const hints={'0420151':'اجتزت هذا المقرر','0420171':'اجتزت هذا المقرر','0420241':'هذا المقرر مسجل مسبقاً','0420112':'اجتزت هذا المقرر','0420142':'اجتزت هذا المقرر','0420808':'هذا المقرر مسجل مسبقاً'};
 const c=course(selected),r=mine(state,c.id),d=state.decisions[c.id];
 const pages=Math.ceil(list.length/15);
 const rows=list.slice((page-1)*15,page*15).map(x=>[x.id,x.name,x.hours,x.college,hints[x.id]?'<span class="blocked">'+hints[x.id]+'</span>':'—',x.college==='الآداب'?'متطلبات جامعة (إجباري)':'متطلبات كلية (إجباري)','—',hints[x.id]?'—':btn('select',i('search'),'loupe',attr('course',x.id)+` aria-label="عرض شعب ${x.name}"`)]);
 const teachers=['إيمان حسن','نديم يوسف','ليلى أحمد'], times=['17:30 – 19:00','19:00 – 20:30','16:00 – 17:30'];
 const existingOpen=c.id==='0420123'?0:c.id==='0112310'?2:3;
 const count=c.sections+existingOpen+(d?.type==='approved'?1:0);
 const sections=Array.from({length:count},(_,idx)=>{const n=idx+1,closed=n<=c.sections,newly=d?.type==='approved'&&n===d.section;
 const action=closed?(r?btn('tracking',i('check')+'تم طلب شعبة','textBtn compact open'):d?btn('detail','عرض القرار','compact',attr('course',c.id)):btn('new','طلب شعبة إضافية','compact',attr('section',n))):btn('sectionInfo',i('eye'),'textBtn compact',attr('section',n)+` aria-label="عرض الشعبة ${n}"`);
 return [action,n,`<bdi>${times[idx%3]}</bdi>`,'60',teachers[idx%3],'نظري',closed?'<span class="blocked">الشعبة مغلقة</span>':`<span class="open">${newly?'شعبة إضافية مفتوحة':'مفتوحة'}</span>`,closed?0:newly?d.capacity-Number(r?.status==='registered'):[31,53,50][(n-c.sections-1)%3]]});
 return `<section class="catalog"><div class="tools"><label>المجموعة <select id="group">${['all','الآداب','تكنولوجيا المعلومات'].map(g=>`<option value="${g}" ${g===group?'selected':''}>${g==='all'?'جميع المجموعات':g}</option>`).join('')}</select></label>${btn('tracking',i('list')+'متابعة طلبات الشعب الإضافية')}</div><h1 class="bar">المقررات المتاحة</h1><div class="pagination">${Array.from({length:pages},(_,n)=>btn('page',n+1,'',attr('page',n+1)+(page===n+1?' aria-current="page"':''))).join('')}<span>(${page} من ${pages})</span></div><div class="tablewrap" tabindex="0" aria-label="المقررات المتاحة">${tbl(['رمز المقرر','اسم المقرر','عدد الساعات','الكلية','حالة التسجيل','المجموعة','التفاصيل','عرض الشعب'],rows)}</div><div class="bar sectionHead" id="sectionHead"><strong>يرجى اختيار الشعبة المراد تسجيلها - ${c.name}</strong>${btn('tracking',i('bell')+'متابعة طلبات الشعب الإضافية ('+state.requests.filter(active).length+')')}</div><div class="tablewrap" tabindex="0" aria-label="الشعب الحالية">${tbl(['طلب شعبة إضافية للمادة / الاختيار','الشعبة','الوقت','قاعة','المدرس','النشاط','الحالة','المقاعد المتبقية'],sections)}</div></section>`;
}
function render(){
 const v=route(),chief=v==='chief';document.body.classList.toggle('chief',chief);
 document.body.classList.remove('navOpen');chrome(chief);$('#main').innerHTML=chief?chiefView():v==='catalog'?catalogView():trackView();
 document.title=(chief?'طلبات فتح شعب إضافية':v==='catalog'?'التسجيل':'متابعة الطلبات')+' | البوابة الإلكترونية';
}
function modal(title,body,foot=''){
 if(!dialog.open)lastTrigger=document.activeElement;
 dialog.innerHTML=`<div class="dialogHead"><h2 id="dialogTitle">${title}</h2>${btn('close',i('x'),'','aria-label="إغلاق"')}</div><div class="dialogBody">${body}<div class="error" role="alert" id="error"></div></div>${foot?'<div class="dialogFoot">'+foot+'</div>':''}`;
 if(!dialog.open)dialog.showModal();
}
dialog.addEventListener('close',()=>{if(lastTrigger?.isConnected)lastTrigger.focus();else $('#main').focus({preventScroll:true})});
const closeButton=()=>btn('close','إلغاء');
const summary=c=>`<div class="summary"><p><b>المادة:</b> ${c.name}</p><p><b>رمز المقرر:</b> ${c.id}</p><p></div>`;
function requestForm(c,sec,r){
 formState={type:r?'edit':'new',course:c.id,id:r?.id,section:sec};
 modal(r?'مراجعة وتعديل الطلب':'طلب فتح شعبة إضافية للمادة',summary(c)+`<div class="info">${i('info')} سيتم إرسال طلبك مباشرة إلى رئيس القسم وقسم التسجيل لدراسة فتح شعبة إضافية للمادة.</div><label class="field">ملاحظات إضافية (اختياري)<textarea id="notes" maxlength="250" placeholder="مثال: المادة مطلوبة للتخرج أو يوجد تعارض مع الشعب الأخرى...">${esc(r?.notes||'')}</textarea></label><div class="count" dir="ltr"><span id="charCount">${(r?.notes||'').length}</span> / 250</div>`+toggle('notify','إشعار عند فتح شعبة جديدة للمادة (عبر البريد الإلكتروني أو البوابة)',r?.notify??true),btn('submit',i('send')+(r?'حفظ التعديلات':'إرسال الطلب'),'green')+closeButton());
}
function success(r){
 const c=course(r.course);
 if(!dialog.open)dialog.showModal();
 dialog.innerHTML=`<div class="success"><div class="check">${i('check')}</div><h2 id="dialogTitle">تم إرسال طلبك بنجاح</h2><p>تم استلام طلبك لفتح شعبة إضافية لمادة ${c.name} (${c.id})</p><small class="muted">${i('calendar')} تاريخ إرسال الطلب: ${stamp(r.at)}</small><div class="buttons">${btn('tracking',i('list')+'متابعة طلبات الشعب الإضافية','green')}${btn('close','موافق')}</div></div>`;
 dialog.querySelector('button').focus();
}
async function change(a){
 const work=()=>{const next=apply(read(),a);try{localStorage.setItem(key,JSON.stringify(next))}catch{throw Error('تعذّر حفظ التغيير. اسمح بالتخزين المحلي في المتصفح ثم حاول مجدداً.')}state=next;render()};
 if(navigator.locks)await navigator.locks.request(key,work);else work();
}
const done=msg=>{if(dialog.open)dialog.close();note(msg)};
function decisionForm(c,which){
 formState={course:c.id,type:which};
 if(which==='approved'){
 modal('الموافقة وفتح شعبة جديدة',summary(c)+`<label class="field">سعة الشعبة الجديدة<input id="capacity" type="number" required min="1" max="200" step="1" value="35"></label><small class="muted">من 1 إلى 200 مقعد. سيتم تحديث حالة طلبات المادة فور الموافقة.</small>`,btn('confirmDecision','تأكيد فتح الشعبة','green')+closeButton());
 }else{
 modal('رفض طلب فتح شعبة إضافية',summary(c)+'<label class="field">سبب الرفض<textarea id="reason" maxlength="250" required></textarea></label>',btn('confirmDecision','تأكيد الرفض','green')+closeButton());
 }
}
function detail(c){
 const d=state.decisions[c.id];
 modal('تفاصيل القرار',summary(c)+(d?.type==='approved'?`<p>تم فتح شعبة ${d.section} بسعة ${d.capacity} مقعداً.</p>`:d?.type==='rejected'?`<p>سبب الرفض: ${esc(d.reason)}</p>`:'<p>الطلب قيد المراجعة.</p>'),btn('close','موافق','green'));
}
function csv(){
 const rows=[['رمز المقرر','اسم المقرر','عدد الطلاب الراغبين','الحالة','سعة الشعبة الجديدة'],...activeCourses().map(c=>[c.id,c.name,demand(state,c),{approved:'تمت الموافقة',rejected:'تم الرفض'}[state.decisions[c.id]?.type]||'قيد المراجعة',state.decisions[c.id]?.capacity??''])];
 const blob=new Blob(['\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='طلبات-الشعب.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);note('تم تصدير طلبات الشعب.');
}
async function handle(b){
 const a=b.dataset.act,c=course(b.dataset.course||selected),r=state.requests.find(x=>x.id===b.dataset.id);
 switch(a){
 case 'menu':{const open=document.body.classList.toggle('navOpen');b.setAttribute('aria-expanded',open);break}
 case 'role':modal('تبديل الواجهة','<p>اختر الواجهة لعرض بيانات النموذج الدراسي على هذا المتصفح.</p>',btn('student',i('user')+'واجهة الطالب','green')+btn('chief',i('users')+'واجهة رئيس القسم'));break;
 case 'student':go('tracking');break;
 case 'chief':case 'tracking':case 'catalog':go(a);break;
 case 'close':dialog.close();break;
 case 'page':page=Number(b.dataset.page);render();break;
 case 'select':selected=c.id;render();$('#sectionHead').scrollIntoView({block:'center'});$('#sectionHead').setAttribute('tabindex','-1');$('#sectionHead').focus({preventScroll:true});break;
 case 'new':if(mine(state,c.id)){note('لديك طلب لهذا المقرر.');break}requestForm(c,Number(b.dataset.section));break;
 case 'edit':if(r)requestForm(course(r.course),r.section,r);break;
 case 'submit':{const data={...formState,notes:$('#notes').value,notify:$('#notify').checked};await change(data);if(data.type==='new')success(mine(state,data.course));else done('تم حفظ تعديلات الطلب.');break}
 case 'cancel':formState={id:r.id};modal('إلغاء الطلب',`<p>هل تريد إلغاء طلب ءئفتح شعبة إضافية لمادة <b>${course(r.course).name}</b>؟</p>`,btn('confirmCancel','تأكيد إلغاء الطلب','green')+btn('close','الاحتفاظ بالطلب'));break;
 case 'confirmCancel':await change({type:'cancel',id:formState.id});done('تم إلغاء الطلب.');break;
 case 'register':formState={id:r.id};modal('التسجيل في الشعبة الجديدة',summary(course(r.course))+'<p>هل تريد التسجيل في الشعبة الإضافية التي وافق رئيس القسم على فتحها؟</p>',btn('confirmRegister','تأكيد التسجيل','green')+closeButton());break;
 case 'confirmRegister':await change({type:'register',id:formState.id});done('تم التسجيل في الشعبة الجديدة.');break;
 case 'approve':decisionForm(c,'approved');break;
 case 'reject':decisionForm(c,'rejected');break;
 case 'undo':formState={course:c.id};modal('التراجع عن القرار','<p>هل أنت متأكد من التراجع عن القرار؟</p>',btn('confirmUndo','تأكيد التراجع','green')+btn('close','إلغاء'));break;
 case 'confirmUndo':await change({type:'undo',course:formState.course});done('تم التراجع عن القرار وعاد الطلب إلى قيد المراجعة.');break;
 case 'decision':{const own=mine(state,c.id);modal('تعديل الحالة',summary(c)+`<p>عدد الطلاب الراغبين: <b>${demand(state,c)}</b></p>`+(own?.notes?`<p>ملاحظات الطالب: ${esc(own.notes)}</p>`:''),btn('approve','الموافقة وفتح شعبة جديدة','green',attr('course',c.id))+btn('reject','رفض الطلب','',attr('course',c.id)));break}
 case 'confirmDecision':{const data={...formState};if(data.type==='approved')data.capacity=Number($('#capacity').value);else data.reason=$('#reason').value;await change(data);done(data.type==='approved'?'تم فتح الشعبة الإضافية وتحديث طلبات الطلاب.':'تم رفض الطلب وتحديث الحالة.');break}
 case 'detail':detail(c);break;
 case 'sectionInfo':modal('تفاصيل الشعبة',`<p>${c.name} — شعبة ${Number(b.dataset.section)}</p><p>هذه الشعبة مفتوحة. يُرسل طلب فتح شعبة إضافية من صف الشعبة المغلقة.</p>`,btn('close','موافق','green'));break;
 case 'export':csv();break;
 case 'refresh':state=read();render();note('تم تحديث جدول الطلبات.');break;
 case 'inbox':case 'notifications':{
 const chief=route()==='chief',msgs=chief?[]:state.messages;
 const html=msgs.map(m=>`<div class="item"><b>تم فتح شعبة جديدة</b><div>${course(m.course).name} — شعبة ${m.section}</div><small>${stamp(m.at)}</small></div>`).join('');
 modal(a==='inbox'?'البريد الإلكتروني':'الإشعارات',(a==='inbox'?'<small class="muted">صندوق بريد تجريبي داخل البوابة</small>':'')+(html||'<p>لا توجد رسائل جديدة.</p>'),chief?btn('close','موافق'):btn('tracking','متابعة طلباتي','green'));
 if(!chief&&msgs.some(m=>!m.read))await change({type:'read'});break}
 case 'reports':modal('تقارير القسم',`<div class="list"><div class="item">عدد المواد المطلوبة: ${activeCourses().length}</div><div class="item">شعب تمت الموافقة عليها: ${approved().length}</div><div class="item">طلبات مقررات مرفوضة: ${Object.values(state.decisions).filter(d=>d.type==='rejected').length}</div></div>`,btn('export',i('down')+'تصدير طلبات الشعب (CSV)','green')+btn('close','إغلاق'));break;
 case 'courses':modal('المواد','<div class="list">'+courses.map(x=>`<div class="item"><b>${x.name}</b> · ${x.id}<br><small>${x.college} · ${x.hours} ساعات</small></div>`).join('')+'</div>',btn('close','إغلاق'));break;
 case 'sections':modal('الشعب المفتوحة','<div class="list">'+Object.entries(state.decisions).filter(([,d])=>d.type==='approved').map(([id,d])=>`<div class="item"><b>${course(id).name}</b> — شعبة ${d.section}<br>سعة الشعبة: ${d.capacity} مقعداً</div>`).join('')+'</div>',btn('close','إغلاق'));break;
 case 'settings':modal('الإعدادات','<div class="summary">لغة البوابة: العربية<br>الدور الحالي: رئيس القسم</div><small>تُحفظ بيانات النموذج الدراسي في هذا المتصفح.</small>',btn('student',i('swap')+'التبديل إلى واجهة الطالب','green')+btn('close','إغلاق'));break;
 }
}
function error(msg){const el=dialog.open&&$('#error');if(el)el.textContent=msg;else note(msg)}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;b.disabled=true;try{await handle(b)}catch(err){error(err.message)}finally{b.disabled=false}});
document.addEventListener('input',e=>{if(e.target.id==='notes')$('#charCount').textContent=e.target.value.length});
document.addEventListener('change',async e=>{if(e.target.id==='group'){group=e.target.value;page=1;const available=courses.filter(c=>group==='all'||c.college===group);if(!available.some(c=>c.id===selected))selected=available[0].id;render()}if(e.target.id==='alerts'){try{await change({type:'alerts',value:e.target.checked});note('تم حفظ إعدادات الإشعارات.')}catch(err){render();error(err.message)}}});
window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close();render();window.scrollTo(0,0);$('#main').focus({preventScroll:true})});
window.addEventListener('storage',e=>{if(e.key===key){state=read();render()}});
render();if(storageIssue)note('تعذّرت قراءة البيانات المحفوظة. تم عرض البيانات التجريبية.');
