/* ==========================================================================
   Case Records — Admission Note Generator (Engine & UI Controller)
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'admission_note_draft_v1';

  // ---------- Application State ----------
  const state = {
    age: '',
    sex: 'man',
    presentationType: 'admitted',
    chiefComplaint: '',
    presenterName: '',
    caseNumber: '',

    onsetTime: '',
    baselineHealth: 'usual',
    hpiNarrative: '',
    posFindings: [],
    negFindings: [],
    negPhraseStyle: 'reported_no',

    pmhList: [],
    psh: '',
    allergies: '',
    medications: '',
    socialHistory: '',

    vitalTemp: '',
    vitalBp: '',
    vitalHr: '',
    vitalRr: '',
    vitalSpo2: '',
    o2Delivery: 'ambient air',
    peFindings: '',

    abnlLabs: [], // [{ name, value, ref }]
    nlLabs: [],
    imagingFindings: '',

    edTxList: [],
    edResponse: '',
    disposition: 'the general medicine service',

    showTable1: true,
    showAnnotations: false,
    editMode: false,
  };

  // ---------- Clinical Presets ----------
  const PRESETS = {
    sepsis: {
      age: '68',
      sex: 'man',
      presentationType: 'admitted',
      chiefComplaint: 'fever, productive cough, and progressive dyspnea',
      presenterName: 'Dr. Emily Chen (Medicine)',
      caseNumber: 'Case 14-2026',
      onsetTime: '4 days',
      baselineHealth: 'usual',
      hpiNarrative:
        'when chills, a cough productive of purulent yellow sputum, and progressive shortness of breath developed. Two days before admission, his temperature rose to 39.2°C, and dyspnea worsened on minimal exertion.',
      posFindings: [
        'right-sided pleuritic chest pain',
        'rigors and diaphoresis',
        'marked fatigue and decreased oral intake',
      ],
      negFindings: [
        'hemoptysis',
        'orthopnea',
        'lower-extremity edema',
        'nausea or vomiting',
        'recent travel or sick contacts',
      ],
      negPhraseStyle: 'reported_no',
      pmhList: [
        'hypertension',
        'type 2 diabetes mellitus',
        'chronic obstructive pulmonary disease',
      ],
      psh: 'laparoscopic cholecystectomy 8 years earlier',
      allergies: '',
      medications: 'lisinopril, metformin, tiotropium, and albuterol as needed',
      socialHistory:
        'He was a former smoker with a 40-pack-year history who had quit 5 years earlier; he drank alcohol rarely and did not use illicit drugs.',
      vitalTemp: '39.1',
      vitalBp: '94/58',
      vitalHr: '116',
      vitalRr: '26',
      vitalSpo2: '88',
      o2Delivery: 'ambient air',
      peFindings:
        'He appeared acutely ill and mildly tachypneic. Auscultation of the lungs revealed coarse crackles and egophony over the right lower lung field.',
      abnlLabs: [
        { name: 'White-cell count', value: '17,800 per microliter', ref: '4500–11,000' },
        { name: 'Neutrophil percentage', value: '89%', ref: '40–70%' },
        { name: 'Creatinine', value: '2.1 mg per deciliter', ref: '0.60–1.50' },
        { name: 'Lactate', value: '3.4 mmol per liter', ref: '0.5–2.0' },
        { name: 'C-reactive protein', value: '212 mg per liter', ref: '<8.0' },
      ],
      nlLabs: [
        'electrolytes',
        'results of liver-function tests',
        'coagulation studies',
        'cardiac troponin T',
      ],
      imagingFindings:
        'Chest radiography showed a dense right lower-lobe consolidation without a substantial pleural effusion. Electrocardiography revealed sinus tachycardia without acute ischemic changes.',
      edTxList: [
        'supplemental oxygen via nasal cannula at 4 liters per minute',
        'intravenous isotonic crystalloids',
        'blood and sputum specimens were obtained for culture',
        'empirical intravenous ceftriaxone and azithromycin',
        'intravenous acetaminophen',
      ],
      edResponse:
        'Following fluid resuscitation and supplemental oxygen, the blood pressure increased to 116/70 mm Hg and the oxygen saturation rose to 95%.',
      disposition: 'the general medicine service',
    },

    pe: {
      age: '54',
      sex: 'woman',
      presentationType: 'ed',
      chiefComplaint: 'acute pleuritic chest pain, dyspnea, and a syncopal episode',
      presenterName: 'Dr. Marcus Lin (Emergency Medicine)',
      caseNumber: 'Case 27-2026',
      onsetTime: '1 day',
      baselineHealth: 'usual',
      hpiNarrative:
        'when sudden-onset shortness of breath and sharp left-sided chest pain developed after a 12-hour international flight. On the morning of presentation, she had a brief loss of consciousness lasting approximately 30 seconds while standing in the bathroom.',
      posFindings: [
        'worsening dyspnea on exertion',
        'left calf swelling and tenderness over the preceding 3 days',
        'lightheadedness upon standing',
      ],
      negFindings: [
        'fever or chills',
        'cough or hemoptysis',
        'palpitations',
        'focal neurologic deficits',
        'history of venous thromboembolism',
      ],
      negPhraseStyle: 'reported_no',
      pmhList: ['hyperlipidemia', 'hypothyroidism', 'migraine headaches'],
      psh: 'right knee arthroscopy 6 weeks earlier',
      allergies: 'sulfonamide antibiotics (urticaria)',
      medications: 'levothyroxine, rosuvastatin, and combined oral contraceptive pills',
      socialHistory:
        'She was a lifelong nonsmoker and drank wine socially. Family history was notable for deep-vein thrombosis in her mother.',
      vitalTemp: '37.1',
      vitalBp: '102/66',
      vitalHr: '118',
      vitalRr: '24',
      vitalSpo2: '90',
      o2Delivery: 'ambient air',
      peFindings:
        'The lungs were clear on auscultation bilaterally. The left calf was 3.5 cm larger in circumference than the right calf, with mild pitting edema and tenderness along the deep venous system.',
      abnlLabs: [
        { name: 'D-dimer', value: '4820 ng per milliliter', ref: '<500' },
        { name: 'High-sensitivity troponin T', value: '52 ng per liter', ref: '<14' },
        { name: 'N-terminal pro–B-type natriuretic peptide', value: '1840 pg per milliliter', ref: '<125' },
      ],
      nlLabs: [
        'complete blood count',
        'electrolytes',
        'results of renal-function tests',
        'results of liver-function tests',
      ],
      imagingFindings:
        'Computed tomographic angiography of the chest revealed large bilateral saddle pulmonary emboli with evidence of right ventricular strain. Electrocardiography showed sinus tachycardia with an S1Q3T3 pattern.',
      edTxList: [
        'supplemental oxygen via nasal cannula',
        'intravenous unfractionated heparin',
        'bedside transthoracic echocardiography was performed',
        'the pulmonary embolism response team was consulted',
      ],
      edResponse:
        'Hemodynamics remained stable without vasopressor support, and oxygen saturation improved to 96% on 3 liters of oxygen per minute.',
      disposition: 'the cardiac care unit',
    },

    cholangitis: {
      age: '72',
      sex: 'man',
      presentationType: 'admitted',
      chiefComplaint: 'right upper quadrant abdominal pain, fever, and jaundice',
      presenterName: 'Dr. David Wang (Medicine)',
      caseNumber: 'Case 39-2026',
      onsetTime: '2 days',
      baselineHealth: 'usual',
      hpiNarrative:
        'when constant, aching right upper quadrant abdominal pain developed, accompanied by shaking chills and dark urine. On the day of admission, his family noted yellowing of his sclerae and mild confusion.',
      posFindings: [
        'scleral icterus and generalized jaundice',
        'nausea with two episodes of nonbilious emesis',
        'tea-colored urine and pale stools',
      ],
      negFindings: [
        'hematemesis or melena',
        'diarrhea',
        'chest pain or dyspnea',
        'dysuria',
        'recent acetaminophen overdose or herbal supplement use',
      ],
      negPhraseStyle: 'no_history',
      pmhList: ['cholelithiasis', 'hypertension', 'atrial fibrillation'],
      psh: 'none',
      allergies: '',
      medications: 'apixaban, metoprolol succinate, and amlodipine',
      socialHistory:
        'He was a retired engineer, did not smoke, and did not drink alcohol.',
      vitalTemp: '39.4',
      vitalBp: '88/54',
      vitalHr: '112',
      vitalRr: '22',
      vitalSpo2: '96',
      o2Delivery: 'ambient air',
      peFindings:
        'He was febrile, icteric, and mildly lethargic but oriented to person and place. Abdominal examination revealed marked tenderness in the right upper quadrant with a positive Murphy sign and no rebound tenderness.',
      abnlLabs: [
        { name: 'White-cell count', value: '19,200 per microliter', ref: '4500–11,000' },
        { name: 'Total bilirubin', value: '6.8 mg per deciliter', ref: '0.0–1.0' },
        { name: 'Direct bilirubin', value: '5.1 mg per deciliter', ref: '0.0–0.4' },
        { name: 'Alkaline phosphatase', value: '418 U per liter', ref: '45–115' },
        { name: 'Alanine aminotransferase', value: '186 U per liter', ref: '10–55' },
        { name: 'Lactate', value: '3.9 mmol per liter', ref: '0.5–2.0' },
      ],
      nlLabs: ['serum lipase', 'cardiac troponin T', 'urinalysis'],
      imagingFindings:
        'Right upper quadrant ultrasonography demonstrated cholelithiasis, gallbladder wall thickening, and dilatation of the common bile duct to 12 mm with an impacted distal calculus.',
      edTxList: [
        'intravenous isotonic crystalloids',
        'blood specimens were obtained for culture',
        'empirical intravenous piperacillin–tazobactam',
        'gastroenterology consultation was obtained for urgent endoscopic retrograde cholangiopancreatography',
      ],
      edResponse:
        'Mean arterial pressure remained above 65 mm Hg after 2 liters of intravenous crystalloids, and urgent biliary decompression was scheduled.',
      disposition: 'the medical intensive care unit',
    },
  };

  // ---------- DOM References ----------
  const $ = (id) => document.getElementById(id);

  const els = {
    age: $('age'),
    sex: $('sex'),
    presentationType: $('presentationType'),
    chiefComplaint: $('chiefComplaint'),
    presenterName: $('presenterName'),
    caseNumber: $('caseNumber'),

    onsetTime: $('onsetTime'),
    baselineHealth: $('baselineHealth'),
    hpiNarrative: $('hpiNarrative'),
    posFindingInput: $('posFindingInput'),
    btnAddPos: $('btnAddPos'),
    posChipList: $('posChipList'),
    negFindingInput: $('negFindingInput'),
    btnAddNeg: $('btnAddNeg'),
    negChipList: $('negChipList'),
    negPhraseStyle: $('negPhraseStyle'),

    pmhInput: $('pmhInput'),
    btnAddPmh: $('btnAddPmh'),
    pmhChipList: $('pmhChipList'),
    psh: $('psh'),
    allergies: $('allergies'),
    medications: $('medications'),
    socialHistory: $('socialHistory'),

    vitalTemp: $('vitalTemp'),
    vitalBp: $('vitalBp'),
    vitalHr: $('vitalHr'),
    vitalRr: $('vitalRr'),
    vitalSpo2: $('vitalSpo2'),
    o2Delivery: $('o2Delivery'),
    peFindings: $('peFindings'),

    abnlLabRows: $('abnlLabRows'),
    btnAddAbnlRow: $('btnAddAbnlRow'),
    nlLabInput: $('nlLabInput'),
    btnAddNlLab: $('btnAddNlLab'),
    nlLabChipList: $('nlLabChipList'),
    imagingFindings: $('imagingFindings'),

    edTxInput: $('edTxInput'),
    btnAddEdTx: $('btnAddEdTx'),
    edTxChipList: $('edTxChipList'),
    edResponse: $('edResponse'),
    disposition: $('disposition'),

    presetSelect: $('presetSelect'),
    btnClearAll: $('btnClearAll'),
    autosaveStatus: $('autosaveStatus'),

    toggleTable1: $('toggleTable1'),
    toggleAnnotations: $('toggleAnnotations'),
    toggleEditMode: $('toggleEditMode'),
    syntaxLegend: $('syntaxLegend'),

    previewTitle: $('previewTitle'),
    previewProse: $('previewProse'),
    manualEditor: $('manualEditor'),
    previewTable1Container: $('previewTable1Container'),
    previewTable1Body: $('previewTable1Body'),

    btnCopyText: $('btnCopyText'),
    btnCopyMd: $('btnCopyMd'),
    btnPrint: $('btnPrint'),
    toast: $('toast'),
  };

  // ---------- Linguistic Utilities (Case Records Style) ----------

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function cleanItem(str) {
    return String(str || '').trim().replace(/[.;,]+$/, '').trim();
  }

  function ensurePeriod(str) {
    const s = String(str || '').trim();
    if (!s) return '';
    return /[.!?]$/.test(s) ? s : `${s}.`;
  }

  function lowerFirstIfSafe(str) {
    const s = String(str || '').trim();
    if (!s) return '';
    // Keep acronyms (e.g., HIV, COPD, ECG, CT, IV, D-dimer, C-reactive) uppercase
    if (/^[A-Z]{2,}/.test(s) || /^[A-Z]-/.test(s) || /^N-terminal/.test(s)) return s;
    return s.charAt(0).toLowerCase() + s.slice(1);
  }

  function capFirst(str) {
    const s = String(str || '').trim();
    if (!s) return '';
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function titleCasePhrase(str) {
    const smallWords = new Set(['a', 'an', 'the', 'and', 'but', 'or', 'for', 'nor', 'on', 'at', 'to', 'from', 'by', 'of', 'in', 'with', 'without', 'after']);
    return String(str || '')
      .trim()
      .split(/\s+/)
      .map((w, idx) => {
        if (!w) return '';
        const lower = w.toLowerCase();
        if (idx > 0 && smallWords.has(lower)) return lower;
        if (/^[A-Z]{2,}/.test(w)) return w;
        return w.charAt(0).toUpperCase() + w.slice(1);
      })
      .join(' ');
  }

  // Indefinite article for age: "An 8-year-old", "An 18-year-old", "An 80-year-old", "A 68-year-old"
  function ageArticle(ageStr) {
    const n = parseInt(ageStr, 10);
    if (Number.isNaN(n)) return 'A';
    if (n === 8 || n === 11 || n === 18 || (n >= 80 && n <= 89)) return 'An';
    return 'A';
  }

  function getPronouns(sex) {
    switch (sex) {
      case 'man':
      case 'boy':
        return { subj: 'He', subjLow: 'he', poss: 'his', obj: 'him' };
      case 'woman':
      case 'girl':
        return { subj: 'She', subjLow: 'she', poss: 'her', obj: 'her' };
      default:
        return { subj: 'The patient', subjLow: 'the patient', poss: "the patient's", obj: 'the patient' };
    }
  }

  // Oxford comma joiner ("and" or "or")
  function joinList(items, conj = 'and') {
    const cleaned = items.map(cleanItem).filter(Boolean);
    if (cleaned.length === 0) return '';
    if (cleaned.length === 1) return cleaned[0];
    if (cleaned.length === 2) return `${cleaned[0]} ${conj} ${cleaned[1]}`;
    return `${cleaned.slice(0, -1).join(', ')}, ${conj} ${cleaned[cleaned.length - 1]}`;
  }

  // Wrap a phrase with syntax annotation tag for HTML preview
  function syn(type, htmlText) {
    return `<span data-syn="${type}">${htmlText}</span>`;
  }

  // Format a lab item into clinical prose clause: e.g. "the white-cell count was 16,400 per microliter"
  function formatLabProseItem(row, isFirst) {
    const name = cleanItem(row.name);
    const val = cleanItem(row.value);
    if (!name && !val) return '';
    if (!val) return lowerFirstIfSafe(name);
    if (!name) return val;

    const lowerName = lowerFirstIfSafe(name);
    const needsLevel =
      !/(count|ratio|index|rate|level|pressure|saturation|percentage|pH|neutrophils|lymphocytes|platelets|hematocrit)$/i.test(
        lowerName
      );
    const subject = needsLevel ? `the ${lowerName} level` : `the ${lowerName}`;
    return isFirst ? `${subject} was ${val}` : `${subject} ${val}`;
  }

  // Check if an ED item is already a full passive/active clause (contains a finite verb)
  function isClause(text) {
    return /\b(was|were|had|underwent|received|started|initiated|performed|obtained|consulted|placed|intubated|scheduled)\b/i.test(
      text
    );
  }

  // ---------- Core Case Records Prose Builder ----------
  function buildDocument() {
    const pronouns = getPronouns(state.sex);
    const hasCoreInput =
      state.age ||
      state.chiefComplaint.trim() ||
      state.hpiNarrative.trim() ||
      state.posFindings.length > 0 ||
      state.negFindings.length > 0 ||
      state.pmhList.length > 0 ||
      state.abnlLabs.some((r) => r.name.trim() || r.value.trim()) ||
      state.nlLabs.length > 0 ||
      state.edTxList.length > 0;

    // Build Case Title (e.g., "Case 14-2026: A 68-Year-Old Man with Fever, Productive Cough, and Progressive Dyspnea")
    let titleParts = [];
    if (state.caseNumber.trim()) {
      titleParts.push(`${state.caseNumber.trim()}:`);
    }
    if (state.age && state.chiefComplaint.trim()) {
      const art = ageArticle(state.age);
      const sexTitle = capFirst(state.sex);
      titleParts.push(
        `${art} ${state.age}-Year-Old ${sexTitle} with ${titleCasePhrase(cleanItem(state.chiefComplaint))}`
      );
    } else if (state.chiefComplaint.trim()) {
      titleParts.push(`A Patient with ${titleCasePhrase(cleanItem(state.chiefComplaint))}`);
    } else {
      titleParts.push('Admission Note — Case Presentation');
    }
    const caseTitle = titleParts.join(' ');

    if (!hasCoreInput) {
      return {
        caseTitle,
        paragraphsHtml: [],
        paragraphsPlain: [],
        abnlTableRows: [],
      };
    }

    const paragraphsHtml = [];
    const paragraphsPlain = [];

    // ===== PARAGRAPH 1: Opening, Chronology, Pos & Neg Findings =====
    const p1Html = [];
    const p1Plain = [];

    const presenter = state.presenterName.trim();
    const presenterHtml = presenter
      ? `<span class="presenter-lead">${escapeHtml(presenter)}:</span> `
      : '';
    const presenterPlain = presenter ? `${presenter}: ` : '';

    // Opening sentence
    const verbMap = {
      admitted: 'was admitted to this hospital because of',
      ed: 'presented to the emergency department of this hospital because of',
      evaluated: 'was evaluated at this hospital because of',
    };
    const openVerb = verbMap[state.presentationType] || verbMap.admitted;
    const cc = cleanItem(state.chiefComplaint) || '[chief complaint]';

    let subjectPhrase;
    if (state.age) {
      subjectPhrase = `${ageArticle(state.age)} ${state.age}-year-old ${state.sex}`;
    } else {
      subjectPhrase = `A ${state.sex}`;
    }

    const openPlain = `${presenterPlain}${subjectPhrase} ${openVerb} ${lowerFirstIfSafe(cc)}.`;
    const openHtml = `${presenterHtml}${syn(
      'open',
      `${escapeHtml(subjectPhrase)} ${escapeHtml(openVerb)} ${escapeHtml(lowerFirstIfSafe(cc))}.`
    )}`;
    p1Html.push(openHtml);
    p1Plain.push(openPlain);

    // Chronological baseline + HPI narrative
    const onset = cleanItem(state.onsetTime);
    const narr = state.hpiNarrative.trim();

    if (onset && state.baselineHealth !== 'custom') {
      const baselinePhrase =
        state.baselineHealth === 'well'
          ? 'had been generally well'
          : `had been in ${pronouns.poss} usual state of health`;
      const anchor = `The patient ${baselinePhrase} until ${onset} before this admission`;

      if (narr) {
        if (/^when\b/i.test(narr)) {
          const joined = ensurePeriod(`${anchor}, ${narr}`);
          p1Plain.push(joined);
          p1Html.push(
            `${syn('time', `${escapeHtml(anchor)},`)} ${escapeHtml(ensurePeriod(narr))}`
          );
        } else {
          const anchorFull = `${anchor}.`;
          p1Plain.push(`${anchorFull} ${ensurePeriod(capFirst(narr))}`);
          p1Html.push(
            `${syn('time', escapeHtml(anchorFull))} ${escapeHtml(ensurePeriod(capFirst(narr)))}`
          );
        }
      } else {
        const anchorFull = `${anchor}, when the current symptoms began.`;
        p1Plain.push(anchorFull);
        p1Html.push(syn('time', escapeHtml(anchorFull)));
      }
    } else if (narr) {
      const narrClean = ensurePeriod(capFirst(narr));
      p1Plain.push(narrClean);
      p1Html.push(escapeHtml(narrClean));
    }

    // Significant Positive Findings
    if (state.posFindings.length > 0) {
      const posJoined = joinList(
        state.posFindings.map((item) => lowerFirstIfSafe(item)),
        'and'
      );
      const posSentence = `Associated clinical features included ${posJoined}.`;
      p1Plain.push(posSentence);
      p1Html.push(escapeHtml(posSentence));
    }

    // Significant Negative Findings
    if (state.negFindings.length > 0) {
      const negJoined = joinList(
        state.negFindings.map((item) => lowerFirstIfSafe(item)),
        'or'
      );
      let negSentence = '';
      if (state.negPhraseStyle === 'no_history') {
        negSentence = `There was no history of ${negJoined}.`;
      } else if (state.negPhraseStyle === 'did_not_have') {
        negSentence = `${pronouns.subj} did not have ${negJoined}.`;
      } else {
        negSentence = `The patient reported no ${negJoined}.`;
      }
      p1Plain.push(negSentence);
      p1Html.push(syn('neg', escapeHtml(negSentence)));
    }

    paragraphsHtml.push(p1Html.join(' '));
    paragraphsPlain.push(p1Plain.join(' '));

    // ===== PARAGRAPH 2: Past History (PMH, PSH, Meds, Allergies, Social) =====
    const p2Html = [];
    const p2Plain = [];

    if (state.pmhList.length > 0) {
      const pmhJoined = joinList(
        state.pmhList.map((item) => lowerFirstIfSafe(item)),
        'and'
      );
      const s = `Medical history was notable for ${pmhJoined}.`;
      p2Plain.push(s);
      p2Html.push(escapeHtml(s));
    }

    const psh = cleanItem(state.psh);
    if (psh && psh.toLowerCase() !== 'none') {
      const s = `Surgical history included ${lowerFirstIfSafe(psh)}.`;
      p2Plain.push(s);
      p2Html.push(escapeHtml(s));
    }

    const meds = cleanItem(state.medications);
    if (meds) {
      const s = `Medications included ${lowerFirstIfSafe(meds)}.`;
      p2Plain.push(s);
      p2Html.push(escapeHtml(s));
    }

    const allergies = cleanItem(state.allergies);
    if (allergies) {
      const s = `Known drug allergies included ${lowerFirstIfSafe(allergies)}.`;
      p2Plain.push(s);
      p2Html.push(escapeHtml(s));
    } else if (state.pmhList.length > 0 || meds) {
      const s = 'The patient had no known allergies to medications.';
      p2Plain.push(s);
      p2Html.push(escapeHtml(s));
    }

    const social = state.socialHistory.trim();
    if (social) {
      const s = ensurePeriod(capFirst(social));
      p2Plain.push(s);
      p2Html.push(escapeHtml(s));
    }

    if (p2Plain.length > 0) {
      paragraphsHtml.push(p2Html.join(' '));
      paragraphsPlain.push(p2Plain.join(' '));
    }

    // ===== PARAGRAPH 3: Physical Examination & Vital Signs (if entered) =====
    const vitalParts = [];
    if (state.vitalTemp.trim()) vitalParts.push(`the temperature was ${state.vitalTemp.trim()}°C`);
    if (state.vitalBp.trim()) vitalParts.push(`the blood pressure ${state.vitalBp.trim()} mm Hg`);
    if (state.vitalHr.trim()) vitalParts.push(`the pulse ${state.vitalHr.trim()} beats per minute`);
    if (state.vitalRr.trim()) vitalParts.push(`the respiratory rate ${state.vitalRr.trim()} breaths per minute`);
    if (state.vitalSpo2.trim()) {
      const o2 = state.o2Delivery.trim() || 'ambient air';
      vitalParts.push(
        `the oxygen saturation ${state.vitalSpo2.trim()}% while the patient was breathing ${o2}`
      );
    }

    const p3Html = [];
    const p3Plain = [];
    if (vitalParts.length > 0) {
      const vSentence = `On examination in the emergency department, ${joinList(vitalParts, 'and')}.`;
      p3Plain.push(vSentence);
      p3Html.push(escapeHtml(vSentence));
    }
    if (state.peFindings.trim()) {
      const peSentence = ensurePeriod(capFirst(state.peFindings.trim()));
      p3Plain.push(peSentence);
      p3Html.push(escapeHtml(peSentence));
    }

    if (p3Plain.length > 0) {
      paragraphsHtml.push(p3Html.join(' '));
      paragraphsPlain.push(p3Plain.join(' '));
    }

    // ===== PARAGRAPH 4: Laboratory Data & Imaging =====
    const p4Html = [];
    const p4Plain = [];

    const validAbnl = state.abnlLabs.filter((r) => r.name.trim() || r.value.trim());
    if (validAbnl.length > 0) {
      const clauses = validAbnl.map((r, idx) => formatLabProseItem(r, idx === 0));
      const abnlSentence = `On laboratory evaluation, ${joinList(clauses, 'and')}.`;
      p4Plain.push(abnlSentence);
      p4Html.push(syn('lab', escapeHtml(abnlSentence)));
    }

    if (state.nlLabs.length > 0) {
      const nlItems = state.nlLabs.map((item) => lowerFirstIfSafe(item));
      const hasNonBlood = nlItems.some((i) =>
        /(urinalysis|results of|studies|panel|complete blood count)/i.test(i)
      );
      const nlSentence = hasNonBlood
        ? `Other laboratory test results, including ${joinList(nlItems, 'and')}, were normal.`
        : `Blood levels of ${joinList(nlItems, 'and')} were normal.`;
      p4Plain.push(nlSentence);
      p4Html.push(syn('lab', escapeHtml(nlSentence)));
    }

    if (state.showTable1 && validAbnl.length > 0) {
      const refTable = 'Laboratory test results are summarized in Table 1.';
      p4Plain.push(refTable);
      p4Html.push(escapeHtml(refTable));
    }

    if (state.imagingFindings.trim()) {
      const imgSentence = ensurePeriod(capFirst(state.imagingFindings.trim()));
      p4Plain.push(imgSentence);
      p4Html.push(escapeHtml(imgSentence));
    }

    if (p4Plain.length > 0) {
      paragraphsHtml.push(p4Html.join(' '));
      paragraphsPlain.push(p4Plain.join(' '));
    }

    // ===== PARAGRAPH 5: Emergency Department Management & Disposition =====
    const p5Html = [];
    const p5Plain = [];

    if (state.edTxList.length > 0) {
      const nounItems = [];
      const clauseItems = [];
      state.edTxList.forEach((raw) => {
        const cleaned = cleanItem(raw);
        if (!cleaned) return;
        if (isClause(cleaned)) {
          clauseItems.push(cleaned);
        } else {
          nounItems.push(lowerFirstIfSafe(cleaned));
        }
      });

      if (nounItems.length > 0) {
        const verb = nounItems.length === 1 && !/\band\b|s$/i.test(nounItems[0])
          ? 'was administered'
          : 'were administered';
        const txSentence = `In the emergency department, ${joinList(nounItems, 'and')} ${verb}.`;
        p5Plain.push(txSentence);
        p5Html.push(syn('ed', escapeHtml(txSentence)));
      }

      if (clauseItems.length > 0) {
        clauseItems.forEach((cl, idx) => {
          const prefix = nounItems.length === 0 && idx === 0 ? 'In the emergency department, ' : '';
          const body = prefix ? lowerFirstIfSafe(cl) : capFirst(cl);
          const s = ensurePeriod(`${prefix}${body}`);
          p5Plain.push(s);
          p5Html.push(syn('ed', escapeHtml(s)));
        });
      }
    }

    if (state.edResponse.trim()) {
      const resp = ensurePeriod(capFirst(state.edResponse.trim()));
      p5Plain.push(resp);
      p5Html.push(escapeHtml(resp));
    }

    if (state.disposition && state.disposition !== 'custom' && (p5Plain.length > 0 || state.chiefComplaint.trim())) {
      const dispSentence = `The patient was admitted to ${state.disposition}.`;
      p5Plain.push(dispSentence);
      p5Html.push(syn('ed', escapeHtml(dispSentence)));
    }

    if (p5Plain.length > 0) {
      paragraphsHtml.push(p5Html.join(' '));
      paragraphsPlain.push(p5Plain.join(' '));
    }

    return {
      caseTitle,
      paragraphsHtml,
      paragraphsPlain,
      abnlTableRows: validAbnl,
    };
  }

  // ---------- Rendering ----------
  function renderPreview() {
    const doc = buildDocument();
    els.previewTitle.textContent = doc.caseTitle;

    if (doc.paragraphsHtml.length === 0) {
      els.previewProse.innerHTML =
        '<p class="empty-placeholder">請於左側填入病人臨床資料，或於上方下拉選單載入「範例病例」，此處將即時以臨床病例報告句法生成英文 Admission Note。</p>';
    } else {
      els.previewProse.innerHTML = doc.paragraphsHtml.map((p) => `<p>${p}</p>`).join('');
    }

    els.previewProse.classList.toggle('annotated', state.showAnnotations);
    els.syntaxLegend.hidden = !state.showAnnotations;

    // Sync manual editor if not currently editing, or keep in sync when entering edit mode
    if (!state.editMode) {
      els.manualEditor.value = doc.paragraphsPlain.join('\n\n');
    }

    // Render Table 1
    if (state.showTable1 && doc.abnlTableRows.length > 0) {
      els.previewTable1Container.hidden = false;
      els.previewTable1Body.innerHTML = doc.abnlTableRows
        .map(
          (row) => `
          <tr>
            <td>${escapeHtml(row.name || '—')}</td>
            <td>${escapeHtml(row.ref || '—')}</td>
            <td class="val-abnl">${escapeHtml(row.value || '—')}</td>
          </tr>`
        )
        .join('');
    } else {
      els.previewTable1Container.hidden = true;
    }

    saveDraft();
  }

  function renderChipList(listKey, containerEl) {
    const items = state[listKey];
    containerEl.innerHTML = '';
    items.forEach((item, idx) => {
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.innerHTML = `<span>${escapeHtml(item)}</span>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = '移除';
      btn.setAttribute('aria-label', `移除 ${item}`);
      btn.textContent = '×';
      btn.addEventListener('click', () => {
        state[listKey].splice(idx, 1);
        renderChipList(listKey, containerEl);
        renderPreview();
      });
      chip.appendChild(btn);
      containerEl.appendChild(chip);
    });
  }

  function renderAbnlLabRows() {
    els.abnlLabRows.innerHTML = '';
    if (state.abnlLabs.length === 0) {
      state.abnlLabs.push({ name: '', value: '', ref: '' });
    }
    state.abnlLabs.forEach((row, idx) => {
      const div = document.createElement('div');
      div.className = 'lab-row';
      div.innerHTML = `
        <input type="text" class="lab-name" placeholder="e.g. White-cell count" value="${escapeHtml(row.name)}" />
        <input type="text" class="lab-val" placeholder="e.g. 16,400 per microliter" value="${escapeHtml(row.value)}" />
        <input type="text" class="lab-ref" placeholder="4500–11,000" value="${escapeHtml(row.ref)}" />
        <button type="button" class="btn-icon-del" title="刪除列" aria-label="刪除列">×</button>
      `;

      div.querySelector('.lab-name').addEventListener('input', (e) => {
        state.abnlLabs[idx].name = e.target.value;
        renderPreview();
      });
      div.querySelector('.lab-val').addEventListener('input', (e) => {
        state.abnlLabs[idx].value = e.target.value;
        renderPreview();
      });
      div.querySelector('.lab-ref').addEventListener('input', (e) => {
        state.abnlLabs[idx].ref = e.target.value;
        renderPreview();
      });
      div.querySelector('.btn-icon-del').addEventListener('click', () => {
        state.abnlLabs.splice(idx, 1);
        renderAbnlLabRows();
        renderPreview();
      });

      els.abnlLabRows.appendChild(div);
    });
  }

  function addItemsToList(listKey, containerEl, rawText) {
    const parts = String(rawText || '')
      .split(/[;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;

    parts.forEach((item) => {
      if (!state[listKey].some((existing) => existing.toLowerCase() === item.toLowerCase())) {
        state[listKey].push(item);
      }
    });
    renderChipList(listKey, containerEl);
    renderPreview();
  }

  // ---------- Form Sync Helpers ----------
  const SIMPLE_FIELDS = [
    'age',
    'sex',
    'presentationType',
    'chiefComplaint',
    'presenterName',
    'caseNumber',
    'onsetTime',
    'baselineHealth',
    'hpiNarrative',
    'negPhraseStyle',
    'psh',
    'allergies',
    'medications',
    'socialHistory',
    'vitalTemp',
    'vitalBp',
    'vitalHr',
    'vitalRr',
    'vitalSpo2',
    'o2Delivery',
    'peFindings',
    'imagingFindings',
    'edResponse',
    'disposition',
  ];

  function syncFormFromState() {
    SIMPLE_FIELDS.forEach((key) => {
      if (els[key]) els[key].value = state[key] ?? '';
    });
    els.toggleTable1.checked = state.showTable1;
    els.toggleAnnotations.checked = state.showAnnotations;
    els.toggleEditMode.checked = state.editMode;

    renderChipList('posFindings', els.posChipList);
    renderChipList('negFindings', els.negChipList);
    renderChipList('pmhList', els.pmhChipList);
    renderChipList('nlLabs', els.nlLabChipList);
    renderChipList('edTxList', els.edTxChipList);
    renderAbnlLabRows();
    renderPreview();
  }

  // ---------- Draft Persistence ----------
  let saveTimer = null;
  function saveDraft() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        if (els.autosaveStatus) {
          els.autosaveStatus.textContent = '已自動儲存草稿';
        }
      } catch (_) {
        // ignore storage quota errors
      }
    }, 250);
  }

  function loadDraft() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      Object.assign(state, parsed);
      state.editMode = false;
      return true;
    } catch (_) {
      return false;
    }
  }

  // ---------- Toast & Clipboard ----------
  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove('show');
    }, 2200);
  }

  async function copyToClipboard(text, successMsg) {
    if (!text.trim()) {
      showToast('目前尚無可複製的內容');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch (_) {
      // Fallback for file:// contexts where navigator.clipboard may be restricted
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(successMsg);
    }
  }

  function buildExportText(asMarkdown = false) {
    const doc = buildDocument();
    const bodyText = state.editMode
      ? els.manualEditor.value.trim()
      : doc.paragraphsPlain.join('\n\n');

    if (!bodyText) return '';

    const lines = [];
    if (asMarkdown) {
      lines.push('*CASE RECORDS*');
      lines.push(`# ${doc.caseTitle}`);
      lines.push('');
      lines.push('## Presentation of Case');
      lines.push('');
      lines.push(bodyText);
      if (state.showTable1 && doc.abnlTableRows.length > 0) {
        lines.push('');
        lines.push('### Table 1. Laboratory Data');
        lines.push('| Variable | Reference Range | On Presentation |');
        lines.push('| --- | --- | --- |');
        doc.abnlTableRows.forEach((r) => {
          lines.push(`| ${r.name || '—'} | ${r.ref || '—'} | **${r.value || '—'}** |`);
        });
      }
    } else {
      lines.push('CASE RECORDS');
      lines.push(doc.caseTitle);
      lines.push('');
      lines.push('Presentation of Case');
      lines.push(bodyText);
      if (state.showTable1 && doc.abnlTableRows.length > 0) {
        lines.push('');
        lines.push('Table 1. Laboratory Data');
        doc.abnlTableRows.forEach((r) => {
          const refPart = r.ref ? ` (Ref: ${r.ref})` : '';
          lines.push(`- ${r.name}: ${r.value}${refPart}`);
        });
      }
    }
    return lines.join('\n');
  }

  // ---------- Event Wiring ----------
  function bindEvents() {
    // Simple inputs
    SIMPLE_FIELDS.forEach((key) => {
      const el = els[key];
      if (!el) return;
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => {
        state[key] = el.value;
        renderPreview();
      });
    });

    // Tag list bindings
    const tagBindings = [
      { input: els.posFindingInput, btn: els.btnAddPos, key: 'posFindings', list: els.posChipList },
      { input: els.negFindingInput, btn: els.btnAddNeg, key: 'negFindings', list: els.negChipList },
      { input: els.pmhInput, btn: els.btnAddPmh, key: 'pmhList', list: els.pmhChipList },
      { input: els.nlLabInput, btn: els.btnAddNlLab, key: 'nlLabs', list: els.nlLabChipList },
      { input: els.edTxInput, btn: els.btnAddEdTx, key: 'edTxList', list: els.edTxChipList },
    ];

    tagBindings.forEach(({ input, btn, key, list }) => {
      const commit = () => {
        if (!input.value.trim()) return;
        addItemsToList(key, list, input.value);
        input.value = '';
        input.focus();
      };
      btn.addEventListener('click', commit);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          commit();
        }
      });
    });

    // Quick-pick chips
    const targetMap = {
      pos: { key: 'posFindings', list: els.posChipList },
      neg: { key: 'negFindings', list: els.negChipList },
      pmh: { key: 'pmhList', list: els.pmhChipList },
      nlLab: { key: 'nlLabs', list: els.nlLabChipList },
      edTx: { key: 'edTxList', list: els.edTxChipList },
    };

    document.querySelectorAll('.qp-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cfg = targetMap[btn.dataset.target];
        if (!cfg) return;
        addItemsToList(cfg.key, cfg.list, btn.dataset.val);
      });
    });

    // Quick-pick abnormal labs
    document.querySelectorAll('.qp-lab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        // Replace single empty row if present
        if (
          state.abnlLabs.length === 1 &&
          !state.abnlLabs[0].name.trim() &&
          !state.abnlLabs[0].value.trim()
        ) {
          state.abnlLabs[0] = {
            name: btn.dataset.name,
            value: btn.dataset.val,
            ref: btn.dataset.ref || '',
          };
        } else {
          state.abnlLabs.push({
            name: btn.dataset.name,
            value: btn.dataset.val,
            ref: btn.dataset.ref || '',
          });
        }
        renderAbnlLabRows();
        renderPreview();
      });
    });

    // Add blank abnormal lab row
    els.btnAddAbnlRow.addEventListener('click', () => {
      state.abnlLabs.push({ name: '', value: '', ref: '' });
      renderAbnlLabRows();
      const inputs = els.abnlLabRows.querySelectorAll('.lab-name');
      if (inputs.length) inputs[inputs.length - 1].focus();
    });

    // Preset loader
    els.presetSelect.addEventListener('change', (e) => {
      const presetKey = e.target.value;
      if (!presetKey || !PRESETS[presetKey]) return;
      const preset = JSON.parse(JSON.stringify(PRESETS[presetKey]));
      Object.assign(state, preset);
      if (state.editMode) {
        state.editMode = false;
        els.toggleEditMode.checked = false;
        els.previewProse.hidden = false;
        els.manualEditor.hidden = true;
      }
      syncFormFromState();
      showToast('已載入範例病例');
      e.target.value = '';
    });

    // Clear all
    els.btnClearAll.addEventListener('click', () => {
      Object.assign(state, {
        age: '',
        sex: 'man',
        presentationType: 'admitted',
        chiefComplaint: '',
        presenterName: '',
        caseNumber: '',
        onsetTime: '',
        baselineHealth: 'usual',
        hpiNarrative: '',
        posFindings: [],
        negFindings: [],
        negPhraseStyle: 'reported_no',
        pmhList: [],
        psh: '',
        allergies: '',
        medications: '',
        socialHistory: '',
        vitalTemp: '',
        vitalBp: '',
        vitalHr: '',
        vitalRr: '',
        vitalSpo2: '',
        o2Delivery: 'ambient air',
        peFindings: '',
        abnlLabs: [{ name: '', value: '', ref: '' }],
        nlLabs: [],
        imagingFindings: '',
        edTxList: [],
        edResponse: '',
        disposition: 'the general medicine service',
        editMode: false,
      });
      els.previewProse.hidden = false;
      els.manualEditor.hidden = true;
      syncFormFromState();
      localStorage.removeItem(STORAGE_KEY);
      showToast('已清除所有欄位');
    });

    // Toggles
    els.toggleTable1.addEventListener('change', () => {
      state.showTable1 = els.toggleTable1.checked;
      renderPreview();
    });

    els.toggleAnnotations.addEventListener('change', () => {
      state.showAnnotations = els.toggleAnnotations.checked;
      renderPreview();
    });

    els.toggleEditMode.addEventListener('change', () => {
      state.editMode = els.toggleEditMode.checked;
      if (state.editMode) {
        const doc = buildDocument();
        els.manualEditor.value = doc.paragraphsPlain.join('\n\n');
        els.previewProse.hidden = true;
        els.manualEditor.hidden = false;
        els.manualEditor.focus();
      } else {
        els.previewProse.hidden = false;
        els.manualEditor.hidden = true;
        renderPreview();
      }
    });

    // Export actions
    els.manualEditor.addEventListener('input', () => {
      const customParagraphs = els.manualEditor.value
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);
      els.previewProse.innerHTML = customParagraphs
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join('');
    });

    els.btnCopyText.addEventListener('click', () => {
      copyToClipboard(buildExportText(false), '已複製純文字 Admission Note');
    });

    els.btnCopyMd.addEventListener('click', () => {
      copyToClipboard(buildExportText(true), '已複製 Markdown 格式');
    });

    els.btnPrint.addEventListener('click', () => {
      window.print();
    });
  }

  // ---------- Initialize ----------
  function init() {
    bindEvents();
    const restored = loadDraft();
    if (!restored) {
      // Load the first realistic preset on very first visit so user immediately sees clinical syntax in action
      Object.assign(state, JSON.parse(JSON.stringify(PRESETS.sepsis)));
    }
    syncFormFromState();
  }

  init();
})();
