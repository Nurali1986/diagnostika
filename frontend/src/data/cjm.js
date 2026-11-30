/* AUTO-GENERATED: tools/extract-legacy.mjs — qo‘lda tahrirlamang */
/* eslint-disable */
export const SERVICES = {
  SRV_STRAT:{n:"Marketing strategik reja",p:12000000,d:"Bozordagi uzoq muddatli yo‘nalish, maqsadlar, ustuvor vazifalar, maqsadli auditoriya, pozitsiyalanish va rivojlanish yo‘nalishlari.",src:1},
  SRV_TAKTIK:{n:"Marketing taktik reja",p:10800000,d:"Strategik maqsadlarga erishish uchun aniq ishlar, muddatlar, mas’ullar, kanallar va nazorat ko‘rsatkichlari.",src:1},
  SRV_CJM:{n:"CJM — mijoz yo‘li xaritasi",p:12000000,d:"Mijozning birinchi ma’lumot olishidan qayta xaridgacha bo‘lgan yo‘li, aloqa nuqtalari, savollari, muammolari va qarorga ta’sir qiluvchi omillar.",src:1},
  SRV_LID:{n:"Lidgeneratsiya tizimi",p:8400000,d:"Potensial mijozlarni jalb qilish manbalari, reklama kanallari, takliflar, murojaatlarni yig‘ish va lidlar oqimini boshqarish tartibi.",src:1},
  SRV_KONTENT:{n:"Kontent reja",p:10800000,d:"Kontent mavzulari, formatlari, e’lon sanalari, maqsadi va harakatga chaqiruvlari.",src:1},
  SRV_MEDIA:{n:"Media reja",p:10800000,d:"Reklama platformalari, kanallar, muddatlar, budjet, kutiladigan qamrov va samaradorlik ko‘rsatkichlari.",src:1},
  SRV_SWOT:{n:"SWOT tahlil",p:10800000,d:"Kuchli va zaif tomonlar, bozordagi imkoniyatlar va ehtimoliy xavflar; natijalar marketing qarorlarida qo‘llaniladi.",src:1},
  SRV_RAQOBAT:{n:"Raqobatchilar tahlili",p:4800000,d:"Raqobatchilarning mahsulotlari, narxlari, takliflari, reklama kanallari, kuchli va zaif tomonlari.",src:1},
  SRV_MIJOZ:{n:"Mijoz tahlili",p:4800000,d:"Maqsadli mijozlarning ehtiyojlari, muammolari, xarid sabablari, e’tirozlari va qarorga ta’sir qiluvchi omillar.",src:1},
  SRV_CHATPLACE:{n:"Chatplace — omnikanal muloqot tizimi",p:12000000,d:"Barcha murojaat kanallarini bitta oynada birlashtirish, javob berish tezligini nazorat qilish va yozishmalarni saqlash.",src:1},
  SRV_AI:{n:"Sun’iy intellekt yechimlari",p:6000000,d:"Biznes jarayonlariga AI yordamchilarini joriy qilish: avtomatik javoblar, tahlil, hisobot va qo‘llab-quvvatlash.",src:1},
  SRV_OKR:{n:"Strategik sessiya va OKR/KPI tizimi",p:10800000,d:"Kompaniya maqsadlarini bo‘lim va lavozim darajasiga tushirish, o‘lchov mezonlari va nazorat ritmi.",src:2},
  SRV_JD:{n:"Org struktura va lavozim vazifalari tizimi",p:9000000,d:"Har bir lavozim uchun vazifa, javobgarlik, vakolat va KPI hujjati.",src:2},
  SRV_ONB:{n:"Xodim onboarding tizimi",p:7200000,d:"1/3/7/14/30 kunlik onboarding checklist, o‘quv materiallari va sinov muddati baholash tartibi.",src:2},
  SRV_KPI:{n:"KPI va motivatsiya tizimi",p:12000000,d:"Bo‘limlar bo‘yicha KPI xaritasi, hisoblash metodikasi va bonus modeli.",src:2},
  SRV_SKRIPT:{n:"Sotuv skriptlari tizimi",p:8400000,d:"Kirish, kvalifikatsiya, prezentatsiya, e’tiroz bilan ishlash, closing va follow-up skriptlari.",src:2},
  SRV_CRM:{n:"CRM joriy qilish va sozlash",p:15000000,d:"Voronka bosqichlari, majburiy maydonlar, avtomatik vazifalar, yo‘qotish sabablari va sotuv hisoboti.",src:2},
  SRV_SOP:{n:"SOP va biznes jarayonlar reglamenti",p:12000000,d:"Asosiy jarayonlar xaritasi, har bir jarayon uchun SOP, checklist va jarayon egasi.",src:2},
  SRV_FIN:{n:"Boshqaruv hisoboti tizimi (P&L, Cash Flow, Dashboard)",p:14400000,d:"Boshqaruv hisobotlari shabloni, reja/fakt tahlili va rahbar uchun moliyaviy dashboard.",src:2},
  SRV_RET:{n:"Qayta sotuv va retention tizimi",p:7200000,d:"Mijoz bazasi segmentatsiyasi, qayta murojaat stsenariylari, upsell/cross-sell takliflari va reminder tizimi.",src:2},
  SRV_NPS:{n:"NPS va tavsiya (referral) dasturi",p:6000000,d:"NPS o‘lchash tartibi, tavsiya dasturi mexanikasi, bonus modeli va tracking.",src:2},
  SRV_REP:{n:"Ishonch va reputatsiya paketi",p:6000000,d:"Case study shabloni, video fikr yig‘ish tartibi, portfolio strukturasi va sharhlarga javob berish reglamenti.",src:2},
  SRV_WEB:{n:"Veb-sayt / lending ishlab chiqish",p:12000000,d:"Konversiyaga yo‘naltirilgan sayt strukturasi, kontent, analitika va lead formalarini ulash.",src:2},
  SRV_RISK:{n:"Risk va nazorat tizimi",p:7200000,d:"Risk reyestri, vakolatlar matritsasi, ma’lumot xavfsizligi va favqulodda holatlar rejasi.",src:2}
};

/* ============================================================
   2. SAVOLLAR BAZASI — UNIVERSAL CORE
   Format: {s:sub-blok, rc:ildiz sabab, im:biznesga ta'sir, so:yechim,
            dl:deliverable, kpi, ow:mas'ul, dy:kun, ef:effort, ip:impact,
            srv:xizmat, q:[[savol, weight, nima uchun kerak]] }
   ============================================================ */
const CORE=[
{id:"B01",name:"Strategiya va boshqaruv",em:"🎯",c:"#2F62EE",subs:[
 {s:"Strategik maqsadlar",rc:"Kompaniyada rasmiylashtirilgan strategik rejalashtirish jarayoni yo‘q",im:"Resurslar tarqoq sarflanadi, bo‘limlar turli yo‘nalishga harakat qiladi",so:"Strategik sessiya + 12 oylik maqsadlar va OKR tizimi",dl:"Yozma strategiya hujjati, yillik maqsadlar, OKR jadvali",kpi:"OKR bajarilishi ≥80%",ow:"Direktor",dy:30,ef:3,ip:5,srv:"SRV_OKR",q:[
  ["Kompaniyaning keyingi 12 oyga mo‘ljallangan yozma strategik maqsadi mavjudmi?",5,"Maqsadsiz kompaniya resurslarni tarqoq sarflaydi"],
  ["Maqsadlar raqamlarda (tushum, mijoz, bozor ulushi) ifodalanganmi?",5,"O‘lchanmaydigan maqsad bajarilmaydi"],
  ["Maqsadlar choraklarga bo‘lib chiqilganmi?",4,"Yillik maqsad kunlik ishga aylanishi kerak"],
  ["Har bir bo‘lim uchun alohida maqsad belgilanganmi?",4,"Bo‘lim maqsadi umumiy maqsad bilan bog‘lanishi kerak"],
  ["Maqsadlar barcha xodimlarga yetkazilganmi?",3,"Xodim bilmagan maqsad bajarilmaydi"],
  ["Kompaniyaning missiya va qadriyatlari yozma shakldami?",2,"Qadriyat qaror qabul qilish mezonidir"],
  ["Maqsadlarning bajarilishi oyiga kamida bir marta ko‘rib chiqiladimi?",4,"Nazoratsiz maqsad unutiladi"]]},
 {s:"Struktura va delegatsiya",rc:"Tashkiliy struktura va vakolatlar hujjatlashtirilmagan",im:"Rahbar operatsion ishga botadi, qarorlar sekinlashadi",so:"Org struktura va vakolatlar matritsasi",dl:"Org struktura sxemasi, RACI matritsasi, delegatsiya ro‘yxati",kpi:"Rahbar vaqtining ≥60% strategik ishga sarflanishi",ow:"Direktor",dy:21,ef:3,ip:4,srv:"SRV_JD",q:[
  ["Kompaniyaning tasdiqlangan tashkiliy strukturasi (org struktura) mavjudmi?",5,"Kim kimga bo‘ysunishi aniq bo‘lishi kerak"],
  ["Har bir bo‘limning mas’ul rahbari belgilanganmi?",4,"Egasi yo‘q bo‘lim natijasiz qoladi"],
  ["Qaysi qarorlarni kim qabul qilishi yozma belgilanganmi?",4,"Vakolat chegarasi qarorni tezlashtiradi"],
  ["Rahbar operatsion ishlarni bo‘lim boshliqlariga delegatsiya qilganmi?",4,"Delegatsiyasiz o‘sish to‘xtaydi"],
  ["Rahbar ta’tilga chiqsa kompaniya to‘xtamasdan ishlay oladimi?",5,"Kritik shaxsga bog‘liqlik eng katta risk"],
  ["Bo‘limlar o‘rtasidagi o‘zaro ish tartibi belgilanganmi?",3,"Bo‘limlararo uzilish mijozga yetib boradi"]]},
 {s:"Rejalashtirish va nazorat ritmi",rc:"Muntazam boshqaruv ritmi (yig‘ilish va hisobot tizimi) qurilmagan",im:"Muammolar kech aniqlanadi, qarorlar kechikadi",so:"Boshqaruv ritmi: haftalik/oylik yig‘ilish va hisobot tizimi",dl:"Yig‘ilish reglamenti, hisobot shablonlari, qaror jurnali",kpi:"Yig‘ilish qarorlarining ≥90% bajarilishi",ow:"Direktor",dy:14,ef:2,ip:4,srv:"SRV_OKR",q:[
  ["Haftalik boshqaruv yig‘ilishi muntazam o‘tkaziladimi?",4,"Ritm nazoratning asosi"],
  ["Yig‘ilish natijasida qarorlar yozma qayd qilinadimi?",4,"Yozilmagan qaror bajarilmaydi"],
  ["Qarorlarning bajarilishi keyingi yig‘ilishda tekshiriladimi?",4,"Nazoratsiz qaror kuchini yo‘qotadi"],
  ["Har bir bo‘lim oylik hisobot taqdim etadimi?",4,"Hisobot boshqaruv ma’lumotining manbai"],
  ["Hisobotlar yagona shablon asosida tayyorlanadimi?",3,"Yagona format taqqoslash imkonini beradi"],
  ["Rahbar kunlik/haftalik asosiy raqamlarni ko‘ra oladimi?",4,"Kechikkan ma’lumot qaror uchun yaroqsiz"]]}
]},
{id:"B02",name:"HR va jamoa",em:"👥",c:"#7C4DFF",subs:[
 {s:"Lavozim vazifalari",rc:"Lavozim vazifalari va javobgarlik hujjatlashtirilmagan",im:"Vazifalar takrorlanadi yoki egasiz qoladi, natija uchun javobgarlik yo‘qoladi",so:"Job Description tizimi",dl:"Har bir lavozim uchun vazifa, javobgarlik, vakolat va KPI hujjati",kpi:"Lavozimlarning 100% hujjatlashtirilishi",ow:"HR",dy:21,ef:2,ip:5,srv:"SRV_JD",q:[
  ["Har bir lavozim uchun yozma lavozim vazifalari mavjudmi?",5,"Vazifasiz xodim natijasiz ishlaydi"],
  ["Lavozim vazifalarida o‘lchanadigan natija ko‘rsatilganmi?",4,"Vazifa emas, natija baholanishi kerak"],
  ["Xodim ishga kirishda lavozim vazifalari bilan tanishtiriladimi?",4,"Tanishtirilmagan hujjat ishlamaydi"],
  ["Lavozim vazifalari yiliga kamida bir marta yangilanadimi?",3,"Eskirgan hujjat noto‘g‘ri yo‘naltiradi"],
  ["Har bir xodim o‘z KPI sini biladimi?",5,"Bilmagan ko‘rsatkich bajarilmaydi"],
  ["Xodimlar almashinuvi (turnover) o‘lchanadimi?",3,"Turnover tizim sifatining ko‘rsatkichi"]]},
 {s:"Yollash va onboarding",rc:"Yollash va adaptatsiya jarayoni tizimlashtirilmagan",im:"Yangi xodim kech samaradorlikka chiqadi, sinov muddatida ketadi",so:"Employee Onboarding System",dl:"1/3/7/14/30 kunlik onboarding checklist va o‘quv materiallari",kpi:"Yangi xodimning 30 kunda samaradorlikka chiqishi ≥80%",ow:"HR",dy:21,ef:2,ip:4,srv:"SRV_ONB",q:[
  ["Yollash jarayoni yozma bosqichlarga ajratilganmi?",4,"Tasodifiy yollash noto‘g‘ri xodim keltiradi"],
  ["Nomzodlar uchun baholash mezonlari mavjudmi?",4,"Mezonsiz tanlov sub'ektiv bo‘ladi"],
  ["Yangi xodim uchun onboarding rejasi mavjudmi?",5,"Birinchi 30 kun xodim taqdirini hal qiladi"],
  ["Yangi xodimga mentor yoki mas’ul biriktiriladimi?",3,"Mentor adaptatsiyani tezlashtiradi"],
  ["Sinov muddati oxirida rasmiy baholash o‘tkaziladimi?",4,"Baholanmagan sinov ma’nosiz"],
  ["Lavozim bo‘yicha o‘quv materiallari (baza) mavjudmi?",4,"Bilim odamda emas, tizimda saqlanishi kerak"],
  ["Xodim ketganda vazifalarni topshirish tartibi bormi?",3,"Bilim va mijoz bazasi yo‘qolmasligi kerak"]]},
 {s:"Baholash, KPI va motivatsiya",rc:"Xodimlarni baholash va moddiy rag‘batlantirish tizimi natijaga bog‘lanmagan",im:"Kuchli va kuchsiz xodim bir xil rag‘batlanadi, motivatsiya tushadi",so:"KPI va motivatsiya tizimi",dl:"Bo‘limlar bo‘yicha KPI xaritasi, hisoblash metodikasi, bonus modeli",kpi:"KPI qamrovi ≥90% xodimlar",ow:"HR",dy:30,ef:3,ip:5,srv:"SRV_KPI",q:[
  ["Bo‘limlar bo‘yicha KPI tizimi joriy qilinganmi?",5,"O‘lchovsiz boshqaruv bo‘lmaydi"],
  ["KPI natijalari oyiga kamida bir marta hisoblanadimi?",4,"KPI muntazam o‘lchanishi kerak"],
  ["Bonus yoki mukofot KPI natijasiga bog‘langanmi?",4,"Rag‘bat natijaga bog‘lanishi kerak"],
  ["Xodimlar KPI hisoblash usulini tushunadimi?",3,"Tushunilmagan KPI norozilik keltiradi"],
  ["Xodimlar bilan muntazam 1:1 suhbatlar o‘tkaziladimi?",3,"Muammo suhbatda erta aniqlanadi"],
  ["Nomoddiy rag‘batlantirish choralari mavjudmi?",2,"Faqat pul uzoq muddat ushlab turmaydi"],
  ["Yomon natija uchun aniq oqibatlar belgilanganmi?",3,"Oqibatsiz talab bajarilmaydi"]]},
 {s:"Trening va madaniyat",rc:"Xodimlarni rivojlantirish va korporativ madaniyat tizimli boshqarilmaydi",im:"Xodim sifati o‘smaydi, kuchli kadrlar ketadi",so:"Trening va karera rivojlanish tizimi",dl:"Yillik o‘quv rejasi, karera xaritasi, ichki bilim bazasi",kpi:"Xodim boshiga yiliga ≥16 soat trening",ow:"HR",dy:45,ef:3,ip:3,srv:"SRV_ONB",q:[
  ["Xodimlar uchun yillik o‘quv rejasi mavjudmi?",3,"Rivojlanish rejalashtirilishi kerak"],
  ["Ichki bilim bazasi (baza, video, qo‘llanma) mavjudmi?",3,"Bilim kompaniyada qolishi kerak"],
  ["Xodimlar uchun karera o‘sish yo‘li ko‘rsatilganmi?",3,"Kelajagi ko‘rinmagan xodim ketadi"],
  ["Korporativ qadriyatlar xodimlarga yetkazilganmi?",2,"Madaniyat qadriyatdan boshlanadi"],
  ["Xodim qoniqishi (eNPS) o‘lchanadimi?",3,"Ichki muammo raqamda ko‘rinishi kerak"]]}
]},
{id:"B03",name:"Marketing va tanilish",em:"📣",c:"#F5A524",subs:[
 {s:"Marketing strategiyasi",rc:"Marketing strategik va taktik reja asosida emas, tasodifiy olib boriladi",im:"Reklama byudjeti samarasiz sarflanadi, natija oldindan aytilmaydi",so:"Marketing strategik va taktik reja",dl:"Pozitsiyalanish, maqsadli auditoriya, kanallar, taktik reja va nazorat ko‘rsatkichlari",kpi:"Marketing reja bajarilishi ≥85%",ow:"Marketing rahbari",dy:30,ef:3,ip:5,srv:"SRV_STRAT",q:[
  ["Yozma marketing strategiyasi mavjudmi?",5,"Strategiyasiz byudjet tasodifiy sarflanadi"],
  ["Keyingi 90 kun uchun tasdiqlangan marketing rejasi bormi?",5,"Qisqa muddatli reja bajarilishni ta’minlaydi"],
  ["Kompaniyaning pozitsiyalanishi (nima uchun aynan biz) aniq shakllantirilganmi?",4,"Farq bo‘lmasa narx bo‘yicha raqobat qilinadi"],
  ["Noyob taklif (USP) yozma shakldami?",4,"USP butun marketingning asosi"],
  ["Marketing uchun alohida byudjet ajratilganmi?",4,"Byudjetsiz reja bajarilmaydi"],
  ["Marketing natijalari oyiga bir marta tahlil qilinadimi?",4,"Tahlilsiz xatolar takrorlanadi"],
  ["Marketing uchun mas’ul shaxs belgilanganmi?",4,"Egasiz yo‘nalish rivojlanmaydi"]]},
 {s:"Mijoz va raqobat tahlili",rc:"Maqsadli auditoriya va raqobatchilar tizimli o‘rganilmagan",im:"Xabar noto‘g‘ri auditoriyaga yetadi, taklif bozorga mos kelmaydi",so:"Mijoz tahlili va raqobatchilar tahlili",dl:"Mijoz portreti, ehtiyoj va e’tirozlar ro‘yxati, raqobatchilar taqqoslash jadvali",kpi:"Lead sifati (kvalifikatsiyadan o‘tish) ≥60%",ow:"Marketing rahbari",dy:21,ef:2,ip:4,srv:"SRV_MIJOZ",q:[
  ["Maqsadli mijoz portreti yozma tayyorlanganmi?",5,"Hammaga sotish — hech kimga sotmaslik"],
  ["Mijozlarning asosiy muammolari va ehtiyojlari ro‘yxatlanganmi?",4,"Kontent ehtiyojdan kelib chiqadi"],
  ["Mijozlarning tipik e’tirozlari to‘plangan va javoblari tayyorlanganmi?",4,"E’tiroz sotuvni to‘xtatadi"],
  ["Bozor segmentatsiyasi o‘tkazilganmi?",3,"Segment bo‘yicha taklif kuchliroq ishlaydi"],
  ["Asosiy 3–5 raqobatchi aniqlangan va o‘rganilganmi?",4,"Raqobatchini bilmasdan pozitsiyalanib bo‘lmaydi"],
  ["Raqobatchilar narxlari muntazam kuzatiladimi?",3,"Narx qarori bozor ma’lumotiga asoslanishi kerak"]]},
 {s:"Instagram",rc:"Ijtimoiy tarmoq kontenti reja asosida emas, tasodifiy yuritiladi",im:"Auditoriya o‘smaydi, kontentdan mijoz kelmaydi",so:"Kontent reja va SMM tizimi",dl:"Kontent kalendari, rubrikalar, senariylar, CTA shablonlari",kpi:"Haftasiga ≥3 post va ≥3 reels; oyiga ≥N lead",ow:"SMM mutaxassisi",dy:14,ef:2,ip:4,srv:"SRV_KONTENT",q:[
  ["Instagram sahifasi mavjudmi?",4,"Asosiy tanilish kanali"],
  ["Sahifa Business Account sifatida sozlanganmi?",3,"Statistika va reklama uchun zarur"],
  ["Bio to‘liq va tushunarli yozilganmi?",3,"Bio — birinchi taassurot"],
  ["Aloqa ma’lumotlari (telefon, manzil, sayt) joylashtirilganmi?",4,"Aloqasiz sahifa lead bermaydi"],
  ["Highlightlar yagona dizaynda va xizmatlar bo‘yicha tuzilganmi?",2,"Highlight — doimiy vitrina"],
  ["Mijozlar fikrlari uchun alohida Highlight bormi?",3,"Ijtimoiy dalil ishonch beradi"],
  ["Haftasiga kamida 3 ta post chiqadimi?",4,"Muntazamlik qamrovni ushlab turadi"],
  ["Haftasiga kamida 3 ta reels chiqadimi?",4,"Reels yangi auditoriya keltiradi"],
  ["Kontent rejasi (kalendar) mavjudmi?",4,"Rejasiz kontent to‘xtab qoladi"],
  ["Postlarda harakatga chaqiruv (CTA) ishlatiladimi?",4,"CTAsiz kontent lead bermaydi"],
  ["Qamrov va engagement ko‘rsatkichlari kuzatiladimi?",3,"O‘lchanmagan kanal boshqarilmaydi"],
  ["Instagram orqali oyiga kelayotgan lidlar soni hisoblanadimi?",5,"Kanal foydasi raqamda ko‘rinishi kerak"]]},
 {s:"Telegram",rc:"Telegram kanali muntazam va maqsadli yuritilmaydi",im:"Mavjud auditoriya bilan aloqa yo‘qoladi, qayta sotuv imkoniyati boy beriladi",so:"Telegram kontent va bot tizimi",dl:"Kanal rubrikalari, e’lon jadvali, bot stsenariysi",kpi:"Haftasiga ≥3 post, obunachi o‘sishi oyiga ≥5%",ow:"SMM mutaxassisi",dy:14,ef:2,ip:3,srv:"SRV_KONTENT",q:[
  ["Telegram kanal mavjudmi?",3,"Arzon va tez yetkazish kanali"],
  ["Kanal professional rasmiylashtirilganmi (nom, rasm, tavsif)?",2,"Ishonch birinchi ko‘rinishdan boshlanadi"],
  ["Aloqa ma’lumotlari va xizmatlar haqida ma’lumot berilganmi?",3,"Murojaat yo‘li ko‘rinib turishi kerak"],
  ["Haftasiga kamida 3 ta post chiqadimi?",3,"Muntazamlik obunachini ushlab turadi"],
  ["Postlarda CTA ishlatiladimi?",3,"CTA murojaatga olib keladi"],
  ["Telegram bot mavjudmi?",3,"Bot murojaatni avtomatlashtiradi"],
  ["Telegram orqali oyiga mijozlar kelayotgani hisoblanadimi?",4,"Kanal samarasi o‘lchanishi kerak"]]},
 {s:"Veb-sayt",rc:"Sayt konversiyaga yo‘naltirilmagan yoki umuman mavjud emas",im:"Qidiruvdan kelgan trafik yo‘qoladi, ishonch darajasi pasayadi",so:"Konversiyaga yo‘naltirilgan sayt / lending",dl:"Sayt strukturasi, kontent, lead formalari, analitika ulanishi",kpi:"Sayt konversiyasi ≥2%",ow:"Marketing rahbari",dy:45,ef:4,ip:4,srv:"SRV_WEB",q:[
  ["Rasmiy veb-sayt mavjudmi?",4,"Sayt — kompaniyaning raqamli ofisi"],
  ["Mobil versiya to‘g‘ri ishlaydimi?",4,"Trafikning katta qismi mobil"],
  ["SSL sertifikati o‘rnatilganmi?",3,"Xavfsiz bo‘lmagan sayt ishonch yo‘qotadi"],
  ["Xizmatlar sahifasi to‘liq va tushunarlimi?",4,"Mijoz nima sotilishini tushunishi kerak"],
  ["Jamoa haqida ma’lumot va rasmlar bormi?",3,"Odam odamdan sotib oladi"],
  ["Portfolio yoki bajarilgan ishlar misollari mavjudmi?",4,"Dalil sotadi"],
  ["Aloqa formasi va tez murojaat tugmalari mavjudmi?",4,"Murojaat 1 klik masofasida bo‘lishi kerak"],
  ["Saytda aniq CTA mavjudmi?",4,"CTAsiz sayt vizitkaga aylanadi"],
  ["Sayt SEO bo‘yicha optimallashtirilganmi?",3,"SEO uzoq muddatli arzon trafik"],
  ["Google Analytics va Meta Pixel ulanganmi?",4,"O‘lchovsiz reklama pul yo‘qotadi"]]},
 {s:"Google Maps",rc:"Lokal qidiruvda kompaniya to‘liq ko‘rinmaydi",im:"Yaqin atrofdagi tayyor mijozlar raqobatchiga ketadi",so:"Google Business Profile optimizatsiyasi",dl:"To‘liq profil, foto, ish vaqti, sharh yig‘ish va javob berish reglamenti",kpi:"Reyting ≥4.5; oyiga Mapsdan ≥N murojaat",ow:"Marketing rahbari",dy:10,ef:1,ip:4,srv:"SRV_LID",q:[
  ["Google Maps'da kompaniya joylashtirilganmi?",4,"Lokal qidiruvning asosi"],
  ["Lokatsiya, telefon va ish vaqti to‘g‘ri ko‘rsatilganmi?",4,"Noto‘g‘ri ma’lumot mijozni yo‘qotadi"],
  ["Ofis va jamoa fotosuratlari joylashtirilganmi?",3,"Foto ishonch beradi"],
  ["Reyting 4.5 dan yuqorimi?",4,"Reyting tanlov mezoni"],
  ["Sharhlarga muntazam javob beriladimi?",3,"Javob e’tibor va ishonch belgisi"],
  ["Maps orqali kelgan qo‘ng‘iroqlar hisoblanadimi?",3,"Kanal samarasi o‘lchanishi kerak"],
  ["Mijozlardan sharh qoldirish so‘raladimi?",3,"Sharh o‘z-o‘zidan paydo bo‘lmaydi"]]},
 {s:"YouTube va video",rc:"Video kontent tizimli ishlab chiqarilmaydi",im:"Ekspertlik ko‘rsatilmaydi, uzoq muddatli qidiruv trafigi yo‘qoladi",so:"Video kontent tizimi",dl:"Video rubrikalar, senariy shablonlari, e’lon jadvali",kpi:"Oyiga ≥4 video",ow:"SMM mutaxassisi",dy:30,ef:3,ip:2,srv:"SRV_KONTENT",q:[
  ["YouTube kanal mavjudmi?",2,"Uzoq muddatli kontent arxivi"],
  ["Muntazam video chiqariladimi?",2,"Muntazamlik o‘sish sharti"],
  ["Shorts formatida video chiqariladimi?",2,"Shorts yangi auditoriya keltiradi"],
  ["Videolar uchun senariy tayyorlanadimi?",2,"Senariy sifatni oshiradi"],
  ["Videolarda CTA mavjudmi?",3,"Video ham lead berishi kerak"]]},
 {s:"Reklama va PR",rc:"Reklama byudjeti o‘lchovsiz va media reja asosisiz sarflanadi",im:"CAC noma’lum, samarasiz kanallarga pul ketadi",so:"Media reja va reklama boshqaruvi",dl:"Media reja, byudjet taqsimoti, CPL/CTR nazorat jadvali",kpi:"CPL rejadan oshmasligi; ROMI ≥ 1",ow:"Marketing rahbari",dy:21,ef:3,ip:5,srv:"SRV_MEDIA",q:[
  ["Meta Ads yoki Google Ads muntazam ishlatiladimi?",4,"To‘lovli trafik boshqariladigan oqim"],
  ["Reklama uchun oylik byudjet belgilanganmi?",4,"Byudjetsiz reklama tizimsiz bo‘ladi"],
  ["Media reja tayyorlanganmi?",4,"Reja byudjetni boshqaradi"],
  ["CPL (bitta lid narxi) hisoblanadimi?",5,"CPLsiz reklama samarasi noma’lum"],
  ["CAC (mijoz jalb qilish narxi) hisoblanadimi?",5,"CAC birlik iqtisodiyotining asosi"],
  ["Har bir kanal bo‘yicha natija alohida o‘lchanadimi?",4,"Kanal samarasi taqqoslanishi kerak"],
  ["Reklama kreativlari muntazam yangilanadimi?",3,"Eskirgan kreativ samarasini yo‘qotadi"],
  ["PR faoliyati (OAV, podkast, intervyu) olib boriladimi?",2,"PR ishonch va tanilish beradi"]]}
]},
{id:"B04",name:"Ishonch va reputatsiya",em:"⭐",c:"#15B67A",subs:[
 {s:"Ijtimoiy dalil",rc:"Mijoz fikrlari va natijalar tizimli yig‘ilmaydi",im:"Yangi mijoz qaror qabul qilishga ikkilanadi, konversiya pasayadi",so:"Ishonch va reputatsiya paketi",dl:"Video fikr yig‘ish reglamenti, case study shabloni, sharh so‘rash stsenariysi",kpi:"Oyiga ≥5 yangi fikr yoki sharh",ow:"Marketing rahbari",dy:21,ef:2,ip:4,srv:"SRV_REP",q:[
  ["Mijozlar fikrlari muntazam yig‘iladimi?",4,"Fikr sotuvning kuchli quroli"],
  ["Video fikrlar mavjudmi?",3,"Video fikr eng ishonchli format"],
  ["Case study (bajarilgan ish tahlili) tayyorlanadimi?",4,"Case study natijani isbotlaydi"],
  ["Mijozning natijasi raqamlarda ko‘rsatiladimi?",4,"Raqam so‘zdan kuchli"],
  ["Portfolio yoki ishlar galereyasi mavjudmi?",3,"Ish namunasi shubhani kamaytiradi"],
  ["Salbiy sharhlar bilan ishlash tartibi bormi?",3,"Javobsiz salbiy sharh zarar keltiradi"],
  ["Sharh so‘rash sotuv jarayoniga kiritilganmi?",3,"So‘ralmagan sharh kelmaydi"]]},
 {s:"Ekspertlik va shaffoflik",rc:"Kompaniya ekspertligi tashqi dunyoga ko‘rsatilmagan",im:"Kompaniya bozorda ko‘rinmaydi, narxni asoslash qiyinlashadi",so:"Ekspert kontent va shaffoflik paketi",dl:"Jamoa sahifasi, sertifikatlar, metodologiya tavsifi, FAQ",kpi:"Ekspert kontent oyiga ≥4 birlik",ow:"Marketing rahbari",dy:21,ef:2,ip:3,srv:"SRV_REP",q:[
  ["Jamoa a’zolari va ularning tajribasi ochiq ko‘rsatilganmi?",3,"Anonim kompaniyaga ishonch kam"],
  ["Sertifikat, litsenziya yoki diplomlar mavjud va ko‘rsatilganmi?",2,"Rasmiy tasdiq ishonch beradi"],
  ["Kompaniya ish metodikasi mijozga tushuntiriladimi?",3,"Tushunarli jarayon qo‘rquvni kamaytiradi"],
  ["Narx shakllanishi mijozga aniq tushuntiriladimi?",3,"Noaniq narx e’tiroz keltiradi"],
  ["Shartnoma va kafolat shartlari yozma belgilanganmi?",4,"Hujjat nizolarni oldini oladi"],
  ["Kompaniya ekspertlari tashqi tadbirlarda chiqish qiladimi?",2,"Tashqi ko‘rinish ekspertlikni mustahkamlaydi"]]}
]},
{id:"B05",name:"Sotuv tizimi",em:"💼",c:"#F0384B",subs:[
 {s:"Lidlarni qabul qilish",rc:"Murojaatlar yagona kanalga yig‘ilmaydi va nazorat qilinmaydi",im:"Lidlarning bir qismi umuman javobsiz qoladi",so:"Omnikanal murojaat tizimi (Chatplace)",dl:"Barcha kanallarni bitta oynaga ulash, javob berish reglamenti va nazorat",kpi:"Javobsiz lidlar 0%; birinchi javob ≤15 daqiqa",ow:"Sotuv rahbari",dy:21,ef:3,ip:5,srv:"SRV_CHATPLACE",q:[
  ["Barcha murojaat kanallari (telefon, Instagram, Telegram, sayt) yagona joyda yig‘iladimi?",5,"Tarqoq kanal lid yo‘qotadi"],
  ["Har bir yangi lid 15 daqiqa ichida qayd qilinadimi?",5,"Tez javob konversiyani oshiradi"],
  ["Birinchi javob vaqti o‘lchanadimi?",4,"O‘lchanmagan tezlik boshqarilmaydi"],
  ["Ish vaqtidan tashqari kelgan murojaatlarga javob tartibi bormi?",3,"Kechqurun kelgan lid ertaga sovuydi"],
  ["Har bir lid uchun javobgar menejer belgilanadimi?",5,"Egasiz lid yo‘qoladi"],
  ["Lid manbasi (qaysi kanaldan kelgani) qayd qilinadimi?",4,"Manbasiz marketing ROI hisoblanmaydi"],
  ["Javobsiz qolgan lidlar bo‘yicha nazorat mavjudmi?",4,"Nazoratsiz yo‘qotish takrorlanadi"]]},
 {s:"CRM va sotuv voronkasi",rc:"CRM Governance mavjud emas: tizim yuritish qoidalari belgilanmagan",im:"Sotuv jarayoni ko‘rinmaydi, prognoz qilib bo‘lmaydi",so:"CRM joriy qilish va CRM Governance",dl:"Voronka bosqichlari, majburiy maydonlar, avtomatik vazifalar, yo‘qotish sabablari",kpi:"CRM to‘ldirilishi ≥95%",ow:"Sotuv rahbari",dy:30,ef:4,ip:5,srv:"SRV_CRM",q:[
  ["Kompaniyada CRM tizimi ishlatiladimi?",5,"CRM sotuvning asosiy infratuzilmasi"],
  ["Barcha lidlar CRMga kiritiladimi?",5,"To‘liq bo‘lmagan baza noto‘g‘ri qaror beradi"],
  ["Sotuv voronkasi bosqichlari aniq belgilanganmi?",5,"Bosqichsiz jarayon boshqarilmaydi"],
  ["Har bir bosqich uchun keyingi qadam avtomatik belgilanadimi?",4,"Avtomatik vazifa unutishni yo‘q qiladi"],
  ["Lidning yo‘qotilish sababi majburiy qayd qilinadimi?",5,"Sabab bilinmasa muammo tuzatilmaydi"],
  ["Bosqichlar bo‘yicha konversiya hisoblanadimi?",4,"Konversiya zaif nuqtani ko‘rsatadi"],
  ["CRM ma’lumotlari sifati muntazam tekshiriladimi?",3,"Sifatsiz data noto‘g‘ri xulosa beradi"],
  ["Menejerlar CRMda ishlash bo‘yicha o‘qitilganmi?",4,"O‘rgatilmagan tizim ishlamaydi"]]},
 {s:"Skript va muloqot",rc:"Sotuv muloqoti standartlashtirilmagan, natija menejerning shaxsiy mahoratiga bog‘liq",im:"Konversiya menejerdan menejerga keskin farq qiladi",so:"Sales Script System",dl:"Kirish, kvalifikatsiya, prezentatsiya, e’tiroz, closing va follow-up skriptlari",kpi:"Menejerlar konversiyasi orasidagi farq ≤15%",ow:"Sotuv rahbari",dy:21,ef:2,ip:5,srv:"SRV_SKRIPT",q:[
  ["Sotuv skripti yozma shaklda mavjudmi?",5,"Skript natijani takrorlanadigan qiladi"],
  ["Lidni kvalifikatsiya qilish savollari belgilanganmi?",4,"Kvalifikatsiya vaqtni tejaydi"],
  ["Mijoz ehtiyojini aniqlash bosqichi majburiymi?",4,"Ehtiyojsiz taklif tasodifiy bo‘ladi"],
  ["Tipik e’tirozlarga tayyor javoblar mavjudmi?",4,"E’tiroz sotuvni to‘xtatadi"],
  ["Bitimni yopish (closing) texnikasi o‘rgatilganmi?",4,"Yopilmagan suhbat sotuvga aylanmaydi"],
  ["Qo‘ng‘iroqlar yozib olinadi va tahlil qilinadimi?",3,"Tahlil sifatni oshiradi"],
  ["Menejerlar uchun muntazam sotuv treningi o‘tkaziladimi?",3,"Mahorat mashq bilan o‘sadi"]]},
 {s:"Tijorat taklifi va follow-up",rc:"Taklif va keyingi aloqa tizimi avtomatlashtirilmagan",im:"Tayyor lidlarning sezilarli qismi qayta aloqasiz yo‘qoladi",so:"Follow-up pipeline va tijorat taklifi shabloni",dl:"KP shabloni, follow-up jadvali, CRM avtomatik eslatmalari",kpi:"Follow-up qamrovi ≥95%",ow:"Sotuv rahbari",dy:14,ef:2,ip:5,srv:"SRV_CRM",q:[
  ["Standart tijorat taklifi shabloni mavjudmi?",4,"Shablon vaqt tejaydi va sifatni ushlab turadi"],
  ["Taklif mijozga 24 soat ichida yuboriladimi?",4,"Kechikkan taklif qiziqishni yo‘qotadi"],
  ["Har bir taklif uchun follow-up rejalashtiriladimi?",5,"Follow-up yo‘q — sotuv yo‘q"],
  ["Follow-up bo‘yicha aniq jadval (1/3/7 kun) belgilanganmi?",4,"Tartibsiz aloqa natija bermaydi"],
  ["Follow-up bajarilishi nazorat qilinadimi?",4,"Nazoratsiz reglament ishlamaydi"],
  ["Rad javob bergan mijozlar bilan keyinroq qayta ishlanadimi?",3,"Bugungi «yo‘q» — ertangi «ha»"]]},
 {s:"Sotuv nazorati va prognoz",rc:"Sotuv ko‘rsatkichlari muntazam o‘lchanmaydi",im:"Rejadan chetlanish kech aniqlanadi, prognoz noto‘g‘ri bo‘ladi",so:"Sotuv dashboardi va KPI tizimi",dl:"Kunlik/haftalik sotuv hisoboti, menejer KPI, sales forecast",kpi:"Prognoz aniqligi ±15%",ow:"Sotuv rahbari",dy:21,ef:3,ip:4,srv:"SRV_KPI",q:[
  ["Har bir menejer uchun sotuv rejasi belgilanganmi?",5,"Rejasiz natija tasodifiy"],
  ["Sotuv natijalari kunlik yoki haftalik kuzatiladimi?",4,"Kech ma’lumot qarorga yaramaydi"],
  ["Umumiy sotuv konversiyasi hisoblanadimi?",4,"Konversiya tizim sog‘lig‘i ko‘rsatkichi"],
  ["O‘rtacha chek kuzatiladimi?",3,"O‘rtacha chek daromadning asosiy dastagi"],
  ["Sotuv sikli davomiyligi o‘lchanadimi?",3,"Uzoq sikl pul aylanishini sekinlashtiradi"],
  ["Keyingi oy uchun sotuv prognozi tuziladimi?",4,"Prognoz resurs rejalashtirishga kerak"],
  ["Menejerlar natijasi bir-biri bilan taqqoslanadimi?",3,"Taqqoslash zaif nuqtani ko‘rsatadi"]]}
]},
{id:"B06",name:"Mijoz tajribasi — CJM",em:"🧭",c:"#00A9B5",subs:[
 {s:"CJM hujjati",rc:"Mijoz yo‘li xaritasi ishlab chiqilmagan",im:"Mijoz qayerda yo‘qotilayotgani noma’lum, tajriba tasodifiy shakllanadi",so:"CJM — mijoz yo‘li xaritasi",dl:"Bosqichlar, touchpointlar, mijoz savollari, muammolar, mas’ullar va KPI",kpi:"Har bir bosqich uchun mas’ul va KPI belgilanishi 100%",ow:"Marketing rahbari",dy:30,ef:3,ip:5,srv:"SRV_CJM",q:[
  ["Mijoz yo‘li xaritasi (CJM) ishlab chiqilganmi?",5,"CJM butun tajribani ko‘rsatadi"],
  ["Mijozning kompaniya bilan barcha aloqa nuqtalari sanab chiqilganmi?",4,"Har bir nuqta taassurot yaratadi"],
  ["Har bir bosqich uchun mas’ul xodim belgilanganmi?",4,"Egasiz bosqich buziladi"],
  ["Har bir bosqich uchun o‘lchov ko‘rsatkichi bormi?",4,"O‘lchanmagan bosqich yaxshilanmaydi"],
  ["Mijoz qaysi bosqichda ko‘proq yo‘qotilishi aniqlanganmi?",5,"Zaif bo‘g‘in birinchi tuzatiladi"]]},
 {s:"Bosqichlar bo‘yicha tajriba",rc:"Xizmat ko‘rsatish jarayoni standartlashtirilmagan",im:"Mijoz tajribasi xodimga qarab o‘zgaradi, norozilik paydo bo‘ladi",so:"Xizmat standartlari va CJM bo‘yicha jarayon reglamenti",dl:"Har bir bosqich uchun standart, skript va checklist",kpi:"Mijoz qoniqishi (CSAT) ≥4.5/5",ow:"Operatsion rahbar",dy:30,ef:3,ip:4,srv:"SRV_CJM",q:[
  ["Mijoz kompaniya haqida qanday bilib olishi (awareness) rejalashtirilganmi?",3,"Tasodifiy tanilish boshqarilmaydi"],
  ["Birinchi murojaatda mijoz nima olishini biladimi?",4,"Noaniqlik ikkilanish keltiradi"],
  ["Konsultatsiya bosqichi uchun standart mavjudmi?",4,"Standart sifatni tenglashtiradi"],
  ["Xarid qilish jarayoni mijoz uchun soddami (to‘lov, hujjat)?",4,"Murakkab jarayon bitimni buzadi"],
  ["Xaridan keyin mijozga onboarding (kirish) o‘tkaziladimi?",4,"Yaxshi boshlanish churnni kamaytiradi"],
  ["Xizmat ko‘rsatish jarayonida mijoz muntazam xabardor qilinadimi?",3,"Sukunat xavotir keltiradi"],
  ["Mijozning shikoyati qabul qilish va hal qilish tartibi bormi?",4,"Hal qilinmagan shikoyat yo‘qotishga olib keladi"],
  ["Xizmat yakunida mijozdan fikr so‘raladimi?",4,"Fikr yaxshilanish manbai"]]}
]},
{id:"B07",name:"Qayta sotuv va retention",em:"🔄",c:"#7C4DFF",subs:[
 {s:"Mijoz bazasi",rc:"Mijozlar bazasi tizimli yuritilmaydi va segmentlanmagan",im:"Mavjud mijozdan qayta daromad olinmaydi, yangi mijoz jalb qilish qimmatga tushadi",so:"Mijoz bazasi va segmentatsiya tizimi",dl:"Yagona baza, segmentlar, aloqa tarixi, teglar tizimi",kpi:"Baza to‘liqligi ≥95%",ow:"Sotuv rahbari",dy:21,ef:2,ip:4,srv:"SRV_RET",q:[
  ["Barcha mijozlar yagona bazada saqlanadimi?",5,"Tarqoq baza qayta sotuvni imkonsiz qiladi"],
  ["Bazada aloqa tarixi saqlanadimi?",4,"Tarix shaxsiylashtirish uchun kerak"],
  ["Mijozlar segmentlarga ajratilganmi?",4,"Segment bo‘yicha taklif kuchliroq ishlaydi"],
  ["Mijoz bazasining zaxira nusxasi olinadimi?",4,"Baza yo‘qolishi — biznes yo‘qolishi"],
  ["Menejer ketganda mijozlar kompaniyada qoladimi?",5,"Baza menejerda emas, tizimda bo‘lishi kerak"]]},
 {s:"Qayta sotuv mexanikasi",rc:"Qayta sotuv jarayoni rejalashtirilmagan va avtomatlashtirilmagan",im:"LTV past qoladi, daromad faqat yangi mijozga bog‘lanadi",so:"Qayta sotuv va retention tizimi",dl:"Qayta murojaat stsenariylari, upsell/cross-sell takliflari, reminder tizimi",kpi:"Qayta xarid ulushi ≥30%",ow:"Sotuv rahbari",dy:30,ef:2,ip:5,srv:"SRV_RET",q:[
  ["Mavjud mijozlarga qayta taklif yuborish tartibi bormi?",5,"Qayta sotuv eng arzon daromad"],
  ["Upsell (qimmatroq taklif) stsenariysi mavjudmi?",4,"Upsell o‘rtacha chekni oshiradi"],
  ["Cross-sell (qo‘shimcha xizmat) takliflari tayyorlanganmi?",4,"Qo‘shimcha taklif daromadni oshiradi"],
  ["Avtomatik eslatmalar (SMS, Telegram, email) ishlatiladimi?",4,"Avtomatika inson unutishini yo‘q qiladi"],
  ["Uzoq vaqt murojaat qilmagan mijozlar bilan ishlanadimi?",4,"Uxlab qolgan baza — yashirin daromad"],
  ["Doimiy mijozlar uchun maxsus shartlar mavjudmi?",3,"Sadoqat rag‘batlantirilishi kerak"],
  ["Abonement yoki takroriy xizmat modeli bormi?",3,"Takroriy daromad barqarorlik beradi"]]},
 {s:"Churn va LTV",rc:"Mijoz yo‘qotish va mijoz qiymati o‘lchanmaydi",im:"Mijoz nima uchun ketayotgani noma’lum, muammo takrorlanaveradi",so:"Churn va LTV monitoring tizimi",dl:"Churn hisoblash metodikasi, ketish sabablari reyestri, LTV hisoboti",kpi:"Churn oyiga ≤5%",ow:"Sotuv rahbari",dy:21,ef:3,ip:4,srv:"SRV_RET",q:[
  ["Mijozlarning ketish darajasi (churn) hisoblanadimi?",4,"Churn — tizim sog‘lig‘i ko‘rsatkichi"],
  ["Mijozning ketish sababi so‘raladimi va qayd qilinadimi?",4,"Sabab bilinmasa tuzatib bo‘lmaydi"],
  ["Mijozning umr bo‘yi qiymati (LTV) hisoblanadimi?",4,"LTV reklama byudjetini asoslaydi"],
  ["LTV va CAC nisbati kuzatiladimi?",4,"Bu nisbat biznes barqarorligini ko‘rsatadi"],
  ["Ketish xavfi bor mijozlar oldindan aniqlanadimi?",3,"Oldini olish qaytarishdan arzon"]]}
]},
{id:"B08",name:"Tavsiya tizimi",em:"🤝",c:"#15B67A",subs:[
 {s:"Tavsiya va NPS",rc:"Tavsiya oqimi boshqarilmaydi, tabiiy holatga qoldirilgan",im:"Eng arzon mijoz oqimi tizimsiz va o‘lchovsiz qoladi",so:"NPS va tavsiya (referral) dasturi",dl:"NPS so‘rovnomasi, tavsiya dasturi mexanikasi, bonus modeli, tracking",kpi:"Tavsiya orqali kelgan mijozlar ulushi ≥20%",ow:"Marketing rahbari",dy:21,ef:2,ip:4,srv:"SRV_NPS",q:[
  ["NPS (tavsiya qilish indeksi) o‘lchanadimi?",4,"NPS sadoqatning asosiy o‘lchovi"],
  ["Rasmiy tavsiya (referral) dasturi mavjudmi?",4,"Dasturi yo‘q tavsiya tasodifiy bo‘ladi"],
  ["Tavsiya qilgan mijoz uchun bonus yoki rag‘bat bormi?",3,"Rag‘bat tavsiya sonini oshiradi"],
  ["Mijozdan tavsiya so‘rash sotuv jarayoniga kiritilganmi?",4,"So‘ralmagan tavsiya kelmaydi"],
  ["Tavsiya orqali kelgan mijozlar alohida hisobga olinadimi?",4,"Hisobsiz kanal boshqarilmaydi"],
  ["Hamkorlik (partnership yoki affiliate) dasturi bormi?",3,"Hamkor kanali yangi oqim ochadi"],
  ["Mijozlardan Google Review qoldirish so‘raladimi?",3,"Sharh lokal qidiruvda ishonch beradi"],
  ["Eng sodiq mijozlar alohida ajratilganmi?",2,"Ambassadorlar eng kuchli kanal"]]}
]},
{id:"B09",name:"Operatsion tizim",em:"⚙️",c:"#F5A524",subs:[
 {s:"Jarayonlar va SOP",rc:"Biznes jarayonlar hujjatlashtirilmagan, bilim faqat xodimlarda saqlanadi",im:"Sifat xodimga bog‘liq bo‘lib qoladi, masshtablash imkonsiz",so:"SOP va biznes jarayonlar reglamenti",dl:"Jarayonlar xaritasi, SOP hujjatlari, checklistlar, jarayon egalari",kpi:"Asosiy jarayonlarning ≥80% SOP bilan qamralishi",ow:"Operatsion rahbar",dy:45,ef:4,ip:5,srv:"SRV_SOP",q:[
  ["Kompaniyaning asosiy biznes jarayonlari yozma tavsiflanganmi?",5,"Yozilmagan jarayon takrorlanmaydi"],
  ["Har bir jarayon uchun mas’ul (jarayon egasi) belgilanganmi?",4,"Egasiz jarayon buziladi"],
  ["Takrorlanadigan ishlar uchun checklist mavjudmi?",4,"Checklist xatoni kamaytiradi"],
  ["Yangi xodim SOP orqali ishni mustaqil o‘rgana oladimi?",4,"SOP bilimni tizimda saqlaydi"],
  ["Jarayonlar bo‘yicha bajarilish muddati (SLA) belgilanganmi?",3,"Muddatsiz jarayon cho‘ziladi"],
  ["Jarayonlardagi «tor joylar» (bottleneck) aniqlanganmi?",4,"Tor joy butun tizimni sekinlashtiradi"],
  ["Jarayonlar yiliga kamida bir marta qayta ko‘rib chiqiladimi?",3,"Eskirgan jarayon samarasizlik keltiradi"]]},
 {s:"Sifat nazorati",rc:"Sifat nazorati tizimi qurilmagan",im:"Xatolar mijozga yetib boradi, qayta ishlash xarajati oshadi",so:"Sifat nazorati tizimi",dl:"Sifat mezonlari, nazorat nuqtalari, xatolar reyestri",kpi:"Takroriy xatolar soni oyiga ≤N",ow:"Operatsion rahbar",dy:30,ef:3,ip:4,srv:"SRV_SOP",q:[
  ["Xizmat yoki mahsulot sifati mezonlari yozma belgilanganmi?",4,"Mezonsiz sifat sub'ektiv"],
  ["Sifat nazorati bosqichlari mavjudmi?",4,"Nazoratsiz xato mijozga yetadi"],
  ["Xatolar qayd qilinadi va tahlil qilinadimi?",4,"Qayd qilinmagan xato takrorlanadi"],
  ["Takroriy xatolar bo‘yicha oldini olish choralari ko‘riladimi?",4,"Sabab tuzatilmasa xato qaytadi"],
  ["Mijoz shikoyatlari reyestri yuritiladimi?",3,"Shikoyat yaxshilanish manbai"],
  ["Xodimlar ishi muntazam tekshiriladimi?",3,"Nazorat standartni ushlab turadi"]]},
 {s:"Avtomatlashtirish",rc:"Qo‘lda bajariladigan takroriy ishlar avtomatlashtirilmagan",im:"Vaqt va ish haqi behuda sarflanadi, inson xatosi ko‘payadi",so:"Jarayonlarni avtomatlashtirish",dl:"Avtomatlashtirish xaritasi, integratsiyalar, botlar va shablonlar",kpi:"Qo‘lda bajariladigan ishlarning ≥30% qisqarishi",ow:"Operatsion rahbar",dy:45,ef:4,ip:4,srv:"SRV_AI",q:[
  ["Takrorlanadigan ishlarning qaysilari avtomatlashtirilgani aniqlanganmi?",4,"Avtomatlashtirish tahlildan boshlanadi"],
  ["Hujjatlar uchun tayyor shablonlar mavjudmi?",3,"Shablon vaqt tejaydi"],
  ["Tizimlar o‘zaro integratsiya qilinganmi?",4,"Uzilgan tizim qo‘lda ish keltiradi"],
  ["Avtomatik hisobotlar shakllanadimi?",4,"Qo‘lda hisobot vaqt yeydi va xatoga moyil"],
  ["Mijozlarga avtomatik xabar yuborish sozlanganmi?",3,"Avtomatik aloqa unutishni yo‘q qiladi"]]}
]},
{id:"B10",name:"Moliya",em:"💰",c:"#15B67A",subs:[
 {s:"Boshqaruv hisoboti",rc:"Boshqaruv hisoboti yuritilmaydi, qarorlar taxminga asoslanadi",im:"Foyda manbai noma’lum, zarar kech aniqlanadi",so:"Management Finance System",dl:"P&L, Cash Flow, Balans, reja/fakt va moliyaviy dashboard",kpi:"Hisobot har oy 5-kungacha tayyor bo‘lishi",ow:"Moliya rahbari",dy:30,ef:4,ip:5,srv:"SRV_FIN",q:[
  ["Oylik foyda va zarar (P&L) hisoboti yuritiladimi?",5,"P&L biznes sog‘lig‘ining asosi"],
  ["Pul oqimi (Cash Flow) hisoboti yuritiladimi?",5,"Foydali biznes ham pulsiz qolishi mumkin"],
  ["Xarajatlar toifalarga ajratib hisobga olinadimi?",4,"Toifasiz xarajat boshqarilmaydi"],
  ["Daromad yo‘nalishlar bo‘yicha ajratib hisoblanadimi?",4,"Qaysi yo‘nalish foyda berishi ko‘rinishi kerak"],
  ["Rahbar oylik moliyaviy natijani 5 kun ichida ko‘radimi?",4,"Kechikkan hisobot qarorga yaramaydi"],
  ["Shaxsiy va biznes pullari ajratilganmi?",4,"Aralashuv haqiqiy natijani yashiradi"],
  ["Moliyaviy dashboard mavjudmi?",3,"Vizual hisobot tez qaror beradi"]]},
 {s:"Byudjet va reja/fakt",rc:"Byudjet tuzilmaydi yoki bajarilishi nazorat qilinmaydi",im:"Xarajatlar nazoratdan chiqadi, rejalar bajarilmaydi",so:"Byudjetlashtirish va reja/fakt nazorati",dl:"Yillik va oylik byudjet, reja/fakt hisoboti, chetlanish tahlili",kpi:"Byudjetdan chetlanish ≤10%",ow:"Moliya rahbari",dy:21,ef:3,ip:4,srv:"SRV_FIN",q:[
  ["Yillik yoki oylik byudjet tuziladimi?",4,"Byudjet moliyaviy rejaning asosi"],
  ["Reja va fakt taqqoslanadimi?",5,"Taqqoslashsiz nazorat yo‘q"],
  ["Chetlanish sabablari tahlil qilinadimi?",4,"Sabab bilinmasa xato takrorlanadi"],
  ["Yirik xarajatlar uchun tasdiqlash tartibi bormi?",4,"Nazoratsiz xarajat oshib ketadi"],
  ["Keyingi 3 oy uchun pul oqimi prognozi tuziladimi?",4,"Prognoz kassa uzilishini oldini oladi"]]},
 {s:"Birlik iqtisodiyoti",rc:"Birlik iqtisodiyoti (unit economics) hisoblanmagan",im:"Har bir sotuvdan foyda bor-yo‘qligi noma’lum",so:"Unit economics modeli",dl:"Tannarx, gross/net margin, CAC, LTV, break-even hisob-kitobi",kpi:"LTV/CAC ≥ 3",ow:"Moliya rahbari",dy:21,ef:3,ip:5,srv:"SRV_FIN",q:[
  ["Mahsulot yoki xizmat tannarxi hisoblanganmi?",5,"Tannarxsiz narx tasodifiy"],
  ["Gross margin (yalpi foyda) hisoblanadimi?",4,"Margin foyda manbaini ko‘rsatadi"],
  ["Net margin (sof foyda) hisoblanadimi?",4,"Sof foyda haqiqiy natija"],
  ["Break-even (zararsizlik nuqtasi) aniqlanganmi?",4,"Minimal reja shu nuqtadan boshlanadi"],
  ["Har bir mahsulot/xizmat foydaliligi alohida baholanadimi?",4,"Zarar keltiruvchi yo‘nalish aniqlanishi kerak"],
  ["Narx belgilash metodikasi mavjudmi?",3,"Metodikasiz narx his-tuyg‘uga asoslanadi"]]},
 {s:"Debitor va kreditor",rc:"Qarzdorlik nazorati tizimlashtirilmagan",im:"Pul aylanmasi sekinlashadi, kassa uzilishi xavfi oshadi",so:"Debitor va kreditor nazorati",dl:"Qarzdorlik reyestri, undirish tartibi, to‘lov jadvali",kpi:"Muddati o‘tgan debitor ≤5%",ow:"Moliya rahbari",dy:14,ef:2,ip:4,srv:"SRV_FIN",q:[
  ["Mijozlar qarzdorligi (debitor) reyestri yuritiladimi?",4,"Nazoratsiz qarz qaytmaydi"],
  ["Qarzni undirish tartibi belgilanganmi?",4,"Tartibsiz undirish natijasiz"],
  ["Yetkazib beruvchilarga qarz (kreditor) nazorat qilinadimi?",3,"Kechikkan to‘lov hamkorlikni buzadi"],
  ["To‘lov shartlari shartnomada aniq belgilanganmi?",4,"Noaniq shart nizoga olib keladi"]]}
]},
{id:"B11",name:"Raqamli tizimlar va AI",em:"🤖",c:"#7C4DFF",subs:[
 {s:"Raqamli infratuzilma",rc:"Kompaniya raqamli tizimlari yagona arxitekturaga birlashtirilmagan",im:"Ma’lumot tarqoq, hisobotlar qo‘lda yig‘iladi, xato ehtimoli yuqori",so:"Raqamli infratuzilma va integratsiyalar",dl:"Tizimlar xaritasi, integratsiyalar, kirish huquqlari, ma’lumot standartlari",kpi:"Qo‘lda ma’lumot ko‘chirish 0 ga yaqin",ow:"IT mas’uli",dy:45,ef:4,ip:4,srv:"SRV_CRM",q:[
  ["Kompaniyada qanday raqamli tizimlar ishlatilishi ro‘yxatlanganmi?",3,"Xaritasiz arxitektura qurilmaydi"],
  ["CRM yoki ERP tizimi mavjudmi?",5,"Asosiy boshqaruv tizimi"],
  ["Tizimlar bir-biri bilan integratsiya qilinganmi?",4,"Uzilish qo‘lda ish keltiradi"],
  ["Xodimlarning tizimlarga kirish huquqlari boshqariladimi?",4,"Nazoratsiz kirish xavfsizlik riski"],
  ["Ma’lumotlarning zaxira nusxasi muntazam olinadimi?",5,"Zaxirasiz ma’lumot yo‘qolishi mumkin"],
  ["Tizimlardan foydalanish bo‘yicha xodimlar o‘qitilganmi?",3,"O‘rgatilmagan tizim ishlatilmaydi"]]},
 {s:"Data va dashboard",rc:"Boshqaruv qarorlari uchun yagona ma’lumot manbai yo‘q",im:"Turli bo‘limlar turli raqam aytadi, qaror sekinlashadi",so:"Boshqaruv dashboardi",dl:"Asosiy KPI dashboard, avtomatik ma’lumot yig‘ish, hisobot ritmi",kpi:"Dashboard kunlik yangilanishi",ow:"IT mas’uli",dy:30,ef:3,ip:4,srv:"SRV_FIN",q:[
  ["Rahbar uchun yagona boshqaruv dashboardi mavjudmi?",4,"Dashboard holatni 30 soniyada ko‘rsatadi"],
  ["Hisobotlar avtomatik shakllanadimi?",4,"Qo‘lda hisobot kech va xatoli"],
  ["Ma’lumotlar sifati muntazam tekshiriladimi?",3,"Sifatsiz data noto‘g‘ri qaror beradi"],
  ["Asosiy ko‘rsatkichlar (KPI) ro‘yxati belgilanganmi?",4,"Hammasi emas, muhimi o‘lchanadi"],
  ["Tarixiy ma’lumotlar saqlanadi va taqqoslanadimi?",3,"Dinamika tendensiyani ko‘rsatadi"]]},
 {s:"Omnikanal muloqot",rc:"Mijoz bilan muloqot kanallari tarqoq, yozishmalar saqlanmaydi",im:"Murojaatlar yo‘qoladi, javob tezligi nazorat qilinmaydi",so:"Chatplace — omnikanal muloqot tizimi",dl:"Barcha kanallarni bitta oynaga ulash, javob nazorati, yozishma arxivi",kpi:"Birinchi javob vaqti ≤15 daqiqa",ow:"Sotuv rahbari",dy:21,ef:3,ip:5,srv:"SRV_CHATPLACE",q:[
  ["Mijoz murojaatlari bitta tizimda birlashtirilganmi?",5,"Tarqoq kanal murojaat yo‘qotadi"],
  ["Yozishmalar arxivi saqlanadimi?",4,"Arxiv nizo va tahlil uchun kerak"],
  ["Javob berish tezligi o‘lchanadimi?",4,"Tezlik konversiyaga bevosita ta’sir qiladi"],
  ["Tayyor javob shablonlari mavjudmi?",3,"Shablon tezlikni oshiradi"],
  ["Xodim ketganda yozishmalar kompaniyada qoladimi?",4,"Aloqa tarixi aktiv hisoblanadi"]]},
 {s:"Sun’iy intellekt",rc:"AI imkoniyatlari biznes jarayonlariga joriy qilinmagan",im:"Raqobatchilarga nisbatan tezlik va xarajat bo‘yicha ortda qolish",so:"AI yechimlarini joriy qilish",dl:"AI qo‘llash xaritasi, avtomatik javob va tahlil yechimlari, xodimlar treningi",kpi:"AI yordamida tejalgan vaqt oyiga ≥N soat",ow:"IT mas’uli",dy:45,ef:3,ip:4,srv:"SRV_AI",q:[
  ["Kompaniyada AI qo‘llash mumkin bo‘lgan sohalar aniqlanganmi?",3,"Tahlil joriy qilishdan oldin keladi"],
  ["Mijozlarga javob berishda AI yordamchi ishlatiladimi?",3,"AI javob tezligini oshiradi"],
  ["Kontent tayyorlashda AI ishlatiladimi?",2,"AI kontent tannarxini kamaytiradi"],
  ["Ma’lumot tahlilida AI ishlatiladimi?",3,"AI tahlil vaqtini qisqartiradi"],
  ["Xodimlar AI vositalaridan foydalanishga o‘rgatilganmi?",3,"O‘rgatilmagan vosita ishlatilmaydi"],
  ["AI ishlatishda ma’lumot maxfiyligi qoidalari belgilanganmi?",3,"Maxfiylik buzilishi jiddiy risk"]]}
]},
{id:"B12",name:"Risk va nazorat",em:"🛡️",c:"#F0384B",subs:[
 {s:"Risklar va xavfsizlik",rc:"Risklar tizimli boshqarilmaydi, nazorat mexanizmlari qurilmagan",im:"Bitta hodisa biznesga jiddiy zarar yetkazishi mumkin",so:"Risk va nazorat tizimi",dl:"Risk reyestri, vakolatlar matritsasi, xavfsizlik qoidalari, favqulodda holat rejasi",kpi:"Kritik risklar bo‘yicha choralar 100% belgilanishi",ow:"Direktor",dy:30,ef:3,ip:5,srv:"SRV_RISK",q:[
  ["Kompaniyaning asosiy risklari ro‘yxatlanganmi?",4,"Nomlanmagan risk boshqarilmaydi"],
  ["Har bir risk uchun oldini olish chorasi belgilanganmi?",4,"Ro‘yxat o‘zi himoya qilmaydi"],
  ["Kompaniya bitta kritik xodimga bog‘liq emasmi?",5,"Bir shaxsga bog‘liqlik eng katta zaiflik"],
  ["Hujjat aylanishi tartibi belgilanganmi?",3,"Tartibsiz hujjat yo‘qoladi"],
  ["Shartnomalar yuridik jihatdan tekshiriladimi?",4,"Tekshirilmagan shartnoma xavf tug‘diradi"],
  ["Ma’lumotlarga kirish huquqlari cheklanganmi?",4,"Ortiqcha kirish sizib chiqish riski"],
  ["Muhim ma’lumotlarning zaxira nusxasi bormi?",5,"Zaxira — oxirgi himoya chizig‘i"],
  ["Favqulodda vaziyat uchun harakat rejasi mavjudmi?",3,"Reja vaqt va yo‘qotishni kamaytiradi"]]}
]}
];

/* ============================================================
   3. SOHA MODULLARI
   ============================================================ */
export const INDUSTRIES=[
 {k:"universal",n:"Universal",em:"🏢",d:"Faqat umumiy bloklar"},
 {k:"oquv",n:"O‘quv markaz",em:"🎓",d:"Ta’lim xizmatlari"},
 {k:"restoran",n:"Restoran / Ovqatlanish",em:"🍽️",d:"HoReCa"},
 {k:"savdo",n:"Savdo / Chakana",em:"🛒",d:"Do‘kon, market"},
 {k:"ishlab",n:"Ishlab chiqarish",em:"🏭",d:"Zavod, sex"},
 {k:"xizmat",n:"Xizmat ko‘rsatish",em:"🛠️",d:"Servis, ustaxona"},
 {k:"it",n:"IT / SaaS",em:"💻",d:"Dasturiy mahsulot"},
 {k:"klinika",n:"Klinika / Tibbiyot",em:"🏥",d:"Sog‘liqni saqlash"},
 {k:"konsalting",n:"Konsalting",em:"📊",d:"Professional xizmat"},
 {k:"qurilish",n:"Qurilish",em:"🏗️",d:"Loyiha va montaj"},
 {k:"kochmas",n:"Ko‘chmas mulk",em:"🏠",d:"Agentlik, qurilish sotuvi"},
 {k:"logistika",n:"Logistika",em:"🚚",d:"Tashish va ombor"}
];

export const MODULES={
 oquv:{name:"O‘quv markaz moduli",em:"🎓",subs:[
  {s:"O‘quv jarayoni",rc:"O‘quv jarayoni standartlashtirilmagan",im:"Natija o‘qituvchiga bog‘liq, o‘quvchi ketadi",so:"O‘quv metodikasi va standart tizimi",dl:"Kurs dasturi, dars strukturasi, baholash tizimi",kpi:"Kursni tugatish darajasi ≥80%",ow:"O‘quv bo‘limi",dy:30,ef:3,ip:5,srv:"SRV_SOP",q:[
   ["Har bir kurs uchun tasdiqlangan o‘quv dasturi mavjudmi?",5,"Dasturisiz natija tasodifiy"],
   ["Dars strukturasi standartlashtirilganmi?",4,"Standart sifatni tenglashtiradi"],
   ["O‘quvchilar bilimi muntazam baholanadimi?",4,"Baholanmagan natija ko‘rinmaydi"],
   ["O‘qituvchilar ishi baholanadimi (dars kuzatuvi)?",4,"O‘qituvchi sifati — asosiy omil"],
   ["Sinov darsi (trial lesson) stsenariysi mavjudmi?",5,"Sinov dars sotuv nuqtasi"],
   ["Davomat kuzatiladi va nazorat qilinadimi?",4,"Davomat pasayishi ketish signali"],
   ["Bitiruvchilar natijalari to‘planadimi?",4,"Natija eng kuchli sotuv argumenti"],
   ["O‘quvchining ota-onasi bilan aloqa tartibi bormi?",3,"Ota-ona qaror qabul qiluvchi"],
   ["O‘quvchi ketish sabablari qayd qilinadimi?",4,"Sabab bilinmasa churn kamaymaydi"],
   ["Guruh to‘ldirilishi (yuklama) kuzatiladimi?",4,"Bo‘sh joy — yo‘qotilgan daromad"],
   ["Keyingi bosqich kursga o‘tkazish tizimi bormi?",4,"Ichki o‘tkazish arzon sotuv"],
   ["O‘qituvchilar uchun muntazam trening bormi?",3,"Metodika yangilanib turishi kerak"]]}]},
 restoran:{name:"Restoran moduli",em:"🍽️",subs:[
  {s:"Oshxona va mahsulot",rc:"Oshxona jarayonlari va tannarx nazorati tizimlashtirilmagan",im:"Food cost oshadi, taom sifati beqaror bo‘ladi",so:"Oshxona standartlari va food cost nazorati",dl:"Texnologik kartalar, food cost hisobi, inventarizatsiya tartibi",kpi:"Food cost ≤30%",ow:"Osh oshpaz",dy:30,ef:3,ip:5,srv:"SRV_SOP",q:[
   ["Har bir taom uchun texnologik karta mavjudmi?",5,"Kartasiz sifat va tannarx beqaror"],
   ["Food cost (taom tannarxi) hisoblanadimi?",5,"Tannarxsiz foyda noma’lum"],
   ["Muntazam inventarizatsiya o‘tkaziladimi?",4,"Nazoratsiz ombor yo‘qotish keltiradi"],
   ["Chiqindi va yo‘qotishlar hisobga olinadimi?",4,"Chiqindi yashirin xarajat"],
   ["Yetkazib beruvchilar bilan shartnoma va narx nazorati bormi?",3,"Narx o‘zgarishi marginni yeydi"],
   ["Oziq-ovqat xavfsizligi qoidalari bajariladimi?",5,"Xavfsizlik buzilishi biznesni yopishi mumkin"],
   ["Menyu foydaliligi bo‘yicha tahlil qilinadimi?",4,"Zarar keltiruvchi pozitsiya bo‘lishi mumkin"]]},
  {s:"Zal va mehmon tajribasi",rc:"Xizmat ko‘rsatish standarti va zal aylanmasi boshqarilmaydi",im:"Mehmon qaytmaydi, stol aylanmasi past qoladi",so:"Xizmat standartlari va zal boshqaruvi",dl:"Ofitsiant skripti, xizmat standarti, bron tizimi",kpi:"Table turnover va CSAT o‘sishi",ow:"Zal menejeri",dy:21,ef:2,ip:4,srv:"SRV_CJM",q:[
   ["Ofitsiantlar uchun xizmat standarti va skript mavjudmi?",4,"Standart tajribani tenglashtiradi"],
   ["Stol aylanmasi (table turnover) kuzatiladimi?",4,"Aylanma daromadga bevosita ta’sir qiladi"],
   ["Bron (stol band qilish) tizimi mavjudmi?",3,"Bron yuklamani tekislaydi"],
   ["Yetkazib berish (delivery) jarayoni tartibga solinganmi?",4,"Delivery alohida jarayon"],
   ["Mehmonlardan fikr so‘raladimi?",4,"Fikr sifatni ushlab turadi"],
   ["O‘rtacha chek kuzatiladi va oshirish ustida ishlanadimi?",4,"Upsell o‘rtacha chekni oshiradi"],
   ["Doimiy mehmonlar uchun dastur bormi?",3,"Qaytgan mehmon arzonroq"]]}]},
 savdo:{name:"Savdo / Chakana moduli",em:"🛒",subs:[
  {s:"Assortiment va ombor",rc:"Assortiment va ombor qoldig‘i tizimli boshqarilmaydi",im:"Pul tovarda qotib qoladi yoki sotiladigan tovar tugab qoladi",so:"Assortiment va ombor boshqaruvi",dl:"ABC-tahlil, qoldiq normalari, buyurtma tartibi",kpi:"Tovar aylanmasi o‘sishi, out-of-stock ≤5%",ow:"Savdo rahbari",dy:30,ef:3,ip:5,srv:"SRV_SOP",q:[
   ["Tovarlar bo‘yicha ABC-tahlil o‘tkaziladimi?",4,"Asosiy foyda kichik guruhdan keladi"],
   ["Ombor qoldiqlari real vaqtda ko‘rinadimi?",5,"Noaniq qoldiq sotuvni buzadi"],
   ["Minimal qoldiq normalari belgilanganmi?",4,"Normasiz tovar tugab qoladi"],
   ["Tovar aylanma tezligi hisoblanadimi?",4,"Sekin aylanma pulni qotiradi"],
   ["Muddati o‘tgan yoki qotib qolgan tovar nazorat qilinadimi?",4,"Qotgan tovar yashirin zarar"],
   ["Inventarizatsiya muntazam o‘tkaziladimi?",4,"Nazoratsiz kamomad o‘sadi"],
   ["Har bir tovar bo‘yicha margin hisoblanadimi?",4,"Marginsiz assortiment qarori noto‘g‘ri"]]},
  {s:"Do‘kon va sotuv nuqtasi",rc:"Sotuv nuqtasidagi jarayonlar standartlashtirilmagan",im:"Konversiya va o‘rtacha chek past qoladi",so:"Sotuv nuqtasi standartlari",dl:"Sotuvchi skripti, merchandayzing qoidalari, kassa tartibi",kpi:"Konversiya va o‘rtacha chek o‘sishi",ow:"Do‘kon menejeri",dy:21,ef:2,ip:4,srv:"SRV_SKRIPT",q:[
   ["Sotuvchilar uchun muloqot skripti mavjudmi?",4,"Skript konversiyani oshiradi"],
   ["Do‘kon tashrifchilari soni hisoblanadimi?",4,"Trafiksiz konversiya hisoblanmaydi"],
   ["Xarid konversiyasi (tashrif → xarid) o‘lchanadimi?",4,"Konversiya asosiy dastak"],
   ["Tovarlarni joylashtirish (merchandayzing) qoidalari bormi?",3,"Joylashuv sotuvga ta’sir qiladi"],
   ["Qo‘shimcha tovar taklif qilish (upsell) o‘rgatilganmi?",4,"Upsell chekni oshiradi"],
   ["Sodiqlik dasturi yoki mijoz kartasi mavjudmi?",3,"Baza qayta sotuv uchun kerak"]]}]},
 ishlab:{name:"Ishlab chiqarish moduli",em:"🏭",subs:[
  {s:"Ishlab chiqarish jarayoni",rc:"Ishlab chiqarish rejalashtirish va sifat nazorati tizimi zaif",im:"Braк va to‘xtash vaqti oshadi, muddatlar buziladi",so:"Ishlab chiqarish rejalashtirish va sifat tizimi",dl:"Ishlab chiqarish rejasi, texnologik xarita, sifat nazorati nuqtalari",kpi:"Brak ≤2%, muddatida yetkazish ≥95%",ow:"Ishlab chiqarish rahbari",dy:45,ef:4,ip:5,srv:"SRV_SOP",q:[
   ["Ishlab chiqarish rejasi tuziladimi?",5,"Rejasiz quvvat samarasiz ishlatiladi"],
   ["Har bir mahsulot uchun texnologik xarita mavjudmi?",5,"Xaritasiz sifat beqaror"],
   ["Brak darajasi hisoblanadimi?",5,"Brak to‘g‘ridan-to‘g‘ri zarar"],
   ["Uskunalar to‘xtash vaqti (downtime) kuzatiladimi?",4,"To‘xtash quvvat yo‘qotishi"],
   ["Profilaktik texnik xizmat jadvali bormi?",4,"Rejali xizmat avariyani oldini oladi"],
   ["Xomashyo sarfi normalari belgilanganmi?",4,"Normasiz sarf nazoratsiz"],
   ["Mahsulot tannarxi aniq hisoblanadimi?",5,"Tannarxsiz narx noto‘g‘ri"],
   ["Ishlab chiqarish quvvati va yuklama o‘lchanadimi?",4,"Bo‘sh quvvat — yo‘qotilgan daromad"],
   ["Mehnat xavfsizligi talablari bajariladimi?",4,"Xavfsizlik yuridik va inson riski"]]}]},
 xizmat:{name:"Xizmat ko‘rsatish moduli",em:"🛠️",subs:[
  {s:"Xizmat jarayoni",rc:"Xizmat ko‘rsatish jarayoni va muddatlari standartlashtirilmagan",im:"Muddat buziladi, mijoz noroziligi oshadi",so:"Xizmat standartlari va SLA tizimi",dl:"Xizmat jarayoni xaritasi, SLA, ish buyurtmasi shakli",kpi:"SLA bajarilishi ≥95%",ow:"Operatsion rahbar",dy:30,ef:3,ip:4,srv:"SRV_SOP",q:[
   ["Xizmat ko‘rsatish jarayoni bosqichlarga ajratilganmi?",5,"Bosqichsiz jarayon nazoratsiz"],
   ["Har bir xizmat uchun bajarilish muddati (SLA) belgilanganmi?",4,"Muddatsiz ish cho‘ziladi"],
   ["Ish buyurtmasi rasmiy hujjat bilan qabul qilinadimi?",4,"Og‘zaki kelishuv nizoga olib keladi"],
   ["Ustalar ishi sifat bo‘yicha tekshiriladimi?",4,"Tekshirilmagan ish qayta kelishga sabab"],
   ["Kafolat shartlari yozma belgilanganmi?",4,"Kafolat ishonch beradi"],
   ["Ish narxi standart prays asosida belgilanadimi?",4,"Har xil narx noroziliк keltiradi"],
   ["Xizmatdan keyin mijozdan fikr so‘raladimi?",3,"Fikr sifatni ushlab turadi"]]}]},
 it:{name:"IT / SaaS moduli",em:"💻",subs:[
  {s:"Mahsulot va metrikalar",rc:"Mahsulot metrikalari va onboarding jarayoni boshqarilmaydi",im:"Churn yuqori, o‘sish prognoz qilinmaydi",so:"Product analytics va onboarding tizimi",dl:"Metrikalar to‘plami, onboarding oqimi, support jarayoni",kpi:"Oylik churn ≤5%, activation ≥60%",ow:"Product owner",dy:45,ef:4,ip:5,srv:"SRV_CRM",q:[
   ["MRR/ARR (takroriy daromad) hisoblanadimi?",5,"SaaS asosiy ko‘rsatkichi"],
   ["Churn darajasi o‘lchanadimi?",5,"Churn o‘sishni to‘xtatadi"],
   ["Foydalanuvchi onboarding oqimi ishlab chiqilganmi?",5,"Onboarding activationni belgilaydi"],
   ["Activation (birinchi qiymatga yetish) o‘lchanadimi?",4,"Activation churnni oldindan ko‘rsatadi"],
   ["Mahsulot analitikasi (foydalanish statistikasi) yig‘iladimi?",4,"Ma’lumotsiz mahsulot qarori taxmin"],
   ["Support murojaatlari qayd qilinadi va tahlil qilinadimi?",4,"Support mahsulot muammosini ko‘rsatadi"],
   ["Uptime (ishlash barqarorligi) kuzatiladimi?",4,"Uzilish ishonchni yo‘qotadi"],
   ["Mahsulot rivojlanish yo‘l xaritasi (roadmap) mavjudmi?",4,"Roadmapsiz rivojlanish tasodifiy"],
   ["Foydalanuvchi fikrlari mahsulotga kiritiladimi?",3,"Fikr mahsulotni yaxshilaydi"]]}]},
 klinika:{name:"Klinika moduli",em:"🏥",subs:[
  {s:"Bemor tajribasi va tibbiy jarayon",rc:"Bemor yo‘li va tibbiy hujjat aylanishi standartlashtirilmagan",im:"Bemor qaytmaydi, yuridik risk oshadi",so:"Bemor yo‘li va klinika standartlari",dl:"Yozilish tartibi, qabul standarti, hujjat aylanishi, keyingi kuzatuv",kpi:"Qayta murojaat ulushi ≥40%",ow:"Bosh shifokor",dy:30,ef:3,ip:5,srv:"SRV_CJM",q:[
   ["Bemorni yozib olish tizimi (jadval) mavjudmi?",5,"Tartibsiz navbat tajribani buzadi"],
   ["Qabul jarayoni standartlashtirilganmi?",4,"Standart sifatni tenglashtiradi"],
   ["Bemor kartasi elektron shaklda yuritiladimi?",4,"Qog‘oz karta yo‘qoladi"],
   ["Kutish vaqti o‘lchanadimi?",3,"Uzoq kutish asosiy norozilik sababi"],
   ["Davolashdan keyin bemor bilan qayta aloqa qilinadimi?",4,"Kuzatuv natijani mustahkamlaydi"],
   ["Tibbiy hujjatlar talab darajasida rasmiylashtiriladimi?",5,"Hujjat yuridik himoya"],
   ["Sanitariya va xavfsizlik talablari bajariladimi?",5,"Buzilish faoliyatni to‘xtatishi mumkin"],
   ["Shifokorlar malakasini oshirish rejasi bormi?",3,"Malaka xizmat sifatini belgilaydi"],
   ["Bemorlardan fikr va sharh yig‘iladimi?",4,"Sharh yangi bemor keltiradi"]]}]},
 konsalting:{name:"Konsalting moduli",em:"📊",subs:[
  {s:"Loyiha va metodologiya",rc:"Loyiha boshqaruvi va metodologiya hujjatlashtirilmagan",im:"Loyiha muddati va byudjeti buziladi, natija isbotlanmaydi",so:"Loyiha boshqaruvi va metodologiya tizimi",dl:"Loyiha shabloni, bosqichlar, deliverable ro‘yxati, natija hisoboti",kpi:"Loyihalarni muddatida yakunlash ≥90%",ow:"Loyiha rahbari",dy:30,ef:3,ip:5,srv:"SRV_SOP",q:[
   ["Loyiha bosqichlari va deliverablelar yozma belgilanadimi?",5,"Noaniq hajm nizoga olib keladi"],
   ["Har bir loyiha uchun mas’ul rahbar tayinlanadimi?",4,"Egasiz loyiha kechikadi"],
   ["Loyiha muddati va byudjeti kuzatiladimi?",4,"Nazoratsiz loyiha zarar keltiradi"],
   ["Kompaniyaning o‘z metodologiyasi hujjatlashtirilganmi?",4,"Metodologiya narxni asoslaydi"],
   ["Mijozga natija hisoboti taqdim etiladimi?",5,"Hisobot qiymatni ko‘rsatadi"],
   ["Loyiha yakunida mijoz qoniqishi o‘lchanadimi?",4,"Qoniqish qayta sotuv asosi"],
   ["Bajarilgan loyihalar case study sifatida rasmiylashtiriladimi?",4,"Case study yangi mijoz keltiradi"],
   ["Ekspertlar yuklamasi rejalashtiriladimi?",3,"Ortiqcha yuklama sifatni tushiradi"]]}]},
 qurilish:{name:"Qurilish moduli",em:"🏗️",subs:[
  {s:"Loyiha va smeta",rc:"Loyiha smetasi va muddat nazorati tizimlashtirilmagan",im:"Smetadan chiqish va kechikish foydani yeydi",so:"Loyiha va smeta nazorati tizimi",dl:"Smeta shabloni, ish jadvali, material hisobi, bajarilgan ish dalolatnomasi",kpi:"Smetadan chetlanish ≤10%",ow:"Loyiha rahbari",dy:45,ef:4,ip:5,srv:"SRV_SOP",q:[
   ["Har bir obyekt uchun batafsil smeta tuziladimi?",5,"Smetasiz foyda noma’lum"],
   ["Ish jadvali (grafik) tuziladi va kuzatiladimi?",5,"Kechikish jarima va zarar keltiradi"],
   ["Material sarfi normalari belgilangan va nazorat qilinadimi?",5,"Nazoratsiz material yo‘qoladi"],
   ["Bajarilgan ishlar dalolatnoma bilan rasmiylashtiriladimi?",4,"Hujjatsiz ish to‘lanmasligi mumkin"],
   ["Subpudratchilar bilan shartnoma va nazorat tizimi bormi?",4,"Subpudratchi riski loyihaga o‘tadi"],
   ["Obyekt bo‘yicha foydalilik alohida hisoblanadimi?",5,"Zararli obyekt aniqlanishi kerak"],
   ["Mehnat xavfsizligi talablari bajariladimi?",5,"Baxtsiz hodisa eng katta risk"],
   ["Buyurtmachi bilan o‘zgarishlar rasmiy kelishiladimi?",4,"Kelishilmagan o‘zgarish zarar keltiradi"]]}]},
 kochmas:{name:"Ko‘chmas mulk moduli",em:"🏠",subs:[
  {s:"Obyekt bazasi va bitim",rc:"Obyektlar bazasi va bitim jarayoni tizimlashtirilmagan",im:"Bitimlar yo‘qoladi, agent ketganda baza yo‘qoladi",so:"Obyekt bazasi va bitim boshqaruvi",dl:"Yagona obyekt bazasi, ko‘rsatuv tartibi, bitim checklisti",kpi:"Ko‘rsatuv → bitim konversiyasi o‘sishi",ow:"Sotuv rahbari",dy:30,ef:3,ip:5,srv:"SRV_CRM",q:[
   ["Barcha obyektlar yagona bazada saqlanadimi?",5,"Tarqoq baza bitim yo‘qotadi"],
   ["Obyektlar bo‘yicha to‘liq ma’lumot va foto mavjudmi?",4,"Sifatsiz e’lon murojaat bermaydi"],
   ["Obyektni ko‘rsatish (pokaz) jarayoni standartlashtirilganmi?",4,"Ko‘rsatuv — asosiy sotuv nuqtasi"],
   ["Ko‘rsatuvdan bitimga konversiya hisoblanadimi?",4,"Konversiya zaif nuqtani ko‘rsatadi"],
   ["Bitim rasmiylashtirish checklisti mavjudmi?",4,"Yo‘qolgan hujjat bitimni buzadi"],
   ["Agent ketganda mijoz va obyekt bazasi kompaniyada qoladimi?",5,"Baza kompaniya aktivi"],
   ["Sotuvchi va xaridor bilan aloqa tarixi saqlanadimi?",4,"Tarix qayta bitim uchun kerak"]]}]},
 logistika:{name:"Logistika moduli",em:"🚚",subs:[
  {s:"Tashish va ombor",rc:"Tashish va ombor jarayonlari o‘lchanmaydi",im:"Yetkazib berish kechikadi, xarajat nazoratdan chiqadi",so:"Logistika jarayonlari va KPI tizimi",dl:"Marshrut rejalashtirish, yetkazish standartlari, ombor jarayonlari",kpi:"Muddatida yetkazish ≥95%",ow:"Logistika rahbari",dy:30,ef:3,ip:4,srv:"SRV_SOP",q:[
   ["Yetkazib berish muddatlari belgilangan va kuzatiladimi?",5,"Muddat asosiy sifat mezoni"],
   ["Muddatida yetkazish foizi hisoblanadimi?",5,"O‘lchovsiz sifat boshqarilmaydi"],
   ["Marshrutlar rejalashtiriladi va optimallashtiriladimi?",4,"Optimallashtirish xarajatni kamaytiradi"],
   ["Har bir reys bo‘yicha xarajat hisoblanadimi?",4,"Xarajatsiz narx noto‘g‘ri"],
   ["Yuk shikastlanishi va yo‘qotishlar qayd qilinadimi?",4,"Yo‘qotish yashirin zarar"],
   ["Ombor jarayonlari (qabul, joylashtirish, jo‘natish) tartibga solinganmi?",4,"Tartibsiz ombor xato keltiradi"],
   ["Transport texnik holati nazorat qilinadimi?",3,"Nosozlik reysni buzadi"],
   ["Mijoz yukni kuzata oladimi (tracking)?",3,"Shaffoflik ishonch beradi"]]}]}
};
export const CORE_BY_IND={universal:CORE};
