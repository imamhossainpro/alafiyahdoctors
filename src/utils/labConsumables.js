// src/utils/labConsumables.js
// ============================================================================
// 🧪 Automatic Sample Collection Consumables Engine (Al-Afiyah Hospital)
// ============================================================================
// Maps any diagnostic test from the 2,029-test official AGMM Soft catalog
// (or custom/OCR test) to its required collection Tubes, Vacuette Needles,
// and Sample Pots/Containers using exact hospital codes & live rates.
//
// Smart clinical consolidation rules (matches real hospital lab billing):
// - Multiple serum tests (TSH + HBsAg + VDRL + Creatinine + Lipid) → 1× Vacuette Red (9995)
// - Multiple EDTA tests (CBC + HbA1c + Blood Group + PBF) → 1× Vacuette Violet (9996)
// - Blood Glucose tests → Vacuette Gray (9993) × sample count (FBS=1, FBS+2HABF=2, OGTT 3-Sample=3)
// - Coagulation tests (PT/INR, APTT, D-Dimer) → 1× Vacuette Blue (9992)
// - ESR tests → 1× Vacuette [ESR] - 01 Units (1072)
// - Blood Gas / Ammonia / Lactate / Karyotyping → 1× Vacuette Green (9994)
// - Vacuette Needles → counted by venipuncture timepoints, NOT per test:
//     1 draw → 815 (NEEDLE FOR VACUETTE - 01 UNITS)
//     2 draws (e.g., FBS + 2HABF) → 825 (NEEDLE FOR VACUETTE - 02 UNITS)
//     3 draws (e.g., OGTT 3-Sample) → 826 (NEEDLE FOR VACUETTE - 03 UNITS)
//     4 draws → 827 (Needle for Vacuette - 04 Units)
// - Urine tests → UP12 (Urine Pot); 2 units if BOTH routine urine & urine C/S
// - Stool tests → SP12 (STOOL POT)
// - Sputum / Semen tests → 9987 (Plastic Container)
// - Imaging / ECG / USG / X-Ray / CT / MRI / Endoscopy / Swabs / Fluids → 0 consumables
// ============================================================================

export const CONSUMABLE_CODES = new Set([
  '9995', '9996', '9993', '9992', '9991', '9994', '9997',
  '815', '825', '826', '827',
  'UP12', 'SP12', '9987',
  'T1', 'T2', 'T3', 'T4', 'T5', 'T6',
  'BLU10', '1072', 'VN1', 'V01', 'BIO60',
  '244', '1234', 'N1', '05', '9986', '219', '220', 'COL14',
]);

const NON_BLOOD_CATEGORIES = new Set([
  'Digital X-Ray',
  'Ultrasonography 4D/3D',
  'CT Scan',
  'MRI',
  'ECG & Cardiac',
  'Cardiac',
  'Endoscopy',
  'Dental',
  'Ophthalmology',
  'Bone Densitometry',
  'General & Consultation',
  'Vaccination Center',
  'Others & Procedures',
  'Nuclear Medicine',
  'Histopathology',
  'Cyto-Pathology',
]);

const NON_BLOOD_PROCEDURE_RE =
  /\b(x-?ray|cxr|usg|ultrasound|ultrasonog|doppler|echo|ecg|ekg|ett|holter|ct\s*scan|ct\s*guided|mri|mrcp|bmd|ncs|ncv|emg|eeg|endoscop|colonoscop|bronchoscop|laryngoscop|fnac|fanc|biopsy|histopath|pap[s]?\s*smear|via|audiometr|spirometr|uroflow|consultation|collection\s*(fee|charge)|outdoor|dressing|nebuliz|catheter|pacemaker|glucose\s*powder|75\s*glouse|bt\/ct|bleeding\s*time|clotting\s*time|clot\s*r|skin\s*scrap|hair\s*pluk|dermatophyte|covid-?19\s*rapid|nasal\s*swab|throat\s*swab|ear.*swab|aural.*swab|eye\s*swab|conjuntival|conjunctival|wound\s*swab|pus.*c\/s|high\s*vaginal|hvs|cervical|urethral|bal\s*for|ascitic\s*fluid|pleural\s*fluid|pericardial\s*fluid|peritoneal\s*fluid|synovial\s*fluid|csf|fluid\s*bursa|fluid\s*for|bone\s*marrow|line\s*tip|catheter\s*tip|et\s*tube|it\s*tube|dta|laryngeal|discharge|aspirat|pipelle|cbg|tissue)\b/i;

const CONSUMABLE_NAME_RE =
  /^(vacuette|grey tube|gray tube|red tube|blue tube|black tube|green tube|levender tube|lavender tube|needle for vacuette|butterfly needle|needle charge|needle$|urine pot|stool pot|plastic container|container$|x-?ray syringe|4"\s*tube)/i;

export function isConsumableItem(item) {
  if (!item) return false;
  if (item.isAutoConsumable) return true;
  const code = String(item.code || '').trim().toUpperCase();
  if (code && CONSUMABLE_CODES.has(code)) return true;
  const name = String(item.name || '').trim();
  if (name && CONSUMABLE_NAME_RE.test(name)) return true;
  return false;
}

const FASTING_TEST_RE =
  /\b(fbs|fasting|ogtt|gtt|lipid\s*profile|usg.*(whole\s*abdomen|upper\s*abdomen|hbs|hepatobiliary|gall\s*bladder)|iron\s*\(?serum|tibc|homocysteine|bile\s*acid)\b/i;

const NON_FASTING_EXCLUDE_RE =
  /\b(2\s*hrs?|after\s*(breakfast|lunch|dinner|meal|75|50|100)|postprandial|random|rbs|non-?fasting|lower\s*abdomen|kub|pregnancy|tvs|thyroid|breast|neck|pelvis|urine|stool|fluid)\b/i;

export function isFastingTest(item) {
  if (!item || isConsumableItem(item)) return false;
  if (item.fasting) return true;
  const name = String(item.name || '').trim();
  if (!name) return false;
  if (/\b(ogtt|fbs|fasting)\b/i.test(name)) return true;
  return FASTING_TEST_RE.test(name) && !NON_FASTING_EXCLUDE_RE.test(name);
}

/**
 * Classifies a single diagnostic test into its required sample collection consumables.
 * Returns an object describing needed tubes, pots, and blood draw slot(s).
 */
export function classifyTestConsumables(test) {
  const res = {
    red: false,
    violet: false,
    grayUnits: 0,
    blue: false,
    esr: false,
    green: false,
    urineRoutine: false,
    urineCulture: false,
    stoolPot: false,
    plasticContainer: false,
    bloodDraws: 0, // minimum distinct venipunctures needed for this single test
    drawSlots: [], // 'fasting' | 'postprandial' | 'random' | 'standard'
  };

  if (!test || isConsumableItem(test)) return res;

  const name = String(test.name || '').trim();
  const code = String(test.code || '').trim().toUpperCase();
  const category = String(test.category || '').trim();
  if (!name) return res;

  // 1. Explicit Urine tests (checked before imaging/blood because Biochemistry contains Urine tests)
  if (/\b(urine|urinary|urin\b|microalbumin|bence\s*jones|cus\b|dope\s*test)\b/i.test(name) || code === 'CH87') {
    if (/\b(c\/s|c\\s|culture)\b/i.test(name)) {
      res.urineCulture = true;
    } else {
      res.urineRoutine = true;
    }
    // Creatinine clearance requires both urine & serum blood sample
    if (/creatinine\s*clearance/i.test(name)) {
      res.red = true;
      res.bloodDraws = Math.max(res.bloodDraws, 1);
      res.drawSlots.push('standard');
    }
    return res;
  }

  // 2. Explicit Stool tests
  if (/\b(stool|faeces|feces|occult\s*blood|obt\b|calprotectin|rotavirus)\b/i.test(name) && !/\b(serum|blood)\b/i.test(name)) {
    res.stoolPot = true;
    return res;
  }

  // 3. Sputum / Semen tests
  if (/\b(sputum|semen|seminal|cough\s*for\s*c\/s)\b/i.test(name)) {
    res.plasticContainer = true;
    return res;
  }

  // 4. Non-blood imaging, procedures, swabs, fluids, biopsies → 0 consumables
  if (NON_BLOOD_PROCEDURE_RE.test(name)) {
    return res;
  }

  // 5. Blood Culture (bottle is part of the culture kit; requires 1 needle draw)
  if (/\bblood\s*(for\s*c\/s|for\s*c\\s|culture)\b/i.test(name)) {
    res.bloodDraws = 1;
    res.drawSlots.push('standard');
    return res;
  }

  // 6. Glucose / Sugar tests → Vacuette Gray (Fluoride-Oxalate) + timed blood draws
  if (
    code === '0GT' ||
    code === 'BIO134' ||
    /\b(ogtt|oral\s*glucose\s*tolerance|gtt)\b/i.test(name)
  ) {
    let samples = 3;
    if (/4\s*sample/i.test(name)) samples = 4;
    else if (/2\s*sample/i.test(name) || code === 'BIO133') samples = 2;
    else if (/3\s*sample/i.test(name) || code === '0GT') samples = 3;
    res.grayUnits = samples;
    res.bloodDraws = samples;
    return res;
  }

  if (
    code === 'BIO551' ||
    /\b(fbs\s*(&|and|\+)\s*2\s*h|fbs.*2habf|fbs.*75\s*gm)\b/i.test(name)
  ) {
    res.grayUnits = 2;
    res.bloodDraws = 2;
    return res;
  }

  if (/\b(fbs|fasting\s*blood\s*(sugar|glucose)|fasting\s*glucose)\b/i.test(name) || code === '03') {
    res.grayUnits = 1;
    res.bloodDraws = 1;
    res.drawSlots.push('fasting');
    return res;
  }

  if (
    /\b(2habf|2\s*hrs?\s*(abf|after|before|p\.?p)|1\.?5?\s*hrs?\s*(abf|after)|½\s*hr\s*after|postprandial|abf\s*75\s*gm|after\s*(breakfast|lunch|dinner|meal|ifter|75\s*gm|50\s*gm|100\s*gm))\b/i.test(
      name
    )
  ) {
    res.grayUnits = 1;
    res.bloodDraws = 1;
    res.drawSlots.push('postprandial');
    return res;
  }

  if (/\b(rbs|random\s*blood\s*(sugar|glucose)|blood\s*glucose|blood\s*sugar)\b/i.test(name)) {
    res.grayUnits = 1;
    res.bloodDraws = 1;
    res.drawSlots.push('random');
    return res;
  }

  // 7. Coagulation tests → Vacuette Blue (Sodium Citrate)
  if (
    /\b(prothrombin|pt\b|inr\b|aptt|a\.p\.t\.t|d-?dimer|fibrinogen|fdp\b|factor\s*(v|vii|viii|ix|x|xi|xii)|lupus\s*anticoagulant|protein\s*[cs]\b|anti\s*thrombin)\b/i.test(
      name
    )
  ) {
    res.blue = true;
    res.bloodDraws = 1;
    res.drawSlots.push('standard');
    return res;
  }

  // 8. ESR (standalone or combined with CBC/TC DC)
  const hasEsr = /\besr\b/i.test(name);
  const hasEdta =
    /\b(cbc|complete\s*blood\s*count|hb\s*%|haemoglobin|hemoglobin|hba1c|hb\s*a1c|blood\s*group|rh\s*factor|pbf|peripheral\s*blood\s*film|blood\s*r\/e|reticulocyte|platelet|pcv|hct|mcv|mch|mchc|wbc|rbc|tc\b|dc\b|neutrophil|malaria|mp\b|mpc|filaria|cross\s*match|coomb|electrophoresis|g6pd|cd4|cd8|hla-?b27|bcr-?abl|le\s*cell|ld\s*bodies|it\s*ratio|tacrolimus|cyclosporine)\b/i.test(
      name
    );

  if (hasEsr || hasEdta) {
    if (hasEsr) res.esr = true;
    if (hasEdta) res.violet = true;
    res.bloodDraws = 1;
    res.drawSlots.push('standard');
    return res;
  }

  // 9. Heparin / Green Tube (Ammonia, Lactate, ABG, Karyotyping)
  if (/\b(ammonia|lactate|abg|arterial\s*blood\s*gas|blood\s*gas|karyotyp|chromosome)\b/i.test(name)) {
    res.green = true;
    res.bloodDraws = 1;
    res.drawSlots.push('standard');
    return res;
  }

  // 10. Non-blood categories (after explicit lab keyword checks above)
  if (NON_BLOOD_CATEGORIES.has(category)) {
    return res;
  }

  // 11. Haematology fallback → Vacuette Violet (EDTA)
  if (category === 'Haematology') {
    res.violet = true;
    res.bloodDraws = 1;
    res.drawSlots.push('standard');
    return res;
  }

  // 12. Biochemistry / Serology / Immunology & Hormone / PCR Blood / Serum keywords → Vacuette Red
  const isBloodViralPcr = /\b(hbv\s*dna|hcv\s*rna|hcv\s*genotyp|cmv\s*dna|hiv\s*rna|ebv\s*dna)\b/i.test(name);
  const isKnownSerumName =
    /\b(serum|bilirubin|sgpt|sgot|alt\b|ast\b|alp\b|albumin|globulin|protein|creatinine|urea|bun\b|uric\s*acid|electrolyte|sodium|potassium|chloride|calcium|magnesium|phosphate|iron|tibc|ferritin|folate|vitamin|lipid|cholesterol|triglyceride|hdl|ldl|amylase|lipase|ldh|cpk|ck-?mb|troponin|bnp|tsh|ft3|ft4|t3\b|t4\b|fsh|lh\b|prolactin|estradiol|progesterone|testosterone|cortisol|acth|amh|hcg|beta|insulin|c-?peptide|pth|hbsag|anti-?h|hcv|hiv|vdrl|tpha|widal|crp|aso|ra\b|rf\b|ana\b|anf\b|dsdna|ccp|ige|igg|igm|psa|cea|afp|ca-?125|ca-?19|ca-?15|dengue|ns1|chikungunya|typhoid|brucella|kala\s*azar|toxoplasma|rubella|cmv|herpes|torch|c3\b|c4\b|aldolase|acpa|egfr|gfr|hbs|hepatitis)\b/i.test(
      name
    );

  if (
    category === 'Biochemistry' ||
    category === 'Serology' ||
    category === 'Immunology & Hormone' ||
    isBloodViralPcr ||
    isKnownSerumName
  ) {
    res.red = true;
    res.bloodDraws = 1;
    res.drawSlots.push('standard');
    return res;
  }

  return res;
}

/**
 * Helper to look up a consumable item from the live server-loaded rateChart by code.
 */
function lookupRateItem(rateChart, code, fallbackName, fallbackRate = 25) {
  const codeUpper = String(code || '').trim().toUpperCase();
  const match = (rateChart || []).find(
    (r) => String(r.code || '').trim().toUpperCase() === codeUpper
  );
  return {
    rateId: match?.id || '',
    code: match?.code || code,
    name: match?.name || fallbackName,
    rate: match && Number(match.rate) > 0 ? Number(match.rate) : fallbackRate,
  };
}

/**
 * Computes the consolidated list of auto-added sample collection consumables
 * for a given array of quotation items + live rateChart.
 *
 * @param {Array} nonConsumableTests - test rows in the current quotation
 * @param {Array} rateChart - live 2,029-test official rateChart from server
 * @param {Set<string>} dismissedKeys - consumable keys explicitly removed by user for this quote
 * @returns {Array} consumable quotation rows ready to append to quoteItems
 */
export function computeRequiredConsumables(nonConsumableTests = [], rateChart = [], dismissedKeys = new Set()) {
  if (!Array.isArray(nonConsumableTests) || nonConsumableTests.length === 0) return [];

  // Enrich each test with its category from rateChart if missing
  const rateById = new Map((rateChart || []).map((r) => [r.id, r]));
  const rateByCode = new Map(
    (rateChart || [])
      .filter((r) => r.code)
      .map((r) => [String(r.code).trim().toUpperCase(), r])
  );

  let needRed = false;
  let needViolet = false;
  let grayUnits = 0;
  let needBlue = false;
  let needEsr = false;
  let needGreen = false;
  let needUrineRoutine = false;
  let needUrineCulture = false;
  let needStoolPot = false;
  let needPlasticContainer = false;

  let maxDirectDraws = 0;
  const distinctSlots = new Set();
  let hasFastingSlot = false;
  let hasPostprandialSlot = false;
  let hasAnyBlood = false;

  for (const t of nonConsumableTests) {
    if (isConsumableItem(t)) continue;
    const chartRef =
      (t.rateId ? rateById.get(t.rateId) : null) ||
      (t.code ? rateByCode.get(String(t.code).trim().toUpperCase()) : null);
    const enriched = {
      ...t,
      category: t.category || chartRef?.category || '',
      code: t.code || chartRef?.code || '',
    };

    const c = classifyTestConsumables(enriched);
    if (c.red) { needRed = true; hasAnyBlood = true; }
    if (c.violet) { needViolet = true; hasAnyBlood = true; }
    if (c.grayUnits > 0) { grayUnits += c.grayUnits; hasAnyBlood = true; }
    if (c.blue) { needBlue = true; hasAnyBlood = true; }
    if (c.esr) { needEsr = true; hasAnyBlood = true; }
    if (c.green) { needGreen = true; hasAnyBlood = true; }
    if (c.urineRoutine) needUrineRoutine = true;
    if (c.urineCulture) needUrineCulture = true;
    if (c.stoolPot) needStoolPot = true;
    if (c.plasticContainer) needPlasticContainer = true;

    if (c.bloodDraws > 0) {
      hasAnyBlood = true;
      if (c.bloodDraws > maxDirectDraws) maxDirectDraws = c.bloodDraws;
    }
    for (const s of c.drawSlots) {
      distinctSlots.add(s);
      if (s === 'fasting') hasFastingSlot = true;
      if (s === 'postprandial') hasPostprandialSlot = true;
    }
  }

  // Total venipuncture needle units:
  // - Single visit blood tests share 1 prick (standard + fasting happen together)
  // - Adding postprandial (2HABF) alongside fasting (FBS) requires 2 pricks
  // - Multi-sample OGTT (3 samples) already covers the fasting draw + 2 more draws = 3 pricks
  let needleUnits = 0;
  if (hasAnyBlood) {
    const slotDraws = hasFastingSlot && hasPostprandialSlot ? 2 : 1;
    needleUnits = Math.max(1, maxDirectDraws, slotDraws);
  }

  const out = [];
  const pushConsumable = (key, spec) => {
    if (dismissedKeys && dismissedKeys.has(key)) return;
    out.push({
      uid: `auto_cons_${key}`,
      rateId: spec.rateId || '',
      code: spec.code,
      name: spec.name,
      writtenText: '',
      rate: spec.rate,
      discountPercent: 0,
      govtFixed: true, // Lab consumables (tubes/needles/pots) are fixed price (0% discount) by default
      fasting: false,
      confidence: 'high',
      unmatched: false,
      isAutoConsumable: true,
      consumableKey: key,
    });
  };

  // Order matches official Al-Afiyah AGMM Soft invoice: Tubes -> Needle -> Pots
  if (needRed) {
    const item = lookupRateItem(rateChart, '9995', 'Vacuette Red', 25);
    pushConsumable('vacuette_red', item);
  }

  if (needViolet) {
    const item = lookupRateItem(rateChart, '9996', 'Vacuette Violet', 25);
    pushConsumable('vacuette_violet', item);
  }

  if (grayUnits > 0) {
    const unit = lookupRateItem(rateChart, '9993', 'Vacuette Gray', 25);
    pushConsumable('vacuette_gray', {
      ...unit,
      name: grayUnits > 1 ? `Grey Tube (${String(grayUnits).padStart(2, '0')} Units)` : unit.name,
      rate: unit.rate * grayUnits,
    });
  }

  if (needBlue) {
    const item = lookupRateItem(rateChart, '9992', 'Vacuette Blue', 25);
    pushConsumable('vacuette_blue', item);
  }

  if (needEsr) {
    const item = lookupRateItem(rateChart, '1072', 'Vacuette [ESR] - 01 Units', 35);
    pushConsumable('vacuette_esr', item);
  }

  if (needGreen) {
    const item = lookupRateItem(rateChart, '9994', 'Vacuette Green', 25);
    pushConsumable('vacuette_green', item);
  }

  if (needleUnits > 0) {
    if (needleUnits === 1) {
      const item = lookupRateItem(rateChart, '815', 'NEEDLE FOR VACUETTE - 01 UNITS', 25);
      pushConsumable('vacuette_needle', item);
    } else if (needleUnits === 2) {
      const item = lookupRateItem(rateChart, '825', 'NEEDLE FOR VACUETTE - 02 UNITS', 50);
      pushConsumable('vacuette_needle', item);
    } else if (needleUnits === 3) {
      const item = lookupRateItem(rateChart, '826', 'NEEDLE FOR VACUETTE - 03 UNITS', 75);
      pushConsumable('vacuette_needle', item);
    } else {
      const base4 = lookupRateItem(rateChart, '827', 'Needle for Vacuette - 04 Units', 100);
      const unitNeedle = lookupRateItem(rateChart, '815', 'NEEDLE FOR VACUETTE - 01 UNITS', 25);
      pushConsumable('vacuette_needle', {
        ...base4,
        name:
          needleUnits === 4
            ? base4.name
            : `NEEDLE FOR VACUETTE - ${String(needleUnits).padStart(2, '0')} UNITS`,
        rate: needleUnits === 4 ? base4.rate : unitNeedle.rate * needleUnits,
      });
    }
  }

  if (needUrineRoutine || needUrineCulture) {
    const unit = lookupRateItem(rateChart, 'UP12', 'Urine Pot', 25);
    const qty = needUrineRoutine && needUrineCulture ? 2 : 1;
    pushConsumable('urine_pot', {
      ...unit,
      name: qty > 1 ? `Urine Pot (${String(qty).padStart(2, '0')} Units)` : unit.name,
      rate: unit.rate * qty,
    });
  }

  if (needStoolPot) {
    const item = lookupRateItem(rateChart, 'SP12', 'STOOL POT', 25);
    pushConsumable('stool_pot', item);
  }

  if (needPlasticContainer) {
    const item = lookupRateItem(rateChart, '9987', 'Plastic Container', 30);
    pushConsumable('plastic_container', item);
  }

  return out;
}

/**
 * Reconciles quoteItems so non-consumable tests stay in order at the top
 * and auto-computed consumables stay cleanly synchronized at the bottom
 * (preserving any manual user edits to a consumable's rate/discount).
 */
export function syncAutoConsumables(items = [], rateChart = [], enabled = true, dismissedKeys = new Set()) {
  const manualRows = (items || []).filter((it) => !it.isAutoConsumable);
  if (!enabled || manualRows.length === 0) {
    return manualRows;
  }

  // Also avoid auto-adding a consumable if the user already manually added the same code
  const manualCodes = new Set(
    manualRows
      .filter((r) => isConsumableItem(r))
      .map((r) => String(r.code || '').trim().toUpperCase())
  );

  const existingAutoByKey = new Map(
    (items || [])
      .filter((it) => it.isAutoConsumable && it.consumableKey)
      .map((it) => [it.consumableKey, it])
  );

  const nextAuto = computeRequiredConsumables(manualRows, rateChart, dismissedKeys)
    .filter((c) => !manualCodes.has(String(c.code || '').trim().toUpperCase()))
    .map((c) => {
      const prev = existingAutoByKey.get(c.consumableKey);
      // Preserve manual user edits if code & name haven't changed (e.g. needle unit count didn't change)
      if (prev && prev.code === c.code && prev.name === c.name && prev.userEdited) {
        return prev;
      }
      return c;
    });

  return [...manualRows, ...nextAuto];
}
