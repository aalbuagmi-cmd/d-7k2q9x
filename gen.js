/* ===== بنك الأسئلة المتجدد: every practice round is built fresh from generators, so questions keep changing.
   Routes: #a-gen-<pool> (Wadha/Mama player, uses app.js player), #k-gen (Noura game). Uses app.js globals. */
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const lcm=(a,b)=>a/gcd(a,b)*b;
const fx=(x,d=3)=>String(+(+x).toFixed(d));
const c2=n=>(n/100).toFixed(2);                 // cents -> "12.05"
const simp=(n,d)=>{const g=gcd(n,d);return [n/g,d/g]};
const NAMES=['سارة','ريم','لمى','هند','جود','نوف','دانة','مها'];
// answer field for a fraction result: whole number, proper fraction, or mixed number (all in simplest form)
function fracField(label,n,d){[n,d]=simp(n,d);if(d===1)return {label,a:[String(n)]};return {label,frac:[Math.floor(n/d),n%d,d]}}
const fracTxt=(n,d)=>{[n,d]=simp(n,d);if(d===1)return String(n);const w=Math.floor(n/d),r=n%d;return w?`{${w} ${r}/${d}}`:`{${r}/${d}}`};
function opts(right,wrongs,k=3){const w=[...new Set(wrongs.filter(x=>x!==right))];const o=shuffle([right,...shuffle(w).slice(0,k-1)]);return {options:o,correct:o.indexOf(right)}}

/* ---------- Wadha: grade 6 math ---------- */
const GM={
 decAdd:{n:8e6,sk:'الكسور العشرية',f(){const a=rnd(100,4000),b=rnd(100,4000),add=Math.random()<.5,[x,y]=add||a>=b?[a,b]:[b,a],r=add?x+y:x-y,o=add?'+':'−';
   return {kind:'fields',prompt:`احسبي: ${c2(x)} ${o} ${c2(y)} =`,fields:[{label:'الناتج',a:[fx(r/100)]}],sol:`${c2(x)} ${o} ${c2(y)} = ${fx(r/100)}`,
   hints:['اكتبي العددين تحت بعض، والفاصلة تحت الفاصلة.',add?'ابدئي من الأجزاء من مئة (الخانة الأخيرة)، ولا تنسي الحمل.':'ابدئي من الأجزاء من مئة، وإذا كان الرقم الأعلى أصغر استلفي من الجار.']}}},
 decMulWhole:{n:9e3,sk:'ضرب الكسور العشرية',f(){const a=rnd(11,999),n=rnd(2,9);
   return {kind:'fields',prompt:`احسبي: ${c2(a)} × ${n} =`,fields:[{label:'الناتج',a:[fx(a*n/100)]}],sol:`${c2(a)} × ${n} = ${fx(a*n/100)}، نضرب بدون فاصلة ثم نضع منزلتين عشريتين`,
   hints:['اضربي وكأن الفاصلة غير موجودة.','كم منزلة عشرية في العدد الأول؟ ضعي نفس العدد من المنازل في الناتج.']}}},
 decMulDec:{n:7e3,sk:'ضرب الكسور العشرية',f(){const a=rnd(11,99),b=rnd(2,9);
   return {kind:'fields',prompt:`احسبي: ${fx(a/10)} × ${fx(b/10)} =`,fields:[{label:'الناتج',a:[fx(a*b/100)]}],sol:`${fx(a/10)} × ${fx(b/10)}: ${a} × ${b} = ${a*b}، وفي العددين منزلتان عشريتان معًا، إذن ${fx(a*b/100)}`,
   hints:['اضربي الرقمين بدون فواصل أولًا.','عدّي المنازل العشرية في العددين معًا، وضعيها في الناتج.']}}},
 decDiv:{n:8e3,sk:'قسمة الكسور العشرية',f(){const q=rnd(11,999),n=rnd(2,9);
   return {kind:'fields',prompt:`احسبي: ${fx(q*n/100)} ÷ ${n} =`,fields:[{label:'الناتج',a:[fx(q/100)]}],sol:`${fx(q*n/100)} ÷ ${n} = ${fx(q/100)}، والتحقق: ${fx(q/100)} × ${n} = ${fx(q*n/100)}`,
   hints:['اقسمي كأنها قسمة عادية، وارفعي الفاصلة في الناتج فوق مكانها.','تحققي: الناتج × '+n+' لازم يرجع للعدد الأول.']}}},
 fracSimp:{n:2e3,sk:'تبسيط الكسور',f(){let d=rnd(3,12),n=rnd(1,d-1);[n,d]=simp(n,d);const k=rnd(2,7);
   return {kind:'fields',prompt:`اكتبي الكسر ${F(n*k,d*k)} في أبسط صورة:`,fields:[fracField('أبسط صورة',n,d)],sol:`${F(n*k,d*k)}: نقسم البسط والمقام على ${k}، فيصير ${F(n,d)}`,
   hints:['ابحثي عن عدد يقسم البسط والمقام معًا.','استمري بالقسمة حتى لا يبقى عدد مشترك غير 1.']}}},
 fracAdd:{n:2e4,sk:'جمع الكسور وطرحها',f(){const d1=rnd(2,10),d2=rnd(2,10),n1=rnd(1,d1-1),n2=rnd(1,d2-1),add=Math.random()<.6||n1/d1===n2/d2;
   let A=[n1,d1],B=[n2,d2];if(!add&&n1/d1<n2/d2)[A,B]=[B,A];const L=lcm(A[1],B[1]),a=A[0]*L/A[1],b=B[0]*L/B[1],o=add?'+':'−',r=add?a+b:a-b;
   return {kind:'fields',prompt:`احسبي واكتبي الناتج في أبسط صورة: ${F(...A)} ${o} ${F(...B)} =`,fields:[fracField('الناتج',r,L)],sol:`${F(...A)} ${o} ${F(...B)} = ${F(a,L)} ${o} ${F(b,L)} = ${F(r,L)} = ${fracTxt(r,L)}`,
   hints:['المقامان مختلفان؟ وحّديهما أولًا بالمضاعف المشترك الأصغر.','بعد توحيد المقامات '+(add?'اجمعي':'اطرحي')+' البسطين فقط، ثم بسّطي.']}}},
 fracMul:{n:6e3,sk:'ضرب الكسور',f(){const d1=rnd(2,9),d2=rnd(2,9),n1=rnd(1,d1-1),n2=rnd(1,d2-1);
   return {kind:'fields',prompt:`احسبي واكتبي الناتج في أبسط صورة: ${F(n1,d1)} × ${F(n2,d2)} =`,fields:[fracField('الناتج',n1*n2,d1*d2)],sol:`${F(n1,d1)} × ${F(n2,d2)} = ${F(n1*n2,d1*d2)} = ${fracTxt(n1*n2,d1*d2)}`,
   hints:['في الضرب: بسط × بسط، ومقام × مقام.','بعد الضرب بسّطي الكسر.']}}},
 mixToImp:{n:400,sk:'الأعداد الكسرية',f(){let d=rnd(2,9),n=rnd(1,d-1);[n,d]=simp(n,d);const w=rnd(1,6);const N=w*d+n;
   return {kind:'fields',prompt:`اكتبي العدد الكسري {${w} ${n}/${d}} على صورة كسر غير فعلي:`,fields:[{label:'كسر غير فعلي',frac:[0,N/gcd(N,d),d/gcd(N,d)]}],sol:`{${w} ${n}/${d}} = (${w} × ${d} + ${n}) ÷ ${d} = ${F(N,d)}`,
   hints:['اضربي العدد الكلي في المقام.','ثم أضيفي البسط، والمقام يبقى كما هو.']}}},
 impToMix:{n:400,sk:'الأعداد الكسرية',f(){let d=rnd(2,9),n=rnd(1,d-1);[n,d]=simp(n,d);const w=rnd(1,6),N=w*d+n;
   return {kind:'fields',prompt:`اكتبي ${F(N,d)} على صورة عدد كسري:`,fields:[{label:'عدد كسري',frac:[w,n,d]}],sol:`${F(N,d)}: ${N} ÷ ${d} = ${w} والباقي ${n}، إذن {${w} ${n}/${d}}`,
   hints:['كم مرة يدخل المقام في البسط؟ هذا هو العدد الكلي.','الباقي من القسمة يصير البسط الجديد.']}}},
 gcdQ:{n:1e3,sk:'القواسم والمضاعفات',f(){const g=rnd(2,12);let x=rnd(1,9),y=rnd(1,9);while(x===y||gcd(x,y)!==1){x=rnd(1,9);y=rnd(2,9)}
   return {kind:'fields',prompt:`أوجدي القاسم المشترك الأكبر (ق.م.أ) للعددين ${g*x} و ${g*y}:`,fields:[{label:'ق.م.أ',a:[String(g)]}],sol:`قواسم ${g*x} وقواسم ${g*y}: أكبر قاسم مشترك بينهما هو ${g}`,
   hints:['اكتبي قواسم العدد الأصغر أولًا.','أي قواسمه يقسم العدد الثاني أيضًا؟ اختاري أكبرها.']}}},
 lcmQ:{n:200,sk:'القواسم والمضاعفات',f(){let a=rnd(2,15),b=rnd(2,15);while(a===b)b=rnd(2,15);
   return {kind:'fields',prompt:`أوجدي المضاعف المشترك الأصغر (م.م.أ) للعددين ${a} و ${b}:`,fields:[{label:'م.م.أ',a:[String(lcm(a,b))]}],sol:`مضاعفات ${a} ومضاعفات ${b}: أول مضاعف مشترك هو ${lcm(a,b)}`,
   hints:['اكتبي مضاعفات العدد الأكبر: '+Math.max(a,b)+'، '+2*Math.max(a,b)+'، …','أول مضاعف منها يقبل القسمة على العدد الآخر هو الجواب.']}}},
 cmpDec:{n:1e5,sk:'مقارنة الكسور العشرية',f(){const w=rnd(0,20),t=Math.random();let A,B;
   if(t<.25){A=w+rnd(1,9)/10;B=A}else if(t<.6){A=w+rnd(1,9)/10;B=w+rnd(1,99)/100}else{A=w+rnd(1,99)/100;B=w+rnd(1,99)/100}
   const sa=t<.25?fx(A)+'0':fx(A),sb=fx(B),r=Math.abs(A-B)<1e-9?'=':A>B?'>':'<';
   const o=['>','<','='];return {kind:'choice',prompt:`اختاري الرمز الصحيح: ${sa} ◯ ${sb}`,options:o,correct:o.indexOf(r),sol:`${sa} ${r} ${sb}`,
   hints:['قارني الأعداد الكلية أولًا، ثم الأعشار، ثم الأجزاء من مئة.','أضيفي صفرًا في آخر العدد القصير حتى يتساوى عدد المنازل.']}}},
 pct:{n:3e3,sk:'النسبة المئوية',f(){const p=pick([10,20,25,50,75,5,30,40,60]),n=rnd(1,30)*(100/gcd(p,100));
   return {kind:'fields',prompt:`كم يساوي ${p}٪ من ${n}؟`,fields:[{label:'الجواب',a:[fx(p*n/100)]}],sol:`${p}٪ من ${n} = ${n} × ${p} ÷ 100 = ${fx(p*n/100)}`,
   hints:['النسبة المئوية تعني من كل 100.',p===50?'50٪ هي النصف.':p===25?'25٪ هي الربع.':p===10?'10٪: اقسمي على 10.':'احسبي 10٪ أولًا ثم اضربي.']}}},
 ratio:{n:5e3,sk:'النسبة',f(){let x=rnd(1,9),y=rnd(1,9);[x,y]=simp(x,y);const k=rnd(2,8),[A,B]=pick([['أقلام','دفاتر'],['تفاح','برتقال'],['بنات','أولاد'],['كتب','قصص'],['كرات حمراء','كرات زرقاء']]);
   return {kind:'fields',prompt:`في صندوق ${x*k} ${A} و ${y*k} ${B}. اكتبي النسبة ${A} : ${B} في أبسط صورة:`,fields:[{label:A,a:[String(x)]},{label:B,a:[String(y)]}],sol:`${x*k} : ${y*k}، نقسم الطرفين على ${k}، فتصير ${x} : ${y}`,
   hints:['النسبة مثل الكسر: نبسّطها بالقسمة على عدد مشترك.','ابحثي عن أكبر عدد يقسم '+x*k+' و '+y*k+'.']}}},
 orderOps:{n:5e4,sk:'ترتيب العمليات',f(){const a=rnd(2,20),b=rnd(2,9),c=rnd(2,9),t=rnd(0,2);let e,r;
   if(t===0){e=`${a} + ${b} × ${c}`;r=a+b*c}else if(t===1){e=`(${a} + ${b}) × ${c}`;r=(a+b)*c}else{e=`${a+b*c} − ${b*c} ÷ ${c}`;r=a+b*c-b}
   return {kind:'fields',prompt:`احسبي: ${e} =`,fields:[{label:'الناتج',a:[String(r)]}],sol:`${e} = ${r}`,
   hints:['الأقواس أولًا، ثم الضرب والقسمة، ثم الجمع والطرح.','حددي العملية التي تبدئين بها قبل الحساب.']}}},
 round:{n:2e4,sk:'التقريب',f(){const x=rnd(100,9999)/100,to=Math.random()<.5?1:0,r=to?Math.round(x*10)/10:Math.round(x);
   return {kind:'fields',prompt:`قرّبي ${fx(x)} إلى ${to?'أقرب جزء من عشرة':'أقرب عدد كلي'}:`,fields:[{label:'التقريب',a:[fx(r)]}],sol:`${fx(x)} ← ${fx(r)}`,
   hints:['انظري للرقم الذي على يمين الخانة المطلوبة.','إذا كان 5 أو أكثر نزيد واحدًا، وإذا كان أقل نتركها.']}}},
 area:{n:2e3,sk:'المساحة والمحيط',f(){const l=rnd(3,25),w=rnd(2,15),t=rnd(0,2);
   if(t===2){const b=rnd(2,20)*2,h=rnd(2,15);return {kind:'fields',prompt:`مثلث طول قاعدته ${b} سم وارتفاعه ${h} سم. ما مساحته؟`,fields:[{label:'المساحة (سم²)',a:[String(b*h/2)]}],sol:`مساحة المثلث = ½ × ${b} × ${h} = ${b*h/2} سم²`,hints:['مساحة المثلث نصف مساحة المستطيل الذي حوله.','½ × القاعدة × الارتفاع.']}}
   return {kind:'fields',prompt:`مستطيل طوله ${l} سم وعرضه ${w} سم. ما ${t?'مساحته':'محيطه'}؟`,fields:[{label:t?'المساحة (سم²)':'المحيط (سم)',a:[String(t?l*w:2*(l+w))]}],sol:t?`المساحة = ${l} × ${w} = ${l*w} سم²`:`المحيط = 2 × (${l} + ${w}) = ${2*(l+w)} سم`,
   hints:t?['المساحة: كم مربعًا صغيرًا يغطي الشكل؟','الطول × العرض.']:['المحيط: طول الحدود كلها حول الشكل.','اجمعي الأضلاع الأربعة، أو 2 × (الطول + العرض).']}}},
 mean:{n:1e5,sk:'المتوسط',f(){const k=rnd(3,5),m=rnd(8,40);let v;do{v=Array.from({length:k-1},()=>m+rnd(-6,6));v.push(m*k-v.reduce((a,b)=>a+b,0))}while(v.some(x=>x<0||x>100));const s=v.reduce((a,b)=>a+b,0);
   return {kind:'fields',prompt:`درجات ${pick(NAMES)} في ${k} اختبارات قصيرة: ${v.join('، ')}. ما متوسطها؟`,fields:[{label:'المتوسط',a:[fx(s/k)]}],sol:`المجموع ${s} ÷ ${k} = ${fx(s/k)}`,
   hints:['المتوسط: نجمع القيم كلها أولًا.','ثم نقسم المجموع على عدد القيم ('+k+').']}}},
 eq:{n:3e3,sk:'المعادلات',f(){const x=rnd(2,30),a=rnd(2,20),t=rnd(0,2);let e;
   if(t===0)e=`س + ${a} = ${x+a}`;else if(t===1)e=`س − ${a} = ${x}`;else{const m=rnd(2,9);e=`${m} × س = ${m*x}`}
   const ans=t===1?x+a:x;
   return {kind:'fields',prompt:`حلّي المعادلة: ${e}`,fields:[{label:'س',a:[String(ans)]}],sol:`${e} ← س = ${ans}`,
   hints:['ما العملية على س؟ نستعمل العملية العكسية.','الجمع عكسه الطرح، والضرب عكسه القسمة. تحققي بالتعويض.']}}},
 decFrac:{n:40,sk:'الكسور والكسور العشرية',f(){const[n,d]=pick([[1,2],[1,4],[3,4],[1,5],[2,5],[3,5],[4,5],[1,10],[3,10],[7,10],[9,10],[1,20],[3,20],[1,25],[2,25],[1,50]]),x=n/d;
   return Math.random()<.5?{kind:'fields',prompt:`اكتبي ${fx(x)} على صورة كسر في أبسط صورة:`,fields:[fracField('الكسر',n,d)],sol:`${fx(x)} = ${F(Math.round(x*100),100)} = ${F(n,d)}`,hints:['اكتبيه كسرًا مقامه 10 أو 100 حسب عدد المنازل.','ثم بسّطي الكسر.']}
   :{kind:'fields',prompt:`اكتبي الكسر ${F(n,d)} على صورة كسر عشري:`,fields:[{label:'كسر عشري',a:[fx(x)]}],sol:`${F(n,d)} = ${F(n*100/d,100)} = ${fx(x)}`,hints:['حوّلي المقام إلى 10 أو 100.','اضربي البسط والمقام في نفس العدد.']}}},
 shop:{n:5e5,sk:'مسائل الفلوس',f(){const it=shuffle([['دفتر',rnd(3,12)],['قلم',rnd(1,5)],['عصير',rnd(2,6)],['كتاب',rnd(15,45)],['حقيبة',rnd(40,90)],['ألوان',rnd(8,25)]]).slice(0,2).map(([a,p])=>[a,p+pick([0,.25,.5,.75])]);
   const tot=it[0][1]+it[1][1],paid=tot<50?50:tot<100?100:200,nm=pick(NAMES);
   return {kind:'fields',prompt:`اشترت ${nm} ${it[0][0]} بـ ${it[0][1].toFixed(2)} ريال و${it[1][0]} بـ ${it[1][1].toFixed(2)} ريال، ودفعت ${paid} ريال. كم الباقي لها؟`,fields:[{label:'الباقي (ريال)',a:[fx(paid-tot)]}],sol:`المجموع ${fx(tot)}، والباقي ${paid} − ${fx(tot)} = ${fx(paid-tot)} ريال`,
   hints:['أولًا: كم دفعت في الشيئين معًا؟','ثم اطرحي المجموع من المبلغ الذي دفعته.']}}},
 ints:{n:1600,sk:'الأعداد الصحيحة',f(){const a=rnd(-20,20),b=rnd(-20,20),t=Math.random()<.5,r=a+b,o=['>','<','='];
   return t?{kind:'choice',prompt:`اختاري الرمز الصحيح: ${a} ◯ ${b}`,options:o,correct:o.indexOf(a===b?'=':a>b?'>':'<'),sol:`${a} ${a===b?'=':a>b?'>':'<'} ${b}`,hints:['تخيّلي خط الأعداد: الأكبر على اليمين.','كل عدد سالب أصغر من الصفر ومن أي عدد موجب.']}
   :{kind:'fields',prompt:`احسبي: (${a}) + (${b}) =`,fields:[{label:'الناتج',a:[String(r)]}],sol:`(${a}) + (${b}) = ${r}`,hints:['تخيّلي خط الأعداد: الموجب يمشي يمين، والسالب يمشي يسار.','ابدئي من '+a+' وامشي '+Math.abs(b)+' خطوات.']}}},
};
const F=(n,d)=>`{${n}/${d}}`;

/* ---------- shared English word bank (emoji pictures) ---------- */
const WB=('cat,قطة,🐱,animal|dog,كلب,🐶,animal|cow,بقرة,🐮,animal|horse,حصان,🐴,animal|camel,جمل,🐪,animal|lion,أسد,🦁,animal|tiger,نمر,🐯,animal|monkey,قرد,🐵,animal|elephant,فيل,🐘,animal|rabbit,أرنب,🐰,animal|fish,سمكة,🐟,animal|bird,طائر,🐦,animal|duck,بطة,🦆,animal|frog,ضفدع,🐸,animal|sheep,خروف,🐑,animal|goat,ماعز,🐐,animal|bear,دب,🐻,animal|mouse,فأر,🐭,animal|turtle,سلحفاة,🐢,animal|giraffe,زرافة,🦒,animal|zebra,حمار وحشي,🦓,animal|chicken,دجاجة,🐔,animal|bee,نحلة,🐝,animal|butterfly,فراشة,🦋,animal|snake,ثعبان,🐍,animal|owl,بومة,🦉,animal'+
'|apple,تفاحة,🍎,food|banana,موزة,🍌,food|orange,برتقالة,🍊,food|grapes,عنب,🍇,food|lemon,ليمونة,🍋,food|watermelon,بطيخ,🍉,food|strawberry,فراولة,🍓,food|bread,خبز,🍞,food|rice,رز,🍚,food|egg,بيضة,🥚,food|milk,حليب,🥛,food|cheese,جبن,🧀,food|carrot,جزرة,🥕,food|tomato,طماطم,🍅,food|potato,بطاطس,🥔,food|cake,كيك,🍰,food|water,ماء,💧,food|juice,عصير,🧃,food|tea,شاي,🍵,food|coffee,قهوة,☕,food|pizza,بيتزا,🍕,food|soup,شوربة,🍲,food|chicken meat,دجاج,🍗,food|ice cream,آيسكريم,🍦,food|cookie,بسكويت,🍪,food|honey,عسل,🍯,food|salad,سلطة,🥗,food'+
'|head,رأس,🙂,body|eye,عين,👁️,body|ear,أذن,👂,body|nose,أنف,👃,body|mouth,فم,👄,body|hand,يد,✋,body|foot,قدم,🦶,body|leg,رجل,🦵,body|tooth,سن,🦷,body|arm,ذراع,💪,body|heart,قلب,❤️,body'+
'|house,بيت,🏠,home|door,باب,🚪,home|window,نافذة,🪟,home|bed,سرير,🛏️,home|chair,كرسي,🪑,home|lamp,مصباح,💡,home|key,مفتاح,🔑,home|clock,ساعة,⏰,home|phone,جوال,📱,home|television,تلفزيون,📺,home|cup,كوب,☕,home|spoon,ملعقة,🥄,home|bag,حقيبة,👜,home|box,صندوق,📦,home|book,كتاب,📖,home|pen,قلم,🖊️,home|pencil,قلم رصاص,✏️,home|scissors,مقص,✂️,home|computer,حاسوب,💻,home|ball,كرة,⚽,home|doll,دمية,🪆,home|kite,طائرة ورقية,🪁,home|umbrella,مظلة,☂️,home|gift,هدية,🎁,home'+
'|shirt,قميص,👕,clothes|dress,فستان,👗,clothes|shoes,حذاء,👟,clothes|hat,قبعة,👒,clothes|socks,جوارب,🧦,clothes|glasses,نظارة,👓,clothes|coat,معطف,🧥,clothes|scarf,وشاح,🧣,clothes|gloves,قفازات,🧤,clothes|watch,ساعة يد,⌚,clothes'+
'|car,سيارة,🚗,go|bus,حافلة,🚌,go|train,قطار,🚆,go|plane,طائرة,✈️,go|ship,سفينة,🚢,go|bike,دراجة,🚲,go|taxi,تاكسي,🚕,go|ambulance,إسعاف,🚑,go|rocket,صاروخ,🚀,go|truck,شاحنة,🚚,go'+
'|sun,شمس,☀️,nature|moon,قمر,🌙,nature|star,نجمة,⭐,nature|cloud,سحابة,☁️,nature|rain,مطر,🌧️,nature|snow,ثلج,❄️,nature|tree,شجرة,🌳,nature|flower,زهرة,🌸,nature|sea,بحر,🌊,nature|mountain,جبل,⛰️,nature|fire,نار,🔥,nature|leaf,ورقة شجر,🍃,nature|rainbow,قوس قزح,🌈,nature|desert,صحراء,🏜️,nature'+
'|doctor,طبيب,🧑‍⚕️,job|teacher,معلم,🧑‍🏫,job|cook,طباخ,🧑‍🍳,job|farmer,مزارع,🧑‍🌾,job|pilot,طيار,🧑‍✈️,job|police officer,شرطي,👮,job|firefighter,إطفائي,🧑‍🚒,job|nurse,ممرضة,👩‍⚕️,job|engineer,مهندس,👷,job'+
'|mother,أم,👩,family|father,أب,👨,family|baby,رضيع,👶,family|sister,أخت,👧,family|brother,أخ,👦,family|grandma,جدة,👵,family|grandpa,جد,👴,family'+
'|school,مدرسة,🏫,place|hospital,مستشفى,🏥,place|mosque,مسجد,🕌,place|shop,محل,🏪,place|park,حديقة,🏞️,place|bank,بنك,🏦,place|airport,مطار,🛫,place|pharmacy,صيدلية,💊,place|restaurant,مطعم,🍴,place|kitchen,مطبخ,🍳,place').split('|').map(s=>{const[w,ar,em,cat]=s.split(',');return {w,ar,em,cat}});
const COLS=[['red','أحمر','#ef4444'],['blue','أزرق','#3b82f6'],['yellow','أصفر','#facc15'],['green','أخضر','#22c55e'],['orange','برتقالي','#f97316'],['purple','بنفسجي','#a855f7'],['pink','وردي','#ec4899'],['black','أسود','#111827'],['white','أبيض','#f8fafc'],['brown','بني','#92400e']];
const art=w=>/^[aeiou]/.test(w)?'an':'a';
const sameCat=(x,k=3)=>shuffle(WB.filter(y=>y.cat===x.cat&&y.w!==x.w&&y.em!==x.em)).slice(0,k);

/* ---------- Wadha: grade 6 English ---------- */
const SUBJ1=[['I',0],['You',0],['We',0],['They',0],['My friends',0],['The girls',0],['He',1],['She',1],['My sister',1],['Ali',1],['Our teacher',1],['The cat',1]];
const OBJ_HAVE=['a new bike','two cats','a big garden','a lot of books','a blue bag','a nice room','three brothers','a pet bird'];
const DUR=['two years','three months','a week','ten minutes','a long time','five days','an hour','six years'],PNT=['2020','Monday','last summer','8 o\'clock','January','this morning','I was six','yesterday'];
const PP=[['lived here','عاش هنا'],['studied English','درس الإنجليزي'],['played the piano','عزف البيانو'],['known her','عرفها'],['worked there','عمل هناك'],['waited for the bus','انتظر الحافلة']];
const VB=[['play','played'],['watch','watched'],['visit','visited'],['clean','cleaned'],['cook','cooked'],['help','helped'],['walk','walked'],['open','opened'],['go','went'],['eat','ate'],['see','saw'],['make','made'],['write','wrote'],['read','read'],['drink','drank'],['buy','bought'],['take','took'],['come','came'],['sleep','slept'],['swim','swam'],['draw','drew'],['find','found'],['give','gave'],['run','ran']];
const VB_OBJ={play:'football',watch:'a film',visit:'my grandma',clean:'my room',cook:'rice',help:'my mother',walk:'to school',open:'the window',go:'to the park',eat:'an apple',see:'a rainbow',make:'a cake',write:'a letter',read:'a story',drink:'some milk',buy:'a new pen',take:'a photo',come:'home early',sleep:'early',swim:'in the sea',draw:'a tree',find:'my key',give:'him a gift',run:'very fast'};
const s3=v=>/(s|sh|ch|x|o)$/.test(v)?v+'es':/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ies':v+'s';
const ing=v=>/e$/.test(v)&&v!=='see'?v.slice(0,-1)+'ing':/^(run|swim|sit|get)$/.test(v)?v+v.slice(-1)+'ing':v+'ing';
const PLUR=[['child','children'],['man','men'],['woman','women'],['tooth','teeth'],['foot','feet'],['mouse','mice'],['box','boxes'],['bus','buses'],['baby','babies'],['city','cities'],['leaf','leaves'],['knife','knives'],['dish','dishes'],['watch','watches'],['book','books'],['car','cars'],['tomato','tomatoes'],['sheep','sheep'],['fish','fish'],['story','stories']];
const CMP=[['big','bigger','elephant','mouse'],['tall','taller','giraffe','horse'],['fast','faster','cheetah','turtle'],['small','smaller','ant','cat'],['long','longer','snake','worm'],['hot','hotter','sun','fire'],['heavy','heavier','car','bike'],['cold','colder','snow','water'],['old','older','grandpa','baby'],['strong','stronger','lion','rabbit']];
const OPP=[['big','small'],['hot','cold'],['happy','sad'],['fast','slow'],['tall','short'],['old','new'],['open','closed'],['up','down'],['day','night'],['clean','dirty'],['full','empty'],['early','late'],['light','heavy'],['easy','difficult'],['rich','poor'],['strong','weak']];
const GE={
 hasHave:{n:96,sk:'have / has',f(){const[s,k]=pick(SUBJ1),o=pick(OBJ_HAVE),r=k?'has':'have';return {kind:'choice',prompt:`${s} ____ ${o}.`,...opts(r,['has','have']),sol:`${s} ${r} ${o}.`,hints:['من الفاعل؟ '+s+'.','he / she / it / اسم مفرد ← has، والباقي ← have.']}}},
 forSince:{n:96,sk:'for / since',f(){const d=Math.random()<.5,x=d?pick(DUR):pick(PNT),[p]=pick(PP),r=d?'for':'since';return {kind:'choice',prompt:`I have ${p} ____ ${x}.`,...opts(r,['for','since']),sol:`I have ${p} ${r} ${x}.`,hints:[`«${x}»: هل هي مدة أم بداية وقت؟`,'for مع المدة، و since مع بداية الوقت.']}}},
 past:{n:288,sk:'الماضي البسيط',f(){const[b,p]=pick(VB),s=pick(['I','she','we','they','my brother']);return {kind:'choice',prompt:`Yesterday, ${s} ____ ${VB_OBJ[b]}. (${b})`,...opts(p,[b,s3(b),ing(b)]),sol:`Yesterday, ${s} ${p} ${VB_OBJ[b]}.`,hints:['Yesterday تعني أمس، إذن الفعل في الماضي.','بعض الأفعال تأخذ ed، وبعضها يتغيّر كله (go ← went).']}}},
 pres3:{n:288,sk:'المضارع البسيط',f(){const[b]=pick(VB),[s,k]=pick(SUBJ1),r=k?s3(b):b;return {kind:'choice',prompt:`${s} ____ ${VB_OBJ[b]} every day.`,...opts(r,[b,s3(b),ing(b)]),sol:`${s} ${r} ${VB_OBJ[b]} every day.`,hints:['every day: عادة، إذن مضارع بسيط.','مع he / she / it نضيف s للفعل.']}}},
 plural:{n:20,sk:'الجمع',f(){const[a,b]=pick(PLUR);return {kind:'choice',prompt:`one ${a}, two ____`,...opts(b,[a+'s',a+'es',b==a+'s'?a:b,a]),sol:`one ${a}, two ${b}`,hints:['بعض الكلمات تأخذ s، وبعضها es، وبعضها يتغيّر كله.','فكري: هل سمعتِ هذه الكلمة بجمع خاص؟']}}},
 comp:{n:20,sk:'المقارنة',f(){const[a,c,x,y]=pick(CMP);const sw=Math.random()<.5;return {kind:'choice',prompt:`The ${x} is ____ than the ${y}.`,...opts(c,['more '+a,c.replace(/er$/,'est'),a]),sol:`The ${x} is ${c} than the ${y}.`,hints:['than تعني «من» في المقارنة بين شيئين.','الصفة القصيرة نضيف لها er.']}}},
 aAn:{n:200,sk:'a / an',f(){const x=pick(WB.filter(y=>!/ /.test(y.w)&&!/s$/.test(y.w)&&!/^(snow|rain|water|rice|bread|milk|cheese|juice|tea|coffee|honey|soup|salad|fire|cake|grapes|dates|desert|sea|sun|moon)$/.test(y.w)));const r=art(x.w);return {kind:'choice',prompt:`This is ____ ${x.w}. ${x.em}`,...opts(r,['a','an']),sol:`This is ${r} ${x.w}.`,hints:['انظري لأول حرف في الكلمة.','قبل صوت حرف علة (a e i o u) نستعمل an.']}}},
 thereIs:{n:600,sk:'there is / there are',f(){const n=rnd(1,6),x=pick(WB.filter(y=>y.cat==='home'&&!/s$/.test(y.w))),pl=n>1?(x.w.endsWith('x')?x.w+'es':x.w+'s'):x.w,r=n>1?'There are':'There is',num=['','one','two','three','four','five','six'][n];
   return {kind:'choice',prompt:`____ ${num} ${pl} in the room.`,...opts(r,['There is','There are']),sol:`${r} ${num} ${pl} in the room.`,hints:['كم عددها؟ واحد أم أكثر؟','مفرد ← There is، وجمع ← There are.']}}},
 tense:{n:1728,sk:'الأزمنة',f(){const[b,p]=pick(VB),[S0,k]=pick(SUBJ1),m=pick(['yesterday','every day','now','last week','usually','at the moment']);const be=S0==='I'?'am':k?'is':'are';
   const r=/yesterday|last week/.test(m)?p:/now|moment/.test(m)?be+' '+ing(b):k?s3(b):b,txt=/usually/.test(m)?`${S0} usually ____ ${VB_OBJ[b]}.`:`${S0} ____ ${VB_OBJ[b]} ${m}.`;
   return {kind:'choice',prompt:txt,...opts(r,[p,be+' '+ing(b),k?s3(b):b,b]),sol:txt.replace('____',r),hints:['ابحثي عن كلمة الوقت في الجملة: '+m+'.','yesterday ← ماضي، now ← am/is/are + ing، every day / usually ← مضارع بسيط.']}}},
 opp:{n:16,sk:'الأضداد',f(){const[a,b]=pick(OPP),sw=Math.random()<.5,[x,y]=sw?[b,a]:[a,b];return {kind:'choice',prompt:`What is the opposite of «${x}»?`,...opts(y,OPP.flat().filter(z=>z!==x&&z!==y)),sol:`${x} ↔ ${y}`,hints:['الضد: الكلمة التي معناها عكس هذه الكلمة.','ترجمي الكلمة بالعربي، ثم فكري في عكسها.']}}},
 vocab:{n:WB.length*50,sk:'المفردات',f(){const x=pick(WB);return {kind:'choice',prompt:`What does «${x.w}» mean?`,...opts(x.ar,sameCat(x,4).map(y=>y.ar)),sol:`${x.w} = ${x.ar}`,hints:['فكري أين سمعتِ هذه الكلمة.','الكلمة من مجموعة: '+({animal:'الحيوانات',food:'الأكل',body:'الجسم',home:'البيت',clothes:'الملابس',go:'المواصلات',nature:'الطبيعة',job:'المهن',family:'العائلة',place:'الأماكن'}[x.cat]||'')+'.']}}},
 order:{n:2e3,sk:'ترتيب الجمل',f(){const[b,p]=pick(VB),s=pick(['I','She','We','They']),w=`${s} ${p} ${VB_OBJ[b]} yesterday`.split(' ');return {kind:'order',prompt:'Put the words in order.',ar:'رتّبي الكلمات لتكوّني جملة صحيحة.',items:shuffle(w),correct:w,sol:w.join(' ')+'.',hints:['الجملة تبدأ بالفاعل: '+s+'.','بعد الفاعل يأتي الفعل.']}}},
};

/* ---------- Mama: beginner English for daily life ---------- */
const PRICE=()=>pick([5,10,12,15,20,25,30,45,50,75,100,150,200]);
const MSIT=[
 ()=>{const x=pick(WB.filter(y=>y.cat==='food'));return [`How much is the ${x.w}?`,`كم سعر ال${x.ar}؟`,'How much',['How many','What time','Where']]},
 ()=>{const x=pick(WB.filter(y=>/^(water|juice|tea|coffee|milk|bread|rice|cheese|soup|honey|salad|cake)$/.test(y.w)));return [`Can I have some ${x.w}, please?`,`ممكن ${x.ar} لو سمحت؟`,'please',['sorry','thanks','hello']]},
 ()=>{const p=pick(['head','tooth','stomach','back','ear']),ar={head:'رأسي',tooth:'سني',stomach:'بطني',back:'ظهري',ear:'أذني'}[p];return [`My ${p} hurts.`,`${ar} يوجعني.`,'hurts',['eats','opens','sleeps']]},
 ()=>{const x=pick(WB.filter(y=>y.cat==='place'));return [`Where is the ${x.w}?`,`وين ال${x.ar}؟`,'Where',['What','Who','When']]},
 ()=>{const n=rnd(1,12);return [`It is ${n} o'clock.`,`الساعة ${n}.`,'o\'clock',['years','riyals','days']]},
 ()=>{const d=pick(['coffee','tea','juice','water']),s=pick(['small','big']);return [`A ${s} ${d}, please.`,`${d==='coffee'?'قهوة':d==='tea'?'شاي':d==='juice'?'عصير':'ماء'} ${s==='small'?'صغير':'كبير'} لو سمحت.`,s,[s==='small'?'big':'small','hot','old']]},
 ()=>{const f=pick(WB.filter(y=>y.cat==='family'));return [`This is my ${f.w}.`,({mother:'هذه أمي',father:'هذا أبي',baby:'هذا طفلي',sister:'هذه أختي',brother:'هذا أخي',grandma:'هذه جدتي',grandpa:'هذا جدي'}[f.w])+'.','my',['your','his','their']]},
 ()=>{const g=pick(['3','12','25','7','40']);return [`My flight is at gate ${g}.`,`رحلتي عند البوابة ${g}.`,'gate',['door','room','car']]},
 ()=>{const c=pick(COLS);return [`I want the ${c[0]} one.`,`أبغى ال${c[1]}.`,c[0],COLS.filter(x=>x!==c).map(x=>x[0])]},
 ()=>{const x=pick(WB.filter(y=>y.cat==='go'&&!/rocket|ambulance|truck/.test(y.w)));return [`I go by ${x.w}.`,`أروح بال${x.ar}.`,x.w,WB.filter(y=>y.cat==='go'&&y!==x).map(y=>y.w)]},
];
const GMA={
 pic:{n:WB.length*120,sk:'الكلمات بالصور',f(){const x=pick(WB);return {kind:'choice',prompt:`What is this?  ${x.em}`,ar:'ما هذا؟',...opts(x.w,sameCat(x).map(y=>y.w)),sol:`${x.em} = ${x.w} (${x.ar})`,hints:['انظري للصورة جيدًا، وقولي اسمها بالعربي أولًا.','الكلمة من نفس المجموعة، فكري أي كلمة سمعتيها لهذا الشيء.']}}},
 arEn:{n:WB.length*120,sk:'من العربي للإنجليزي',f(){const x=pick(WB);return {kind:'choice',prompt:'Choose the English word.',ar:`اختاري الكلمة بالإنجليزي: ${x.ar}`,...opts(x.w,sameCat(x).map(y=>y.w)),sol:`${x.ar} = ${x.w}`,hints:['تخيّلي الشيء: '+x.em,'اقرئي الخيارات بصوت عالٍ، أي واحدة تشبه ما تتذكرين؟']}}},
 enAr:{n:WB.length*120,sk:'فهم الكلمات',f(){const x=pick(WB);return {kind:'choice',prompt:`${x.w} = ?`,ar:'وش معنى الكلمة؟',...opts(x.ar,sameCat(x).map(y=>y.ar)),sol:`${x.w} = ${x.ar} ${x.em}`,hints:['اقرئي الكلمة حرفًا حرفًا بصوت.','الكلمة من مجموعة واحدة مع الخيارات، فكري في صورتها.']}}},
 color:{n:720,sk:'الألوان',f(){const c=pick(COLS),x=pick(WB.filter(y=>['clothes','home','go'].includes(y.cat)&&!/s$/.test(y.w)));return {kind:'choice',prompt:`${art(c[0])==='an'?'An':'A'} ${c[0]} ${x.w}  ${x.em}`,ar:'وش اللون؟',...opts(c[1],COLS.filter(z=>z!==c).map(z=>z[1])),sol:`${c[0]} = ${c[1]}`,hints:['اللون يجي قبل الشيء في الإنجليزي: '+c[0]+' '+x.w+'.','اقرئي أول كلمة بعد A أو An، هذي هي اللون.']}}},
 price:{n:13*3,sk:'الأرقام والأسعار',f(){const p=PRICE(),W=n=>{const o=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],t=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];if(n<20)return o[n];if(n<100)return t[Math.floor(n/10)]+(n%10?'-'+o[n%10]:'');return o[Math.floor(n/100)]+' hundred'+(n%100?' and '+W(n%100):'')};
   return {kind:'choice',prompt:`It is ${W(p)} riyals.`,ar:'كم السعر بالأرقام؟',...opts(String(p),[String(p+5),String(p*2),String(Math.max(1,p-5)),String(p+10)]),sol:`${W(p)} riyals = ${p} ريال`,hints:['اقرئي الرقم بصوت: '+W(p)+'.','ty في آخر الرقم تعني عشرات (twenty = 20).']}}},
 phrase:{n:6e3,sk:'جمل الحياة اليومية',f(){const[s,ar,key,wr]=pick(MSIT)();const blank=s.replace(key,'____');return {kind:'choice',prompt:blank,ar,...opts(key,wr),sol:`${s} (${ar})`,hints:['اقرئي المعنى بالعربي تحت الجملة.','أي كلمة تكمّل المعنى؟']}}},
 order:{n:6e3,sk:'ترتيب الجمل',f(){const[s,ar]=pick(MSIT)();const w=s.replace(/[.?,]/g,'').split(' ');return {kind:'order',prompt:'Put the words in order.',ar:'رتّبي الكلمات: '+ar,items:shuffle(w),correct:w,sol:s,hints:['الجملة الإنجليزية غالبًا تبدأ بالفاعل أو بكلمة السؤال.','ابدئي بالكلمة التي تبدأ بحرف كبير.']}}},
};

/* ---------- Quran and Sunnah: questions built only from the verbatim stored texts ---------- */
const GQ={
 whichSurah:{sk:'سور القرآن',f(){const s=pick(QURAN.surahs),a=pick(s.ayat.filter(x=>!/^بِسْمِ اللَّهِ/.test(x.t)));return {kind:'choice',prompt:`من أي سورة هذه الآية؟\n﴿${a.t}﴾`,...opts(s.name,QURAN.surahs.map(x=>x.name),4),sol:`﴿${a.t}﴾ من ${s.name}`,hints:['اقرئي الآية بهدوء، وتذكري متى تقرئينها.','تذكري بداية كل سورة من السور الأربع.']}}},
 meaning:{sk:'معاني الآيات',f(){const s=pick(QURAN.surahs.filter(x=>x.ayat.length>=3)),i=rnd(0,s.ayat.length-1),a=s.ayat[i];const m=a.m.split('\n')[0];
   return {kind:'choice',prompt:`في ${s.name}، أي آية هذا معناها؟\n«${m}» (التفسير الميسر)`,...opts('﴿'+a.t+'﴾',s.ayat.filter((x,j)=>j!==i).map(x=>'﴿'+x.t+'﴾')),sol:`المعنى «${m}» للآية ﴿${a.t}﴾`,hints:['ابحثي في المعنى عن كلمة موجودة في الآية نفسها.','اقرئي الخيارات وقارني كل واحدة بالمعنى.']}}},
 hadith:{sk:'الحديث الشريف',f(){const h=pick(QURAN.hadith.filter(x=>x.do));return {kind:'choice',prompt:`${h.text}\nأي عمل يطبّق هذا الحديث؟`,...opts(h.do.replace(/^تحدّي الأسبوع:\s*/,''),QURAN.hadith.filter(x=>x.do&&x!==h).map(x=>x.do.replace(/^تحدّي الأسبوع:\s*/,''))),sol:`«${h.text.slice(0,60)}…»: ${h.do}`,hints:['اقرئي الحديث بهدوء: ماذا يطلب منّا النبي صلى الله عليه وسلم؟','اختاري العمل الذي يشبه وصية الحديث.']}}},
};

/* ---------- pools ---------- */
const POOLS={
 'math':{title:'تمرين رياضيات لا ينتهي',subject:'math',G:GM},
 'eng':{title:'تمرين إنجليزي لا ينتهي',subject:'english',lang:'en',G:GE},
 'mama':{title:'تمرين ماما اليومي',subject:'mama-en',lang:'en',who:'mama',G:GMA},
 'quran':{title:'مراجعة معاني السور',subject:'quran',who:'quran',G:GQ},
};
const poolSize=p=>Object.values(POOLS[p].G).reduce((s,g)=>s+(g.n||0),0);
const GENC={};
function genAct(p){const P0=POOLS[p];if(!P0||(p==='quran'&&!QURAN))return null;if(GENC[p])return GENC[p];
  const keys=Object.keys(P0.G),steps=[],seen=new Set();let order=shuffle(keys);
  for(let i=0;steps.length<8&&i<80;i++){const k=order[i%order.length];let q;try{q=P0.G[k].f()}catch(e){continue}
    const sig=q.prompt+'|'+(q.options||[]).join();if(seen.has(sig))continue;seen.add(sig);
    let ex;for(let j=0;j<4;j++){try{ex=P0.G[k].f()}catch(e){}if(ex&&ex.sol!==q.sol&&(ex.prompt!==q.prompt||/^(Put the words|Choose the English)/.test(q.prompt)))break;ex=null}
    const{sol,...st}=q;steps.push({...st,id:'g'+steps.length+'-'+k,skill:k,example:ex?'مثال محلول: '+ex.sol:undefined})}
  const skills={};steps.forEach(s=>skills[s.skill]=P0.G[s.skill].sk);
  return GENC[p]={id:'gen-'+p,gen:p,warm:true,subject:P0.subject,lang:P0.lang,who:P0.who,title:P0.title,sub:arD(steps.length)+' أسئلة جديدة',minutes:6,skills,steps}}
function genFinish(a){const ok=a.steps.filter(s=>P.rec.first[s.id]).length,key='gen-'+a.gen,r={...R(key)};
  r.n=(r.n||0)+a.steps.length;r.ok=(r.ok||0)+ok;r.rounds=(r.rounds||0)+1;r.last=today();const sk={...(r.sk||{})};
  a.steps.forEach(s=>{const v=sk[s.skill]||[0,0];sk[s.skill]=[v[0]+1,v[1]+(P.rec.first[s.id]?1:0)]});r.sk=sk;results[key]=r;put('results/'+key,r);
  delete GENC[a.gen];
  const weak=Object.entries(sk).filter(([k,v])=>v[0]>=3&&v[1]/v[0]<.6).map(([k])=>(POOLS[a.gen].G[k]||{}).sk).filter(Boolean);
  document.querySelector('.stage').innerHTML=`<div class="done-card"><div class="owl">${OWL}</div><h2>أنهيتِ جولة جديدة!</h2><p>${ok?'صحيح من أول محاولة: '+arD(ok)+' من '+arD(a.steps.length)+'.':'جرّبتِ كل الأسئلة، وهذا تدريب حقيقي.'} كل جولة أسئلتها جديدة.</p>${weak.length?`<p class="min">نتدرّب أكثر على: ${esc([...new Set(weak)].join('، '))}</p>`:''}</div>
   <div class="go" style="justify-content:center;margin-top:18px"><a class="btn" href="#a-gen-${esc(a.gen)}" data-gen="again">جولة جديدة 🎲</a><a class="btn ghost" href="#${esc(a.who||(a.subject==='math'||a.subject==='english'?a.subject:'wadha'))}">رجوع</a></div>`;
  const g=document.getElementById('go');if(g)g.innerHTML='';cheer(true);
  const again=document.querySelector('[data-gen=again]');if(again)again.onclick=e=>{e.preventDefault();P=null;startPlayer(act('gen-'+a.gen))};
  if(S().tutorOn)tsay(ok>=a.steps.length-1?'أحسنتِ! جولة كاملة بتركيز. نجرب جولة جديدة؟':'كل سؤال جرّبتيه زاد فهمكِ. جولة جديدة بأسئلة مختلفة متى ما حبيتي.')}
// a card for any page: link to an endless round
function genCard(p,label){const s=poolSize(p),r=R('gen-'+p);return `<a class="warm gen" href="#a-gen-${p}"><span>🎲</span><span><b>${esc(label||POOLS[p].title)}</b><small>كل جولة ٨ أسئلة جديدة${r.rounds?' · جولات سابقة: '+arD(r.rounds):''}${s>=1e6?' · أكثر من مليون سؤال مختلف':s>=1e5?' · أكثر من مئة ألف سؤال مختلف':s>=5e4?' · أكثر من ٥٠ ألف سؤال مختلف':s>=1e4?' · أكثر من ١٠ آلاف سؤال مختلف':''}</small></span><span class="go">▶</span></a>`}

/* ---------- Noura: a new picture game every time (listen and tap) ---------- */
const KGEN_CATS=['animal','food','body','home','clothes','go','nature','family'];
function genKid(){const cat=pick(KGEN_CATS),pool=shuffle(WB.filter(x=>x.cat===cat&&!/ /.test(x.w))).slice(0,6);
  const steps=pool.map((x,i)=>{const o=shuffle([x,...sameCat(x,2)]);return {id:'kg'+i,kind:'listen-tap',prompt:`Tap the ${x.w}.`,ar:`${x.w} = ${x.ar}`,say:`Tap the ${x.w}.`,word:x.w,options:o.map(y=>y.em),words:o.map(y=>y.w),correct:o.indexOf(x)}});
  const c=shuffle(COLS.slice(0,6)).slice(0,4);
  steps.push({id:'kg-pop',kind:'pop',prompt:'Pop the balloons!',ar:'لعبة البالونات: تسمع اللون وتفقع البالونة.',say:'Balloons! Listen and pop!',rounds:c.map(k=>{const b=shuffle([k,...shuffle(COLS.slice(0,6).filter(z=>z!==k)).slice(0,2)]);return {say:`Pop the ${k[0]} balloon!`,correct:b.indexOf(k),balloons:b.map(z=>({c:z[2],w:z[0]}))}})});
  steps.push({id:'kg-say',kind:'say-it',prompt:'Say: '+pool[0].w,ar:'خلها تقول الكلمة، وابتسم لها.',say:`What is this? Say: ${pool[0].w}!`,word:pool[0].w,pic:pool[0].em,accept:[pool[0].w],tries:2});
  return {id:'gen',icon:'🎲',en:'New game',ar:'لعبة جديدة كل مرة',subject:'kg-english',title:'لعبة جديدة',gen:true,steps}}

/* ---------- entry cards on each learner's page ---------- */
(function(){
  const inject=(html)=>{const w=document.querySelector('.band.top .wrap')||document.querySelector('.band .wrap');if(w&&!w.querySelector('.gen'))w.insertAdjacentHTML('beforeend',html)};
  const rh=renderHome;renderHome=function(){rh.apply(this,arguments);if(mode!=='wait')inject('<div class="gens">'+genCard('math','رياضيات: أسئلة جديدة كل مرة')+genCard('eng','إنجليزي: أسئلة جديدة كل مرة')+'</div>')};
  const rs=renderSubject;renderSubject=function(s0){rs.apply(this,arguments);const p=s0&&s0.id==='math'?'math':s0&&s0.id==='english'?'eng':null;if(p)inject(genCard(p))};
  const rm=renderMama;renderMama=function(){rm.apply(this,arguments);if(mode!=='wait')inject(genCard('mama','تمرين اليوم: كلمات وجمل جديدة كل مرة'))};
  const rq=renderQuran;renderQuran=function(){rq.apply(this,arguments);if(QURAN)inject(genCard('quran','مراجعة: من أي سورة؟ وما معنى الآية؟'))};
})();
