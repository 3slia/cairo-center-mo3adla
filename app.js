(function () {
  'use strict';

  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => t.classList.remove('show'), 2000);
  }

  function copyText(txt, msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => showToast(msg || 'تم النسخ'));
    } else {
      const ta = document.createElement('textarea');
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(msg || 'تم النسخ');
    }
  }

  function getSettings() {
    return {
      address: localStorage.getItem('cec_address') || '[عنوان مقر مركز القاهرة التعليمي]',
      instapay: localStorage.getItem('cec_instapay') || '[حساب إنستاباي الرسمي]',
      vf: localStorage.getItem('cec_vf') || '[رقم فودافون كاش الرسمي]'
    };
  }

  /* State shared across quadrants */
  let state = {
    studentName: 'يوسف',
    agentName: localStorage.getItem('cec_agent') || 'سارة',
    trackTitle: 'معادلة كلية التجارة (3 سنوات)',
    subjects: [],
    eligibleText: '',
    scriptType: 'outbound',
    scriptText: '',
    waIdx: 0,
    waText: ''
  };

  document.getElementById('agent-name').value = state.agentName;

  /* 1. Eligibility & Subjects Engine */
  function updateEligibility() {
    const track = document.getElementById('elig-track').value;
    const cert = document.getElementById('elig-cert').value;
    const score = parseFloat(document.getElementById('elig-score').value) || 0;
    const name = document.getElementById('elig-name').value.trim() || 'يا بطل';
    state.studentName = name;

    let ok = false;
    let min = 70;
    let title = '';
    let subs = [];
    let note = '';
    let alt = '';

    if (track === 'law') {
      title = 'كلية الحقوق (شعبة قانون)';
      min = 50;
      subs = ['مدخل العلوم القانونية', 'القانون الدستوري', 'لغة (إنجليزي أو فرنسي)'];
      if (cert !== 'inst_law') {
        ok = false;
        alt = 'متاحة حصراً لخريجي المعاهد الفنية التجارية (شعبة قانون). لدبلوم تجارة: قدّم معادلة تجارة أو ادخل معهد شعبة قانون أولاً.';
      } else {
        ok = score >= 50;
      }
    } else if (track === 'commerce') {
      if (cert === 'dip3') {
        title = 'كلية التجارة (دبلوم 3 سنوات)';
        min = 70;
        ok = score >= 70;
        subs = ['الرياضة', 'اللغة الأولى (إنجليزي/فرنسي)', 'السلوك التنظيمي', 'تكنولوجيا المعلومات'];
        alt = 'شرط المجلس لدبلوم 3 سنوات هو 70% فأكثر. الطريق القانوني البديل: معهد فني تجاري سنتين ثم معادلة تجارة بشرط النجاح 50%.';
      } else {
        title = 'كلية التجارة (5 سنوات ومعاهد)';
        min = 50;
        ok = score >= 50;
        subs = ['الإحصاء الرياضي', 'دراسات تجارية بالإنجليزية', 'المحاسبة', 'تكنولوجيا المعلومات'];
        alt = 'يلزم النجاح (50% فأكثر) في المؤهل.';
      }
    } else if (track === 'engineering') {
      title = 'كلية الهندسة';
      min = cert === 'dip3' ? 70 : 50;
      ok = cert !== 'inst_law' && score >= min;
      subs = ['رياضة 1 (جبر وفراغية)', 'رياضة 2 (تفاضل وتكامل)', 'فيزياء', 'ميكانيكا', 'كيمياء', 'لغة إنجليزية'];
      note = 'يشترط 50% في كل مادة • الأسئلة بالعربي والإنجليزي.';
      alt = cert === 'inst_law' ? 'يلزم مؤهل صناعي/تكنولوجي.' : 'أقل من 70% في صنايع 3 سنوات يدخل معهد فني صناعي أولاً ثم يعادل بشرط 50%.';
    } else if (track === 'cs') {
      title = 'كلية الحاسبات والذكاء الاصطناعي';
      min = cert === 'dip3' ? 70 : 50;
      ok = cert !== 'inst_law' && score >= min;
      subs = ['رياضة 1 (جبر وفراغية)', 'رياضة 2 (تفاضل وتكامل)', 'فيزياء', 'لغة إنجليزية'];
      note = 'ميزة قوية: 4 مواد فقط (بدون كيمياء ولا ميكانيكا).';
      alt = 'يلزم مؤهل صناعي/تكنولوجي بمجموع 70% للـ 3 سنوات أو 50% للـ 5 سنوات والمعاهد.';
    } else if (track === 'agriculture') {
      if (cert === 'dip3') {
        title = 'كلية الزراعة (3 سنوات)';
        min = 70;
        ok = score >= 70;
        subs = ['جبر ومثلثات', 'تفاضل وتكامل', 'ميكانيكا', 'طبيعة (فيزياء)', 'كيمياء', 'لغة إنجليزية'];
        alt = 'يشترط لدبلوم زراعة 3 سنوات 70% فأكثر.';
      } else {
        title = 'كلية الزراعة (5 سنوات ومعاهد بيولوجية)';
        min = 50;
        ok = cert !== 'inst_law' && score >= 50;
        subs = ['الكيمياء', 'الأحياء', 'اللغة الإنجليزية'];
        alt = 'متاح لدبلوم زراعة 5 سنوات ومعاهد شعبة معامل بيولوجية (50%+).';
      }
    }

    state.trackTitle = title;
    state.subjects = subs;

    const badge = document.getElementById('elig-badge');
    const box = document.getElementById('elig-box');

    if (ok) {
      badge.className = 'badge badge-ok';
      badge.textContent = `✅ مستوفٍ (الشرط ${min}%)`;
      box.className = 'content-box status-ok';
      state.eligibleText = `مبروك يا ${name}! مجموعك (${score}%) مستوفٍ رسمياً لمعادلة ${title}.\n📚 المواد المقررة (${subs.length}): ${subs.join(' — ')}.${note ? '\n💡 ' + note : ''}`;
      box.textContent = state.eligibleText;
    } else {
      badge.className = 'badge badge-err';
      badge.textContent = `❌ غير مستوفٍ (الشرط ${min}%)`;
      box.className = 'content-box status-err';
      state.eligibleText = `⚠️ ممنوع استلام مقدم حجز!\n${alt}`;
      box.textContent = state.eligibleText;
    }

    renderScript();
    renderWhatsApp();
  }

  ['elig-track', 'elig-cert', 'elig-score', 'elig-name'].forEach((id) => {
    document.getElementById(id).addEventListener('input', updateEligibility);
    document.getElementById(id).addEventListener('change', updateEligibility);
  });

  document.getElementById('btn-copy-elig').addEventListener('click', () => {
    copyText(state.eligibleText, 'تم نسخ نتيجة الأهلية والمواد');
  });

  /* 2. Simplified Call Scripts */
  function renderScript() {
    const agent = document.getElementById('agent-name').value.trim() || 'المستشار';
    localStorage.setItem('cec_agent', agent);
    const s = state.studentName;
    const tr = state.trackTitle;
    const subs = state.subjects.join('، ');

    const map = {
      outbound:
`1️⃣ الترحيب: "أهلاً يا ${s}، معاك ${agent} من مركز القاهرة التعليمي.. كلمتك بخصوص تسجيلك في معادلة ${tr} أطمنك على الشروط والمواد في دقيقة."
2️⃣ التأهيل والمواد: "تأكدنا من شهادتك ومجموعك، وموادك هي: (${subs})."
3️⃣ القيمة: "بنقدملك شرح أونلاين كامل من الصفر تقدر تعيده أي وقت + حل كل امتحانات السنين السابقة بابل شيت + الملازم والمراجعات."
4️⃣ السعر والإغلاق: "الباقة شاملة كل حاجة بـ 4,000 ج بس بدون مصاريف خفية، وبتبدأ النهاردة بمقدم 500 أو 1,000 ج والباقي على 3 دفعات.. تفعل في مقر السنتر ولا إنستاباي وفودافون كاش؟"`,
      inbound:
`1️⃣ احتواء سؤال السعر: "أهلاً بيك في مركز القاهرة التعليمي، معاك ${agent}.. هقولك السعر والتقسيط حالاً، بس شهادتك 3 سنين ولا معهد ومجموعك كام علشان أقولك موادك الصح؟"
2️⃣ القيمة قبل الرقم: "ممتاز يا ${s}! موادك في ${tr} هي (${subs})؛ باقتنا شاملة الأونلاين + حل كل امتحانات السنين السابقة + المراجعات النهائية."
3️⃣ السعر والتقسيط: "إجمالي الباقة 4,000 ج شاملة لحد الامتحان، وبتفعل اشتراكك النهاردة بمقدم من 500 لـ 1,000 ج بس والباقي على 3 دفعات.. الأسهل ليك السنتر ولا فودافون كاش وإنستاباي؟"`,
      parent:
`1️⃣ التقدير: "أهلاً بحضرتك يا فندم، معاك ${agent} من مركز القاهرة التعليمي.. ربنا يبارك في ${s} ونفرح بيه في ${tr}."
2️⃣ التطمين العلمي: "الشرح أونلاين تأسيسي من الصفر وبنحل معاه امتحانات السنين السابقة كلها، فحضرتك متابع مستواه في البيت بدون تضييع وقت مواصلات."
3️⃣ التطمين المادي: "الباقة شاملة كل المواد والمراجعات بـ 4,000 ج بدون مصاريف إضافية كل أسبوع، والتفعيل النهاردة بمقدم 500 أو 1,000 ج والباقي على 3 دفعات في مقر المركز أو إنستاباي وفودافون كاش.. إيه الأنسب لحضرتك؟"`
    };

    state.scriptText = map[state.scriptType];
    document.getElementById('script-box').textContent = state.scriptText;
  }

  document.querySelectorAll('.scr-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.scriptType = btn.getAttribute('data-type');
      document.querySelectorAll('.scr-tab').forEach((b) => b.classList.toggle('active', b === btn));
      renderScript();
    });
  });

  document.getElementById('agent-name').addEventListener('input', renderScript);
  document.getElementById('btn-copy-script').addEventListener('click', () => {
    copyText(state.scriptText, 'تم نسخ السكريبت');
  });

  /* 3. WhatsApp Templates */
  function renderWhatsApp() {
    const cfg = getSettings();
    const s = state.studentName;
    const tr = state.trackTitle;
    const subs = state.subjects.join('، ');

    const tpls = [
      `أهلاً بيك يا ${s} 🌟 ده ملخص باقة معادلة *${tr}* من *مركز القاهرة التعليمي*:\n📚 المواد: ${subs}\n✅ شاملة: محاضرات أونلاين من الصفر + حل كل امتحانات السنين السابقة + الملازم والمراجعات.\n💳 الإجمالي: *4,000 ج* (تبدأ اليوم بمقدم *500 إلى 1,000 ج* والباقي على *3 دفعات*).\n📍 السنتر: ${cfg.address}\n📲 إنستاباي: ${cfg.instapay} | فودافون كاش: ${cfg.vf}\nابعت صورة الإيصال + الرقم المحول منه + اسمك الثلاثي للتفعيل الفوري 🚀`,
      `أهلاً يا ${s} 👋 معاك *مركز القاهرة التعليمي* لمعادلة الدبلومات 🎓\nحاولت أكلمك بخصوص استفسارك عن معادلة *${tr}* لتوضيح الشروط والمحاضرات الأونلاين وامتحانات السنين السابقة.\nابعت كلمة *"تفاصيل"* أو الوقت المناسب نكلمك فيه اليوم 🌟`,
      `مساء الخير يا ${s} 🌟\nعلشان تطمن لمستوى التأسيس في *مركز القاهرة التعليمي*، ده نموذج شرح تجريبي + نموذج من *امتحانات السنين السابقة* المحلولة:\n🔗 [ضع رابط النموذج]\nجاهز نفعل حسابك النهاردة بمقدم الـ 500 أو الـ 1,000 ج؟ 🎓`,
      `صباح الخير يا ${s} 👋 دفعة معادلة *${tr}* في *مركز القاهرة التعليمي* بدأت تخلص التأسيس وتحل امتحانات سابقة 💪\nلو الجزء المادي مأخرك، تقدر تفعل حسابك النهاردة بـ *500 جنيه بس* مقدم والباقي على 3 دفعات مريحة عبر فودافون كاش (${cfg.vf}) أو إنستاباي!`,
      `ألف مبروك انضمامك لـ *مركز القاهرة التعليمي* يا ${s}! 🎉🎓\n✅ تم تأكيد استلام المقدم وتفعيل حسابك الأونلاين وبنك الامتحانات السابقة لمعادلة *${tr}* (إجمالي الباقة 4,000 ج والباقي على 3 دفعات). بالتوفيق يا بطل!`,
      `مساء الخير يا ${s}، يا رب تكون المذاكرة ممتازة 💪\nتذكير ودي من *مركز القاهرة التعليمي* بقرب موعد الدفعة المستحقة لاستمرار تفعيل المحاضرات الجديدة بانتظام.\n📍 السنتر: ${cfg.address} | إنستاباي: ${cfg.instapay} | فودافون كاش: ${cfg.vf} — ابعت صورة الإيصال فور التحويل 🙏`
    ];

    state.waText = tpls[state.waIdx] || tpls[0];
    document.getElementById('wa-box').textContent = state.waText;
  }

  document.querySelectorAll('.wa-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.waIdx = parseInt(btn.getAttribute('data-tpl'), 10);
      document.querySelectorAll('.wa-tab').forEach((b) => b.classList.toggle('active', b === btn));
      renderWhatsApp();
    });
  });

  document.getElementById('btn-copy-wa').addEventListener('click', () => {
    copyText(state.waText, 'تم نسخ رسالة الواتساب');
  });

  document.getElementById('btn-send-wa').addEventListener('click', () => {
    let ph = (document.getElementById('wa-phone').value || '').replace(/\D/g, '');
    if (ph.startsWith('01') && ph.length === 11) ph = '2' + ph;
    const url = ph ? `https://wa.me/${ph}?text=${encodeURIComponent(state.waText)}` : `https://wa.me/?text=${encodeURIComponent(state.waText)}`;
    window.open(url, '_blank', 'noopener');
  });

  /* 4. Instant 15 Objections Selector */
  const OBJECTIONS = [
    { q: '1. 4,000 جنيه كتير أوي!', why: 'ينظر للمبلغ ككتلة واحدة قبل تقسيمه.', a: '«الـ 4,000 ج شاملة كل المواد لحد امتحان شهر 9 + الأونلاين + امتحانات السنين السابقة كلها بدون أي مصاريف ملازم أو مراجعات خفية! ومش بتدفعهم النهاردة؛ بتبدأ بـ 500 أو 1,000 ج بس والباقي على 3 دفعات.. نبدأ بالـ 1,000 ولا الـ 500 أنسب ليك؟»' },
    { q: '2. لقيت سنتر تاني بـ 2,000 جنيه!', why: 'سعر استدراج بدون ملازم ولا معسكرات مراجعة.', a: '«الأماكن دي بتعلن سعر الشرح المبدئي وبعدها يطلب فلوس ملازم ومعسكر امتحانات سابقة ومراجعة ليلة امتحان فتدفع فوق 5,000 ج! في مركز القاهرة التعليمي الـ 4,000 ج شاملة كل شيء من الألف للياء، ومقدمك اليوم من 500 ج بس والباقي 3 دفعات.»' },
    { q: '3. معيش غير 500 جنيه دلوقتي', why: 'سيولة محدودة حالياً.', a: '«ولا يهمك! الحد الأدنى للمقدم عندنا 500 ج مخصوص للتسهيل عليك؛ تفعل حسابك النهاردة وتبدأ مذاكرة فوراً، والـ 3,500 الباقيين على 3 دفعات مريحة (1,200 + 1,200 + 1,100 ج).. تحول فودافون كاش ولا تشرفنا في السنتر؟»' },
    { q: '4. ينفع أدفع بالشهر أو مادة واحدة؟', why: 'يريد تقليل المخاطرة.', a: '«نظام المقدم (500–1,000 ج) والـ 3 دفعات مديك راحة الشهري بالظبط، بس الميزة إنك واخد كل المواد مع بعض لأن المجلس بيشترط النجاح في المواد كلها سوا.. أبعتلك محاضرة تجريبية تطمن الأول؟»' },
    { q: '5. مش بفهم من الأونلاين وبسرح!', why: 'خوف من غياب المتابعة.', a: '«الأونلاين في مركز القاهرة التعليمي أحسن من القاعة الزحمة في 3 نقط: بتوقف وتعيد المسألة 10 مرات لحد ما تفهمها، وبتوفر ساعتين مواصلات تحل فيهم امتحانات السنين السابقة المحلولة معانا، ومعاك جدول منتظم.. أبعتلك فيديو تجريبي تحكم بنفسك؟»' },
    { q: '6. أنا من محافظة بعيدة مش القاهرة', why: 'يظن أن عليه السفر.', a: '«كل المحاضرات والملازم وامتحانات السنين السابقة بتتفتحلك أونلاين في بيتك بدون سفر ولا سكن، وامتحان المعادلة نفسه بتمتحنه في الجامعة الحكومية التابع ليها محافظتك، والتفعيل بفودافون كاش أو إنستاباي من أول 500 ج!»' },
    { q: '7. خايف أحول فودافون كاش أو إنستاباي!', why: 'قلق من صفحات السوشيال الوهمية.', a: '«حقك تماماً! إحنا لينا مقر ثابت تقدر تشرفنا فيه بنفسك أو تبعت أي قريب يستلم إيصال مختوم، ولو هتحول فالتحويل على حسابات المركز الرسمية فقط وتفعيل الحساب بيتم في نفس الساعة.. أبعتلك عنوان المقر وبياناتنا الرسمية؟»' },
    { q: '8. بيقولوا المعادلة تعجيزية ومحدش بينجح!', why: 'إحباط من طلاب لم يذاكروا.', a: '«اللي بيقول كده ذاكر قبل الامتحان بأسبوع! الامتحان بابل شيت ومطلوب النجاح (50% في الهندسة مثلاً) مش 98%، والأفكار بتتكرر من امتحانات السنين السابقة اللي بندربك تحلها كلها بإيدك قبل اللجنة.»' },
    { q: '9. ضعيف جداً في الإنجليزي والرياضة', why: 'ضعف التأسيس في الدبلوم.', a: '«90% من الناجحين معانا قالوا كده أول يوم! دكاترتنا متخصصين في طلاب الدبلومات فبيبدأوا من الصفر وأساسيات الحساب والقواعد، ومع الأونلاين بتعيد المحاضرة براحتك من غير إحراج.»' },
    { q: '10. إيه ضمان النجاح لو اشتركت؟', why: 'يبحث عن أمان نفسي (ممنوع وعد نجاح كاذب).', a: '«بأمانة: محدش أمين يضمن نجاح بدون مذاكرة، لكن ضماننا هو تسليمك شرح تأسيسي كامل أونلاين + حل كل امتحانات المجلس السابقة + المراجعات؛ وكل طالب التزم معانا بحل الامتحانات السابقة نجح بفضل الله.»' },
    { q: '11. محتار بين هندسة وحاسبات ومعلومات', why: 'خوف طالب صنايع من الكيمياء والميكانيكا.', a: '«لو هدفك هندسة ابدأ الـ 6 مواد فوراً. ولو قلقان من الكيمياء والميكانيكا وحابب البرمجة، فمعادلة حاسبات 4 مواد بس (رياضة 1، رياضة 2، فيزياء، إنجليزي)! والباقتين متاحين بنفس السعر والتقسيط.»' },
    { q: '12. هستنى نتيجة الدبلوم في شهر 7', why: 'التسويف وضيق الوقت لاحقاً.', a: '«بين نتيجة شهر 7 وامتحان أول 9 حوالي 45 يوم بس! صعب تزنق 4 أو 6 مواد في شهر. ابدأ التأسيس دلوقتي بهدوء بمقدم 500 ج بس، ولما النتيجة تطلع تكون خلصت وبتحل امتحانات سابقة!»' },
    { q: '13. لسه بدري على شهر 9', why: 'تأجيل رغم ثبات السعر.', a: '«سعر الباقة 4,000 ج ثابت سواء اشتركت النهاردة أو قبل الامتحان بشهر! يبقى الأذكى تاخد بنفس السعر وقت مذاكرة أطول وتوزع الـ 3 دفعات براحتك بدل ضغط آخر شهر.»' },
    { q: '14. هسأل بابا / ماما وأرد عليكم', why: 'ولي الأمر هو صاحب قرار الدفع.', a: '«أكيد طبعاً! هبعتلك حالاً رسالة رسمية منظمة بتفاصيل المواد ونظام الـ 500 ج مقدم والـ 3 دفعات توريها للوالد، وقولي الوقت المناسب بالليل أكلمه في دقيقتين أطمنه على أي سؤال.»' },
    { q: '15. ابعتلي التفاصيل واتساب وهشوفها', why: 'هروب مؤدب يخفي اعتراضاً.', a: '«بعتهالك حالاً! بس قبل ما نقفل قولي بصراحة: إنت مطمن لنظام الأونلاين وامتحانات السنين السابقة ومحتاج بس ترتب مقدم الـ 500–1,000 ج، ولا في نقطة معينة قلقاك أوضحهالك دلوقتي؟»' }
  ];

  const objSelect = document.getElementById('obj-select');
  const objFilter = document.getElementById('obj-filter');
  let filteredObjs = OBJECTIONS.slice();

  function populateObjections() {
    const kw = (objFilter.value || '').trim().toLowerCase();
    filteredObjs = OBJECTIONS.filter((o) => !kw || o.q.toLowerCase().includes(kw) || o.a.toLowerCase().includes(kw));
    if (!filteredObjs.length) {
      objSelect.innerHTML = `<option value="-1">لا يوجد اعتراض مطابق</option>`;
      document.getElementById('obj-box').textContent = 'جرب كلمة بحث أخرى مثل: غالي، أونلاين، 500، فودافون، النتيجة، بابا.';
      document.getElementById('obj-why').textContent = '';
      return;
    }
    objSelect.innerHTML = filteredObjs.map((o, i) => `<option value="${i}">${o.q}</option>`).join('');
    showSelectedObjection();
  }

  function showSelectedObjection() {
    const idx = parseInt(objSelect.value, 10);
    const item = filteredObjs[idx];
    if (!item) return;
    document.getElementById('obj-box').textContent = item.a;
    document.getElementById('obj-why').textContent = '💡 الدافع: ' + item.why;
  }

  objFilter.addEventListener('input', populateObjections);
  objSelect.addEventListener('change', showSelectedObjection);
  document.getElementById('btn-copy-obj').addEventListener('click', () => {
    const idx = parseInt(objSelect.value, 10);
    if (filteredObjs[idx]) copyText(filteredObjs[idx].a, 'تم نسخ الرد على الاعتراض');
  });

  /* Settings Modal */
  const modal = document.getElementById('settings-modal');
  document.getElementById('btn-open-settings').addEventListener('click', () => {
    document.getElementById('cfg-address').value = localStorage.getItem('cec_address') || '';
    document.getElementById('cfg-instapay').value = localStorage.getItem('cec_instapay') || '';
    document.getElementById('cfg-vf').value = localStorage.getItem('cec_vf') || '';
    modal.classList.add('open');
  });

  document.getElementById('btn-save-settings').addEventListener('click', () => {
    localStorage.setItem('cec_address', document.getElementById('cfg-address').value.trim());
    localStorage.setItem('cec_instapay', document.getElementById('cfg-instapay').value.trim());
    localStorage.setItem('cec_vf', document.getElementById('cfg-vf').value.trim());
    modal.classList.remove('open');
    renderWhatsApp();
    showToast('تم حفظ بيانات الدفع وتحديث القوالب');
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });

  updateEligibility();
  populateObjections();
})();
