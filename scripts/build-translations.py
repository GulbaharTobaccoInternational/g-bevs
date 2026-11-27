"""Build editable multilingual seed records from preserved company text and AI drafts."""
import json
import re
from pathlib import Path

base = Path('docs/translations')
source = json.loads((base / 'company-source.json').read_text())
docs = json.loads((base / 'english-seed.json').read_text())
dictionary = {}
origins = {}

def pairs(text):
    for line in text.strip().splitlines():
        if not line.strip(): continue
        parts = line.split('|')
        if len(parts) != 3: raise ValueError(line)
        en, fa, ps = [v.replace('\\n', '\n') for v in parts]
        dictionary[en] = [fa, ps]

pairs(r'''
Sippy Juices|جوس‌های Sippy|د Sippy جوسونه
Sippy|Sippy|Sippy
Chillup|Chillup|Chillup
Milano Energy Drinks|نوشیدنی‌های انرژی‌زای Milano|د Milano انرژي څښاک
MILANO|MILANO|MILANO
Website navigation|منوی وب‌سایت|د وېبپاڼې غورنۍ
Home|صفحهٔ اصلی|کورپاڼه
Products|محصولات|محصولات
Contact|تماس با ما|له موږ سره اړیکه
Open menu|باز کردن منو|غورنۍ پرانیزئ
Close menu|بستن منو|غورنۍ وتړئ
Language|زبان|ژبه
English|English|English
Dari|دری|دری
Pashto|پښتو|پښتو
Back to collection|بازگشت به مجموعه|ټولو محصولاتو ته ستنېدل
Previous product|محصول قبلی|مخکینی محصول
Next product|محصول بعدی|راتلونکی محصول
G-Bevs|G-Bevs|G-Bevs
G-BEVS|G-BEVS|G-BEVS
BEVERAGES|نوشیدنی‌ها|څښاکونه
This translation is not published yet. English content is shown.|این ترجمه هنوز نشر نشده است. متن انگلیسی نمایش داده می‌شود.|دا ژباړه لا نه ده خپره شوې. انګلیسي متن ښودل کېږي.
Content is being prepared.|محتوا در حال آماده شدن است.|منځپانګه چمتو کېږي.
View English|نمایش انگلیسی|انګلیسي وګورئ
Draft preview — only visible to signed-in staff.|پیش‌نمایش مسوده، تنها برای کارمندان واردشده.|د مسودې مخکتنه، یوازې ننوتي کارکوونکي یې لیدلی شي.
G-Bevs Beverages|نوشیدنی‌های G-Bevs|د G-Bevs څښاکونه
Soft Drinks|نوشیدنی‌های گازدار|ګاز لرونکي څښاکونه
Energy Drinks|نوشیدنی‌های انرژی‌زا|انرژي څښاکونه
LIVE\nCHILL|زندگی کن\nخوش باش|ژوند وکړه\nارام اوسه
The interactive website of Sippy juices collection|وب‌سایت تعاملی مجموعهٔ جوس‌های Sippy|د Sippy جوسونو د ټولګې متقابله وېبپاڼه
Naturally|به سادگی|په ساده ډول
Explore Flavors >|طعم‌ها را کشف کنید|خوندونه وپلټئ
Your daily pause|وقفهٔ دلخواه روز شما|ستاسې د ورځې دمه
Full of flavour|سرشار از طعم|له خوند څخه ډک
Fruit-inspired character|رنگ و حال میوه‌ای|مېوه‌ییز رنګ او خوند
A handy pack|بسته‌بندی مناسب|مناسبه بسته
A colourful fruity taste in every sip.|طعمی رنگین و میوه‌ای در هر جرعه.|په هر ګوټ کې رنګین مېوه‌ییز خوند.
An everyday pause with a fruity character.|وقفه‌ای روزمره با حال و هوای میوه‌ای.|هره ورځ له مېوه‌ییز خوند سره یوه دمه.
Full mango character|طعم دلخواه ام|د ام ځانګړی خوند
A fruity moment|لحظه‌ای میوه‌ای|یوه مېوه‌ییزه شېبه
Made for your moments|همراه لحظه‌های شما|ستاسې د شېبو ملګری
A citrus moment|لحظه‌ای با طعم لیمو|له لیمويي خوند سره یوه شېبه
DISTINCTIVE\nFLAVOUR|طعمی\nمتفاوت|ځانګړی\nخوند
YOUR\nMOMENT|لحظهٔ\nشما|ستاسې\nشېبه
For the occasions you make|برای لحظه‌هایی که می‌سازید|د هغو شېبو لپاره چې تاسې یې جوړوئ
TAKE A\nPAUSE|کمی\nدرنگ کن|یوه\nدمه واخلئ
Make time for yourself|برای خود وقت بگذارید|ځان ته وخت ورکړئ
Bold character. Your own rhythm. Milano for the moments you make your own.|شخصیتی برجسته، آهنگ دلخواه شما. Milano همراه لحظه‌هایی که از آن خود می‌سازید.|ځانګړی رنګ، ستاسې خپل انداز. Milano د هغو شېبو ملګری دی چې تاسې یې خپلوي.
A bold companion for your own kind of moment.|همراهی برجسته برای لحظه‌های دلخواه شما.|ستاسې د خوښې د شېبو ځانګړی ملګری.
YOUR OWN PACE|آهنگ دلخواه تو|ستاسې خپل انداز
YOUR NEXT MOMENT|لحظهٔ بعدی تو|ستاسې بله شېبه
KEEP MOVING|به پیش برو|مخ پر وړاندې ځئ
DISTINCTIVE STYLE|سبکی متفاوت|ځانګړی سبک
CHARACTER|شخصیت|ځانګړتیا
MOMENTS|لحظه‌ها|شېبې
STYLE|سبک|سبک
Bold by design|طراحی برجسته|ځانګړې بڼه
For your kind of day|برای روز دلخواه تو|ستاسې د خوښې ورځې لپاره
Make it yours|از آن خود بساز|خپل یې کړئ
Clean lines.\nBold character.|خطوط ساده.\nشخصیتی برجسته.|ساده کرښې.\nځانګړی رنګ.
Orange Nectar|نکتار مالته|د مالټې نکتار
Orange|مالته|مالټه
Peach Nectar|نکتار شفتالو|د شفتالو نکتار
Peach|شفتالو|شفتالو
Tropical Nectar|نکتار میوه‌های استوایی|د استوایي مېوو نکتار
Tropical|استوایی|استوایي
Guava Nectar|نکتار امرود|د امرودو نکتار
Guava|امرود|امرود
Chaunsa Mango Nectar|نکتار ام چونسا|د چونسې ام نکتار
CHAUNSA|چونسا|چونسه
Mango|ام|ام
Apple Fruit Drink|نوشیدنی میوه‌ای سیب|د مڼې مېوه‌ییز څښاک
Apple|سیب|مڼه
Mango Fruit Drink|نوشیدنی میوه‌ای ام|د ام مېوه‌ییز څښاک
Mango Colada Fruit Drink|نوشیدنی میوه‌ای ام کولادا|د ام کولادا مېوه‌ییز څښاک
Mango Colada|ام کولادا|ام کولادا
Tropical Fruit Drink|نوشیدنی میوه‌های استوایی|د استوایي مېوو څښاک
Milano Classic|Milano کلاسیک|Milano کلاسیک
Chillup Lemon & Lime|Chillup لیمو|Chillup لیمو
LEMON & LIME|لیمو|لیمو
Find your flavour moment|لحظهٔ دلخواه خود را پیدا کنید|د خپلې خوښې خوند ومومئ
A familiar flavour with its own colourful character.|طعمی آشنا با رنگ و حال ویژهٔ خود.|اشنا خوند له خپل ځانګړي رنګ سره.
Take a pause|کمی درنگ کنید|یوه دمه واخلئ
Make space for a break in your day.|در روز خود جایی برای استراحت بگذارید.|په خپله ورځ کې د دمې لپاره وخت پیدا کړئ.
Your own rhythm|آهنگ دلخواه شما|ستاسې خپل انداز
Enjoy it your way, wherever the day takes you.|هر جا که روز شما را می‌برد، به شیوهٔ دلخواه لذت ببرید.|ورځ مو چې هر ځای ته بیايي، په خپل انداز ترې خوند واخلئ.
Share the moment|لحظه را شریک سازید|شېبه شریکه کړئ
Bring a little more character to time together.|به لحظه‌های باهم بودن رنگ تازه ببخشید.|ګډو شېبو ته یو نوی رنګ ورکړئ.
Your flavour.\nYour kind of day.|طعم دلخواه شما.\nروز دلخواه شما.|ستاسې خوند.\nستاسې د خوښې ورځ.
A pause between plans|وقفه‌ای میان برنامه‌ها|د بوختیاوو ترمنځ دمه
Time with friends|وقت با دوستان|له ملګرو سره وخت
A change of scene|تغییر حال و هوا|د چاپېریال بدلون
A moment of your own|لحظه‌ای برای خود|د ځان لپاره یوه شېبه
A little colour.\nAn everyday moment.|کمی رنگ.\nلحظه‌ای روزمره.|یو څه رنګ.\nهره ورځ یوه شېبه.
There is more than one way to enjoy the day. Find your moment and make it yours.|راه‌های زیادی برای لذت بردن از روز وجود دارد. لحظهٔ خود را پیدا کنید و از آن لذت ببرید.|له ورځې څخه د خوند اخیستلو ډېرې لارې شته. خپله شېبه ومومئ او خپله یې کړئ.
Pick your moment|لحظهٔ خود را انتخاب کنید|خپله شېبه وټاکئ
Find your favourite|طعم دلخواه خود را پیدا کنید|خپله خوښه ومومئ
Bring your own style|سبک خود را داشته باشید|خپل سبک وټاکئ
Enjoy the occasion|از این فرصت لذت ببرید|له شېبې خوند واخلئ
Chilled|سرد|یخ
Refreshing|طراوت‌بخش|تازه کوونکی
Flavour|طعم|خوند
A fruity taste made to be enjoyed.|طعمی میوه‌ای برای لذت بردن.|د خوند اخیستلو لپاره مېوه‌ییز خوند.
Best enjoyed cold for a crisp refresh.|برای لذت بیشتر، سرد بنوشید.|د لا ښه خوند لپاره یې یخ وڅښئ.
Light and fruity for everyday moments.|میوه‌ای و دلپذیر، همراه لحظه‌های روزمره.|مېوه‌ییز او خوندور، د ورځنیو شېبو ملګری.
Tropical sweetness that refreshes|شیرینی دلپذیر میوه‌های استوایی|د استوایي مېوو خوندوره خوږلني
Zesty and juicy for that citrus punch|طعمی دلپذیر با حال و هوای مرکبات|د لیمويي مېوو په شان خوږ تریو خوند
And More|و بیشتر|او نور
A perfect blend of tropical flavours|ترکیبی دلپذیر از طعم‌های استوایی|د استوایي خوندونو خوندور ترکیب
Make the moment yours|لحظه را از آن خود بسازید|شېبه خپله کړئ
An unmistakable look for your kind of occasion.|ظاهری متمایز برای لحظه‌های دلخواه شما.|ستاسې د خوښې د شېبو لپاره ځانګړې بڼه.
Your pace.\nYour moment.|آهنگ شما.\nلحظهٔ شما.|ستاسې انداز.\nستاسې شېبه.
From a change of scene to time with your favourite people, make the occasion your own.|از تغییر حال و هوا تا وقت‌گذرانی با عزیزان، لحظه را به شیوهٔ خود بسازید.|د چاپېریال له بدلولو تر خپلو عزیزانو سره وخت تېرولو پورې، شېبه په خپل انداز جوړه کړئ.
Make your next\nmoment count.|لحظهٔ بعدی را\nبه‌یادماندنی بسازید.|خپله بله شېبه\nد یاد وړ کړئ.
FAQ|پرسش‌های متداول|عامې پوښتنې
Terms & Conditions|شرایط و ضوابط|شرطونه او مقررات
Careers|فرصت‌های کاری|کاري فرصتونه
Offices|دفترها|دفترونه
Regulations|مقررات|مقررات
Certifications|تصدیق‌نامه‌ها|تصدیق‌لیکونه
Permissions|مجوزها|اجازې
01|۰۱|۰۱
CLASSIC|کلاسیک|کلاسیک
GREEN POWER|قدرت سبز|شین ځواک
ENERGY|انرژی|انرژي
PERFECTLY\nCARBONATED|گاز\nدلپذیر|خوندور\nګاز
Orange, with a sunny side.|مالته، با رنگ آفتاب.|مالټه، د لمر په رنګ.
Pour a brighter orange moment.|با طعم مالته، لحظه‌ای روشن‌تر بساز.|له مالټې سره خپله شېبه رنګینه کړه.
Peach in full colour.|شفتالو، سرشار از رنگ.|شفتالو، په بشپړ رنګ کې.
Make room for a peach moment.|برای یک لحظهٔ شفتالویی جا باز کن.|د شفتالو د خوند لپاره یوه شېبه پیدا کړه.
A whole world of fruit.|دنیایی از طعم‌های میوه‌ای.|د مېوه‌ییزو خوندونو یوه نړۍ.
Bright fruit. Brilliant moments.|میوه‌های رنگین. لحظه‌های دلنشین.|رنګینې مېوې. ښکلې شېبې.
Go your own guava way.|با طعم امرود، راه خود را برو.|له امرودو سره خپله لاره وټاکه.
A little guava. A great little pause.|کمی امرود. وقفه‌ای دلپذیر.|لږ امرود. یوه خوندوره دمه.
Apple, with a fresh outlook.|سیب، با نگاهی تازه.|مڼه، له نوې لیدنې سره.
Turn the page. Take an apple break.|صفحه را ورق بزن. با طعم سیب درنگ کن.|پاڼه واړوه. له مڼې سره دمه واخله.
Mango made for your moment.|طعم ام، همراه لحظهٔ تو.|د ام خوند، ستاسې د شېبې ملګری.
Bring a little mango to the day.|به روزت کمی طعم ام ببخش.|خپلې ورځې ته د ام خوند ورکړه.
Mango meets the colada mood.|ام و حال و هوای کولادا.|ام او د کولادا خوندور انداز.
A tropical twist on your day.|به روزت حال و هوای استوایی بده.|خپلې ورځې ته استوایي رنګ ورکړه.
Let your tropical side out.|حال و هوای استوایی‌ات را آزاد کن.|خپل استوایي انداز څرګند کړه.
A colourful escape, one sip away.|تنها یک جرعه تا لحظه‌ای رنگین.|تر یوې رنګینې شېبې یوازې یو ګوټ واټن.
Classic character. Your own rhythm.|شخصیت کلاسیک. آهنگ دلخواه تو.|کلاسیک رنګ. ستاسې خپل انداز.
Make your next moment Milano.|لحظهٔ بعدی‌ات را با Milano بساز.|خپله بله شېبه له Milano سره تېره کړه.
Lemon, lime and a moment to unwind.|طعم لیمو و لحظه‌ای آرامش.|د لیمو خوند او یوه ارامه شېبه.
Bring on the Chillup moment.|وقت یک لحظهٔ Chillup است.|اوس د Chillup شېبه ده.
''')

# Company translations are mapped to the actual CMS field vocabulary, not image lettering.
def company(en, fa, ps, page, widget_indices):
    dictionary[en] = [fa, ps]
    for i, loc in enumerate(['fa-AF', 'ps-AF']):
        w = source['pdf']['pages'][page-1]['widgets'][widget_indices[i]]
        originals = w['value']
        value = [fa, ps][i]
        origins[(en, loc)] = {
          'source': 'company-pdf' if value.strip() in originals else 'ai-corrected',
          'originalValue': originals,
          'sourceReference': f"Company PDF p.{page} / {w['name']}",
          'reviewStatus': 'company-provided' if value.strip() in originals else 'needs-review',
        }

company('Tropical\nGoodness','بهترین میوه‌های استوایی','د استوایي مېوو خوند',1,[0,1])
company('in Every Sip','در هر جرعه','په هر ګوټ کې',1,[0,1])
company('A refreshing blend of handpicked\ntropical fruits made for every moment.','ترکیبی گوارا از میوه‌های دست‌چین استوایی، مناسب هر لحظه.','د غوره شوو استوایي مېوو تازه او خوندور ترکیب، د هرې شېبې لپاره.',1,[0,1])
company('Best Served\nChilled','برای لذت بیشتر\nسرد بنوشید','د لا ښه خوند لپاره\nیخ یې وڅښئ',1,[2,3])
company('Real\nFruit','میوه‌های\nواقعی','سوچه\nمېوې',1,[4,5])
company('real refreshment','طراوت واقعی','رښتینی تازه‌والی',1,[4,5])
company('Bursting\nWith','سرشار از','ډک له',2,[0,1])
company('Natural Flavour','طعم طبیعی','طبیعي خوند',2,[0,1])
company('Every carton is filled with vibrant fruit\nflavours that taste fresh and satisfying.','هر بسته سرشار از طعم میوه‌ای دلپذیر است که حس تازگی می‌بخشد.','هره بسته له خوندور مېوه‌ییز خوند څخه ډکه ده چې تازه احساس درکوي.',2,[0,1])
company('Made\nFor','مناسب برای','مناسب د',2,[2,3])
company('Every Moment','هر لحظه','هرې شېبې لپاره',2,[2,3])
company("Whether you're at home or on the move,\nSippy is your perfect refreshment.",'چه در خانه باشید و چه بیرون، Sippy انتخابی دلپذیر برای لحظه‌های شماست.','که په کور کې یاست او که له کوره بهر، Sippy ستاسې د شېبو خوندور ملګری دی.',2,[2,3])
company('Bursting with Mango Goodness','سرشار از طعم ام','د ام له خوند څخه ډک',3,[0,1])
company('Sippy Mango Nectar brings the rich, tropical taste of mango to every sip. Smooth, fruity and refreshing.','نکتار ام Sippy طعم دلپذیر و استوایی ام را در هر جرعه به شما هدیه می‌دهد. گوارا، میوه‌ای و طراوت‌بخش.','د Sippy ام نکتار په هر ګوټ کې د ام خوندور او استوایي خوند درکوي. خوندور، مېوه‌ییز او تازه کوونکی.',3,[0,1])
company('Perfect for any time of the day','مناسب هر وقت روز','د ورځې د هر وخت لپاره مناسب',3,[4,5])
company('Great mango taste the whole family loves','طعم دلپذیر ام برای خانواده','د کورنۍ لپاره د ام خوندور خوند',3,[4,5])
company('On-the-go convenience','مناسب در رفت‌وآمد','د تګ راتګ پر مهال مناسب',3,[4,5])
company('Refreshment.\nThat Fits Your Life','طراوت هماهنگ\nبا زندگی شما','تازه‌والی\nستاسې له ژوند سره سم',3,[6,7])
company('Good for You.\nGood for Every Day.','برای لحظه‌های شما.\nبرای هر روز.','ستاسې د شېبو لپاره.\nد هرې ورځې لپاره.',4,[2,3])
company('LIVE','زندگی کن','ژوند وکړه',5,[0,1])
company('CHILL','خوش باش','ارام اوسه',5,[0,1])
company('LIVE LOUD','پرشور زندگی کن','په ولولو ژوند وکړه',5,[0,1])
company('Carbonated refreshment\nwith bold lemon lime flavour.','نوشیدنی گازدار و طراوت‌بخش\nبا طعم دلپذیر لیمو.','ګاز لرونکی، تازه کوونکی څښاک\nد لیمو له خوند سره.',5,[2,3])
company('REFRESHING TASTE','طعم طراوت‌بخش','تازه کوونکی خوند',5,[4,5])
company('ENERGIZING FIZZ','گاز دلپذیر','خوندور ګاز',5,[4,5])
company('MADE TO CHILL','برای آرامش شما','د ارامو شېبو لپاره',5,[4,5])
company('ONE FLAVOUR','یک طعم','یو خوند',5,[6,7])
company('PURE CHILL','آرامش خالص','سوچه ارامي',5,[6,7])
company('Bold lemon lime. Perfectly carbonated. Made to keep you cool, wherever you go.','طعم دلپذیر لیمو با گاز مناسب. همراه لحظه‌های آرام شما، هر جا که باشید.','د لیمو خوند له مناسب ګاز سره. هر چېرته چې یاست، ستاسې د ارامو شېبو ملګری.',5,[8,9])
company('PERFECTLY CARBONATED','گاز دلپذیر','خوندور ګاز',5,[10,11])
company('BOLD LEMON LIME','طعم برجستهٔ لیمو','د لیمو ځانګړی خوند',5,[10,11])
company('SERVE ICE COLD','سرد بنوشید','یخ یې وڅښئ',5,[10,11])
company('Sharp lemon lime\nwith a crisp finish.','طعم دلپذیر لیمو\nبا پایانی تازه.','د لیمو خوند\nله تازه پای سره.',6,[0,1])
company('Bubbles that energize\nyour every moment.','حباب‌های دلپذیر\nهمراه هر لحظهٔ شما.','خوندور حبابونه\nستاسې د هرې شېبې ملګري.',6,[0,1])
company('Whether it’s a party or\na break, Chillup fits in.','چه در مهمانی و چه هنگام استراحت،\nChillup همراه شماست.','که په مېلمستیا کې یاست او که د دمې پر مهال،\nChillup درسره دی.',6,[0,1])
company('BURST OF','موجی از','څپه د',7,[4,5])
company('CITRUS','طعم لیمو','لیمو خوند',7,[4,5])
company('A refreshing splash of lemon and lime\nthat awakens your senses.','ترکیبی طراوت‌بخش با طعم لیمو،\nبرای لحظه‌های دلخواه شما.','د لیمو یو خوندور ترکیب،\nستاسې د خوښې شېبو لپاره.',7,[4,5])
company('A crisp, refreshing taste','طعمی تازه و طراوت‌بخش','تازه او خوندور خوند',8,[0,1])
company('OWN THE','از آن خود کن','خپله یې کړه',9,[0,1])
company('POWER THROUGH EVERY MOMENT.','هر لحظه را با شور زندگی کن.','هره شېبه په ولولو تېره کړه.',9,[2,3])
company('CLASSIC ENERGY','انرژی کلاسیک','کلاسیک انرژي',10,[0,1])
company('IN MOTION','در حرکت','په خوځښت کې',10,[8,9])
company('For those who never slow down.\nKeep moving. Keep winning.','برای آنان که همواره پیش می‌روند.\nدر حرکت باش. به پیش برو.','د هغو کسانو لپاره چې تل مخکې ځي.\nپه خوځښت کې اوسه. مخ ته ځه.',10,[10,11])
company('TWO SIDES','دو روی','دوه اړخونه د',11,[0,1])
company('OF ENERGY','انرژی','انرژۍ',11,[0,1])
company('Choose your power.\nSame Milano. Different drive.','قدرت خود را انتخاب کنید.\nهمان Milano، با حال و هوایی متفاوت.','خپل ځواک وټاکئ.\nهماغه Milano، په بېل انداز.',11,[2,3])
company('Bold. Strong.\nUnstoppable.','برجسته. پرشور.\nهمواره در حرکت.','ځانګړی. پیاوړی.\nتل په خوځښت کې.',11,[4,5])
company('GET IN TOUCH','تماس با ما','له موږ سره اړیکه',11,[8,9])

# Newer September campaign wording takes priority over August experience cards.
def ppt(en, fa, ps, fa_shape, ps_shape):
    dictionary[en] = [fa, ps]
    for loc, slide, shape_name, value in [('fa-AF',4,fa_shape,fa),('ps-AF',3,ps_shape,ps)]:
        original = next((s['text'] for s in source['powerpoint']['slides'][slide-1]['shapes'] if s['name']==shape_name),'')
        origins[(en,loc)]={'source':'company-powerpoint' if original and value.strip() in original else 'ai-corrected' if original else 'ai-translation','originalValue':original,'sourceReference':f'Company PowerPoint slide {slide} / {shape_name}' if original else 'AI translation of Company PowerPoint slide 2 English artwork','reviewStatus':'company-provided' if original and value.strip() in original else 'needs-review'}

ppt('THE CHILL UP MOMENT','لحظه‌های Chillup','د Chillup شېبې','not-supplied','TextBox 5')
ppt('Made for your family. Made for your guests. Made for you.','برای خانوادهٔ شما، مهمانان شما و خود شما.','ستاسې، ستاسې د کورنۍ او ستاسې د مېلمنو لپاره.','not-supplied','TextBox 5')
ppt('FOR EVERY GATHERING','برای هر گردهمایی','د هرې راټولېدنې لپاره','TextBox 3','TextBox 6')
ppt('Eid, a wedding, or a simple evening at home. Chill Up belongs on every table.','در عیدها، محافل عروسی یا یک شام ساده با خانواده، Chillup زینت دسترخوان شماست.','په اخترونو، ودونو یا په کور کې د ماښام ډوډۍ پر مهال، Chillup ستاسې د دسترخوان ښکلا ده.','TextBox 3','TextBox 6')
ppt('FRESH TO THE LAST SIP','تازگی تا آخرین جرعه','تر وروستي څاڅکي تازه‌والی','TextBox 5','TextBox 9')
ppt('Crisp lemon-lime taste that stays fresh from the first sip to the last drop.','با طعم لیمویی، طراوت و تازگی را از اولین تا آخرین جرعه احساس کنید.','د لیمو خوند له لومړي ګوټ څخه تر وروستي څاڅکي د تازه‌والي احساس درکوي.','TextBox 5','TextBox 9')
ppt('COOL IN THE HEAT','سردی زمستان در گرما','په ګرمۍ کې یخوالی','TextBox 7','TextBox 11')
ppt('After a long, hot day, nothing cools you down like an ice-cold Chill Up.','پس از یک روز طولانی و گرم، با یک Chillup سرد لحظه‌ای آرام بگیرید.','له یوې اوږدې او ګرمې ورځې وروسته، له یخ Chillup سره یوه دمه واخلئ.','TextBox 7','TextBox 11')
ppt('BETTER TOGETHER','بهتر با همدیگر','یو ځای لا ښه یو','TextBox 9','TextBox 8')
ppt('Family, friends and honored guests. Share a Chill Up and make the moment one to remember.','با خانواده، دوستان و مهمانان عزیز، Chillup بنوشید و لحظه‌های به‌یادماندنی بسازید.','له کورنۍ، ملګرو او قدرمنو مېلمنو سره Chillup وڅښئ او شېبې مو د یاد وړ کړئ.','TextBox 9','TextBox 8')
ppt('LIVE EVERY MOMENT. CHILL UP.','هر لحظه زندگی کن. Chillup بنوش!','هره شېبه ژوند وکړه. Chillup وڅښه!','not-supplied','not-supplied')
origins[('LIVE EVERY MOMENT. CHILL UP.','fa-AF')]={'source':'ai-corrected','originalValue':source['powerpoint']['slides'][4]['shapes'][0]['text'],'sourceReference':'Company PowerPoint slide 5 / TextBox 2','reviewStatus':'needs-review'}

neutral = {
 'No Artificial\nSweeteners':'Your daily pause',
 'No Artificial\nFlavours':'Full of flavour',
 'Made with\nReal Fruit':'Fruit-inspired character',
 '200 ml Convenient\nPack':'A handy pack',
 '200 ml Convenient Pack':'A handy pack',
 'Made with carefully selected fruits to deliver\na naturally delicious taste in every sip.':'A colourful fruity taste in every sip.',
 'Soft, sweet and rich in natural goodness.':'An everyday pause with a fruity character.',
 'Less sugar, full mango taste':'Full mango character',
 'Real Fruit Goodness':'A fruity moment',
 'No Artificial Additives':'Full of flavour',
 'Refreshing & Light':'A fruity moment',
 'Hydrating & Energizing':'Made for your moments',
 'NO ARTIFICIAL\nCOLOURS':'LEMON & LIME',
 'Only natural flavours':'A citrus moment',
 'QUALITY\nINGREDIENTS':'DISTINCTIVE\nFLAVOUR',
 'Selected with care':'A citrus moment',
 'TRUSTED\nBRAND':'YOUR\nMOMENT',
 'Loved by thousands':'For the occasions you make',
 'RECYCLABLE\nCAN':'TAKE A\nPAUSE',
 'Better for tomorrow':'Make time for yourself',
 'Milano Energy Drink is crafted to fuel your mind and body with the perfect boost of caffeine, taurine and B-vitamins.':'Bold character. Your own rhythm. Milano for the moments you make your own.',
 'A bold blend that delivers powerful energy, sharpens focus and keeps you unstoppable.':'A bold companion for your own kind of moment.',
 'INSTANT ENERGY':'YOUR OWN PACE',
 'ENHANCED FOCUS':'YOUR NEXT MOMENT',
 'BOOSTS PERFORMANCE':'KEEP MOVING',
 'PREMIUM QUALITY':'DISTINCTIVE STYLE',
 'CAFFEINE':'CHARACTER',
 'TAURINE':'MOMENTS',
 'B-VITAMINS':'STYLE',
 'For instant boost':'Bold by design',
 'For endurance':'For your kind of day',
 'For daily energy':'Make it yours',
 'Clean. Strong.\nNaturally energizing.':'Clean lines.\nBold character.',
 'Real\nFruit':'Fruit-inspired\ncharacter',
 'Natural Flavour':'Fruity Flavour',
}
dictionary['Fruit-inspired\ncharacter']=['رنگ و حال\nمیوه‌ای','مېوه‌ییز\nرنګ او خوند']
dictionary['Fruity Flavour']=['طعم میوه‌ای','مېوه‌ییز خوند']

# Reusable creative copy for each verified product name.
for item in docs:
    d,c=item['doc'],item['content']
    if d['kind']!='product': continue
    hero=next(s for s in c['sections'] if s['id']=='hero')
    flavour=hero['fields']['flavour']
    name=c['title']
    fa_name,ps_name=dictionary.get(name,[name,name])
    fa_flavour,ps_flavour=dictionary.get(flavour,[flavour,flavour])
    dictionary[f'A moment for {flavour}']=[f'لحظه‌ای برای {fa_flavour}',f'له {ps_flavour} سره یوه شېبه']
    dictionary[f'Make a little room for {name.lower()}. A fruity pause for your everyday plans, from a quiet break to time with friends.']=[f'برای {fa_name} جایی در روز خود باز کنید. وقفه‌ای میوه‌ای میان برنامه‌های روزمره، از استراحت آرام تا وقت با دوستان.',f'په خپله ورځ کې {ps_name} ته ځای ورکړئ. د ورځنیو بوختیاوو ترمنځ یوه مېوه‌ییزه دمه، له ارامې وقفې تر ملګرو سره وخت تېرولو پورې.']
    dictionary[f'{name} brings a splash of colour to the moments between your plans.']=[f'{fa_name} به لحظه‌های میان برنامه‌های شما رنگ تازه می‌بخشد.',f'{ps_name} ستاسې د بوختیاوو ترمنځ شېبو ته نوی رنګ ورکوي.']

pairs(r'''
Sippy Guava Nectar brings the sweet, distinctive taste of guava to every sip. Smooth, fruity and refreshing.|نکتار امرود Sippy طعم شیرین و ویژهٔ امرود را در هر جرعه به ارمغان می‌آورد. گوارا، میوه‌ای و طراوت‌بخش.|د Sippy امرودو نکتار په هر ګوټ کې د امرودو ځانګړی خوږ خوند درکوي. خوندور، مېوه‌ییز او تازه کوونکی.
Bursting with Guava Goodness|سرشار از طعم امرود|د امرودو له خوند څخه ډک
Sippy Apple Fruit Drink brings the delicious taste of apple to every sip. Light, fruity and refreshing.|نوشیدنی میوه‌ای سیب Sippy طعم دلپذیر سیب را در هر جرعه به ارمغان می‌آورد. میوه‌ای، گوارا و طراوت‌بخش.|د Sippy مڼې څښاک په هر ګوټ کې د مڼې خوندور خوند درکوي. مېوه‌ییز، خوندور او تازه کوونکی.
Bursting with Apple Goodness|سرشار از طعم سیب|د مڼې له خوند څخه ډک
Sippy Tropical Fruit Drink brings together the goodness of tropical fruits in every sip. Light, refreshing, and full of flavor.|نوشیدنی میوه‌های استوایی Sippy طعم‌های دلپذیر استوایی را در هر جرعه گرد هم می‌آورد. گوارا، طراوت‌بخش و سرشار از طعم.|د Sippy استوایي مېوو څښاک په هر ګوټ کې خوندور استوایي خوندونه سره یو ځای کوي. خوندور، تازه کوونکی او له خوند څخه ډک.
Bursting with Tropical Goodness|سرشار از طعم‌های استوایی|له استوایي خوندونو څخه ډک
''')

def translate_alt(value, loc):
    # Alt text stays descriptive and avoids repeating untranslated English.
    idx=0 if loc=='fa-AF' else 1
    if value in dictionary: return dictionary[value][idx]
    lower=value.lower()
    brand='Sippy' if 'sippy' in lower else 'Chillup' if 'chillup' in lower else 'Milano' if 'milano' in lower else ''
    if 'gulbahar' in lower: return ['شرکت تجارتی گلبهار','د ګلبهار سوداګریز شرکت'][idx]
    if 'mango' in lower: return [f'تصویر محصول {brand} با طعم ام',f'د {brand} د ام خوند لرونکي محصول انځور'][idx]
    if 'guava' in lower: return [f'تصویر محصول {brand} با طعم امرود',f'د {brand} د امرودو خوند لرونکي محصول انځور'][idx]
    if 'apple' in lower: return [f'تصویر محصول {brand} با طعم سیب',f'د {brand} د مڼې خوند لرونکي محصول انځور'][idx]
    if 'orange' in lower: return [f'تصویر محصول {brand} با طعم مالته',f'د {brand} د مالټې خوند لرونکي محصول انځور'][idx]
    if 'peach' in lower: return [f'تصویر محصول {brand} با طعم شفتالو',f'د {brand} د شفتالو خوند لرونکي محصول انځور'][idx]
    if 'tropical' in lower: return [f'تصویر محصول استوایی {brand}',f'د {brand} استوایي محصول انځور'][idx]
    if 'lime' in lower or 'lemon' in lower: return [f'تصویر {brand} با طعم لیمو',f'د {brand} د لیمو خوند انځور'][idx]
    if brand: return [f'تصویر محصول {brand}',f'د {brand} محصول انځور'][idx]
    return ['تصویر تزئینی محصول','د محصول ښکلايي انځور'][idx]

records=[]
unmapped=set()
def add(docid,sectionid,field,en,media=False):
    if not en.strip(): return
    effective=neutral.get(en,en)
    # Source English is retained alongside neutral substitutions for review.
    company_origin=next((v for k,v in origins.items() if k[0]==en),None)
    company_source='company-powerpoint' if company_origin and 'PowerPoint' in company_origin['sourceReference'] else 'company-pdf'
    initial_values=[en]
    if sectionid in ['refreshment','every-day'] and field=='heading' and docid!='mango-nectar':
        initial_values += ['Your flavour.\nYour kind of day.','A little colour.\nAn everyday moment.','Your pace.\nYour moment.','Make your next\nmoment count.']
    en_record={'documentId':docid,'sectionId':sectionid,'field':field,'locale':'en','value':effective,'source':'ai-corrected' if effective!=en else company_source if company_origin else 'ai-translation','reviewStatus':'needs-review','sourceReference':('Company PowerPoint slide 2 embedded English campaign artwork' if company_source=='company-powerpoint' else company_origin['sourceReference'].split(' / ')[0]+' English column') if company_origin and effective==en else 'Existing English creative seed' if effective==en else 'Neutral creative replacement; factual verification required for original claim','initialValues':initial_values}
    if effective!=en: en_record['originalValue']=en
    records.append(en_record)
    for idx,loc in enumerate(['fa-AF','ps-AF']):
        if media: value=translate_alt(effective,loc)
        elif effective in dictionary: value=dictionary[effective][idx]
        elif effective in ['Sippy','Chillup','Milano','MILANO','G-Bevs','G-BEVS']: value=effective
        else:
            unmapped.add(effective)
            continue
        record={'documentId':docid,'sectionId':sectionid,'field':field,'locale':loc,'value':value,'source':'ai-translation','reviewStatus':'needs-review','sourceReference':'AI translation of website English copy','initialValues':[]}
        if effective==en and (en,loc) in origins: record.update(origins[(en,loc)])
        records.append(record)

for item in docs:
    d,c=item['doc'],item['content']
    for field in ['title','description']: add(d['id'],'$page',field,c[field])
    for s in c['sections']:
        for k,v in s['fields'].items():
            if s['id']=='fonts' or re.search(r'(href|url|destination)$',k,re.I) or k=='editorNote': continue
            add(d['id'],s['id'],k,v)
        for k,v in s['media'].items(): add(d['id'],s['id'],f'media.{k}.alt',v['alt'],True)

# The November annotated banner is an explicit, field-scoped company-source correction.
# Keep later regeneration from replacing it with the earlier neutral creative copy.
banner_source = base.parent/'precision-layout/chillup-banner-source.json'
if banner_source.exists():
    approved_banner = json.loads(banner_source.read_text())
    allowed = {(r['documentId'],r['sectionId'],r['field'],r['locale']):r for r in approved_banner
               if r['documentId']=='chillup-home' and r['sectionId']=='citrus'
               and re.fullmatch(r'benefit[1-5](Body)?',r['field'])}
    records = [allowed.get((r['documentId'],r['sectionId'],r['field'],r['locale']),r) for r in records]

(base/'translations.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
(base/'unmapped.json').write_text(json.dumps(sorted(unmapped),ensure_ascii=False,indent=2))
(base/'source-map.json').write_text(json.dumps([r for r in records if r['source'] in ['company-pdf','company-powerpoint','ai-corrected']],ensure_ascii=False,indent=2))
coverage=[]
for page in source['pdf']['pages']:
    p=page['page']
    for i,w in enumerate(page['widgets']):
        if p==1: target=['sippy-home/intro','sippy-home/benefits','sippy-home/real-fruit'][i//2]
        elif p==2: target=['sippy-home/natural-flavour','sippy-home/every-moment'][i//2]
        elif p==3: target=['mango-nectar/details','mango-nectar/flavour-notes','mango-nectar/refreshment','mango-nectar/refreshment'][i//2]
        elif p==4: target='mango-nectar/every-day'
        elif p==5: target='chillup-home/hero' if i<6 else 'chillup-home/pure'
        elif p==6: target='chillup-home/pure' if i<2 else 'chillup-home/moments (superseded by September campaign)'
        elif p==7: target='chillup-home/moments (superseded by September campaign)' if i<4 else 'chillup-home/citrus'
        elif p==8: target='chillup-home/citrus'
        elif p==9: target='milano-home/hero'
        elif p==10: target='milano-home/classic' if i<8 else 'milano-home/motion'
        else: target='milano-home/two-sides'
        refs=[f"{r['documentId']}/{r['sectionId']}/{r['field']}/{r['locale']}" for r in records if w['name'] in r.get('sourceReference','')]
        coverage.append({'page':p,'widget':w['name'],'mappingName':w['mappingName'],'originalValue':w['value'],'targetSection':target,'importedFields':refs,'status':'Mapped company source' if refs else 'Retained source; neutral wording or newer September campaign used' if w['value'] else 'Empty company field; AI completion used'})
(base/'company-coverage.json').write_text(json.dumps(coverage,ensure_ascii=False,indent=2))
(base/'claims-review.json').write_text(json.dumps([r for r in records if r['locale']=='en' and 'originalValue' in r],ensure_ascii=False,indent=2))
print(json.dumps({'records':len(records),'unmapped':sorted(unmapped),'companyMapped':sum(r['source'] in ['company-pdf','company-powerpoint','ai-corrected'] for r in records)},ensure_ascii=False))
