
import { Lightbulb } from 'lucide-react'
import { useLanguage } from '../Context/LanguageContext'

import './TipOfTheDay.css'

// ======================================
// 365 DAILY COOKING TIPS
// Each tip contains English and Arabic.
// 36 groups × 10 tips + 5 extra tips.
// ======================================

const tipGroups = [
  {
    enTitle: 'Smart Preparation',
    arTitle: 'التحضير الذكي',
    tips: [
      ['Read the whole recipe before you start cooking.', 'اقرأ الوصفة كاملة قبل أن تبدأ الطهي.'],
      ['Measure your ingredients before turning on the stove.', 'قِس المكونات وجهّز كمياتها قبل تشغيل الموقد.'],
      ['Arrange your tools where you can easily reach them.', 'رتّب أدواتك في مكان يسهل الوصول إليه.'],
      ['Prepare the ingredients that take the longest first.', 'ابدأ بتجهيز المكونات التي تحتاج إلى وقت أطول.'],
      ['Keep a small bowl nearby for vegetable peels and scraps.', 'احتفظ بوعاء صغير بجانبك لجمع قشور الخضروات وبقاياها.'],
      ['Pat ingredients dry when a recipe calls for browning.', 'جفف المكونات جيدًا عندما تتطلب الوصفة تحميرها.'],
      ['Keep a clean towel nearby while you cook.', 'احتفظ بمنشفة نظيفة بالقرب منك أثناء الطهي.'],
      ['Prepare garnishes before the final minutes of cooking.', 'جهّز إضافات التزيين قبل الدقائق الأخيرة من الطهي.'],
      ['Group ingredients by the order in which you will use them.', 'اجمع المكونات حسب ترتيب استخدامها في الوصفة.'],
      ['Clean as you go to make the final cleanup easier.', 'نظّف مكانك أثناء الطهي حتى يصبح التنظيف النهائي أسهل.'],
    ],
  },
  {
    enTitle: 'Better Knife Skills',
    arTitle: 'مهارات أفضل لاستخدام السكين',
    tips: [
      ['Use a stable cutting board that does not slide.', 'استخدم لوح تقطيع ثابتًا لا يتحرك أثناء العمل.'],
      ['Place a damp towel under your cutting board to keep it steady.', 'ضع منشفة مبللة أسفل لوح التقطيع لتثبيته.'],
      ['Use a sharp knife instead of forcing a dull one through food.', 'استخدم سكينًا حادًا بدلًا من الضغط بسكين غير حاد.'],
      ['Curl your fingertips inward when holding food to cut.', 'اثنِ أطراف أصابعك إلى الداخل عند تثبيت الطعام للتقطيع.'],
      ['Choose a knife size that feels comfortable in your hand.', 'اختر سكينًا بحجم مريح ليدك.'],
      ['Cut vegetables into similar-sized pieces for even cooking.', 'قطّع الخضروات إلى أحجام متقاربة حتى تنضج بالتساوي.'],
      ['Use a serrated knife for soft bread and delicate tomatoes.', 'استخدم سكينًا مسننًا للخبز الطري والطماطم الناضجة.'],
      ['Never try to catch a falling knife.', 'لا تحاول الإمساك بسكين يسقط من يدك.'],
      ['Wash knives carefully and dry them before storing.', 'اغسل السكاكين بحذر وجففها قبل تخزينها.'],
      ['Use separate boards for raw meat and ready-to-eat foods.', 'استخدم ألواح تقطيع منفصلة للحوم النيئة والأطعمة الجاهزة للأكل.'],
    ],
  },
  {
    enTitle: 'Onions, Garlic and Aromatics',
    arTitle: 'البصل والثوم والنكهات الأساسية',
    tips: [
      ['Cook onions slowly when you want a sweeter flavor.', 'اطهِ البصل على نار هادئة عندما تريد نكهة أكثر حلاوة.'],
      ['Add garlic later than onions because it cooks faster.', 'أضف الثوم بعد البصل لأنه ينضج ويحترق بسرعة أكبر.'],
      ['Crush garlic briefly to release more of its aroma.', 'اسحق الثوم قليلًا لإطلاق المزيد من رائحته.'],
      ['Use a chilled onion to make slicing more comfortable.', 'برّد البصل قليلًا قبل تقطيعه لتقليل الإزعاج أثناء التقطيع.'],
      ['Remove the tough root end before chopping an onion.', 'أزل الجزء الجذري الصلب من البصل قبل فرمه.'],
      ['Toast ginger briefly to bring out its fragrance.', 'حمّص الزنجبيل قليلًا لإبراز رائحته.'],
      ['Keep minced garlic refrigerated in a covered container.', 'احفظ الثوم المفروم في وعاء مغلق داخل الثلاجة.'],
      ['Add spring onions near the end for a fresher taste.', 'أضف البصل الأخضر قرب نهاية الطهي للحصول على نكهة طازجة.'],
      ['Grate ginger when you want it to blend into a sauce.', 'ابشر الزنجبيل عندما تريد أن يمتزج جيدًا مع الصلصة.'],
      ['Use shallots when you want a milder onion flavor.', 'استخدم الكراث الصغير عندما تريد نكهة بصل أخف.'],
    ],
  },
  {
    enTitle: 'Vegetable Tips',
    arTitle: 'أسرار التعامل مع الخضروات',
    tips: [
      ['Wash vegetables under clean running water before cutting.', 'اغسل الخضروات بماء جارٍ نظيف قبل تقطيعها.'],
      ['Dry leafy vegetables well before making a salad.', 'جفف الخضروات الورقية جيدًا قبل إعداد السلطة.'],
      ['Cut broccoli into similar-sized florets for even cooking.', 'قطّع البروكلي إلى زهرات متقاربة الحجم حتى ينضج بالتساوي.'],
      ['Roast carrots to bring out their natural sweetness.', 'اشوِ الجزر لإبراز حلاوته الطبيعية.'],
      ['Add spinach near the end because it wilts quickly.', 'أضف السبانخ قرب نهاية الطهي لأنها تذبل بسرعة.'],
      ['Soak leafy greens briefly in cold water to loosen dirt.', 'انقع الخضروات الورقية قليلًا في ماء بارد لإزالة الأتربة.'],
      ['Keep potato pieces similar in size when boiling them.', 'اجعل قطع البطاطس متقاربة الحجم عند سلقها.'],
      ['Add a little lemon to help keep cut avocado from browning.', 'أضف القليل من الليمون لتقليل اسمرار الأفوكادو المقطع.'],
      ['Do not overcrowd vegetables on a roasting tray.', 'لا تكدّس الخضروات في صينية الشواء.'],
      ['Season vegetables before roasting for more even flavor.', 'تبّل الخضروات قبل الشواء حتى تتوزع النكهة بشكل أفضل.'],
    ],
  },
  {
    enTitle: 'Fresh Herbs',
    arTitle: 'الأعشاب الطازجة',
    tips: [
      ['Add delicate herbs like parsley near the end of cooking.', 'أضف الأعشاب الرقيقة مثل البقدونس قرب نهاية الطهي.'],
      ['Use rosemary early in cooking to release its flavor.', 'أضف إكليل الجبل مبكرًا حتى يطلق نكهته أثناء الطهي.'],
      ['Tear basil leaves by hand when you want a rustic finish.', 'مزّق أوراق الريحان بيدك عندما تريد مظهرًا ريفيًا بسيطًا.'],
      ['Chop herbs just before using them to keep their aroma.', 'افرُم الأعشاب قبل استخدامها مباشرة للحفاظ على رائحتها.'],
      ['Remove thick herb stems when their texture is too tough.', 'أزل سيقان الأعشاب السميكة عندما يكون قوامها خشنًا.'],
      ['Freeze leftover chopped herbs in small portions.', 'جمّد الأعشاب المفرومة المتبقية في حصص صغيرة.'],
      ['Combine mint and lemon for a refreshing flavor.', 'اجمع بين النعناع والليمون للحصول على نكهة منعشة.'],
      ['Use coriander leaves as a fresh finishing touch.', 'استخدم أوراق الكزبرة كلمسة طازجة في نهاية الطبق.'],
      ['Store fresh herbs loosely wrapped in the refrigerator.', 'احفظ الأعشاب الطازجة ملفوفة بشكل غير محكم داخل الثلاجة.'],
      ['Add dried herbs earlier than fresh herbs to give them time to bloom.', 'أضف الأعشاب المجففة مبكرًا حتى يتسنى لها إطلاق نكهتها.'],
    ],
  },
  {
    enTitle: 'Fruit Made Better',
    arTitle: 'طرق أفضل لاستخدام الفاكهة',
    tips: [
      ['Let stone fruit ripen at room temperature before refrigerating.', 'اترك الفاكهة ذات النواة تنضج في درجة حرارة الغرفة قبل تبريدها.'],
      ['Use citrus zest to add fragrance without extra liquid.', 'استخدم بشر الحمضيات لإضافة رائحة مميزة دون زيادة السوائل.'],
      ['Roll a lemon gently on the counter before squeezing it.', 'دحرج الليمونة برفق على سطح العمل قبل عصرها.'],
      ['Add a little lemon juice to cut apples to slow browning.', 'أضف قليلًا من عصير الليمون إلى التفاح المقطع لتقليل اسمراره.'],
      ['Freeze ripe bananas for smoothies and baking.', 'جمّد الموز الناضج لاستخدامه في العصائر والمخبوزات.'],
      ['Use very ripe fruit in smoothies to add natural sweetness.', 'استخدم الفاكهة الناضجة جدًا في العصائر لإضافة حلاوة طبيعية.'],
      ['Add berries to a dish just before serving for a fresh look.', 'أضف التوت إلى الطبق قبل التقديم مباشرة ليبدو طازجًا.'],
      ['Pair tart fruit with creamy ingredients for balanced desserts.', 'اجمع الفاكهة الحامضة مع مكونات كريمية لتحصل على حلوى متوازنة.'],
      ['Cut melons on a clean board and refrigerate them promptly.', 'قطّع البطيخ والشمام على لوح نظيف وضعهما في الثلاجة سريعًا.'],
      ['Use citrus juice to brighten rich sauces and marinades.', 'استخدم عصير الحمضيات لإنعاش الصلصات والتتبيلات الغنية.'],
    ],
  },
  {
    enTitle: 'Egg Cooking',
    arTitle: 'أسرار طهي البيض',
    tips: [
      ['Use medium-low heat for softer scrambled eggs.', 'استخدم نارًا متوسطة إلى هادئة للحصول على بيض مخفوق طري.'],
      ['Whisk eggs thoroughly before making an omelet.', 'اخفق البيض جيدًا قبل إعداد العجة.'],
      ['Cook eggs until both the whites and yolks are set when food safety requires it.', 'اطهِ البياض والصفار حتى يتماسكا عندما تتطلب سلامة الطعام ذلك.'],
      ['Add a splash of milk only if it suits your scrambled egg texture.', 'أضف قليلًا من الحليب إلى البيض المخفوق إذا كنت تفضل قوامًا أكثر طراوة.'],
      ['Warm the pan before adding butter for fried eggs.', 'سخّن المقلاة قبل إضافة الزبدة عند قلي البيض.'],
      ['Use a timer to get consistent soft-boiled eggs.', 'استخدم مؤقتًا للحصول على بيض نصف مسلوق بنتيجة متناسقة.'],
      ['Season eggs just before or during cooking to suit your recipe.', 'أضف التوابل إلى البيض قبل الطهي أو أثناءه حسب وصفتك.'],
      ['Fold omelet fillings into the center before closing it.', 'ضع حشوة العجة في المنتصف قبل طيها.'],
      ['Let boiled eggs cool before peeling for easier handling.', 'اترك البيض المسلوق يبرد قبل تقشيره لتسهيل التعامل معه.'],
      ['Use a non-stick pan for delicate egg dishes.', 'استخدم مقلاة غير لاصقة لأطباق البيض الرقيقة.'],
    ],
  },
  {
    enTitle: 'Cooking Poultry',
    arTitle: 'طهي الدجاج والطيور',
    tips: [
      ['Pat chicken dry before roasting to help the skin brown.', 'جفف الدجاج قبل الشواء للمساعدة على تحمير الجلد.'],
      ['Use a food thermometer to check that poultry reaches a safe internal temperature.', 'استخدم مقياس حرارة الطعام للتأكد من وصول الدواجن إلى درجة الحرارة الداخلية الآمنة.'],
      ['Keep raw poultry separate from salads and cooked foods.', 'أبعد الدواجن النيئة عن السلطات والأطعمة المطهية.'],
      ['Marinate chicken in the refrigerator, not on the counter.', 'تبّل الدجاج داخل الثلاجة وليس على سطح المطبخ.'],
      ['Do not reuse marinade that touched raw chicken unless it is safely boiled first.', 'لا تستخدم التتبيلة التي لامست الدجاج النيئ مرة أخرى إلا بعد غليها بأمان.'],
      ['Cut chicken into even pieces so it cooks consistently.', 'قطّع الدجاج إلى قطع متساوية حتى ينضج بشكل متناسق.'],
      ['Allow roasted chicken to rest briefly before carving.', 'اترك الدجاج المشوي يرتاح قليلًا قبل تقطيعه.'],
      ['Season chicken under the skin when preparing a whole roast.', 'أضف التوابل أسفل جلد الدجاج عند تحضير دجاجة كاملة مشوية.'],
      ['Use separate utensils for raw and cooked chicken.', 'استخدم أدوات منفصلة للدجاج النيئ والدجاج المطهو.'],
      ['Check the thickest part of the poultry when measuring its temperature.', 'قِس الحرارة في الجزء الأكثر سُمكًا من الدواجن.'],
    ],
  },
  {
    enTitle: 'Meat Preparation',
    arTitle: 'تحضير اللحوم',
    tips: [
      ['Let steaks rest briefly after cooking so their juices settle.', 'اترك شرائح اللحم ترتاح قليلًا بعد الطهي حتى تستقر عصارتها.'],
      ['Slice cooked meat against the grain for a more tender bite.', 'قطّع اللحم المطهو عكس اتجاه الألياف للحصول على قوام أكثر طراوة.'],
      ['Bring meat closer to room temperature only briefly before cooking.', 'أخرج اللحم من الثلاجة لفترة قصيرة فقط قبل الطهي.'],
      ['Brown meat in batches instead of filling the pan.', 'حمّر اللحم على دفعات بدلًا من ملء المقلاة.'],
      ['Pat meat dry before searing it.', 'جفف اللحم قبل تحميره على حرارة عالية.'],
      ['Season larger cuts ahead of time when your recipe allows.', 'تبّل قطع اللحم الكبيرة مسبقًا عندما تسمح الوصفة بذلك.'],
      ['Use a thermometer instead of guessing whether meat is cooked.', 'استخدم مقياس حرارة بدلًا من التخمين لمعرفة ما إذا كان اللحم قد نضج.'],
      ['Remove excess surface fat when a dish needs a lighter finish.', 'أزل الدهون الزائدة من السطح عندما تريد طبقًا أخف.'],
      ['Deglaze the pan with stock or water to capture browned flavor.', 'أضف المرق أو الماء إلى المقلاة لالتقاط النكهات المتحمرة العالقة بها.'],
      ['Let braised meat cook slowly until it becomes tender.', 'اترك اللحم المطهو ببطء حتى يصبح طريًا.'],
    ],
  },
  {
    enTitle: 'Seafood Tips',
    arTitle: 'نصائح للمأكولات البحرية',
    tips: [
      ['Keep seafood chilled until you are ready to cook it.', 'احتفظ بالمأكولات البحرية باردة حتى يحين وقت طهيها.'],
      ['Pat fish fillets dry before pan-searing.', 'جفف شرائح السمك قبل تحميرها في المقلاة.'],
      ['Use lemon and herbs to complement delicate fish flavors.', 'استخدم الليمون والأعشاب لإبراز نكهة السمك الخفيفة.'],
      ['Avoid moving fish too early while it is searing.', 'تجنب تحريك السمك مبكرًا أثناء تحميره.'],
      ['Cook shrimp just until opaque and firm.', 'اطهِ الجمبري حتى يصبح معتمًا ومتماسكًا.'],
      ['Remove fish bones carefully before serving.', 'أزل عظام السمك بحذر قبل التقديم.'],
      ['Use a separate board for raw seafood.', 'استخدم لوح تقطيع منفصلًا للمأكولات البحرية النيئة.'],
      ['Add delicate seafood near the end of soups and stews.', 'أضف المأكولات البحرية الرقيقة قرب نهاية طهي الشوربة واليخنات.'],
      ['Choose a cooking method that suits the thickness of the fish.', 'اختر طريقة الطهي المناسبة لسُمك السمك.'],
      ['Refrigerate leftover seafood promptly in a covered container.', 'ضع المأكولات البحرية المتبقية في وعاء مغلق داخل الثلاجة سريعًا.'],
    ],
  },
  {
    enTitle: 'Pasta Perfection',
    arTitle: 'إتقان طهي المكرونة',
    tips: [
      ['Use a large pot so pasta has room to move.', 'استخدم قدرًا كبيرًا حتى تتوفر للمكرونة مساحة كافية للحركة.'],
      ['Salt the pasta water to season the pasta from within.', 'أضف الملح إلى ماء السلق حتى تكتسب المكرونة نكهة من الداخل.'],
      ['Save a little pasta water before draining.', 'احتفظ بقليل من ماء سلق المكرونة قبل تصفيتها.'],
      ['Finish cooking pasta in the sauce when the recipe allows.', 'أكمل طهي المكرونة داخل الصلصة عندما تسمح الوصفة بذلك.'],
      ['Stir pasta soon after adding it to boiling water.', 'قلّب المكرونة بعد إضافتها إلى الماء المغلي بفترة قصيرة.'],
      ['Check pasta a minute before the package time is up.', 'تذوق المكرونة قبل انتهاء الوقت المكتوب على العبوة بدقيقة.'],
      ['Match thick pasta shapes with hearty sauces.', 'استخدم أنواع المكرونة السميكة مع الصلصات الغنية.'],
      ['Use delicate sauces with thin pasta shapes.', 'استخدم الصلصات الخفيفة مع أنواع المكرونة الرفيعة.'],
      ['Add fresh basil after taking the sauce off the heat.', 'أضف الريحان الطازج بعد رفع الصلصة عن النار.'],
      ['Avoid rinsing hot pasta when you want sauce to cling to it.', 'تجنب غسل المكرونة الساخنة بالماء إذا كنت تريد أن تلتصق بها الصلصة.'],
    ],
  },
  {
    enTitle: 'Rice and Grains',
    arTitle: 'الأرز والحبوب',
    tips: [
      ['Rinse rice when your recipe calls for removing excess surface starch.', 'اغسل الأرز عندما تتطلب الوصفة إزالة النشا الزائد من سطح الحبات.'],
      ['Use the liquid ratio recommended for your specific rice variety.', 'استخدم نسبة السائل المناسبة لنوع الأرز الذي تطهيه.'],
      ['Keep the lid on while rice steams.', 'أبقِ الغطاء مغلقًا أثناء تسوية الأرز بالبخار.'],
      ['Let cooked rice rest briefly before fluffing it with a fork.', 'اترك الأرز المطهو يرتاح قليلًا قبل تفليفه بالشوكة.'],
      ['Toast grains briefly in a little oil for a nutty aroma.', 'حمّص الحبوب قليلًا في الزيت لإبراز نكهة تشبه المكسرات.'],
      ['Use broth instead of water when you want more flavor.', 'استخدم المرق بدلًا من الماء عندما تريد نكهة أغنى.'],
      ['Stir risotto gradually and add warm stock as needed.', 'قلّب الريزوتو تدريجيًا وأضف المرق الدافئ حسب الحاجة.'],
      ['Spread cooked grains out to cool them more quickly.', 'افرد الحبوب المطهية لتبريدها بسرعة أكبر.'],
      ['Try quinoa as a base for colorful grain bowls.', 'جرّب الكينوا كقاعدة لأطباق الحبوب الملونة.'],
      ['Store dry grains in sealed containers away from moisture.', 'احفظ الحبوب الجافة في أوعية محكمة بعيدًا عن الرطوبة.'],
    ],
  },
  {
    enTitle: 'Beans and Lentils',
    arTitle: 'الفاصوليا والعدس والبقوليات',
    tips: [
      ['Sort dried beans before soaking to remove unwanted pieces.', 'افحص الفاصوليا الجافة قبل نقعها لإزالة أي شوائب.'],
      ['Soak dried beans according to the variety and recipe.', 'انقع البقوليات الجافة حسب نوعها وتعليمات الوصفة.'],
      ['Cook lentils until tender but not falling apart when making salads.', 'اطهِ العدس حتى يطرى دون أن يتفتت عند تحضير السلطات.'],
      ['Add acidic ingredients after beans soften if the recipe recommends it.', 'أضف المكونات الحمضية بعد أن تلين الفاصوليا إذا أوصت الوصفة بذلك.'],
      ['Season bean dishes gradually as they cook.', 'أضف التوابل إلى أطباق الفاصوليا تدريجيًا أثناء الطهي.'],
      ['Use cooked lentils to add texture to soups and salads.', 'استخدم العدس المطهو لإضافة قوام مميز إلى الشوربات والسلطات.'],
      ['Mash some beans to thicken a soup naturally.', 'اهرس جزءًا من الفاصوليا لتكثيف الشوربة بطريقة طبيعية.'],
      ['Freeze cooked beans in meal-sized portions.', 'جمّد البقوليات المطهية في حصص مناسبة للوجبات.'],
      ['Rinse canned beans when you want to reduce their excess liquid and salt.', 'اغسل البقوليات المعلبة عندما تريد تقليل السائل والملح الزائدين.'],
      ['Add cumin to bean dishes for a warm, earthy flavor.', 'أضف الكمون إلى أطباق البقوليات للحصول على نكهة دافئة وغنية.'],
    ],
  },
  {
    enTitle: 'Seasoning Basics',
    arTitle: 'أساسيات التتبيل',
    tips: [
      ['Season in layers rather than adding all the salt at the end.', 'أضف التوابل على مراحل بدلًا من إضافة الملح كله في النهاية.'],
      ['Taste your food before adding more salt.', 'تذوق الطعام قبل إضافة المزيد من الملح.'],
      ['Balance salty flavors with a little acidity when appropriate.', 'وازن النكهات المالحة بلمسة من الحموضة عندما يناسب الطبق ذلك.'],
      ['Add a little sweetness to balance an overly acidic sauce.', 'أضف قليلًا من الحلاوة لموازنة الصلصة شديدة الحموضة.'],
      ['Use black pepper near the end for a fresher aroma.', 'أضف الفلفل الأسود قرب نهاية الطهي للحصول على رائحة أوضح.'],
      ['Keep tasting spoons separate from the cooking spoon.', 'استخدم ملاعق تذوق منفصلة عن ملعقة الطهي.'],
      ['Add strong seasonings gradually because they can overpower a dish.', 'أضف التوابل القوية تدريجيًا لأنها قد تطغى على نكهة الطبق.'],
      ['Use citrus zest when you want flavor without extra acidity.', 'استخدم بشر الحمضيات عندما تريد نكهة إضافية دون زيادة الحموضة.'],
      ['Season vegetables and proteins separately before combining them.', 'تبّل الخضروات ومصادر البروتين كلًّا على حدة قبل خلطها.'],
      ['Keep a note of seasoning amounts in recipes you enjoy.', 'دوّن كميات التوابل في الوصفات التي تعجبك.'],
    ],
  },
  {
    enTitle: 'Spice Smarts',
    arTitle: 'استخدام التوابل بذكاء',
    tips: [
      ['Toast whole spices briefly to deepen their aroma.', 'حمّص التوابل الكاملة قليلًا لتعميق رائحتها.'],
      ['Grind whole spices shortly before using them for stronger flavor.', 'اطحن التوابل الكاملة قبل استخدامها بوقت قصير للحصول على نكهة أقوى.'],
      ['Store spices away from heat, light and moisture.', 'احفظ التوابل بعيدًا عن الحرارة والضوء والرطوبة.'],
      ['Use cinnamon in savory dishes when you want gentle warmth.', 'استخدم القرفة في الأطباق المالحة عندما تريد نكهة دافئة خفيفة.'],
      ['Add paprika to oil briefly to release its color and aroma.', 'أضف البابريكا إلى الزيت لفترة قصيرة لإطلاق لونها ورائحتها.'],
      ['Use turmeric carefully because it can stain surfaces and utensils.', 'استخدم الكركم بحذر لأنه قد يترك بقعًا على الأسطح والأدوات.'],
      ['Combine cumin and coriander for an earthy seasoning base.', 'اجمع بين الكمون والكزبرة للحصول على قاعدة توابل غنية.'],
      ['Label spice jars with the purchase date.', 'اكتب تاريخ الشراء على عبوات التوابل.'],
      ['Replace spices when their aroma becomes weak.', 'استبدل التوابل عندما تضعف رائحتها.'],
      ['Add chili gradually so you can control the heat.', 'أضف الفلفل الحار تدريجيًا حتى تتحكم في درجة الحرارة.'],
    ],
  },
  {
    enTitle: 'Sauce Secrets',
    arTitle: 'أسرار الصلصات',
    tips: [
      ['Whisk flour into fat before adding liquid for a smoother roux.', 'اخفق الدقيق مع الدهون قبل إضافة السائل للحصول على خليط ناعم.'],
      ['Add warm liquid gradually when making a creamy sauce.', 'أضف السائل الدافئ تدريجيًا عند إعداد صلصة كريمية.'],
      ['Simmer tomato sauce gently to develop its flavor.', 'اترك صلصة الطماطم تغلي بهدوء حتى تتطور نكهتها.'],
      ['Finish a rich sauce with a small splash of lemon when suitable.', 'أضف قليلًا من الليمون إلى الصلصة الغنية عندما يناسب ذلك.'],
      ['Reserve a little cooking liquid to adjust sauce consistency.', 'احتفظ بقليل من سائل الطهي لضبط قوام الصلصة.'],
      ['Add butter off the heat for a glossy finish.', 'أضف الزبدة بعد رفع الصلصة عن النار لتحصل على لمعة جميلة.'],
      ['Use a whisk to break up lumps in creamy sauces.', 'استخدم المضرب اليدوي لتفكيك التكتلات في الصلصات الكريمية.'],
      ['Let sauces cool before storing them in the refrigerator.', 'اترك الصلصات تبرد قبل وضعها في الثلاجة.'],
      ['Taste a sauce after it reduces because its flavors become stronger.', 'تذوق الصلصة بعد أن تتكثف لأن نكهاتها تصبح أقوى.'],
      ['Add fresh herbs after cooking to keep their color bright.', 'أضف الأعشاب الطازجة بعد الطهي للحفاظ على لونها الزاهي.'],
    ],
  },
  {
    enTitle: 'Soups and Stews',
    arTitle: 'الشوربات واليخنات',
    tips: [
      ['Start many soups by gently cooking onions and aromatic vegetables.', 'ابدأ كثيرًا من أنواع الشوربة بطهي البصل والخضروات العطرية بهدوء.'],
      ['Use warm stock when adding liquid to a hot soup.', 'استخدم مرقًا دافئًا عند إضافته إلى شوربة ساخنة.'],
      ['Simmer soups instead of boiling them vigorously.', 'اترك الشوربة تنضج على نار هادئة بدلًا من غليانها بعنف.'],
      ['Blend only part of a soup to keep some texture.', 'اخلط جزءًا فقط من الشوربة للحفاظ على بعض قوامها.'],
      ['Add delicate greens shortly before serving.', 'أضف الخضروات الورقية الرقيقة قبل التقديم بقليل.'],
      ['Cut stew ingredients into similar sizes for even cooking.', 'قطّع مكونات اليخنة إلى أحجام متقاربة حتى تنضج بالتساوي.'],
      ['Skim excess foam from the surface when needed.', 'أزل الرغوة الزائدة من السطح عند الحاجة.'],
      ['Add noodles near the end so they do not become too soft.', 'أضف النودلز قرب نهاية الطهي حتى لا تصبح طرية أكثر من اللازم.'],
      ['Use beans or lentils to make soups more filling.', 'استخدم الفاصوليا أو العدس لجعل الشوربة أكثر إشباعًا.'],
      ['Adjust the thickness of a soup with small additions of stock.', 'اضبط قوام الشوربة بإضافة كميات صغيرة من المرق.'],
    ],
  },
  {
    enTitle: 'Pan Cooking',
    arTitle: 'الطهي في المقلاة',
    tips: [
      ['Preheat the pan before adding ingredients that need searing.', 'سخّن المقلاة قبل إضافة المكونات التي تحتاج إلى تحمير.'],
      ['Avoid overcrowding the pan so food browns instead of steams.', 'لا تملأ المقلاة أكثر من اللازم حتى يتحمر الطعام بدلًا من أن يتبخر.'],
      ['Let food develop a crust before turning it.', 'اترك الطعام يكوّن قشرة محمرة قبل تقليبه.'],
      ['Use a spatula that suits the type of pan you have.', 'استخدم ملعقة تقليب مناسبة لنوع المقلاة لديك.'],
      ['Lower the heat if oil starts smoking.', 'اخفض الحرارة إذا بدأ الزيت في إصدار الدخان.'],
      ['Deglaze browned bits with a splash of liquid.', 'أضف قليلًا من السائل لإذابة النكهات المتحمرة العالقة بالمقلاة.'],
      ['Add delicate ingredients after the pan has cooled slightly.', 'أضف المكونات الرقيقة بعد أن تبرد المقلاة قليلًا.'],
      ['Use a wide pan when cooking ingredients that release moisture.', 'استخدم مقلاة واسعة عند طهي المكونات التي تطلق السوائل.'],
      ['Keep ingredients moving when stir-frying over high heat.', 'حرّك المكونات باستمرار عند القلي السريع على حرارة عالية.'],
      ['Wipe the pan between batches if burnt residue starts building up.', 'امسح المقلاة بين الدفعات إذا بدأت بقايا الطعام المحترقة تتراكم.'],
    ],
  },
  {
    enTitle: 'Roasting and Baking Savory Food',
    arTitle: 'الشواء في الفرن',
    tips: [
      ['Preheat the oven before placing food inside.', 'سخّن الفرن مسبقًا قبل إدخال الطعام إليه.'],
      ['Leave space between vegetables on the roasting tray.', 'اترك مسافات بين قطع الخضروات في صينية الشواء.'],
      ['Turn vegetables halfway through roasting when needed.', 'قلّب الخضروات في منتصف مدة الشواء عند الحاجة.'],
      ['Use the middle oven rack for many everyday baking tasks.', 'استخدم الرف الأوسط في الفرن لكثير من وصفات الخَبز اليومية.'],
      ['Rotate the tray if your oven heats unevenly.', 'أدر الصينية إذا كان الفرن يوزع الحرارة بشكل غير متساوٍ.'],
      ['Brush vegetables lightly with oil instead of soaking them.', 'ادهن الخضروات بطبقة خفيفة من الزيت بدلًا من إغراقها به.'],
      ['Use a thermometer to check large roasted items.', 'استخدم مقياس حرارة لفحص الأطعمة الكبيرة المشوية.'],
      ['Let roasted vegetables rest briefly before serving.', 'اترك الخضروات المشوية ترتاح قليلًا قبل التقديم.'],
      ['Choose a tray size that allows hot air to circulate.', 'اختر صينية بحجم يسمح للهواء الساخن بالدوران حول الطعام.'],
      ['Keep an eye on food near the end of roasting because browning speeds up.', 'راقب الطعام قرب نهاية الشواء لأن التحمير قد يتسارع.'],
    ],
  },
  {
    enTitle: 'Grilling Skills',
    arTitle: 'مهارات الشواء',
    tips: [
      ['Preheat the grill so food does not stick as easily.', 'سخّن الشواية مسبقًا حتى يقل التصاق الطعام بها.'],
      ['Clean grill grates before cooking.', 'نظّف شبك الشواية قبل الطهي.'],
      ['Oil the food lightly rather than pouring oil onto the grill.', 'ادهن الطعام بقليل من الزيت بدلًا من سكبه على الشواية.'],
      ['Use separate zones for direct and indirect heat when possible.', 'استخدم مناطق مختلفة للحرارة المباشرة وغير المباشرة عندما يكون ذلك ممكنًا.'],
      ['Avoid pressing burgers while they cook.', 'تجنب الضغط على أقراص البرجر أثناء طهيها.'],
      ['Let grilled vegetables keep some bite for better texture.', 'اترك الخضروات المشوية محتفظة ببعض تماسكها للحصول على قوام أفضل.'],
      ['Use skewers of similar-sized pieces for more even grilling.', 'استخدم أسياخًا تحتوي على قطع متقاربة الحجم لتحصل على شواء متساوٍ.'],
      ['Soak wooden skewers before using them on the grill.', 'انقع الأسياخ الخشبية قبل استخدامها على الشواية.'],
      ['Rest grilled meat before slicing it.', 'اترك اللحم المشوي يرتاح قبل تقطيعه.'],
      ['Keep a clean plate ready for cooked food, not the raw-food plate.', 'جهّز طبقًا نظيفًا للطعام المطهو بدلًا من استخدام طبق الطعام النيئ.'],
    ],
  },
  {
    enTitle: 'Frying Better',
    arTitle: 'القلي بطريقة أفضل',
    tips: [
      ['Dry food surfaces before frying to reduce splattering.', 'جفف سطح الطعام قبل القلي لتقليل تناثر الزيت.'],
      ['Avoid filling the pot too high with oil.', 'تجنب ملء القدر بالزيت حتى الحافة.'],
      ['Fry in small batches to maintain a steadier oil temperature.', 'اقْلِ الطعام على دفعات صغيرة للحفاظ على استقرار حرارة الزيت.'],
      ['Use a thermometer when a recipe specifies an oil temperature.', 'استخدم مقياس حرارة عندما تحدد الوصفة درجة حرارة الزيت.'],
      ['Drain fried food on a rack when you want to keep it crisp.', 'صفِّ الطعام المقلي على شبكة عندما تريد الحفاظ على قرمشته.'],
      ['Season fried food while it is still warm.', 'أضف التوابل إلى الطعام المقلي وهو لا يزال دافئًا.'],
      ['Keep water away from hot oil.', 'أبعد الماء تمامًا عن الزيت الساخن.'],
      ['Lower food gently into the oil to reduce splashes.', 'أنزل الطعام إلى الزيت برفق لتقليل التناثر.'],
      ['Allow oil to cool completely before disposing of it safely.', 'اترك الزيت يبرد تمامًا قبل التخلص منه بطريقة آمنة.'],
      ['Use a suitable pot with enough room for bubbling oil.', 'استخدم قدرًا مناسبًا به مساحة كافية للزيت أثناء فورانه.'],
    ],
  },
  {
    enTitle: 'Baking Basics',
    arTitle: 'أساسيات الخَبز',
    tips: [
      ['Measure flour accurately instead of packing it into the cup.', 'قِس الدقيق بدقة بدلًا من ضغطه داخل الكوب المعياري.'],
      ['Use room-temperature ingredients when the recipe asks for them.', 'استخدم المكونات بدرجة حرارة الغرفة عندما تطلب الوصفة ذلك.'],
      ['Preheat the oven for the full time recommended.', 'اترك الفرن يسخن للمدة الكاملة الموصى بها.'],
      ['Avoid opening the oven repeatedly while a cake is rising.', 'تجنب فتح الفرن بشكل متكرر أثناء ارتفاع الكعكة.'],
      ['Mix batter only as much as the recipe requires.', 'اخلط عجينة الكيك بالقدر الذي تتطلبه الوصفة فقط.'],
      ['Use the correct baking pan size for the recipe.', 'استخدم قالب الخَبز بالحجم المحدد في الوصفة.'],
      ['Check baked goods near the end of the suggested time.', 'افحص المخبوزات قرب نهاية الوقت المحدد في الوصفة.'],
      ['Let cakes cool before removing them from delicate pans.', 'اترك الكعك يبرد قبل إخراجه من القوالب الحساسة.'],
      ['Line baking trays with parchment when suitable.', 'استخدم ورق الخَبز لتبطين الصواني عندما يناسب الوصفة.'],
      ['Use fresh baking powder for reliable results.', 'استخدم بيكنج باودر طازجًا للحصول على نتائج موثوقة.'],
    ],
  },
  {
    enTitle: 'Dough and Bread',
    arTitle: 'العجين والخبز',
    tips: [
      ['Use lukewarm liquid when activating yeast, not hot liquid.', 'استخدم سائلًا فاترًا عند تنشيط الخميرة وليس سائلًا ساخنًا.'],
      ['Give dough enough time to rise according to the recipe.', 'امنح العجين وقتًا كافيًا للتخمير حسب الوصفة.'],
      ['Knead dough until it becomes smooth and elastic when required.', 'اعجن العجين حتى يصبح ناعمًا ومرنًا عندما تتطلب الوصفة ذلك.'],
      ['Dust your work surface lightly to avoid adding too much flour.', 'رش سطح العمل بقليل من الدقيق حتى لا تضيف كمية زائدة للعجين.'],
      ['Cover dough while it rests to prevent it from drying out.', 'غطِّ العجين أثناء راحته حتى لا يجف سطحه.'],
      ['Allow shaped bread to proof before baking.', 'اترك الخبز بعد تشكيله ليختمر قبل إدخاله الفرن.'],
      ['Score bread with a sharp blade when the recipe calls for it.', 'اصنع شقوقًا في الخبز بشفرة حادة عندما تتطلب الوصفة ذلك.'],
      ['Let bread cool before slicing for a better crumb.', 'اترك الخبز يبرد قبل تقطيعه للحصول على قوام داخلي أفضل.'],
      ['Use a kitchen scale for repeatable bread recipes.', 'استخدم ميزان المطبخ للحصول على نتائج متناسقة في وصفات الخبز.'],
      ['Store bread according to how soon you plan to use it.', 'احفظ الخبز بالطريقة المناسبة للمدة التي تنوي الاحتفاظ به خلالها.'],
    ],
  },
  {
    enTitle: 'Dessert Ideas',
    arTitle: 'أفكار للحلويات',
    tips: [
      ['Balance sweet desserts with a small pinch of salt.', 'وازن حلاوة الحلويات بإضافة رشة صغيرة من الملح.'],
      ['Add vanilla after heating when you want to preserve its aroma.', 'أضف الفانيليا بعد التسخين عندما تريد الحفاظ على رائحتها.'],
      ['Toast nuts before adding them to desserts for deeper flavor.', 'حمّص المكسرات قبل إضافتها للحلويات للحصول على نكهة أغنى.'],
      ['Chill cookie dough when the recipe recommends it.', 'برّد عجينة البسكويت عندما توصي الوصفة بذلك.'],
      ['Use a warm, dry knife to slice chilled desserts neatly.', 'استخدم سكينًا دافئًا وجافًا لتقطيع الحلويات الباردة بشكل مرتب.'],
      ['Add fresh fruit just before serving creamy desserts.', 'أضف الفاكهة الطازجة قبل تقديم الحلويات الكريمية مباشرة.'],
      ['Melt chocolate gently to avoid scorching it.', 'أذب الشوكولاتة برفق لتجنب احتراقها.'],
      ['Let melted chocolate cool slightly before mixing it into some batters.', 'اترك الشوكولاتة المذابة تبرد قليلًا قبل خلطها ببعض أنواع العجين.'],
      ['Use a piping bag for neat dessert decoration.', 'استخدم كيس التزيين للحصول على شكل مرتب عند تزيين الحلويات.'],
      ['Chill no-bake desserts for the time specified in the recipe.', 'برّد الحلويات التي لا تحتاج إلى خَبز للمدة المحددة في الوصفة.'],
    ],
  },
  {
    enTitle: 'Dairy and Cheese',
    arTitle: 'منتجات الألبان والأجبان',
    tips: [
      ['Add milk gradually when making a smooth white sauce.', 'أضف الحليب تدريجيًا عند إعداد الصلصة البيضاء الناعمة.'],
      ['Use low heat when melting cheese into a sauce.', 'استخدم نارًا هادئة عند إذابة الجبن داخل الصلصة.'],
      ['Grate cheese yourself when you want it to melt smoothly.', 'ابشر الجبن بنفسك عندما تريد أن يذوب بسلاسة.'],
      ['Let yogurt-based sauces rest briefly so flavors can combine.', 'اترك صلصات الزبادي ترتاح قليلًا حتى تمتزج النكهات.'],
      ['Add sour cream off the heat to reduce the chance of splitting.', 'أضف الكريمة الحامضة بعد رفع الطعام عن النار لتقليل احتمال انفصالها.'],
      ['Use full-fat dairy when a recipe depends on a rich texture.', 'استخدم منتجات الألبان كاملة الدسم عندما تعتمد الوصفة على قوام غني.'],
      ['Keep dairy products refrigerated according to their labels.', 'احفظ منتجات الألبان في الثلاجة وفقًا لتعليمات العبوة.'],
      ['Stir custards gently to keep their texture smooth.', 'قلّب الكاسترد برفق للحفاظ على قوامه الناعم.'],
      ['Add grated cheese gradually for even distribution.', 'أضف الجبن المبشور تدريجيًا حتى يتوزع بالتساوي.'],
      ['Use a little pasta water to help cheese sauces come together.', 'استخدم قليلًا من ماء سلق المكرونة لمساعدة صلصات الجبن على الامتزاج.'],
    ],
  },
  {
    enTitle: 'Fresh Salads',
    arTitle: 'السلطات الطازجة',
    tips: [
      ['Dry salad leaves thoroughly so dressing can cling to them.', 'جفف أوراق السلطة جيدًا حتى تلتصق بها التتبيلة.'],
      ['Dress a salad just before serving to keep it crisp.', 'أضف التتبيلة إلى السلطة قبل التقديم مباشرة للحفاظ على قرمشتها.'],
      ['Cut salad ingredients into similar-sized pieces.', 'قطّع مكونات السلطة إلى أحجام متقاربة.'],
      ['Add crunchy toppings at the last moment.', 'أضف المكونات المقرمشة إلى السلطة في اللحظة الأخيرة.'],
      ['Balance a salad with something crunchy, creamy and acidic.', 'وازن السلطة بإضافة مكونات مقرمشة وكريمية وحمضية.'],
      ['Use citrus juice in place of some vinegar when suitable.', 'استخدم عصير الحمضيات بدلًا من جزء من الخل عندما يناسب ذلك.'],
      ['Keep dressing separate if you are preparing salad ahead.', 'احتفظ بالتتبيلة منفصلة إذا كنت تجهز السلطة مسبقًا.'],
      ['Add fresh herbs to brighten simple green salads.', 'أضف الأعشاب الطازجة لإضفاء نكهة منعشة على السلطات الخضراء البسيطة.'],
      ['Season tomatoes shortly before serving.', 'أضف التوابل إلى الطماطم قبل التقديم بقليل.'],
      ['Use a variety of colors to make salads more appealing.', 'استخدم ألوانًا متنوعة لجعل السلطة أكثر جاذبية.'],
    ],
  },
  {
    enTitle: 'Breakfast Inspiration',
    arTitle: 'أفكار لوجبة الإفطار',
    tips: [
      ['Prepare overnight oats in a sealed container in the fridge.', 'حضّر الشوفان الليلي في وعاء مغلق داخل الثلاجة.'],
      ['Add nuts or seeds to oatmeal for extra texture.', 'أضف المكسرات أو البذور إلى الشوفان للحصول على قوام متنوع.'],
      ['Use leftover roasted vegetables in an omelet.', 'استخدم الخضروات المشوية المتبقية في العجة.'],
      ['Warm breakfast plates before serving hot eggs.', 'دفّئ أطباق الإفطار قبل تقديم البيض الساخن.'],
      ['Add fresh fruit to plain yogurt for a quick breakfast.', 'أضف الفاكهة الطازجة إلى الزبادي لتحضير إفطار سريع.'],
      ['Toast bread just before serving for the best crunch.', 'حمّص الخبز قبل التقديم مباشرة للحصول على أفضل قرمشة.'],
      ['Make extra pancake batter only if you can store it safely.', 'حضّر كمية إضافية من عجينة البان كيك فقط إذا كان بإمكانك تخزينها بأمان.'],
      ['Use herbs and vegetables to make savory breakfasts more flavorful.', 'استخدم الأعشاب والخضروات لإضافة نكهة إلى وجبات الإفطار المالحة.'],
      ['Prepare smoothie ingredients in portions ahead of time.', 'جهّز مكونات العصائر في حصص مسبقًا.'],
      ['Keep breakfast simple by preparing a few ingredients the night before.', 'اجعل الإفطار أسهل بتحضير بعض المكونات في الليلة السابقة.'],
    ],
  },
  {
    enTitle: 'Sandwiches and Wraps',
    arTitle: 'السندويشات واللفائف',
    tips: [
      ['Spread a thin layer of sauce to help prevent dry sandwiches.', 'افرد طبقة رقيقة من الصلصة حتى لا يصبح الساندويتش جافًا.'],
      ['Place wet ingredients between drier layers when packing sandwiches.', 'ضع المكونات الرطبة بين الطبقات الأكثر جفافًا عند تجهيز السندويشات.'],
      ['Toast bread before adding moist fillings when you want extra crunch.', 'حمّص الخبز قبل إضافة الحشوات الرطبة عندما تريد قرمشة إضافية.'],
      ['Slice vegetables thinly for easier bites.', 'قطّع الخضروات إلى شرائح رفيعة لتسهيل تناولها.'],
      ['Warm tortillas briefly so they bend without cracking.', 'سخّن خبز التورتيلا قليلًا حتى ينثني دون أن يتشقق.'],
      ['Avoid overfilling wraps so they close neatly.', 'تجنب حشو اللفائف أكثر من اللازم حتى يسهل إغلاقها.'],
      ['Add crunchy lettuce close to serving time.', 'أضف الخس المقرمش بالقرب من وقت التقديم.'],
      ['Use leftover cooked vegetables as sandwich fillings.', 'استخدم الخضروات المطهية المتبقية كحشوة للسندويشات.'],
      ['Cut sandwiches with a sharp serrated knife.', 'قطّع السندويشات بسكين مسنن وحاد.'],
      ['Pack sauces separately when preparing sandwiches ahead.', 'ضع الصلصات في عبوات منفصلة عند تجهيز السندويشات مسبقًا.'],
    ],
  },
  {
    enTitle: 'Fridge Organization',
    arTitle: 'تنظيم الثلاجة',
    tips: [
      ['Keep your refrigerator at a safe temperature of 4°C or below.', 'حافظ على درجة حرارة الثلاجة عند 4 درجات مئوية أو أقل.'],
      ['Store raw meat in sealed containers on the lowest shelf.', 'احفظ اللحوم النيئة في أوعية مغلقة على الرف السفلي.'],
      ['Keep ready-to-eat foods above raw ingredients.', 'ضع الأطعمة الجاهزة للأكل فوق المكونات النيئة.'],
      ['Label containers with the date you prepared the food.', 'اكتب تاريخ تحضير الطعام على العبوات.'],
      ['Use older safe-to-eat items before newer ones.', 'استخدم الأطعمة الأقدم التي لا تزال صالحة قبل الأطعمة الأحدث.'],
      ['Avoid packing the fridge so tightly that cold air cannot circulate.', 'تجنب ازدحام الثلاجة حتى يتمكن الهواء البارد من الدوران.'],
      ['Store leftovers in shallow containers to help them cool quickly.', 'احفظ بقايا الطعام في أوعية ضحلة للمساعدة على تبريدها بسرعة.'],
      ['Clean spills promptly to keep refrigerator shelves hygienic.', 'نظّف الانسكابات فورًا للحفاظ على نظافة رفوف الثلاجة.'],
      ['Keep a small list of foods that need to be used soon.', 'احتفظ بقائمة صغيرة بالأطعمة التي ينبغي استخدامها قريبًا.'],
      ['Check storage instructions on packaged foods.', 'راجع تعليمات التخزين الموجودة على عبوات الطعام.'],
    ],
  },
  {
    enTitle: 'Freezing Food',
    arTitle: 'تجميد الطعام',
    tips: [
      ['Freeze food in portions that match your usual meals.', 'جمّد الطعام في حصص تناسب وجباتك المعتادة.'],
      ['Remove excess air from freezer bags before sealing.', 'أخرج الهواء الزائد من أكياس التجميد قبل إغلاقها.'],
      ['Label frozen containers with their contents and date.', 'اكتب محتويات أوعية التجميد وتاريخ وضعها في الفريزر.'],
      ['Freeze berries in a single layer before transferring them to a bag.', 'جمّد حبات التوت في طبقة واحدة قبل نقلها إلى كيس.'],
      ['Cool cooked food before freezing it, but do not leave it out for long.', 'برّد الطعام المطهو قبل تجميده، لكن لا تتركه خارج الثلاجة لفترة طويلة.'],
      ['Thaw food safely in the refrigerator when possible.', 'أذب الطعام المجمد بأمان داخل الثلاجة كلما أمكن.'],
      ['Avoid refreezing food that has been thawed unsafely.', 'تجنب إعادة تجميد الطعام الذي ذاب بطريقة غير آمنة.'],
      ['Freeze soups flat in suitable freezer bags to save space.', 'جمّد الشوربات في أكياس مناسبة بشكل مسطح لتوفير المساحة.'],
      ['Keep a freezer inventory so food does not get forgotten.', 'احتفظ بقائمة لمحتويات الفريزر حتى لا تنسى الأطعمة الموجودة فيه.'],
      ['Use freezer-safe containers to prevent leaks and freezer damage.', 'استخدم أوعية مخصصة للتجميد لمنع التسرب وتلف الطعام.'],
    ],
  },
  {
    enTitle: 'Food Safety',
    arTitle: 'سلامة الطعام',
    tips: [
      ['Wash your hands before handling food and after touching raw meat.', 'اغسل يديك قبل التعامل مع الطعام وبعد لمس اللحوم النيئة.'],
      ['Never wash raw chicken because splashing water can spread germs.', 'لا تغسل الدجاج النيئ لأن رذاذ الماء قد ينشر الجراثيم.'],
      ['Use a food thermometer for foods that need a verified safe temperature.', 'استخدم مقياس حرارة الطعام للأطعمة التي تحتاج إلى التأكد من درجة نضجها الآمنة.'],
      ['Refrigerate perishable food within two hours, or within one hour in very hot conditions.', 'ضع الطعام سريع التلف في الثلاجة خلال ساعتين، أو خلال ساعة واحدة في الأجواء شديدة الحرارة.'],
      ['Do not leave raw meat juices near ready-to-eat foods.', 'لا تترك عصارة اللحوم النيئة بالقرب من الأطعمة الجاهزة للأكل.'],
      ['Clean and sanitize surfaces after preparing raw animal products.', 'نظّف وطهّر الأسطح بعد تحضير المنتجات الحيوانية النيئة.'],
      ['Thaw frozen meat in the refrigerator, cold water or microwave, not on the counter.', 'أذب اللحوم المجمدة داخل الثلاجة أو بالماء البارد أو الميكروويف، وليس على سطح المطبخ.'],
      ['When in doubt about food safety, do not taste it to check.', 'عندما تشك في سلامة الطعام، لا تتذوقه لاختباره.'],
      ['Keep cleaning chemicals away from food and food-preparation areas.', 'أبعد مواد التنظيف الكيميائية عن الطعام ومناطق تحضيره.'],
      ['Use clean utensils when serving cooked food.', 'استخدم أدوات نظيفة عند تقديم الطعام المطهو.'],
    ],
  },
  {
    enTitle: 'Using Leftovers',
    arTitle: 'الاستفادة من بقايا الطعام',
    tips: [
      ['Turn leftover roasted vegetables into a quick soup.', 'حوّل الخضروات المشوية المتبقية إلى شوربة سريعة.'],
      ['Use leftover rice in a new meal after storing it safely.', 'استخدم الأرز المتبقي في وجبة جديدة بعد تخزينه بأمان.'],
      ['Add leftover herbs to sauces, dressings or marinades.', 'أضف الأعشاب المتبقية إلى الصلصات أو التتبيلات.'],
      ['Turn cooked beans into a filling for wraps.', 'حوّل الفاصوليا المطهية إلى حشوة للّفائف.'],
      ['Use small amounts of leftover cheese in omelets.', 'استخدم كميات صغيرة من الجبن المتبقي في العجة.'],
      ['Add leftover vegetables to pasta or grain bowls.', 'أضف الخضروات المتبقية إلى المكرونة أو أطباق الحبوب.'],
      ['Store leftovers in clearly labeled containers.', 'احفظ بقايا الطعام في أوعية عليها ملصقات واضحة.'],
      ['Reheat leftovers until steaming hot throughout.', 'أعد تسخين بقايا الطعام حتى تصبح ساخنة ويتصاعد منها البخار في جميع أجزائها.'],
      ['Reheat only the portion you plan to eat.', 'أعد تسخين الكمية التي تنوي تناولها فقط.'],
      ['Plan one meal each week around ingredients already in your fridge.', 'خصص وجبة كل أسبوع لاستخدام المكونات الموجودة بالفعل في ثلاجتك.'],
    ],
  },
  {
    enTitle: 'Kitchen Tools',
    arTitle: 'أدوات المطبخ',
    tips: [
      ['Use a kitchen scale when precise measurements matter.', 'استخدم ميزان المطبخ عندما تكون دقة القياس مهمة.'],
      ['Choose the right pan material for the cooking method.', 'اختر نوع المقلاة المناسب لطريقة الطهي.'],
      ['Use a thermometer to make cooking results more consistent.', 'استخدم مقياس حرارة للحصول على نتائج طهي أكثر اتساقًا.'],
      ['Keep measuring spoons together so they are easy to find.', 'احتفظ بملاعق القياس معًا حتى يسهل العثور عليها.'],
      ['Use silicone or wooden tools with cookware that can scratch.', 'استخدم أدوات سيليكون أو خشب مع أواني الطهي التي قد تتعرض للخدش.'],
      ['Sharpen knives regularly and store them safely.', 'اشحذ السكاكين بانتظام واحفظها بطريقة آمنة.'],
      ['Use a fine grater for citrus zest and hard cheese.', 'استخدم مبشرة ناعمة لبشر قشور الحمضيات والجبن الصلب.'],
      ['Keep oven mitts dry before handling hot trays.', 'تأكد من جفاف قفازات الفرن قبل حمل الصواني الساخنة.'],
      ['Use a timer when managing several dishes at once.', 'استخدم مؤقتًا عند إعداد عدة أطباق في الوقت نفسه.'],
      ['Clean blender blades carefully according to the manufacturer instructions.', 'نظّف شفرات الخلاط بحذر وفقًا لتعليمات الشركة المصنعة.'],
    ],
  },
  {
    enTitle: 'Meal Planning',
    arTitle: 'التخطيط للوجبات',
    tips: [
      ['Plan meals around ingredients you already have.', 'خطط لوجباتك حسب المكونات المتوفرة لديك بالفعل.'],
      ['Choose recipes that share ingredients to reduce waste.', 'اختر وصفات تستخدم مكونات مشتركة لتقليل الهدر.'],
      ['Prepare a shopping list before visiting the store.', 'جهّز قائمة مشتريات قبل الذهاب إلى المتجر.'],
      ['Keep a few quick recipes for busy days.', 'احتفظ ببعض الوصفات السريعة للأيام المزدحمة.'],
      ['Cook versatile ingredients that can be used in several meals.', 'اطهِ مكونات متعددة الاستخدامات يمكن إضافتها إلى أكثر من وجبة.'],
      ['Plan how to use leftovers before cooking large portions.', 'خطط لكيفية استخدام بقايا الطعام قبل طهي كميات كبيرة.'],
      ['Keep pantry staples available for simple backup meals.', 'احتفظ بالمكونات الأساسية في خزانتك لتحضير وجبات بديلة بسيطة.'],
      ['Prepare sauces and dressings ahead when they store safely.', 'حضّر الصلصات والتتبيلات مسبقًا عندما تكون قابلة للتخزين بأمان.'],
      ['Balance your weekly menu with different textures and flavors.', 'نوّع القوام والنكهات في قائمة وجبات الأسبوع.'],
      ['Check your fridge before buying ingredients you may already own.', 'افحص ثلاجتك قبل شراء مكونات قد تكون موجودة لديك بالفعل.'],
    ],
  },
  {
    enTitle: 'Saving Money in the Kitchen',
    arTitle: 'التوفير في المطبخ',
    tips: [
      ['Buy seasonal produce when it is plentiful.', 'اشترِ الخضروات والفاكهة الموسمية عندما تكون متوفرة بكثرة.'],
      ['Compare unit prices instead of looking only at package size.', 'قارن سعر الوحدة بدلًا من النظر إلى حجم العبوة فقط.'],
      ['Use stems and leaves in stocks when they are suitable.', 'استخدم السيقان والأوراق في إعداد المرق عندما تكون مناسبة لذلك.'],
      ['Store dry goods properly to avoid spoilage.', 'احفظ المواد الغذائية الجافة بطريقة صحيحة لتجنب تلفها.'],
      ['Freeze extra portions before they go to waste.', 'جمّد الحصص الإضافية قبل أن تتعرض للتلف.'],
      ['Use beans and lentils in some meals as economical protein sources.', 'استخدم الفاصوليا والعدس في بعض الوجبات كمصادر بروتين اقتصادية.'],
      ['Make a meal plan based on supermarket offers you will actually use.', 'خطط لوجباتك وفقًا للعروض التي ستستفيد منها فعلًا.'],
      ['Avoid buying more fresh produce than you can use.', 'تجنب شراء خضروات وفاكهة طازجة أكثر مما تستطيع استخدامه.'],
      ['Cook versatile base ingredients that work in different recipes.', 'اطهِ مكونات أساسية متعددة الاستخدامات تناسب وصفات مختلفة.'],
      ['Keep track of pantry items before they expire.', 'تابع مكونات خزانتك قبل انتهاء صلاحيتها.'],
    ],
  },
  {
    enTitle: 'Ingredient Substitutions',
    arTitle: 'بدائل المكونات',
    tips: [
      ['Use plain yogurt in some recipes when sour cream is unavailable.', 'استخدم الزبادي العادي في بعض الوصفات عندما لا تتوفر الكريمة الحامضة.'],
      ['Lemon juice can add brightness when a recipe calls for vinegar.', 'يمكن لعصير الليمون إضافة نكهة منعشة عندما تتطلب الوصفة الخل.'],
      ['Use vegetable stock instead of water for more flavor in grains.', 'استخدم مرق الخضروات بدلًا من الماء لإضافة نكهة إلى الحبوب.'],
      ['Choose a similar fresh herb when the exact herb is unavailable.', 'اختر عشبًا طازجًا مشابهًا عندما لا يتوفر العشب المحدد في الوصفة.'],
      ['Use applesauce in selected baking recipes as a partial fat replacement.', 'استخدم صلصة التفاح في بعض وصفات الخَبز كبديل جزئي للدهون.'],
      ['Use a suitable plant-based milk when adapting a recipe.', 'استخدم حليبًا نباتيًا مناسبًا عند تعديل الوصفة.'],
      ['Replace fresh tomatoes with canned tomatoes in many cooked sauces.', 'استخدم الطماطم المعلبة بدلًا من الطازجة في كثير من الصلصات المطهية.'],
      ['Check how a substitution affects liquid and cooking time.', 'تحقق من تأثير البديل على كمية السوائل ومدة الطهي.'],
      ['Avoid changing several major baking ingredients at once.', 'تجنب تغيير عدة مكونات أساسية في وصفة مخبوزات في الوقت نفسه.'],
      ['Write down substitutions that work well for future recipes.', 'دوّن البدائل التي تنجح معك لتستخدمها في وصفات مستقبلية.'],
    ],
  },
  {
    enTitle: 'Serving and Presentation',
    arTitle: 'التقديم وتنسيق الأطباق',
    tips: [
      ['Wipe the rim of the plate before serving.', 'امسح حافة الطبق قبل التقديم.'],
      ['Use a little fresh herb as a simple garnish.', 'استخدم قليلًا من الأعشاب الطازجة كزينة بسيطة.'],
      ['Choose a plate that gives the food enough space.', 'اختر طبقًا يوفر مساحة كافية للطعام.'],
      ['Add a contrasting color to make the dish look more appealing.', 'أضف لونًا متباينًا لجعل الطبق أكثر جاذبية.'],
      ['Serve hot foods on warm plates when practical.', 'قدّم الأطعمة الساخنة في أطباق دافئة عندما يكون ذلك مناسبًا.'],
      ['Keep garnishes edible and complementary to the dish.', 'اختر زينة صالحة للأكل ومناسبة لنكهة الطبق.'],
      ['Add crunchy toppings just before serving.', 'أضف المكونات المقرمشة قبل التقديم مباشرة.'],
      ['Use a squeeze of citrus to brighten a finished dish.', 'أضف القليل من عصير الحمضيات لإنعاش نكهة الطبق النهائي.'],
      ['Serve sauces on the side when guests prefer different amounts.', 'قدّم الصلصات جانبًا عندما يفضل الضيوف كميات مختلفة منها.'],
      ['Take a moment to arrange food neatly before serving.', 'خصص لحظة لترتيب الطعام بشكل أنيق قبل تقديمه.'],
    ],
  },
  {
    enTitle: 'Cooking with Citrus',
    arTitle: 'الطهي بالحمضيات',
    tips: [
      ['Add lemon juice at the end when you want a fresh citrus note.', 'أضف عصير الليمون في النهاية عندما تريد نكهة حمضية طازجة.'],
      ['Use only the colored part of citrus peel when zesting.', 'استخدم الجزء الملون فقط من قشرة الحمضيات عند بشرها.'],
      ['Combine orange zest with chocolate for a bright dessert flavor.', 'اجمع بين بشر البرتقال والشوكولاتة للحصول على نكهة مميزة للحلوى.'],
      ['Add lime to bean dishes for a fresh finish.', 'أضف الليمون الأخضر إلى أطباق البقوليات للحصول على نكهة منعشة.'],
      ['Use lemon zest in marinades for extra fragrance.', 'استخدم بشر الليمون في التتبيلات لإضافة رائحة مميزة.'],
      ['Avoid squeezing citrus seeds into your dish.', 'تجنب سقوط بذور الحمضيات داخل الطبق عند عصرها.'],
      ['Warm a citrus fruit slightly to make it easier to juice.', 'دفّئ ثمرة الحمضيات قليلًا لتسهيل عصرها.'],
      ['Balance rich creamy dishes with a little citrus.', 'وازن الأطباق الكريمية الغنية بإضافة القليل من الحمضيات.'],
      ['Add citrus gradually and taste as you go.', 'أضف الحمضيات تدريجيًا وتذوق الطعام أثناء ذلك.'],
      ['Use citrus slices to add aroma to infused water.', 'استخدم شرائح الحمضيات لإضافة رائحة ونكهة إلى الماء المنقوع.'],
    ],
  },
  {
    enTitle: 'Cooking with Tomatoes',
    arTitle: 'الطهي بالطماطم',
    tips: [
      ['Cook tomato paste briefly in oil to deepen its flavor.', 'اطهِ معجون الطماطم قليلًا في الزيت لتعميق نكهته.'],
      ['Use ripe tomatoes for fresh sauces and salads.', 'استخدم الطماطم الناضجة للصلصات الطازجة والسلطات.'],
      ['Remove excess seeds when a recipe needs a thicker tomato mixture.', 'أزل البذور الزائدة عندما تحتاج الوصفة إلى خليط طماطم أكثر كثافة.'],
      ['Add a little water if tomato sauce becomes too thick.', 'أضف قليلًا من الماء إذا أصبحت صلصة الطماطم كثيفة أكثر من اللازم.'],
      ['Simmer tomato sauce uncovered when you want it to reduce.', 'اترك صلصة الطماطم دون غطاء عندما تريد تقليل سوائلها.'],
      ['Add basil near the end of cooking tomato dishes.', 'أضف الريحان قرب نهاية طهي أطباق الطماطم.'],
      ['Balance tart tomatoes with a small amount of sweetness if needed.', 'وازن حموضة الطماطم بكمية صغيرة من الحلاوة عند الحاجة.'],
      ['Use canned tomatoes when fresh tomatoes are out of season.', 'استخدم الطماطم المعلبة عندما لا تكون الطماطم الطازجة في موسمها.'],
      ['Drain excess liquid from tomatoes for some baked dishes.', 'صفِّ السوائل الزائدة من الطماطم في بعض الأطباق المخبوزة.'],
      ['Season tomato salads shortly before serving.', 'تبّل سلطات الطماطم قبل التقديم بقليل.'],
    ],
  },
  {
    enTitle: 'Better Potatoes',
    arTitle: 'طرق أفضل لطهي البطاطس',
    tips: [
      ['Cut potatoes evenly so they cook at the same rate.', 'قطّع البطاطس بالتساوي حتى تنضج بالمعدل نفسه.'],
      ['Rinse cut potatoes to remove excess surface starch when needed.', 'اغسل البطاطس المقطعة لإزالة النشا الزائد من سطحها عند الحاجة.'],
      ['Dry potatoes thoroughly before roasting for better browning.', 'جفف البطاطس جيدًا قبل الشواء للحصول على تحمير أفضل.'],
      ['Use floury potatoes for fluffy mashed potatoes.', 'استخدم البطاطس النشوية للحصول على بطاطس مهروسة هشة.'],
      ['Warm milk or butter before adding them to mashed potatoes.', 'دفّئ الحليب أو الزبدة قبل إضافتهما إلى البطاطس المهروسة.'],
      ['Avoid overmixing mashed potatoes because they can become gluey.', 'تجنب الإفراط في خلط البطاطس المهروسة حتى لا يصبح قوامها مطاطيًا.'],
      ['Season potato water when boiling potatoes.', 'أضف الملح إلى ماء سلق البطاطس.'],
      ['Use a wide tray to roast potatoes in a single layer.', 'استخدم صينية واسعة لشواء البطاطس في طبقة واحدة.'],
      ['Turn roasted potato pieces for even browning.', 'قلّب قطع البطاطس المشوية لتحميرها بالتساوي.'],
      ['Store potatoes in a cool, dark and well-ventilated place.', 'احفظ البطاطس في مكان بارد ومظلم وجيد التهوية.'],
    ],
  },
  {
    enTitle: 'Better Mushrooms',
    arTitle: 'التعامل مع المشروم',
    tips: [
      ['Clean mushrooms with a damp cloth or brush when needed.', 'نظّف المشروم بقطعة قماش مبللة أو فرشاة عند الحاجة.'],
      ['Slice mushrooms evenly so they cook at a similar rate.', 'قطّع المشروم إلى شرائح متساوية حتى ينضج بمعدل متقارب.'],
      ['Use a wide pan to let mushroom moisture evaporate.', 'استخدم مقلاة واسعة حتى تتبخر سوائل المشروم.'],
      ['Cook mushrooms until their released moisture has mostly evaporated.', 'اطهِ المشروم حتى تتبخر معظم السوائل التي يطلقها.'],
      ['Add salt after mushrooms begin to brown when you want better searing.', 'أضف الملح بعد أن يبدأ المشروم في التحمير عندما تريد تحميرًا أفضل.'],
      ['Combine mushrooms with thyme for a savory flavor.', 'اجمع بين المشروم والزعتر للحصول على نكهة مالحة غنية.'],
      ['Add butter near the end for a richer finish.', 'أضف الزبدة قرب نهاية الطهي للحصول على مذاق أغنى.'],
      ['Avoid storing mushrooms in a sealed wet container.', 'تجنب حفظ المشروم في وعاء مغلق ورطب.'],
      ['Use cooked mushrooms in omelets, pasta and grain bowls.', 'استخدم المشروم المطهو في العجة والمكرونة وأطباق الحبوب.'],
      ['Brown mushrooms in batches rather than crowding them.', 'حمّر المشروم على دفعات بدلًا من تكديسه في المقلاة.'],
    ],
  },
  {
    enTitle: 'Flavorful Marinades',
    arTitle: 'تتبيلات غنية بالنكهة',
    tips: [
      ['Include salt, acid, fat and aromatics when building a balanced marinade.', 'استخدم الملح والحموضة والدهون والمكونات العطرية لإعداد تتبيلة متوازنة.'],
      ['Marinate food in a covered container in the refrigerator.', 'تبّل الطعام داخل وعاء مغطى في الثلاجة.'],
      ['Use a shallow dish so marinade coats food evenly.', 'استخدم طبقًا مسطحًا نسبيًا حتى تغطي التتبيلة الطعام بالتساوي.'],
      ['Turn ingredients occasionally so all sides meet the marinade.', 'قلّب المكونات من حين لآخر حتى تصل التتبيلة إلى جميع الجوانب.'],
      ['Do not marinate delicate seafood for too long in strong acid.', 'لا تترك المأكولات البحرية الرقيقة في تتبيلة حمضية قوية لمدة طويلة.'],
      ['Pat marinated food lightly before searing if excess liquid prevents browning.', 'جفف الطعام المتبل برفق قبل التحمير إذا كانت السوائل الزائدة تمنع تكوين اللون.'],
      ['Use citrus zest to add aroma to marinades.', 'استخدم بشر الحمضيات لإضافة رائحة مميزة إلى التتبيلات.'],
      ['Keep a portion of unused marinade separate for serving.', 'احتفظ بجزء من التتبيلة لم يلامس الطعام النيئ لاستخدامه عند التقديم.'],
      ['Match marinade flavors to the cooking method.', 'اختر نكهات التتبيلة بما يناسب طريقة الطهي.'],
      ['Write down successful marinade combinations for later.', 'دوّن خلطات التتبيل الناجحة لتستخدمها مرة أخرى.'],
    ],
  },
  {
    enTitle: 'Cooking with Heat',
    arTitle: 'التحكم في حرارة الطهي',
    tips: [
      ['Use low heat for gentle melting and delicate sauces.', 'استخدم نارًا هادئة للإذابة وتحضير الصلصات الحساسة.'],
      ['Use medium heat for many everyday pan-cooking tasks.', 'استخدم حرارة متوسطة لكثير من مهام الطهي اليومية في المقلاة.'],
      ['Use high heat briefly when a recipe needs quick searing.', 'استخدم حرارة عالية لفترة قصيرة عندما تحتاج الوصفة إلى تحمير سريع.'],
      ['Lower the heat when food browns too quickly before cooking through.', 'اخفض الحرارة عندما يتحمر الطعام بسرعة قبل أن ينضج من الداخل.'],
      ['Let a pan recover its heat between batches.', 'اترك المقلاة تستعيد حرارتها بين دفعات الطهي.'],
      ['Use a lid to retain moisture when braising.', 'استخدم الغطاء للحفاظ على الرطوبة عند الطهي البطيء.'],
      ['Remove the lid near the end when you need liquid to evaporate.', 'أزل الغطاء قرب نهاية الطهي عندما تريد تبخير السوائل.'],
      ['Keep oven temperature consistent by avoiding frequent door openings.', 'حافظ على ثبات حرارة الفرن وتجنب فتح بابه باستمرار.'],
      ['Match pan size to the amount of food being cooked.', 'اختر مقاس المقلاة بما يناسب كمية الطعام التي تطهوها.'],
      ['Let cookware cool before washing to avoid sudden temperature changes.', 'اترك أواني الطهي تبرد قبل غسلها لتجنب التغير المفاجئ في الحرارة.'],
    ],
  },
  {
    enTitle: 'Better Food Texture',
    arTitle: 'تحسين قوام الطعام',
    tips: [
      ['Add crunchy toppings just before serving to preserve their texture.', 'أضف المكونات المقرمشة قبل التقديم مباشرة للحفاظ على قوامها.'],
      ['Use a potato masher for rustic mashed vegetables.', 'استخدم هراسة البطاطس للحصول على قوام ريفي للخضروات المهروسة.'],
      ['Blend soups longer for a smoother finish.', 'اخلط الشوربة لمدة أطول للحصول على قوام أكثر نعومة.'],
      ['Leave some vegetables slightly firm for contrast in texture.', 'اترك بعض الخضروات متماسكة قليلًا لإضافة تنوع في القوام.'],
      ['Use breadcrumbs to add crunch to baked toppings.', 'استخدم فتات الخبز لإضافة قرمشة إلى الطبقة العلوية للأطباق المخبوزة.'],
      ['Add liquid gradually when adjusting a thick mixture.', 'أضف السوائل تدريجيًا عند ضبط قوام الخليط الكثيف.'],
      ['Avoid overcooking pasta and vegetables if you prefer a firmer bite.', 'تجنب الإفراط في طهي المكرونة والخضروات إذا كنت تفضل قوامًا متماسكًا.'],
      ['Chill mixtures that need to firm up before shaping.', 'برّد الخلطات التي تحتاج إلى التماسك قبل تشكيلها.'],
      ['Use a sieve to make some sauces and purées smoother.', 'استخدم مصفاة للحصول على بعض الصلصات والمهروسات بقوام أنعم.'],
      ['Combine soft and crunchy ingredients for an interesting dish.', 'اجمع بين المكونات الطرية والمقرمشة للحصول على طبق ممتع القوام.'],
    ],
  },
  {
    enTitle: 'Cooking with Nuts and Seeds',
    arTitle: 'استخدام المكسرات والبذور',
    tips: [
      ['Toast nuts briefly to bring out their aroma.', 'حمّص المكسرات قليلًا لإبراز رائحتها.'],
      ['Let toasted nuts cool before chopping them.', 'اترك المكسرات المحمصة تبرد قبل تقطيعها.'],
      ['Add seeds to salads for extra crunch.', 'أضف البذور إلى السلطات للحصول على قرمشة إضافية.'],
      ['Store nuts in airtight containers to protect their freshness.', 'احفظ المكسرات في أوعية محكمة للحفاظ على نضارتها.'],
      ['Use ground nuts to add body to selected sauces.', 'استخدم المكسرات المطحونة لإضافة قوام إلى بعض الصلصات.'],
      ['Sprinkle sesame seeds over vegetables just before serving.', 'رش بذور السمسم فوق الخضروات قبل التقديم مباشرة.'],
      ['Use nut butters to enrich smoothies and sauces.', 'استخدم زبدة المكسرات لإغناء العصائر والصلصات.'],
      ['Check for nut allergies before serving food to guests.', 'تحقق من وجود حساسية تجاه المكسرات قبل تقديم الطعام للضيوف.'],
      ['Grind seeds shortly before use when freshness matters.', 'اطحن البذور قبل استخدامها بوقت قصير عندما تكون النضارة مهمة.'],
      ['Pair toasted nuts with fruit for a quick snack.', 'اجمع بين المكسرات المحمصة والفاكهة لتحضير وجبة خفيفة سريعة.'],
    ],
  },
  {
    enTitle: 'Cooking with Bread',
    arTitle: 'استخدام الخبز في الوصفات',
    tips: [
      ['Turn stale bread into breadcrumbs instead of wasting it.', 'حوّل الخبز الجاف إلى بقسماط بدلًا من إهداره.'],
      ['Toast bread cubes to make crunchy croutons.', 'حمّص مكعبات الخبز لتحضير مكعبات خبز مقرمشة للسلطة والشوربة.'],
      ['Use a serrated knife to slice crusty bread.', 'استخدم سكينًا مسننًا لتقطيع الخبز ذي القشرة الصلبة.'],
      ['Warm bread briefly before serving with dips.', 'دفّئ الخبز قليلًا قبل تقديمه مع الصلصات.'],
      ['Keep bread covered to prevent it from drying too quickly.', 'غطِّ الخبز للحفاظ على طراوته وتقليل جفافه.'],
      ['Freeze extra bread in portions for later use.', 'جمّد الخبز الزائد في حصص لاستخدامه لاحقًا.'],
      ['Use toasted bread as a base for quick savory toppings.', 'استخدم الخبز المحمص كقاعدة لإضافات مالحة سريعة.'],
      ['Brush bread lightly with olive oil before toasting.', 'ادهن الخبز بقليل من زيت الزيتون قبل تحميصه.'],
      ['Use bread to thicken some soups when a recipe allows.', 'استخدم الخبز لتكثيف بعض أنواع الشوربة عندما تسمح الوصفة بذلك.'],
      ['Allow toasted bread to cool before storing it in a container.', 'اترك الخبز المحمص يبرد قبل حفظه في وعاء.'],
    ],
  },
  {
    enTitle: 'Kitchen Creativity',
    arTitle: 'الإبداع في المطبخ',
    tips: [
      ['Change one ingredient at a time when experimenting with a recipe.', 'غيّر مكونًا واحدًا في كل مرة عند تجربة تعديل وصفة.'],
      ['Write down what worked so you can repeat a successful dish.', 'دوّن ما نجح معك حتى تتمكن من تكرار الطبق الناجح.'],
      ['Try one unfamiliar ingredient in a familiar recipe.', 'جرّب مكونًا غير مألوف في وصفة تعرفها جيدًا.'],
      ['Use contrasting flavors such as sweet and tangy in balanced amounts.', 'استخدم نكهات متباينة مثل الحلو والحامض بكميات متوازنة.'],
      ['Combine ingredients from different cuisines thoughtfully.', 'اجمع بين مكونات من مطابخ مختلفة بطريقة مدروسة.'],
      ['Turn a favorite side dish into a main meal by adding protein.', 'حوّل طبقًا جانبيًا تحبه إلى وجبة رئيسية بإضافة مصدر للبروتين.'],
      ['Use a favorite spice in a new way to discover another flavor.', 'جرّب استخدام أحد توابلك المفضلة بطريقة جديدة لاكتشاف نكهة مختلفة.'],
      ['Keep a list of recipes you want to try.', 'احتفظ بقائمة للوصفات التي ترغب في تجربتها.'],
      ['Photograph successful dishes and note any changes you made.', 'التقط صورًا للأطباق الناجحة وسجّل التعديلات التي أجريتها.'],
      ['Enjoy experimenting, but keep food safety rules in mind.', 'استمتع بالتجربة والإبداع، مع الالتزام بقواعد سلامة الطعام.'],
    ],
  },
  {
    enTitle: 'Final Daily Inspiration',
    arTitle: 'إلهام إضافي للمطبخ',
    tips: [
      ['Taste, adjust and taste again before serving.', 'تذوق الطعام واضبط نكهته ثم تذوقه مرة أخرى قبل التقديم.'],
      ['Keep your favorite kitchen tips somewhere easy to revisit.', 'احتفظ بنصائحك المفضلة في مكان يسهل الرجوع إليه.'],
      ['Choose a new ingredient each week and learn how to cook with it.', 'اختر مكونًا جديدًا كل أسبوع وتعلّم كيفية طهيه.'],
      ['Make cooking more enjoyable by preparing music and tools ahead.', 'اجعل الطهي أكثر متعة بتجهيز الموسيقى والأدوات مسبقًا.'],
      ['Celebrate small improvements every time you cook.', 'احتفل بالتطورات الصغيرة التي تحققها في كل مرة تطبخ فيها.'],
    ],
  },
]

// Flatten all groups into one list of 365 tips.
const dailyTips = tipGroups.flatMap((group) =>
  group.tips.map(([enText, arText]) => ({
    enTitle: group.enTitle,
    arTitle: group.arTitle,
    enText,
    arText,
  }))
)

// ======================================
// GET THE TIP FOR THE CURRENT DAY
// ======================================

function getDailyTipIndex() {
  const today = new Date()

  const todayUTC = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  )

  const firstDayUTC = Date.UTC(
    today.getFullYear(),
    0,
    1
  )

  const dayOfYear = Math.floor(
    (todayUTC - firstDayUTC) / 86400000
  )

  return dayOfYear % dailyTips.length
}

// ======================================
// TIP OF THE DAY COMPONENT
// ======================================

function TipOfTheDay() {
  const { isArabic } = useLanguage()

  const tip = dailyTips[getDailyTipIndex()]

  return (
    <section
      className="tip-of-the-day"
      dir={isArabic ? 'rtl' : 'ltr'}
      aria-label={isArabic ? 'نصيحة اليوم' : 'Tip of the Day'}
    >
      <div className="tip-icon-wrapper">
        <Lightbulb size={25} strokeWidth={1.8} />
      </div>

      <div className="tip-content">
        <span className="tip-eyebrow">
          {isArabic ? 'نصيحة اليوم' : 'TIP OF THE DAY'}
        </span>

        <h3>
          {isArabic ? tip.arTitle : tip.enTitle}
        </h3>

        <p>
          {isArabic ? tip.arText : tip.enText}
        </p>
      </div>
    </section>
  )
}

export default TipOfTheDay
