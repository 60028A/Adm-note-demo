/* ==========================================================================
   Case Records — Admission Note Generator (v3 Engine & UI Controller)
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'admission_note_v3_draft';

  // ---------- Clean Empty Initial State ----------
  function createEmptyState() {
    return {
      age: '',
      sex: 'man',
      presentationType: 'admitted',
      chiefSymptom: '',
      chiefDuration: '',

      baselineHealth: 'usual',
      onsetTime: '',
      hpiNarrative: '',
      posFindings: [],
      negFindings: [],
      negPhraseStyle: 'reported_no',

      pmhList: [],
      pshProcedure: '',
      pshTime: '',
      medications: '',
      allergies: '',

      smokeInput: '',
      smokeNo: false,
      alcoholInput: '',
      alcoholNo: false,
      betelInput: '',
      betelNo: false,

      vitalTemp: '',
      vitalBp: '',
      vitalHr: '',
      vitalRr: '',
      vitalSpo2: '',
      o2Delivery: '',
      peFindings: '',

      abnlLabs: [{ name: '', value: '' }],
      nlLabs: [],
      imagingFindings: '',

      edTxList: [],
      edResponse: '',
      disposition: '',

      showTable1: true,
      showAnnotations: false,
      editMode: false,
    };
  }

  const state = createEmptyState();

  // ---------- DOM References ----------
  const $ = (id) => document.getElementById(id);

  const els = {
    age: $('age'),
    sex: $('sex'),
    presentationType: $('presentationType'),
    chiefSymptom: $('chiefSymptom'),
    chiefDuration: $('chiefDuration'),

    baselineHealth: $('baselineHealth'),
    onsetTime: $('onsetTime'),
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
    pshProcedure: $('pshProcedure'),
    pshTime: $('pshTime'),
    medications: $('medications'),
    allergies: $('allergies'),

    smokeInput: $('smokeInput'),
    smokeNo: $('smokeNo'),
    alcoholInput: $('alcoholInput'),
    alcoholNo: $('alcoholNo'),
    betelInput: $('betelInput'),
    betelNo: $('betelNo'),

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
    if (/^[A-Z]{2,}/.test(s) || /^[A-Z]-/.test(s) || /^N-terminal/.test(s)) return s;
    return s.charAt(0).toLowerCase() + s.slice(1);
  }

  function capFirst(str) {
    const s = String(str || '').trim();
    if (!s) return '';
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function titleCasePhrase(str) {
    const smallWords = new Set([
      'a', 'an', 'the', 'and', 'but', 'or', 'for', 'nor',
      'on', 'at', 'to', 'from', 'by', 'of', 'in', 'with', 'without', 'after',
    ]);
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

  function joinList(items, conj = 'and') {
    const cleaned = items.map(cleanItem).filter(Boolean);
    if (cleaned.length === 0) return '';
    if (cleaned.length === 1) return cleaned[0];
    if (cleaned.length === 2) return `${cleaned[0]} ${conj} ${cleaned[1]}`;
    return `${cleaned.slice(0, -1).join(', ')}, ${conj} ${cleaned[cleaned.length - 1]}`;
  }

  function syn(type, htmlText) {
    return `<span data-syn="${type}">${htmlText}</span>`;
  }

  function formatLabProseItem(row, isFirst) {
    const name = cleanItem(row.name);
    const val = cleanItem(row.value);
    if (!name && !val) return '';
    if (!val) return lowerFirstIfSafe(name);
    if (!name) return val;

    const lowerName = lowerFirstIfSafe(name);
    const needsLevel =
      !/(count|ratio|index|rate|level|pressure|saturation|percentage|pH|hematocrit)$/i.test(
        lowerName
      );
    const subject = needsLevel ? `the ${lowerName} level` : `the ${lowerName}`;
    return isFirst ? `${subject} was ${val}` : `${subject} ${val}`;
  }

  function isClause(text) {
    return /\b(was|were|had|underwent|received|started|initiated|performed|obtained|consulted|placed|intubated|scheduled)\b/i.test(
      text
    );
  }

  function formatDurationPhrase(rawDur) {
    const d = cleanItem(rawDur);
    if (!d) return '';
    if (/^(for|of|over|since|during|lasting)\b/i.test(d)) {
      return lowerFirstIfSafe(d);
    }
    return `for ${lowerFirstIfSafe(d)}`;
  }

  function formatDispositionSentence(rawDisp) {
    const d = cleanItem(rawDisp);
    if (!d) return '';
    if (/^(the patient|he|she)\b/i.test(d)) {
      return ensurePeriod(capFirst(d));
    }
    if (/^(was|admitted|transferred|discharged)\b/i.test(d)) {
      const body = /^was\b/i.test(d) ? lowerFirstIfSafe(d) : `was ${lowerFirstIfSafe(d)}`;
      return ensurePeriod(`The patient ${body}`);
    }
    return ensurePeriod(`The patient was admitted to ${lowerFirstIfSafe(d)}`);
  }

  // Format Social History (Smoke, Alcohol, Betel nuts with No checkboxes)
  function buildSocialSentences(pronouns) {
    const posSentences = [];
    const negActions = [];

    if (state.smokeNo) {
      negActions.push('smoke');
    } else if (cleanItem(state.smokeInput)) {
      const t = cleanItem(state.smokeInput);
      if (/^(he|she|the patient)\b/i.test(t)) {
        posSentences.push(ensurePeriod(capFirst(t)));
      } else if (/^(smoked|used|quit|has|had)\b/i.test(t)) {
        posSentences.push(ensurePeriod(`${pronouns.subj} ${lowerFirstIfSafe(t)}`));
      } else if (/^(a |an |former |current |lifelong )/i.test(t)) {
        const withArt = /^(a|an)\b/i.test(t) ? lowerFirstIfSafe(t) : `a ${lowerFirstIfSafe(t)}`;
        posSentences.push(ensurePeriod(`${pronouns.subj} was ${withArt}`));
      } else {
        posSentences.push(ensurePeriod(`Smoking history included ${lowerFirstIfSafe(t)}`));
      }
    }

    if (state.alcoholNo) {
      negActions.push('drink alcohol');
    } else if (cleanItem(state.alcoholInput)) {
      const t = cleanItem(state.alcoholInput);
      if (/^(he|she|the patient)\b/i.test(t)) {
        posSentences.push(ensurePeriod(capFirst(t)));
      } else if (/^(drank|consumed|used|had|has)\b/i.test(t)) {
        posSentences.push(ensurePeriod(`${pronouns.subj} ${lowerFirstIfSafe(t)}`));
      } else {
        posSentences.push(ensurePeriod(`Alcohol use included ${lowerFirstIfSafe(t)}`));
      }
    }

    if (state.betelNo) {
      negActions.push('chew betel nuts');
    } else if (cleanItem(state.betelInput)) {
      const t = cleanItem(state.betelInput);
      if (/^(he|she|the patient)\b/i.test(t)) {
        posSentences.push(ensurePeriod(capFirst(t)));
      } else if (/^(chewed|used|had|has)\b/i.test(t)) {
        posSentences.push(ensurePeriod(`${pronouns.subj} ${lowerFirstIfSafe(t)}`));
      } else {
        posSentences.push(ensurePeriod(`Betel-nut use included ${lowerFirstIfSafe(t)}`));
      }
    }

    if (negActions.length > 0) {
      posSentences.push(`${pronouns.subj} did not ${joinList(negActions, 'or')}.`);
    }

    return posSentences;
  }

  // ---------- Core Case Records Prose Builder ----------
  function buildDocument() {
    const pronouns = getPronouns(state.sex);
    const hasSocial =
      state.smokeNo ||
      state.alcoholNo ||
      state.betelNo ||
      state.smokeInput.trim() ||
      state.alcoholInput.trim() ||
      state.betelInput.trim();

    const hasCoreInput =
      state.age ||
      state.chiefSymptom.trim() ||
      state.chiefDuration.trim() ||
      state.hpiNarrative.trim() ||
      state.posFindings.length > 0 ||
      state.negFindings.length > 0 ||
      state.pmhList.length > 0 ||
      state.pshProcedure.trim() ||
      state.medications.trim() ||
      hasSocial ||
      state.abnlLabs.some((r) => r.name.trim() || r.value.trim()) ||
      state.nlLabs.length > 0 ||
      state.edTxList.length > 0 ||
      state.edResponse.trim() ||
      state.disposition.trim();

    // Case Title
    let caseTitle = 'Admission Note — Case Presentation';
    if (state.age && state.chiefSymptom.trim()) {
      const art = ageArticle(state.age);
      const sexTitle = capFirst(state.sex);
      caseTitle = `${art} ${state.age}-Year-Old ${sexTitle} with ${titleCasePhrase(cleanItem(state.chiefSymptom))}`;
    } else if (state.chiefSymptom.trim()) {
      caseTitle = `A Patient with ${titleCasePhrase(cleanItem(state.chiefSymptom))}`;
    }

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

    const verbMap = {
      admitted: 'was admitted to this hospital because of',
      ed: 'presented to the emergency department of this hospital because of',
      evaluated: 'was evaluated at this hospital because of',
    };
    const openVerb = verbMap[state.presentationType] || verbMap.admitted;
    const symptom = cleanItem(state.chiefSymptom) || '[chief complaint]';
    const durPhrase = formatDurationPhrase(state.chiefDuration);
    const ccCombined = durPhrase
      ? `${lowerFirstIfSafe(symptom)} ${durPhrase}`
      : lowerFirstIfSafe(symptom);

    const subjectPhrase = state.age
      ? `${ageArticle(state.age)} ${state.age}-year-old ${state.sex}`
      : `A ${state.sex}`;

    const openPlain = `${subjectPhrase} ${openVerb} ${ccCombined}.`;
    const openHtml = syn('open', escapeHtml(openPlain));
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

    const pshProc = cleanItem(state.pshProcedure);
    const pshTime = cleanItem(state.pshTime);
    if (pshProc && pshProc.toLowerCase() !== 'none') {
      const timePart = pshTime ? ` ${lowerFirstIfSafe(pshTime)}` : '';
      const s = `Surgical history included ${lowerFirstIfSafe(pshProc)}${timePart}.`;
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

    const socialSentences = buildSocialSentences(pronouns);
    socialSentences.forEach((s) => {
      p2Plain.push(s);
      p2Html.push(escapeHtml(s));
    });

    if (p2Plain.length > 0) {
      paragraphsHtml.push(p2Html.join(' '));
      paragraphsPlain.push(p2Plain.join(' '));
    }

    // ===== PARAGRAPH 3: Physical Examination & Vital Signs =====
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
        const verb =
          nounItems.length === 1 && !/\band\b|s$/i.test(nounItems[0])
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

    if (state.disposition.trim()) {
      const dispSentence = formatDispositionSentence(state.disposition);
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
        '<p class="empty-placeholder">請於左側填入病人臨床資料，此處將即時以臨床病例報告句法生成英文 Admission Note。</p>';
    } else {
      els.previewProse.innerHTML = doc.paragraphsHtml.map((p) => `<p>${p}</p>`).join('');
    }

    els.previewProse.classList.toggle('annotated', state.showAnnotations);
    els.syntaxLegend.hidden = !state.showAnnotations;

    if (!state.editMode) {
      els.manualEditor.value = doc.paragraphsPlain.join('\n\n');
    }

    if (state.showTable1 && doc.abnlTableRows.length > 0) {
      els.previewTable1Container.hidden = false;
      els.previewTable1Body.innerHTML = doc.abnlTableRows
        .map(
          (row) => `
          <tr>
            <td>${escapeHtml(row.name || '—')}</td>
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
      state.abnlLabs.push({ name: '', value: '' });
    }
    state.abnlLabs.forEach((row, idx) => {
      const div = document.createElement('div');
      div.className = 'lab-row';
      div.innerHTML = `
        <input type="text" class="lab-name" placeholder="White-cell count" value="${escapeHtml(row.name)}" />
        <input type="text" class="lab-val" placeholder="16,400 per microliter" value="${escapeHtml(row.value)}" />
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

  // ---------- Form Sync ----------
  const SIMPLE_FIELDS = [
    'age',
    'sex',
    'presentationType',
    'chiefSymptom',
    'chiefDuration',
    'baselineHealth',
    'onsetTime',
    'hpiNarrative',
    'negPhraseStyle',
    'pshProcedure',
    'pshTime',
    'medications',
    'allergies',
    'smokeInput',
    'alcoholInput',
    'betelInput',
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

  function syncSocialDisabledState() {
    els.smokeInput.disabled = state.smokeNo;
    els.alcoholInput.disabled = state.alcoholNo;
    els.betelInput.disabled = state.betelNo;
  }

  function syncFormFromState() {
    SIMPLE_FIELDS.forEach((key) => {
      if (els[key]) els[key].value = state[key] ?? '';
    });

    els.smokeNo.checked = Boolean(state.smokeNo);
    els.alcoholNo.checked = Boolean(state.alcoholNo);
    els.betelNo.checked = Boolean(state.betelNo);
    syncSocialDisabledState();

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

  // ---------- Toast, Validation & Clipboard ----------
  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove('show');
    }, 2400);
  }

  function validateRequiredBeforeExport() {
    if (!state.edResponse.trim()) {
      els.edResponse.classList.add('field-missing');
      els.edResponse.focus();
      showToast('請填寫必填欄位：急診後續反應與補充說明');
      return false;
    }
    els.edResponse.classList.remove('field-missing');
    return true;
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
        lines.push('| Variable | On Presentation |');
        lines.push('| --- | --- |');
        doc.abnlTableRows.forEach((r) => {
          lines.push(`| ${r.name || '—'} | **${r.value || '—'}** |`);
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
          lines.push(`- ${r.name}: ${r.value}`);
        });
      }
    }
    return lines.join('\n');
  }

  // ---------- Event Wiring ----------
  function bindEvents() {
    SIMPLE_FIELDS.forEach((key) => {
      const el = els[key];
      if (!el) return;
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => {
        state[key] = el.value;
        if (key === 'edResponse' && el.value.trim()) {
          els.edResponse.classList.remove('field-missing');
        }
        renderPreview();
      });
    });

    // Social History "No" checkboxes
    [
      { chk: els.smokeNo, key: 'smokeNo' },
      { chk: els.alcoholNo, key: 'alcoholNo' },
      { chk: els.betelNo, key: 'betelNo' },
    ].forEach(({ chk, key }) => {
      chk.addEventListener('change', () => {
        state[key] = chk.checked;
        syncSocialDisabledState();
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

    // Add blank abnormal lab row
    els.btnAddAbnlRow.addEventListener('click', () => {
      state.abnlLabs.push({ name: '', value: '' });
      renderAbnlLabRows();
      const inputs = els.abnlLabRows.querySelectorAll('.lab-name');
      if (inputs.length) inputs[inputs.length - 1].focus();
    });

    // Clear all
    els.btnClearAll.addEventListener('click', () => {
      Object.assign(state, createEmptyState());
      els.previewProse.hidden = false;
      els.manualEditor.hidden = true;
      els.edResponse.classList.remove('field-missing');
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

    els.manualEditor.addEventListener('input', () => {
      const customParagraphs = els.manualEditor.value
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);
      els.previewProse.innerHTML = customParagraphs
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join('');
    });

    // Export actions (validate required edResponse)
    els.btnCopyText.addEventListener('click', () => {
      if (!validateRequiredBeforeExport()) return;
      copyToClipboard(buildExportText(false), '已複製純文字 Admission Note');
    });

    els.btnCopyMd.addEventListener('click', () => {
      if (!validateRequiredBeforeExport()) return;
      copyToClipboard(buildExportText(true), '已複製 Markdown 格式');
    });

    els.btnPrint.addEventListener('click', () => {
      if (!validateRequiredBeforeExport()) return;
      window.print();
    });
  }

  // ---------- Initialize ----------
  function init() {
    bindEvents();
    loadDraft();
    syncFormFromState();
  }

  init();
})();
