(function () {
  'use strict';

  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => t.classList.remove('show'), 2400);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        showToast(label || 'تم نسخ النص إلى الحافظة');
      });
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(label || 'تم نسخ النص إلى الحافظة');
    }
  }

  function openWhatsApp(phone, text) {
    let clean = (phone || '').replace(/\D/g, '');
    if (clean.startsWith('01') && clean.length === 11) {
      clean = '2' + clean;
    }
    const base = clean ? `https://wa.me/${clean}` : 'https://wa.me/';
    window.open(`${base}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }

  /* 1. Navigation Tabs */
  const navButtons = document.querySelectorAll('.nav-tab');
  const tabPanels = document.querySelectorAll('.tab-panel');
  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-target');
      navButtons.forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      tabPanels.forEach((p) => {
        p.classList.toggle('active', p.id === target);
      });
    });
  });

  /* 2. Tab 1: Eligibility & Academic Rules Engine */
  function evaluateEligibility() {
    const track = document.getElementById('elig-track').value;
    const cert = document.getElementById('elig-cert').value;
    const score = parseFloat(document.getElementById('elig-score').value) || 0;
    const name = document.getElementById('elig-student-name').value.trim() || 'يا بطل';
    const box = document.getElementById('elig-result-container');

    let eligible = false;
    let minReq = 70;
    let trackTitle = '';
    let subjects = [];
    let note = '';
    let altAdvice = '';

    if (track === 'law') {
      trackTitle = 'معادلة كلية الحقوق';
      minReq = 50;
      subjects = ['مبادئ مدخل العلوم القانونية', 'مبادئ القانون الدستوري', 'إحدى اللغتين (الإنجليزية أو الفرنسية)'];
      if (cert !== 'inst_law') {
        eligible = false;
        altAdvice = 'معادلة كلية الحقوق متاحة حصراً لخريجي المعاهد الفنية التجارية (شعبة قانون). إذا كان الطالب دبلوم تجارة يمكنه التقديم لمعادلة كلية التجارة (بشرط 70% للـ 3 سنوات) أو الالتحاق بمعهد فني تجاري شعبة قانون أولاً.';
      } else {
        eligible = score >= 50;
        note = 'يمتحن الطالب في 3 مواد فقط بكلية الحقوق.';
      }
    } else if (track === 'commerce') {
      if (cert === 'dip3') {
        trackTitle = 'معادلة كلية التجارة (نظام 3 سنوات)';
        minReq = 70;
        eligible = score >= 70;
        subjects = ['الرياضة', 'اللغة الأولى (إنجليزي أو فرنسي)', 'السلوك التنظيمي', 'تكنولوجيا المعلومات'];
        altAdvice = 'مجموع دبلوم تجارة 3 سنوات أقل من 70% لا يُقبل مباشرة في موقع المجلس؛ انصح الطالب بأمانة بدخول (معهد فني تجاري سنتين) ثم التقديم لمعادلة تجارة من المعهد بشرط النجاح فقط (50%).';
      } else {
        trackTitle = 'معادلة كلية التجارة (نظام 5 سنوات والمعاهد الفنية)';
        minReq = 50;
        eligible = score >= 50;
        subjects = ['الإحصاء الرياضي', 'دراسات تجارية باللغة الإنجليزية', 'المحاسبة', 'تكنولوجيا المعلومات'];
        altAdvice = 'يشترط النجاح (50% فأكثر) في المؤهل للتقديم.';
      }
    } else if (track === 'engineering') {
      trackTitle = 'معادلة كلية الهندسة';
      minReq = cert === 'dip3' ? 70 : 50;
      eligible = cert !== 'inst_law' && score >= minReq;
      subjects = ['رياضة 1 (جبر وهندسة فراغية)', 'رياضة 2 (تفاضل وتكامل)', 'الفيزياء', 'الميكانيكا', 'الكيمياء', 'اللغة الإنجليزية'];
      note = 'يشترط النجاح بنسبة 50% على الأقل في كل مادة من الـ 6 مواد (الامتحان بابل شيت باللغتين العربية والإنجليزية).';
      altAdvice = cert === 'inst_law'
        ? 'شعبة القانون غير مناظرة لمعادلة الهندسة (يشترط تخصص صناعي/تكنولوجيا تطبيقية).'
        : 'مجموع دبلوم صنايع 3 سنوات أقل من 70% لا يحق له دخول المعادلة مباشرة؛ الطريق القانوني هو دخول معهد فني صناعي سنتين ثم دخول معادلة الهندسة بشرط النجاح 50%.';
    } else if (track === 'cs') {
      trackTitle = 'معادلة كلية الحاسبات والمعلومات والذكاء الاصطناعي';
      minReq = cert === 'dip3' ? 70 : 50;
      eligible = cert !== 'inst_law' && score >= minReq;
      subjects = ['رياضة 1 (جبر وهندسة فراغية)', 'رياضة 2 (تفاضل وتكامل)', 'الفيزياء', 'اللغة الإنجليزية'];
      note = 'ميزة بيعية قوية: 4 مواد فقط بدون كيمياء وبدون ميكانيكا!';
      altAdvice = 'يلزم مؤهل فني صناعي/تكنولوجي بمجموع 70% للـ 3 سنوات أو 50% للـ 5 سنوات والمعاهد.';
    } else if (track === 'agriculture') {
      if (cert === 'dip3') {
        trackTitle = 'معادلة كلية الزراعة (نظام 3 سنوات)';
        minReq = 70;
        eligible = score >= 70;
        subjects = ['الرياضة (جبر وحساب مثلثات)', 'رياضة (تفاضل وتكامل)', 'رياضة (ميكانيكا)', 'طبيعة (فيزياء)', 'الكيمياء', 'اللغة الإنجليزية'];
        altAdvice = 'يشترط لدبلوم الزراعة 3 سنوات الحصول على 70% فأكثر.';
      } else {
        trackTitle = 'معادلة كلية الزراعة (5 سنوات ومعاهد شعبة معامل بيولوجية)';
        minReq = 50;
        eligible = cert !== 'inst_law' && score >= 50;
        subjects = ['الكيمياء', 'الأحياء', 'اللغة الإنجليزية'];
        altAdvice = 'متاح لدبلوم الزراعة 5 سنوات والمعاهد الفنية الصناعية (شعبة معامل بيولوجية) بشرط النجاح 50%.';
      }
    }

    if (eligible) {
      const pitch = `"ألف مبروك يا ${name}! مجموعك (${score}%) مستوفي رسمياً لشرط المجلس الأعلى للجامعات في ${trackTitle}. موادك السنة دي (${subjects.length} مواد): ${subjects.join('، ')}. في مركز القاهرة التعليمي مجهزينلك الباقة الشاملة أونلاين لكل المواد دي + حل امتحانات السنين السابقة كلها بـ 4,000 جنيه بس، وتقدر تفعل حسابك النهاردة بمقدم من 500 لـ 1,000 جنيه والباقي على 3 دفعات!"`;
      box.innerHTML = `
        <div class="verdict-box verdict-eligible">
          <span class="badge badge-green">مستوفٍ للشروط رسمياً — ابدأ العرض البيعي</span>
          <h3 style="margin: 0.5rem 0 0.25rem;">${trackTitle}</h3>
          <p style="margin:0; font-size:0.9rem;">الحد الأدنى المطلوب: <strong>${minReq}%</strong> | مجموع الطالب: <strong>${score}%</strong></p>
        </div>
        <h4 style="margin-bottom:0.4rem;">المواد المقررة على الطالب (${subjects.length} مواد):</h4>
        <ul style="margin-top:0; padding-right:1.2rem;">
          ${subjects.map((s) => `<li><strong>${s}</strong></li>`).join('')}
        </ul>
        ${note ? `<p style="font-size:0.88rem; color:var(--brand-primary); font-weight:600;">💡 ${note}</p>` : ''}
        <div class="script-quote" style="margin-bottom:0.75rem;">${pitch}</div>
        <button type="button" class="btn btn-primary btn-sm" id="btn-copy-elig-pitch">نسخ جملة البيع المخصصة</button>
      `;
      document.getElementById('btn-copy-elig-pitch').addEventListener('click', () => copyText(pitch, 'تم نسخ جملة البيع'));
    } else {
      box.innerHTML = `
        <div class="verdict-box verdict-ineligible">
          <span class="badge badge-red">غير مستوفٍ للشروط المباشرة — ممنوع استلام مقدم!</span>
          <h3 style="margin: 0.5rem 0 0.25rem;">تنبيه أمانة مهنية لموظف مركز القاهرة التعليمي</h3>
          <p style="margin:0;">${altAdvice}</p>
        </div>
        <div class="script-quote">"بص يا ${name}، إحنا في مركز القاهرة التعليمي أهم حاجة عندنا الأمانة معاك قبل أي فلوس.. حسب ضوابط المجلس الأعلى للجامعات الشرط الأساسي للمسار ده هو (${minReq}%)، فمينفعش أدفعك مقدم على معلومة غلط. الطريق الصح والقانوني ليك هو: ${altAdvice}"</div>
      `;
    }
  }

  ['elig-track', 'elig-cert', 'elig-score', 'elig-student-name'].forEach((id) => {
    document.getElementById(id).addEventListener('input', evaluateEligibility);
    document.getElementById(id).addEventListener('change', evaluateEligibility);
  });
  evaluateEligibility();

  /* 3. Tab 2: Installment & Commission Calculators */
  function getCenterSettings() {
    return {
      address: localStorage.getItem('cec_address') || '[عنوان مقر مركز القاهرة التعليمي]',
      instapay: localStorage.getItem('cec_instapay') || '[حساب إنستاباي الرسمي]',
      vf: localStorage.getItem('cec_vf') || '[رقم فودافون كاش الرسمي]'
    };
  }

  function formatDateAfterDays(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toLocaleDateString('ar-EG', { year: 'numeric', month: '2-digit', day: '2-digit' });
  }

  let currentInstallmentMessage = '';

  function updateInstallmentCalc() {
    const student = document.getElementById('calc-student').value.trim() || 'الطالب';
    let dep = parseInt(document.getElementById('calc-deposit').value, 10);
    if (isNaN(dep) || dep < 500) dep = 500;
    if (dep > 4000) dep = 4000;
    const method = document.getElementById('calc-method').value;
    const total = 4000;
    const rem = total - dep;
    const box = document.getElementById('installment-breakdown');

    let p1 = 0, p2 = 0, p3 = 0;
    if (rem > 0) {
      const base = Math.floor(rem / 300) * 100;
      if (rem === 3500) {
        p1 = 1200; p2 = 1200; p3 = 1100;
      } else if (rem === 3000) {
        p1 = 1000; p2 = 1000; p3 = 1000;
      } else {
        p1 = Math.ceil(rem / 3 / 50) * 50;
        p2 = Math.ceil((rem - p1) / 2 / 50) * 50;
        p3 = rem - p1 - p2;
      }
    }

    const d1 = formatDateAfterDays(30);
    const d2 = formatDateAfterDays(60);
    const d3 = formatDateAfterDays(90);
    const cfg = getCenterSettings();

    if (rem === 0) {
      box.innerHTML = `
        <strong>سداد الباقة كاملة كاش: 4,000 ج.م</strong> عبر (${method})<br/>
        <span class="badge badge-green" style="margin-top:0.35rem;">لا توجد أقساط متبقية — يستحق الموظف بونص السداد الكامل (+75 ج.م)</span>
      `;
      currentInstallmentMessage = `ألف مبروك انضمامك رسمياً لـ *مركز القاهرة التعليمي* يا ${student} 🎓\n✅ تم تأكيد سداد باقة المعادلة الشاملة بالكامل (4,000 جنيه) عبر ${method} (لا توجد أي دفعات متبقية).\nسيتم إرسال بيانات تفعيل المحاضرات الأونلاين وبنك الامتحانات السابقة فوراً 🌟`;
    } else {
      box.innerHTML = `
        <div style="display:flex; justify-content:space-between; margin-bottom:0.4rem;">
          <span>إجمالي الباقة الشاملة: <strong>4,000 ج.م</strong></span>
          <span>المقدم اليوم: <strong style="color:var(--brand-primary);">${dep.toLocaleString('ar-EG')} ج.م</strong></span>
        </div>
        <div style="font-size:0.9rem;">
          المتبقي: <strong>${rem.toLocaleString('ar-EG')} ج.م</strong> مقسمة على <strong>3 دفعات</strong>:
          <ul style="margin:0.35rem 0 0; padding-right:1.2rem;">
            <li>الدفعة الأولى (بعد 30 يوماً - ${d1}): <strong>${p1} ج.م</strong></li>
            <li>الدفعة الثانية (بعد 60 يوماً - ${d2}): <strong>${p2} ج.م</strong></li>
            <li>الدفعة الثالثة (بعد 90 يوماً - ${d3}): <strong>${p3} ج.م</strong></li>
          </ul>
        </div>
      `;
      currentInstallmentMessage =
`أهلاً بيك يا ${student} في *مركز القاهرة التعليمي* 🎓
تفاصيل حجز باقة المعادلة الشاملة (محاضرات أونلاين + امتحانات الأعوام السابقة محلولة + الملازم والمراجعات):

• إجمالي الباقة: *4,000 جنيه*
• مقدم التفعيل اليوم: *${dep} جنيه* (${method})
• المتبقي (*${rem} جنيه*) على 3 دفعات ميسرة:
  1️⃣ الدفعة الأولى: ${p1} ج بتاريخ ${d1}
  2️⃣ الدفعة الثانية: ${p2} ج بتاريخ ${d2}
  3️⃣ الدفعة الثالثة: ${p3} ج بتاريخ ${d3}

🏦 بيانات الدفع الرسمية:
📍 مقر السنتر: ${cfg.address}
📲 إنستاباي: ${cfg.instapay}
📲 فودافون كاش: ${cfg.vf}

ابعت صورة الإيصال + الرقم المحول منه + اسمك الثلاثي لتفعيل حسابك الأونلاين فوراً 🌟`;
    }
  }

  document.querySelectorAll('.quick-deposit').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById('calc-deposit').value = btn.getAttribute('data-val');
      updateInstallmentCalc();
    });
  });

  ['calc-student', 'calc-deposit', 'calc-method'].forEach((id) => {
    document.getElementById(id).addEventListener('input', updateInstallmentCalc);
    document.getElementById(id).addEventListener('change', updateInstallmentCalc);
  });

  document.getElementById('btn-copy-installment-msg').addEventListener('click', () => {
    updateInstallmentCalc();
    copyText(currentInstallmentMessage, 'تم نسخ رسالة جدول الأقساط');
  });

  document.getElementById('btn-wa-installment-msg').addEventListener('click', () => {
    updateInstallmentCalc();
    const phone = document.getElementById('calc-phone').value;
    openWhatsApp(phone, currentInstallmentMessage);
  });

  function updateCommissionCalc() {
    const target = parseInt(document.getElementById('comm-role').value, 10) || 25;
    const qa = parseFloat(document.getElementById('comm-qa').value) || 0;
    const highDep = parseInt(document.getElementById('comm-high-dep').value, 10) || 0;
    const lowDep = parseInt(document.getElementById('comm-low-dep').value, 10) || 0;
    const totalStudents = highDep + lowDep;
    const pct = target > 0 ? (totalStudents / target) * 100 : 0;

    let tierName = 'تحت الحد الأدنى (< 50%)';
    let perStudent = 80;
    let highBonus = 0;
    let targetBonus = 0;

    if (pct >= 100) {
      tierName = pct > 100 ? 'شريحة الصاروخ (Accelerator 100%+)' : 'الشريحة الذهبية (100% من التارجت)';
      perStudent = 200;
      highBonus = 25;
      targetBonus = 500;
    } else if (pct >= 80) {
      tierName = 'الشريحة الفضية (80% – 99%)';
      perStudent = 160;
      highBonus = 20;
    } else if (pct >= 50) {
      tierName = 'الشريحة البرونزية (50% – 79%)';
      perStudent = 120;
      highBonus = 15;
    }

    let baseStudents = Math.min(totalStudents, target);
    let extraStudents = Math.max(0, totalStudents - target);
    let grossComm = (baseStudents * perStudent) + (extraStudents * 250);
    let upfront60 = Math.round(grossComm * 0.6);
    let installments40 = Math.round(grossComm * 0.4);
    let totalHighBonus = highDep * (pct > 100 ? 30 : highBonus);

    let qaMultiplier = 1;
    let qaNote = 'بوابة الجودة محققة (80%+) — صرف 100% من العمولة';
    if (qa < 70) {
      qaMultiplier = 0.7;
      qaNote = 'تنبيه: تقييم الجودة أقل من 70% — خصم 30% وخطة تحسين أداء';
    } else if (qa < 80) {
      qaMultiplier = 0.85;
      qaNote = 'تنبيه: تقييم الجودة بين 70% و79% — خصم 15% وجلسة كوتشينج';
    }

    const finalUpfront = Math.round((upfront60 + totalHighBonus + targetBonus) * qaMultiplier);
    const finalInstallments = Math.round(installments40 * qaMultiplier);
    const contractRevenue = totalStudents * 4000;

    document.getElementById('commission-result').innerHTML = `
      <div class="verdict-box ${pct >= 80 ? 'verdict-eligible' : 'verdict-warning'}">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
          <strong>${tierName}</strong>
          <span class="badge ${pct >= 100 ? 'badge-green' : 'badge-amber'}">نسبة الإنجاز: ${pct.toFixed(1)}% (${totalStudents} / ${target} طالب)</span>
        </div>
        <p style="margin:0.4rem 0 0; font-size:0.86rem;">${qaNote}</p>
      </div>
      <div class="panel-subtle" style="font-size:0.92rem;">
        <div>• إجمالي قيمة تعاقدات الموظف للمركز: <strong>${contractRevenue.toLocaleString('ar-EG')} ج.م</strong></div>
        <div>• الدفعة الفورية هذا الشهر (60% تعاقد + بونص مقدم 1,000ج + بونص التارجت): <strong style="color:var(--brand-primary); font-size:1.05rem;">${finalUpfront.toLocaleString('ar-EG')} ج.م</strong></div>
        <div>• دفعة تحصيل الأقساط الثلاثة لطلابه (40% عند السداد): <strong>${finalInstallments.toLocaleString('ar-EG')} ج.م</strong></div>
        <div style="margin-top:0.35rem; padding-top:0.35rem; border-top:1px solid var(--border-light);">
          <strong>إجمالي عمولات وحوافز الموظف عن الدفعة: ${(finalUpfront + finalInstallments).toLocaleString('ar-EG')} ج.م</strong> (فوق الراتب الأساسي)
        </div>
      </div>
    `;
  }

  ['comm-role', 'comm-qa', 'comm-high-dep', 'comm-low-dep'].forEach((id) => {
    document.getElementById(id).addEventListener('input', updateCommissionCalc);
    document.getElementById(id).addEventListener('change', updateCommissionCalc);
  });
  updateInstallmentCalc();
  updateCommissionCalc();

  /* 4. Tab 3: Interactive Call Scripts */
  let activeScriptType = 'outbound';

  function renderScript() {
    const agent = document.getElementById('scr-agent').value.trim() || 'المستشار التعليمي';
    const student = document.getElementById('scr-student').value.trim() || 'أحمد';
    const faculty = document.getElementById('scr-faculty').value;
    const display = document.getElementById('script-display');

    const scripts = {
      outbound: [
        {
          title: '1. الافتتاحية وكسر الجليد (أول 15 ثانية)',
          text: `"مساء الخير يا ${student}، معاك ${agent} المستشار التعليمي من مركز القاهرة التعليمي لمعادلة الدبلومات والمعاهد الفنية.. إزيك أخبارك إيه؟\nحضرتك كنت سجلت معانا استفسار بخصوص معادلة كلية ${faculty}، فكلمتك علشان أراجع معاك شروط القبول الجديدة وأقولك كل التفاصيل في دقيقتين.. الوقت مناسب معاك حالياً؟"`
        },
        {
          title: '2. فلترة الأهلية الأكاديمية (4 أسئلة إلزامية قبل السعر)',
          text: `"ممتاز يا ${student}.. علشان أقولك المواد المطلوبة منك بالظبط حسب آخر قرار للمجلس الأعلى للجامعات، طمني الأول:\n1. شهادتك دبلوم 3 سنين ولا 5 سنين ولا معهد فني؟\n2. خريج سنة كام؟\n3. ومجموعك الكلي كام في المية؟\n4. وساكن في محافظة إيه وإيه أكتر مادة قلقان منها؟"`
        },
        {
          title: '3. عرض القيمة (المحاضرات الأونلاين + امتحانات الأعوام السابقة)',
          text: `"ألف مبروك يا ${student}، إنت كده مستوفي الشروط رسمياً! بص يا بطل، إحنا في مركز القاهرة التعليمي عاملينلك منظومة تضمن إنك تذاكر وإنت مطمن حتى لو عمرك ما خدت المواد دي قبل كده:\nأولاً: المحاضرات كلها أونلاين بشرح تأسيسي من الصفر، تذاكر من بيتك بدون مواصلات وتقدر تعيد المحاضرة 10 مرات لحد ما تثبت.\nثانياً وده سر النجاح في المعادلة: موفرينلك كل امتحانات السنين السابقة للمجلس محلولة ومشروحة بنظام البابل شيت، والملازم والمراجعات النهائية وكل حاجة تخص المعادلة."`
        },
        {
          title: '4. تأطير باقة الـ 4,000 ج.م وتسهيل المقدم (500–1,000 ج.م + 3 دفعات)',
          text: `"نيجي للجزء المادي علشان نسهّل عليك البداية.. الباقة الشاملة في مركز القاهرة التعليمي لكل المواد من أول يوم لحد ليلة الامتحان في شهر 9 شاملة الأونلاين والملازم وامتحانات السنين السابقة تكلفتها 4,000 جنيه بس بدون أي مصاريف خفية.\nوالأجمل إنك مش بتدفع الـ 4,000 مرة واحدة؛ تقدر تحجز وتفعل حسابك النهاردة بمقدم بسيط من 500 لـ 1,000 جنيه، والباقي بيتقسط براحتك على 3 دفعات!"`
        },
        {
          title: '5. الإغلاق التخييري وتحديد قناة الدفع',
          text: `"لو بدأت بمقدم 1,000 جنيه هيبقى فاضلك 3 دفعات كل دفعة 1,000 جنيه بس فبتبقى مريحة جداً، ولو حابب تبدأ بـ 500 جنيه متاح برضه فوراً..\nتحب تشرفنا تفعل اشتراكك في مقر مركز القاهرة التعليمي، ولا الأسهل ليك تفعل حسابك النهاردة عن طريق إنستاباي أو فودافون كاش؟"`
        }
      ],
      inbound: [
        {
          title: '1. تحويل سؤال "المعادلة بكام؟" إلى حوار مؤهل',
          text: `"وعليكم السلام أهلاً بيك في مركز القاهرة التعليمي، معاك ${agent}.. عنيا حاضر هقولك السعر ونظام التقسيط حالاً، بس علشان أديك تفاصيل الباقة الصح لأن مواد دبلوم 3 سنين غير 5 سنين والمعاهد: حضرتك خريج دبلوم 3 سنين ولا معهد فني؟ واسمك الكريم إيه؟"`
        },
        {
          title: '2. ربط السعر بالشمولية ثم طرح المقدم المرن',
          text: `"تشرفت بيك يا ${student}! بالنسبة لمعادلة ${faculty}، إحنا في مركز القاهرة التعليمي بنقدملك الباقة الشاملة لكل المواد: محاضرات أونلاين كاملة تقدر تعيدها في أي وقت، وملازم الشرح، والأهم حل كل امتحانات السنين السابقة ومراجعات ليلة الامتحان.\nالباقة كلها شاملة بـ 4,000 جنيه، ومش بتدفعهم مرة واحدة؛ تقدر تحجز وتفعل الأونلاين فوراً بمقدم من 500 لـ 1,000 جنيه بس، والباقي بيتقسم على 3 دفعات مريحة.. تفضل التفعيل في مقر السنتر ولا فودافون كاش وإنستاباي؟"`
        }
      ],
      parent: [
        {
          title: '1. التحية التقديرية لولي الأمر',
          text: `"أهلاً بحضرتك يا فندم، مع حضرتك ${agent} من إدارة الإرشاد في مركز القاهرة التعليمي.. ربنا يبارك لحضرتك في ${student} وإن شاء الله نفرح بيه قريب في كلية ${faculty}."`
        },
        {
          title: '2. النقاط الثلاث التي تطمئن الأب والأم (المتابعة + ثبات التكلفة + الأقساط)',
          text: `"حابب أطمن حضرتك على 3 نقط بيهموا كل ولي أمر معانا:\n1. المستوى العلمي: الشرح أونلاين بيبدأ معاه تأسيس من الصفر، وبيحل بإيده كل امتحانات السنين السابقة للمجلس، فحضرتك شايف مستواه بيتطور قدامك في البيت بدون تضييع وقت في المواصلات.\n2. مفيش مصاريف مفاجئة: الباقة شاملة كل المواد والملازم وامتحانات السنين السابقة والمراجعات بـ 4,000 جنيه إجمالي لحد الامتحان، يعني مش هيطلب فلوس ملازم أو مراجعات كل أسبوع.\n3. تسهيل السداد: حضرتك تقدر تفعل اشتراكه النهاردة بمقدم 1,000 جنيه (أو من أول 500 جنيه)، والباقي على 3 دفعات مريحة، سواء بتشريفنا في مقر المركز باستلام إيصال رسمي أو عبر إنستاباي وفودافون كاش.. إيه الأنسب لوقت حضرتك يا فندم؟"`
        }
      ]
    };

    display.innerHTML = scripts[activeScriptType].map((s) => `
      <div class="script-step">
        <div class="script-step-title">${s.title}</div>
        <div class="script-quote">${s.text}</div>
      </div>
    `).join('');
  }

  document.querySelectorAll('.script-type-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeScriptType = btn.getAttribute('data-script');
      document.querySelectorAll('.script-type-btn').forEach((b) => {
        b.classList.toggle('btn-primary', b === btn);
        b.classList.toggle('btn-outline', b !== btn);
      });
      renderScript();
    });
  });

  ['scr-agent', 'scr-student', 'scr-faculty'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderScript);
    document.getElementById(id).addEventListener('change', renderScript);
  });
  renderScript();

  /* 5. Tab 4: WhatsApp Templates Studio */
  const cfgInputs = {
    address: document.getElementById('cfg-address'),
    instapay: document.getElementById('cfg-instapay'),
    vf: document.getElementById('cfg-vf')
  };
  cfgInputs.address.value = localStorage.getItem('cec_address') || '';
  cfgInputs.instapay.value = localStorage.getItem('cec_instapay') || '';
  cfgInputs.vf.value = localStorage.getItem('cec_vf') || '';

  function buildWhatsAppTemplates() {
    const cfg = getCenterSettings();
    return [
      {
        day: 'اليوم 1 — فور عدم الرد',
        title: '1. رسالة "حاولنا الاتصال بك" (No Answer)',
        body: `أهلاً بيك 👋\nمعاك المستشار التعليمي من *مركز القاهرة التعليمي* لمعادلة الدبلومات والمعاهد الفنية 🎓\n\nحاولت أتواصل معاك بخصوص استفسارك عن المعادلة علشان أقولك شروط القبول والمواد المقررة وتفاصيل المحاضرات الأونلاين وامتحانات السنين السابقة.\n\nابعتلي كلمة *"تفاصيل"* أو الوقت المناسب أكلمك فيه اليوم 🌟`
      },
      {
        day: 'اليوم 1 — فور انتهاء المكالمة',
        title: '2. ملخص باقة الـ 4,000 ج.م ونظام التقسيط وبيانات الدفع',
        body: `تشرفت بمكالمتك جداً 🌟\nده ملخص باقة المعادلة الشاملة من *مركز القاهرة التعليمي*:\n\n✅ *مميزات الباقة:*\n1️⃣ محاضرات *أونلاين* شاملة لكل المواد من التأسيس مع إمكانية الإعادة في أي وقت.\n2️⃣ *بنك امتحانات الأعوام السابقة* محلولة ومشروحة بالكامل بنظام البابل شيت.\n3️⃣ الملازم والمراجعات النهائية وكل ما يخص المعادلة لحد يوم الامتحان.\n\n💳 *التكلفة ونظام التقسيط:*\n• إجمالي الباقة الشاملة: *4,000 جنيه فقط*.\n• تبدأ وتفعل حسابك اليوم بمقدم *من 500 إلى 1,000 جنيه* والباقي على *3 دفعات* مريحة!\n\n🏦 *طرق الحجز الرسمية:*\n📍 مقر السنتر: ${cfg.address}\n📲 إنستاباي: ${cfg.instapay}\n📲 فودافون كاش: ${cfg.vf}\n\n📌 بعد التحويل ابعتلنا صورة الإيصال + الرقم المحول منه + اسمك الثلاثي للتفعيل الفوري 🚀`
      },
      {
        day: 'اليوم 2 — بناء الثقة',
        title: '3. إرسال محاضرة تأسيسية تجريبية + نموذج امتحان سابق',
        body: `مساء الخير 🌟\nعلشان تطمن بنفسك لمستوى التأسيس المبسط في *مركز القاهرة التعليمي*، ده نموذج شرح تجريبي + نموذج من *امتحانات السنين السابقة* اللي بندرب طلابنا عليها خطوة بخطوة:\n🔗 [ضع رابط النموذج التجريبي]\n\nشوف الشرح وقولي رأيك.. جاهز نفعل حسابك النهاردة بمقدم الـ 500 أو الـ 1,000 جنيه؟ 🎓`
      },
      {
        day: 'اليوم 7 — تحفيز المترددين',
        title: '4. رسالة تنشيط المترددين (عامل الوقت ومقدم الـ 500 ج)',
        body: `صباح الخير 👋\nحبيت أفكرك إن زمايلك في دفعة المعادلة في *مركز القاهرة التعليمي* بدأوا يخلصوا محاضرات التأسيس ويحلوا امتحانات سابقة 💪\n\nلو اللي مأخرك الجزء المادي، تقدر تفعل اشتراكك النهاردة بـ *500 جنيه بس* كمقدم حجز وتقسط الباقي على 3 دفعات براحتك!\nتحب نفعل الحساب النهاردة عبر إنستاباي أو فودافون كاش (${cfg.vf})؟`
      },
      {
        day: 'عند التعاقد — تفعيل الحساب',
        title: '5. رسالة تأكيد استلام المقدم وتفعيل الأونلاين',
        body: `ألف مبروك انضمامك رسمياً لأسرة *مركز القاهرة التعليمي*! 🎉🎓\n\n✅ تم تأكيد استلام مقدم الحجز وتفعيل حسابك على المحاضرات الأونلاين وبنك امتحانات الأعوام السابقة.\n• إجمالي الباقة: 4,000 ج.م\n• المتبقي مقسم على 3 دفعات شهرية ميسرة.\n\nشد حيلك ومنتظرينك من أوائل المعادلة السنة دي إن شاء الله! 🌟`
      },
      {
        day: 'قبل موعد القسط بـ 3 أيام',
        title: '6. رسالة التذكير الودي بموعد الدفعة (تحصيل الأقساط الثلاثة)',
        body: `مساء الخير، أخبار المذاكرة وحل الامتحانات إيه؟ يا رب تكون ماشي ممتاز 💪🌟\n\nتذكير ودي من حسابات *مركز القاهرة التعليمي* بقرب موعد الدفعة المستحقة علشان حسابك الأونلاين والمحاضرات الجديدة تفضل مفعلة بانتظام بدون توقف.\n\nمتاح السداد في مقر السنتر (${cfg.address}) أو عبر:\n• إنستاباي: ${cfg.instapay}\n• فودافون كاش: ${cfg.vf}\nوابعتلنا صورة الإيصال هنا أول ما تحول نسجلهولك فوراً 🙏`
      }
    ];
  }

  function renderWhatsAppStudio() {
    const grid = document.getElementById('wa-templates-grid');
    const list = buildWhatsAppTemplates();
    grid.innerHTML = list.map((tpl, idx) => `
      <div class="panel">
        <span class="badge badge-green">${tpl.day}</span>
        <h3 style="margin:0.45rem 0 0.6rem; font-size:1.05rem;">${tpl.title}</h3>
        <div class="script-quote" style="font-size:0.88rem; margin-bottom:0.85rem;">${tpl.body}</div>
        <div class="btn-row">
          <button type="button" class="btn btn-primary btn-sm wa-copy-btn" data-idx="${idx}">نسخ الرسالة</button>
          <button type="button" class="btn btn-whatsapp btn-sm wa-send-btn" data-idx="${idx}">فتح في واتساب</button>
        </div>
      </div>
    `).join('');

    grid.querySelectorAll('.wa-copy-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = buildWhatsAppTemplates()[parseInt(btn.getAttribute('data-idx'), 10)];
        copyText(item.body, 'تم نسخ قالب الواتساب');
      });
    });
    grid.querySelectorAll('.wa-send-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = buildWhatsAppTemplates()[parseInt(btn.getAttribute('data-idx'), 10)];
        openWhatsApp('', item.body);
      });
    });
  }

  Object.keys(cfgInputs).forEach((k) => {
    cfgInputs[k].addEventListener('input', () => {
      localStorage.setItem('cec_' + k, cfgInputs[k].value.trim());
      renderWhatsAppStudio();
      updateInstallmentCalc();
    });
  });
  renderWhatsAppStudio();

  /* 6. Tab 5: 15 Objection Handling Playbook */
  const OBJECTIONS = [
    {
      cat: 'price',
      q: '1. «4,000 جنيه كتير أوي!»',
      why: 'الطالب ينظر للمبلغ ككتلة واحدة قبل تقسيمه على عدد المواد والشهور.',
      a: '«مقدر جداً وجهة نظرك، بس تعال نحسبها سوا: الـ 4,000 جنيه في مركز القاهرة التعليمي مش لمادة واحدة ولا لشهر واحد؛ دول شاملين كل مواد المعادلة من التأسيس لحد ليلة الامتحان في شهر 9 + الأونلاين + امتحانات السنين السابقة كلها، بدون أي مصاريف خفية! والأجمل إنك مش بتدفعهم النهاردة؛ بتفعل كل ده بمقدم 500 أو 1,000 جنيه بس والباقي على 3 دفعات.. نبدأ بمقدم الـ 1,000 ولا الـ 500 أنسب ليك؟»'
    },
    {
      cat: 'price',
      q: '2. «لقيت سنتر تاني أو منصة تانية بـ 2,000 جنيه بس!»',
      why: 'إعلانات استدراج بسعر مبدئي يتبعه رسوم ملازم ومعسكرات امتحانات ومراجعات منفصلة.',
      a: '«كويس جداً إنك سألت! في أماكن بتعلن عن سعر الشرح المبدئي بس، وبعد ما تشترك يطلب منك فلوس ملازم لوحدها، وفلوس معسكر حل امتحانات سابقة، وفلوس مراجعة ليلة الامتحان فتدفع أكتر من 5,000 جنيه! في مركز القاهرة التعليمي باقة الـ 4,000 جنيه شاملة كل حاجة تخص المعادلة لحد باب اللجنة، وبتدفع النهاردة من 500 لـ 1,000 جنيه بس والباقي على 3 دفعات.. أبعتلك نموذج من شرحنا وامتحاناتنا تشوف الفرق بنفسك؟»'
    },
    {
      cat: 'price',
      q: '3. «معيش غير 500 جنيه دلوقتي ومش هقدر أدفع 1,000 مقدم»',
      why: 'سيولة محدودة حالياً ويخشى الإحراج.',
      a: '«ولا يهمك خالص يا بطل! علشان كده مركز القاهرة التعليمي عامل الحد الأدنى للمقدم 500 جنيه بالظبط للتسهيل على طلابنا. بالـ 500 جنيه هتفعل الأكونت النهاردة وتبدأ مذاكرة فوراً متضيعش ولا يوم، والـ 3,500 الباقيين متقسمين على 3 دفعات (1,200 ثم 1,200 ثم 1,100 جنيه).. تحب تحول الـ 500 فودافون كاش ولا تشرفنا في السنتر؟»'
    },
    {
      cat: 'price',
      q: '4. «ينفع أدفع بالشهر أو أشترك في مادة واحدة بس؟»',
      why: 'يريد تقليل المخاطرة وتجربة النظام تدريجياً.',
      a: '«نظامنا فعلياً مديك راحة الدفع الشهري وأحسن! لأنك بتبدأ بـ 500 أو 1,000 جنيه والباقي على 3 دفعات، بس الميزة إنك واخد المواد كلها متكاملة مع بعض، لأن المجلس الأعلى للجامعات بيشترط النجاح في كل المواد مع بعض ومينفعش تركز في مادة وتسيب التانية.. أبعتلك محاضرة تجريبية تطمن الأول؟»'
    },
    {
      cat: 'online',
      q: '5. «أنا مش بفهم من الأونلاين وبسرح لو مقعدتش في قاعة!»',
      why: 'تجربة سيئة مع فيديوهات عشوائية بدون متابعة أو خوف من الكسل.',
      a: '«حقك لو كان فيديوهات عشوائية، بس الأونلاين في مركز القاهرة التعليمي بيتفوق على القاعة الزحمة في 3 نقط: أولاً لو سرحت في مسألة رياضة أو محاسبة بتقدر توقف وتعيد الجزئية 10 مرات لحد ما تفهمها 100%. ثانياً بتوفر ساعتين تلاتة مواصلات يومياً تحل فيهم امتحانات السنين السابقة اللي موفرينهالك محلولة. ثالثاً معاك جدول منتظم وامتحانات متابعة.. تحب تشوف فيديو تجريبي دلوقتي؟»'
    },
    {
      cat: 'online',
      q: '6. «أنا من محافظة بعيدة مش من القاهرة، هشترك معاكم إزاي؟»',
      why: 'يظن أن عليه السفر للقاهرة للدراسة أو الامتحان.',
      a: '«ده إنت أكتر واحد مستفيد بنظام مركز القاهرة التعليمي! كل المحاضرات والملازم وامتحانات السنين السابقة بتتفتحلك أونلاين بالكامل وإنت في بيتك بدون مصاريف سكن أو سفر، وامتحان المعادلة نفسه في شهر 9 بتمتحنه في الجامعة الحكومية التابع ليها قطاع محافظتك، والتفعيل متاح فودافون كاش أو إنستاباي بمقدم من 500 جنيه بس!»'
    },
    {
      cat: 'online',
      q: '7. «خايف أحول فودافون كاش أو إنستاباي ومحدش يفعل الحساب!»',
      why: 'قلق مشروع من صفحات السوشيال الوهمية.',
      a: '«بحترم حرصك جداً يا فندم! أولاً: مركز القاهرة التعليمي له مقر فعلي ثابت تقدر تشرفنا فيه بنفسك أو تبعت أي قريب ليك في القاهرة يدفع ويستلم إيصال مختوم. ثانياً: التحويل الإلكتروني بيكون على حسابات المركز الرسمية فقط وتفعيل الحساب بيتم في نفس الساعة برسالة تأكيد رسمية.. تحب تشرفنا في المقر ولا أبعتلك اللوكيشن وبياناتنا الرسمية تطمن؟»'
    },
    {
      cat: 'academic',
      q: '8. «بيقولوا المعادلة تعجيزية ومحدش بينجح فيها!»',
      why: 'إحباط من طلاب دخلوا الامتحان بدون تأسيس أو مذاكرة.',
      a: '«اللي بيقول كده هو اللي ذاكر ملزمة 10 ورقات قبل الامتحان بأسبوع! امتحان المجلس مش طالب 98% زي ثانوي عام؛ ده بابل شيت ومطلوب النجاح (50% في كل مادة في هندسة مثلاً)، والأفكار بتتكرر بنسبة كبيرة جداً من امتحانات السنين السابقة. علشان كده في مركز القاهرة التعليمي بندربك تحل امتحانات السنين اللي فاتت كلها بإيدك قبل ما تدخل اللجنة!»'
    },
    {
      cat: 'academic',
      q: '9. «أنا ضعيف جداً في الإنجليزي والرياضة ومكنتش باخدهم في الدبلوم»',
      why: 'ضعف التأسيس في التعليم الفني.',
      a: '«طمن قلبك، 90% من أوائل المعادلة معانا قالوا نفس الجملة دي أول يوم! دكاترتنا متخصصين في طلاب الدبلومات مش ثانوي عام، فبيبدأوا معاك من الصفر وأساسيات الحساب والقواعد البسيطة، ومع ميزة الأونلاين بتعيد الشرح في البيت براحتك من غير إحراج قدام حد.»'
    },
    {
      cat: 'academic',
      q: '10. «إيه ضمان النجاح لو اشتركت؟ في استرداد لو منجحتش؟»',
      why: 'يبحث عن أمان نفسي. (تحذير: ممنوع وعد ضمان نجاح كاذب بدون مذاكرة).',
      a: '«بأمانة وصراحة: أي مكان يقولك بضمنلك النجاح من غير مذاكرة بيخدعك، لأن الطالب هو اللي بيمتحن. ضماننا الحقيقي في مركز القاهرة التعليمي هو تسليمك شرح تأسيسي كامل أونلاين + حل كل امتحانات المجلس السابقة + مراجعات ليلة الامتحان؛ وكل طالب التزم معانا بالمذاكرة وحل الامتحانات السابقة عبر للكلية بفضل الله.»'
    },
    {
      cat: 'academic',
      q: '11. «محتار بين معادلة هندسة ومعادلة حاسبات ومعلومات!»',
      why: 'حيرة طالب صنايع يخشى الكيمياء والميكانيكا.',
      a: '«لو حلمك لقب مهندس ومستعد للـ 6 مواد ابدأ هندسة فوراً. أما لو قلقان من الكيمياء والميكانيكا وحابب البرمجة والذكاء الاصطناعي، فمعادلة حاسبات جدولها 4 مواد بس (رياضة 1، رياضة 2، فيزياء، إنجليزي)! وفي المسارين الباقة جاهزة عندنا بنفس السعر والتقسيط.. أي مسار أقرب لهدفك؟»'
    },
    {
      cat: 'delay',
      q: '12. «هستنى لما نتيجة الدبلوم تظهر في شهر 7 وبعدين أشترك»',
      why: 'التسويف وعدم إدراك ضيق الوقت بين النتيجة والامتحان.',
      a: '«النتيجة بتظهر نص 7 والامتحان أول 9، يعني 45 يوم بس! صعب جداً تأسس نفسك وتحل امتحانات سابقة في 4 أو 6 مواد تحت ضغط شهر واحد. الأوائل بيبدأوا التأسيس دلوقتي بمقدم بسيط 500 جنيه بس، ولما النتيجة تظهر يكونوا خلصوا المنهج وبيحلوا امتحانات سابقة بهدوء.. نكسب الوقت من الأسبوع ده؟»'
    },
    {
      cat: 'delay',
      q: '13. «لسه بدري على شهر 9، هكلمكم كمان شهرين»',
      why: 'تأجيل القرار رغم أن السعر ثابت.',
      a: '«الباقة في مركز القاهرة التعليمي بـ 4,000 جنيه سواء اشتركت النهاردة أو قبل الامتحان بشهر! يبقى الأذكى تاخد بنفس التكلفة وقت أطول ومذاكرة أهدى وتوزع الـ 3 دفعات براحتك بدل ما تتضغط مادياً ودراسياً في الآخر، صح ولا إيه رأيك؟»'
    },
    {
      cat: 'delay',
      q: '14. «هسأل بابا / ماما الأول وأرد عليكم»',
      why: 'ولي الأمر هو صاحب قرار الدفع الفعلي.',
      a: '«أكيد طبعاً رأي الوالد أهم حاجة! تحب أبعتلك دلوقتي رسالة رسمية منظمة من مركز القاهرة التعليمي فيها المواد ونظام الـ 500 جنيه مقدم والـ 3 دفعات توريها للوالد، وتقولي الوقت اللي بيكون فاضي فيه بالليل أكلمه في دقيقتين أجاوب على أي استفسار عنده؟ الساعة 8 مساءً مناسب؟»'
    },
    {
      cat: 'delay',
      q: '15. «ابعتلي التفاصيل واتساب وهشوفها وأبقى أكلمك»',
      why: 'إنهاء مؤدب للمكالمة يخفي اعتراضاً غير معلن.',
      a: '«بعتهالك حالاً على الواتساب! بس قبل ما نقفل قولي بصراحة كأخوك الكبير: بعد اللي شرحتهولك عن الأونلاين وامتحانات السنين السابقة، إنت مقتنع بالنظام 100% ومحتاج بس ترتب مقدم الـ 500–1,000 جنيه، ولا لسه في نقطة معينة قلقاك أوضحها لك دلوقتي؟»'
    }
  ];

  function renderObjections() {
    const q = (document.getElementById('obj-search').value || '').trim().toLowerCase();
    const cat = document.getElementById('obj-cat').value;
    const container = document.getElementById('objections-list');

    const filtered = OBJECTIONS.filter((item) => {
      const matchCat = cat === 'all' || item.cat === cat;
      const matchQ = !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q) || item.why.toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    if (!filtered.length) {
      container.innerHTML = `<div class="panel">لا توجد نتائج مطابقة لكلمة البحث — جرب كلمة أخرى مثل (غالي، أونلاين، فودافون، النتيجة).</div>`;
      return;
    }

    container.innerHTML = filtered.map((item, i) => `
      <article class="objection-item">
        <div class="objection-q">${item.q}</div>
        <div class="objection-why">السبب النفسي: ${item.why}</div>
        <div class="script-quote" style="margin-bottom:0.65rem;">${item.a}</div>
        <button type="button" class="btn btn-outline btn-sm obj-copy-btn" data-idx="${i}">نسخ الرد النموذجي</button>
      </article>
    `).join('');

    container.querySelectorAll('.obj-copy-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = filtered[parseInt(btn.getAttribute('data-idx'), 10)];
        copyText(item.a, 'تم نسخ الرد على الاعتراض');
      });
    });
  }

  document.getElementById('obj-search').addEventListener('input', renderObjections);
  document.getElementById('obj-cat').addEventListener('change', renderObjections);
  renderObjections();

  /* 7. Tab 6: Interactive QA Call Scorecard */
  const QA_CRITERIA = [
    { id: 'qa1', label: '1. الترحيب وذكر اسم الموظف واسم (مركز القاهرة التعليمي) بوضوح', max: 10 },
    { id: 'qa2', label: '2. فلترة الأهلية الأكاديمية الصحيحة (الشهادة، التخصص، سنة التخرج، المجموع)', max: 20 },
    { id: 'qa3', label: '3. دقة ذكر المواد المحدثة لمسار الطالب بدون أي تخمين', max: 15 },
    { id: 'qa4', label: '4. الاستماع وتشخيص مخاوف الطالب/ولي الأمر قبل طرح السعر', max: 10 },
    { id: 'qa5', label: '5. إبراز قيمة المحاضرات الأونلاين + التأسيس + بنك امتحانات الأعوام السابقة', max: 15 },
    { id: 'qa6', label: '6. تأطير باقة الـ 4,000 ج.م وتقديم المقدم (1,000 أو 500 ج) والـ 3 دفعات بذكاء', max: 10 },
    { id: 'qa7', label: '7. معالجة الاعتراضات بهدوء ومنهجية دون مقاطعة', max: 10 },
    { id: 'qa8', label: '8. الإغلاق التخييري وتثبيت وسيلة الدفع الرسمية وموعد التحويل', max: 10 }
  ];

  function renderQABox() {
    const box = document.getElementById('qa-interactive-box');
    box.innerHTML = `
      <div class="grid-2" style="margin-bottom:1rem;">
        ${QA_CRITERIA.map((c) => `
          <div class="panel-subtle" style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem;">
            <label for="${c.id}" style="font-size:0.88rem; font-weight:600;">${c.label} <span style="color:var(--ink-muted);">(${c.max} درجات)</span></label>
            <input type="number" id="${c.id}" class="form-input qa-score-input" style="width:82px; text-align:center;" min="0" max="${c.max}" value="${c.max}" />
          </div>
        `).join('')}
      </div>
      <div class="form-group">
        <label style="display:flex; align-items:center; gap:0.5rem; cursor:pointer; color:var(--brand-danger); font-weight:700;">
          <input type="checkbox" id="qa-autofail" />
          هل ارتكب الموظف مخالفة قاتلة (Auto-Fail: قبول طالب غير مستوفٍ للمجموع / وعد ضمان نجاح كاذب / طلب تحويل على رقم شخصي / إساءة أسلوب)؟
        </label>
      </div>
      <div id="qa-summary-banner"></div>
    `;

    function recalcQA() {
      const autoFail = document.getElementById('qa-autofail').checked;
      let sum = 0;
      QA_CRITERIA.forEach((c) => {
        let v = parseFloat(document.getElementById(c.id).value) || 0;
        if (v < 0) v = 0;
        if (v > c.max) v = c.max;
        sum += v;
      });
      const finalScore = autoFail ? 0 : sum;
      const banner = document.getElementById('qa-summary-banner');
      if (autoFail) {
        banner.innerHTML = `<div class="verdict-box verdict-ineligible"><strong>النتيجة: 0 / 100 (رسوب تلقائي بسبب مخالفة قاتلة Auto-Fail)</strong> — تُلغى عمولة البيعة ويُوجَّه إنذار رسمي وإعادة تدريب.</div>`;
      } else if (finalScore >= 80) {
        banner.innerHTML = `<div class="verdict-box verdict-eligible"><strong>النتيجة النهائية للمكالمة: ${finalScore} / 100</strong> — ممتاز! مجتاز لبوابة الجودة ويستحق 100% من العمولة.</div>`;
      } else {
        banner.innerHTML = `<div class="verdict-box verdict-warning"><strong>النتيجة النهائية للمكالمة: ${finalScore} / 100</strong> — أقل من الحد الأدنى للجودة (80%)؛ يلزم جلسة كوتشينج وتصحيح مع قائد الفريق.</div>`;
      }
    }

    box.querySelectorAll('.qa-score-input, #qa-autofail').forEach((el) => {
      el.addEventListener('input', recalcQA);
      el.addEventListener('change', recalcQA);
    });
    recalcQA();
  }
  renderQABox();

  /* 8. Tab 7: Certification Quiz */
  const QUIZ = [
    {
      q: '1. ما الحد الأدنى لمجموع طالب دبلوم تجارة أو صنايع (نظام 3 سنوات) لدخول المعادلة؟',
      opts: ['50% (النجاح فقط)', '70% فأكثر', '85% فأكثر'],
      ans: 1
    },
    {
      q: '2. ما الحد الأدنى لمجموع طالب دبلوم 5 سنوات أو المعهد الفني لدخول المعادلة؟',
      opts: ['50% فأكثر (النجاح في المؤهل)', '70% فأكثر', '75% فأكثر'],
      ans: 0
    },
    {
      q: '3. ما المواد الأربع المحدثة لمعادلة كلية التجارة (نظام 3 سنوات)؟',
      opts: ['رياضة، جغرافيا، إنجليزي، فرنساوي', 'الرياضة، اللغة الأولى، السلوك التنظيمي، تكنولوجيا المعلومات', 'محاسبة، اقتصاد، إحصاء، قانون'],
      ans: 1
    },
    {
      q: '4. كم عدد مواد معادلة حاسبات وذكاء اصطناعي مقارنة بمعادلة الهندسة؟',
      opts: ['حاسبات 4 مواد فقط (بدون كيمياء وميكانيكا) والهندسة 6 مواد', 'كلاهما 6 مواد متطابقة', 'حاسبات 3 مواد والهندسة 5 مواد'],
      ans: 0
    },
    {
      q: '5. طالب دبلوم تجارة 3 سنوات مجموعه 66% ويريد تحويل 1,000 ج مقدم الآن على إنستاباي، ماذا تفعل؟',
      opts: ['أستلم المبلغ لتقفيل التارجت', 'أعتذر بأمانة عن عدم استلام المبلغ لعدم استيفاء شرط الـ 70% وأنصحه بمعهد فني تجاري سنتين أولاً', 'أطلب منه 500 جنيه فقط للتجربة'],
      ans: 1
    },
    {
      q: '6. كم إجمالي باقة مركز القاهرة التعليمي وما نظام التقسيط المعتمد؟',
      opts: ['4,000 ج.م شاملة (مقدم من 500 إلى 1,000 ج.م والباقي على 3 دفعات)', '2,500 ج.م بدون ملازم ولا مراجعات', '4,000 ج.م كاش فقط بدون تقسيط'],
      ans: 0
    },
    {
      q: '7. هل تشمل باقة الـ 4,000 ج.م الرسوم الحكومية لدخول امتحان المجلس الأعلى للجامعات في أغسطس؟',
      opts: ['نعم تشملها', 'لا، رسوم اختبار المجلس الحكومية تُسدد منفصلة لموقع المجلس عند فتح التقديم في أغسطس', 'نعم لنصف المواد فقط'],
      ans: 1
    },
    {
      q: '8. ما أقصى زمن مسموح للاتصال بـ Lead جديد سجل خلال ساعات العمل (SLA)؟',
      opts: ['أقل من 10 دقائق', 'خلال 24 ساعة', 'نهاية الأسبوع'],
      ans: 0
    },
    {
      q: '9. متى يُفعَّل حساب الطالب المحول عبر فودافون كاش أو إنستاباي؟',
      opts: ['بمجرد وعده بالتحويل هاتفياً', 'بعد التحويل على حساب المركز الرسمي وإرسال صورة الإيصال بالرقم المرجعي والرقم المحول منه والاسم الثلاثي ومطابقتها', 'بعد تحويل المبلغ على المحفظة الشخصية للموظف'],
      ans: 1
    },
    {
      q: '10. كيف تُصرف عمولة الموظف في مركز القاهرة التعليمي لضمان متابعة الأقساط؟',
      opts: ['100% فور دفع 500 جنيه مقدم حتى لو لم يكمل الطالب', '60% عند سداد المقدم وتفعيل الحساب + 40% مرتبطة بتحصيل الأقساط الثلاثة (مع شرط جودة QA >= 80%)', 'في نهاية العام فقط'],
      ans: 1
    }
  ];

  function renderQuiz() {
    const container = document.getElementById('quiz-questions-container');
    container.innerHTML = QUIZ.map((item, idx) => `
      <div class="panel-subtle" style="margin-bottom:0.8rem;">
        <div style="font-weight:700; margin-bottom:0.45rem;">${item.q}</div>
        ${item.opts.map((opt, oIdx) => `
          <label style="display:block; margin-bottom:0.28rem; cursor:pointer; font-size:0.92rem;">
            <input type="radio" name="q_${idx}" value="${oIdx}" required />
            ${opt}
          </label>
        `).join('')}
      </div>
    `).join('');
  }
  renderQuiz();

  document.getElementById('quiz-form').addEventListener('submit', (e) => {
    e.preventDefault();
    let correct = 0;
    QUIZ.forEach((item, idx) => {
      const sel = document.querySelector(`input[name="q_${idx}"]:checked`);
      if (sel && parseInt(sel.value, 10) === item.ans) {
        correct++;
      }
    });
    const pct = (correct / QUIZ.length) * 100;
    const resBox = document.getElementById('quiz-result-box');
    if (pct >= 85) {
      resBox.innerHTML = `<div class="verdict-box verdict-eligible"><strong>مبروك الاجتياز! النتيجة: ${correct} من ${QUIZ.length} (${pct}%)</strong> — الموظف مؤهل لاستلام خط المكالمات والدخول في جدول الشفتات الرسمي لمركز القاهرة التعليمي.</div>`;
    } else {
      resBox.innerHTML = `<div class="verdict-box verdict-ineligible"><strong>لم يجتز بعد — النتيجة: ${correct} من ${QUIZ.length} (${pct}%)</strong> — الحد الأدنى لاستلام الداتا الإعلانية هو 90% (9/10). يرجى مراجعة الدليل الأكاديمي والسكريبتات وإعادة الاختبار.</div>`;
    }
  });

  document.getElementById('btn-reset-quiz').addEventListener('click', () => {
    document.getElementById('quiz-form').reset();
    document.getElementById('quiz-result-box').innerHTML = '';
  });
})();
