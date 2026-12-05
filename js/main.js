(function(){
 var page=location.pathname.split('/').pop()||'index.html';
 document.querySelectorAll('.navbar .nav-link').forEach(function(a){
  if(a.getAttribute('href')===page)a.classList.add('active');
 });
 var $=function(id){return document.getElementById(id)};

 if($('pw')){
  var pw=$('pw'),bar=$('bar'),out=$('strength'),rules=$('rules');
  var checks=[
   ['12 خانة أو أكثر',function(v){return v.length>=12}],
   ['حرف كبير',function(v){return /[A-Z]/.test(v)}],
   ['حرف صغير',function(v){return /[a-z]/.test(v)}],
   ['رقم',function(v){return /\d/.test(v)}],
   ['رمز خاص',function(v){return /[^A-Za-z0-9]/.test(v)}]
  ];
  var levels=[['اكتب كلمة المرور لتبدأ','bg-secondary'],['ضعيفة جداً','bg-danger'],['ضعيفة','bg-danger'],['متوسطة','bg-warning'],['جيدة','bg-info'],['قوية','bg-success'],['قوية جداً','bg-success']];
  function evaluate(){
   var v=pw.value,score=0;
   rules.innerHTML='';
   checks.forEach(function(c){
    var ok=c[1](v);if(ok)score++;
    var li=document.createElement('li');
    li.textContent=(ok?'✔ ':'✖ ')+c[0];
    li.className=ok?'text-success':'text-secondary';
    rules.appendChild(li);
   });
   if(v.length>=16)score++;
   if(!v)score=0;
   bar.style.width=(score/6*100)+'%';
   bar.className='progress-bar '+levels[score][1];
   out.textContent=levels[score][0];
  }
  pw.addEventListener('input',evaluate);evaluate();
  $('toggle').addEventListener('click',function(){
   var show=pw.type==='password';pw.type=show?'text':'password';this.textContent=show?'إخفاء':'إظهار';
  });
  $('leakBtn').addEventListener('click',async function(){
   var box=$('leakOut');box.classList.remove('d-none','ok','bad');
   if(!pw.value){box.textContent='اكتب كلمة المرور أولاً.';return}
   box.textContent='جارٍ الفحص...';
   try{
    var buf=await crypto.subtle.digest('SHA-1',new TextEncoder().encode(pw.value));
    var hex=Array.from(new Uint8Array(buf)).map(function(b){return b.toString(16).padStart(2,'0')}).join('').toUpperCase();
    var res=await fetch('https://api.pwnedpasswords.com/range/'+hex.slice(0,5));
    if(!res.ok)throw new Error('http');
    var text=await res.text(),suffix=hex.slice(5),found=0;
    text.split('\n').forEach(function(l){var p=l.trim().split(':');if(p[0]===suffix)found=parseInt(p[1],10)});
    if(found){box.classList.add('bad');box.textContent='⚠ ظهرت كلمة المرور هذه '+found.toLocaleString('ar-SA')+' مرة في تسريبات معروفة. لا تستخدمها.'}
    else{box.classList.add('ok');box.textContent='✔ لم نجدها في التسريبات المعروفة. هذا لا يعني أنها قوية، تأكد من النتيجة أعلاه.'}
   }catch(e){box.classList.add('bad');box.textContent='تعذّر الفحص. تأكد من اتصالك بالإنترنت وحاول مرة أخرى.'}
  });
  var len=$('len');
  len.addEventListener('input',function(){$('lenVal').textContent=len.value});
  $('gen').addEventListener('click',function(){
   var set='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
   if($('sym').checked)set+='!@#$%^&*-_?';
   var n=parseInt(len.value,10),arr=new Uint32Array(n),s='';
   crypto.getRandomValues(arr);
   arr.forEach(function(x){s+=set[x%set.length]});
   $('genOut').value=s;
  });
  $('copy').addEventListener('click',function(){
   var b=this,v=$('genOut').value;if(!v)return;
   navigator.clipboard.writeText(v).then(function(){b.textContent='تم النسخ';setTimeout(function(){b.textContent='نسخ'},1500)});
  });
 }

 document.querySelectorAll('.tip').forEach(function(b){
  b.addEventListener('click',function(){
   $('tipTitle').textContent=b.dataset.title;$('tipBody').textContent=b.dataset.body;
  });
 });

 if($('qOpts')){
  var Q=[
   ['أي كلمة مرور أقوى؟',['Ahmed2005','Tr7!kQ#92vLp-x','12345678'],1,'الطول والتنوع والعشوائية تصنع القوة، وتجنب الأسماء والتواريخ.'],
   ['وصلتك رسالة تطلب تحديث بياناتك البنكية عبر رابط. ماذا تفعل؟',['أضغط الرابط بسرعة','أفتح تطبيق البنك الرسمي بنفسي','أرسل الرابط لأصدقائي'],1,'لا تدخل بياناتك عبر روابط الرسائل. افتح الموقع أو التطبيق الرسمي مباشرة.'],
   ['ما فائدة التحقق بخطوتين؟',['يسرّع الدخول','يحمي الحساب حتى لو عُرفت كلمة المرور','يحذف الإعلانات'],1,'يطلب عاملاً ثانياً مثل رمز التطبيق، فلا تكفي كلمة المرور وحدها.'],
   ['تستخدم نفس كلمة المرور في عدة مواقع. ما الخطر؟',['لا خطر','تسريب موقع واحد قد يكشف بقية حساباتك','الجهاز يصبح أبطأ'],1,'المهاجمون يجرّبون كلمات المرور المسروقة على مواقع أخرى تلقائياً.'],
   ['أين الأفضل لحفظ كلمات المرور؟',['ورقة على المكتب','مدير كلمات مرور موثوق','رسالة لنفسي في واتساب'],1,'مدير كلمات المرور يشفّرها ويولّد كلمات فريدة لكل موقع.']
  ];
  var i=0,score=0,done=false;
  function show(){
   var q=Q[i];done=false;
   $('qNum').textContent='السؤال '+(i+1)+' من '+Q.length;
   $('qScore').textContent='النتيجة: '+score;
   $('qBar').style.width=(i/Q.length*100)+'%';
   $('qText').textContent=q[0];$('qWhy').textContent='';
   $('qNext').classList.add('d-none');
   var box=$('qOpts');box.innerHTML='';
   q[1].forEach(function(t,k){
    var b=document.createElement('button');b.type='button';b.className='btn btn-outline-dark quiz-opt';b.textContent=t;
    b.addEventListener('click',function(){
     if(done)return;done=true;
     var right=k===q[2];if(right)score++;
     b.classList.add(right?'right':'wrong');
     if(!right)box.children[q[2]].classList.add('right');
     $('qWhy').textContent=q[3];$('qScore').textContent='النتيجة: '+score;
     $('qNext').textContent=i===Q.length-1?'عرض النتيجة':'التالي';
     $('qNext').classList.remove('d-none');
    });
    box.appendChild(b);
   });
  }
  $('qNext').addEventListener('click',function(){
   i++;
   if(i<Q.length){show();return}
   $('qBar').style.width='100%';
   $('qText').textContent='نتيجتك: '+score+' من '+Q.length;
   $('qOpts').innerHTML='';$('qNext').classList.add('d-none');
   $('qWhy').innerHTML=(score>=4?'ممتاز، وعيك الرقمي عالٍ.':score>=2?'جيد، راجع صفحة النصائح لتقوّي حمايتك.':'تحتاج مراجعة، ابدأ بصفحة النصائح.')+'<br><button class="btn btn-main mt-3" onclick="location.reload()">أعد الاختبار</button> <a class="btn btn-outline-dark mt-3" href="tips.html">النصائح</a>';
  });
  show();
 }
})();
