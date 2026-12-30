(function () {
  'use strict';

  const QUESTIONS = [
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
      q: '4. ما المواد الأربع المحدثة لمعادلة كلية التجارة (نظام 5 سنوات والمعاهد الفنية)؟',
      opts: ['الإحصاء الرياضي، دراسات تجارية بالإنجليزية، المحاسبة، تكنولوجيا المعلومات', 'جغرافيا، تاريخ، عربي، رياضة', 'فيزياء، كيمياء، رياضة، إنجليزي'],
      ans: 0
    },
    {
      q: '5. كم عدد مواد معادلة حاسبات وذكاء اصطناعي مقارنة بمعادلة الهندسة؟',
      opts: ['حاسبات 4 مواد فقط (بدون كيمياء وميكانيكا) والهندسة 6 مواد', 'كلاهما 6 مواد متطابقة', 'حاسبات 3 مواد والهندسة 5 مواد'],
      ans: 0
    },
    {
      q: '6. طالب دبلوم تجارة 3 سنوات مجموعه 66% ويريد تحويل 1,000 ج مقدم الآن على إنستاباي، ماذا تفعل؟',
      opts: ['أستلم المبلغ لتقفيل التارجت', 'أعتذر بأمانة عن عدم استلام المبلغ لعدم استيفاء شرط الـ 70% وأنصحه بمعهد فني تجاري سنتين أولاً', 'أطلب منه 500 جنيه فقط للتجربة'],
      ans: 1
    },
    {
      q: '7. كم إجمالي باقة مركز القاهرة التعليمي وما نظام التقسيط المعتمد؟',
      opts: ['4,000 ج.م شاملة المحاضرات الأونلاين وامتحانات السنين السابقة (مقدم 500–1,000 ج والباقي على 3 دفعات)', '2,000 ج.م بدون ملازم ولا مراجعات', '4,000 ج.م كاش فقط بدون تقسيط'],
      ans: 0
    },
    {
      q: '8. هل تشمل باقة الـ 4,000 ج.م الرسوم الحكومية لدخول امتحان المجلس الأعلى للجامعات في أغسطس؟',
      opts: ['نعم تشملها', 'لا، رسوم اختبار المجلس الحكومية تُسدد منفصلة لموقع المجلس عند فتح التقديم في أغسطس', 'نعم لنصف المواد فقط'],
      ans: 1
    },
    {
      q: '9. ما وسائل الدفع الثلاث الرسمية المعتمدة في مركز القاهرة التعليمي؟',
      opts: ['مقر السنتر، إنستاباي (InstaPay)، وفودافون كاش', 'المحفظة الشخصية للموظف فقط', 'الدفع عند باب لجنة الامتحان في سبتمبر'],
      ans: 0
    },
    {
      q: '10. متى يُفعَّل حساب الطالب المحول عبر فودافون كاش أو إنستاباي؟',
      opts: ['بمجرد وعده بالتحويل هاتفياً', 'بعد التحويل على حساب المركز الرسمي وإرسال صورة الإيصال بالرقم المرجعي والرقم المحول منه والاسم الثلاثي', 'بعد أسبوعين من التحويل'],
      ans: 1
    }
  ];

  let idx = 0;
  let answers = new Array(QUESTIONS.length).fill(null);
  let finished = false;

  const stage = document.getElementById('quiz-stage');
  const prog = document.getElementById('quiz-progress');
  const btnPrev = document.getElementById('btn-prev-q');
  const btnNext = document.getElementById('btn-next-q');
  const btnRestart = document.getElementById('btn-restart-q');

  function render() {
    if (finished) {
      let score = 0;
      QUESTIONS.forEach((q, i) => {
        if (answers[i] === q.ans) score++;
      });
      const pct = Math.round((score / QUESTIONS.length) * 100);
      const passed = pct >= 90;
      prog.className = passed ? 'badge badge-ok' : 'badge badge-err';
      prog.textContent = `النتيجة النهائية: ${score} / ${QUESTIONS.length} (${pct}%)`;
      stage.innerHTML = `
        <div class="content-box ${passed ? 'status-ok' : 'status-err'}" style="flex:0; padding:1.1rem; font-size:0.95rem;">
          <h3 style="margin-bottom:0.4rem;">${passed ? '🎉 مبروك الاجتياز! مؤهل لاستلام خط المكالمات' : '⚠️ لم يتحقق شرط الاجتياز بعد (المطلوب 9 من 10 على الأقل)'}</h3>
          <p style="margin:0;">${passed
            ? 'أتم الموظف معسكر الـ 4 أيام بنجاح ويمكنه الانتقال الآن إلى شاشة المكالمات الموحدة واستلام أول 15 رقم طالب بإشراف مباشر.'
            : 'يرجى مراجعة شروط المجموع والمواد المحدثة وتفاصيل باقة الـ 4,000 ج.م في اليومين الأول والثاني ثم إعادة الاختبار.'}</p>
        </div>
      `;
      btnPrev.style.display = 'none';
      btnNext.style.display = 'none';
      btnRestart.style.display = 'inline-flex';
      return;
    }

    const item = QUESTIONS[idx];
    prog.className = 'badge badge-ok';
    prog.textContent = `السؤال ${idx + 1} من ${QUESTIONS.length}`;
    btnPrev.style.display = 'inline-flex';
    btnPrev.disabled = idx === 0;
    btnNext.style.display = 'inline-flex';
    btnNext.textContent = idx === QUESTIONS.length - 1 ? 'إنهاء وتصحيح الاختبار ✅' : 'السؤال التالي ⬅️';
    btnRestart.style.display = 'none';

    stage.innerHTML = `
      <div class="quiz-step-q">${item.q}</div>
      <div>
        ${item.opts.map((opt, oIdx) => `
          <label class="quiz-opt">
            <input type="radio" name="step_opt" value="${oIdx}" ${answers[idx] === oIdx ? 'checked' : ''} />
            ${opt}
          </label>
        `).join('')}
      </div>
    `;

    stage.querySelectorAll('input[name="step_opt"]').forEach((r) => {
      r.addEventListener('change', () => {
        answers[idx] = parseInt(r.value, 10);
      });
    });
  }

  btnPrev.addEventListener('click', () => {
    if (idx > 0) {
      idx--;
      render();
    }
  });

  btnNext.addEventListener('click', () => {
    if (answers[idx] === null) {
      alert('يرجى اختيار إجابة قبل الانتقال للسؤال التالي.');
      return;
    }
    if (idx < QUESTIONS.length - 1) {
      idx++;
    } else {
      finished = true;
    }
    render();
  });

  btnRestart.addEventListener('click', () => {
    idx = 0;
    answers = new Array(QUESTIONS.length).fill(null);
    finished = false;
    render();
  });

  render();
})();
