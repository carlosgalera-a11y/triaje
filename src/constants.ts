/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum TriageLevel {
  LEVEL_1 = 1, // Resuscitation (Red)
  LEVEL_2 = 2, // Emergency (Orange)
  LEVEL_3 = 3, // Urgent (Yellow)
  LEVEL_4 = 4, // Less Urgent (Green)
  LEVEL_5 = 5, // Non-Urgent (Blue)
}

export interface TriageInfo {
  level: TriageLevel;
  name: string;
  color: string;
  bgColor: string;
  borderColor: string;
  waitTime: string;
  tag: string;
  description: string;
  action: string;
}

export const TRIAGE_LEVELS: Record<TriageLevel, TriageInfo> = {
  [TriageLevel.LEVEL_1]: {
    level: TriageLevel.LEVEL_1,
    name: "Nivel 1: Resucitación",
    color: "text-red-600",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    waitTime: "Inmediato",
    tag: "I",
    description: "Situación de riesgo vital inmediato.",
    action: "¡LLAME AL 112 INMEDIATAMENTE!",
  },
  [TriageLevel.LEVEL_2]: {
    level: TriageLevel.LEVEL_2,
    name: "Nivel 2: Emergencia",
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
    waitTime: "10 minutos",
    tag: "II",
    description: "Situación de riesgo potencial o dolor extremo.",
    action: "Acuda a urgencias hospitalarias de inmediato.",
  },
  [TriageLevel.LEVEL_3]: {
    level: TriageLevel.LEVEL_3,
    name: "Nivel 3: Urgente",
    color: "text-yellow-600",
    bgColor: "bg-yellow-50",
    borderColor: "border-yellow-200",
    waitTime: "60 minutos",
    tag: "III",
    description: "Situación que requiere múltiples exploraciones diagnósticas.",
    action: "Acuda a un servicio de urgencias.",
  },
  [TriageLevel.LEVEL_4]: {
    level: TriageLevel.LEVEL_4,
    name: "Nivel 4: Menos Urgente",
    color: "text-blue-700",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    waitTime: "120 minutos",
    tag: "IV",
    description: "Situación de menor complejidad o riesgo.",
    action: "Puede acudir a su centro de salud o SUAP.",
  },
  [TriageLevel.LEVEL_5]: {
    level: TriageLevel.LEVEL_5,
    name: "Nivel 5: No Urgente",
    color: "text-emerald-700",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
    waitTime: "240 minutos",
    tag: "V",
    description: "Problemas clínicos no urgentes o administrativos.",
    action: "Pida cita con su médico de cabecera.",
  },
};

export const CATS = [
  { id: "dolor_toracico", es: "Dolor torácico", en: "Chest pain", fr: "Douleur thoracique", ar: "ألم في الصدر" },
  { id: "disnea", es: "Dificultad respiratoria", en: "Breathing difficulty", fr: "Difficulté respiratoire", ar: "صعوبة في التنفس" },
  { id: "dolor_abdominal", es: "Dolor abdominal", en: "Abdominal pain", fr: "Douleur abdominale", ar: "ألم في البطn" },
  { id: "cefalea", es: "Dolor de cabeza", en: "Headache", fr: "Céphalée", ar: "صداع" },
  { id: "fiebre", es: "Fiebre", en: "Fever", fr: "Fièvre", ar: "حمى" },
  { id: "traumatismo_ext", es: "Traumatismo extremidades", en: "Limb injury", fr: "Traumatisme des membres", ar: "إصابة الأطراف" },
  { id: "dolor_lumbar", es: "Dolor de espalda", en: "Back pain", fr: "Douleur dorsale", ar: "ألم في الظهر" },
  { id: "mareo_vertigo", es: "Mareo / Vértigo", en: "Dizziness / Vertigo", fr: "Vertige", ar: "دوار" },
  { id: "odinofagia", es: "Dolor de garganta", en: "Sore throat", fr: "Mal de gorge", ar: "التهاب الحلق" },
  { id: "disuria", es: "Molestias al orinar", en: "Urinary problems", fr: "Problèmes urinaires", ar: "مشاكل في التبول" },
  { id: "erupcion_cutanea", es: "Problemas en la piel", en: "Skin problems", fr: "Problèmes cutanés", ar: "مشاكل جلدية" },
  { id: "vomitos", es: "Náuseas / Vómitos", en: "Nausea / Vomiting", fr: "Nausées / Vomissements", ar: "غثيان / قيء" },
  { id: "ojo_rojo", es: "Problema ocular", en: "Eye problem", fr: "Problème oculaire", ar: "مشكلة في العين" },
  { id: "ansiedad", es: "Ansiedad / Crisis", en: "Anxiety / Crisis", fr: "Anxiété / Crise", ar: "قلق / أزمة" },
  { id: "herida", es: "Herida / Corte", en: "Wound / Cut", fr: "Plaie / Coupure", ar: "جرح / قطع" },
  { id: "sincope", es: "Desmayo", en: "Fainting", fr: "Malaise / Syncope", ar: "إغماء" },
  { id: "palpitaciones", es: "Palpitaciones", en: "Palpitations", fr: "Palpitations", ar: "خفقان" },
  { id: "tos", es: "Tos persistente", en: "Persistent cough", fr: "Toux persistante", ar: "سعال مستمر" },
  { id: "otros", es: "Otro motivo", en: "Other reason", fr: "Autre motif", ar: "سبب آخر" },
];

export const VOICE_LANGS = [
  { code: "es-ES", label: "ES Español" },
  { code: "en-US", label: "EN English" },
  { code: "fr-FR", label: "FR Français" },
  { code: "ar-SA", label: "AR العربية" },
  { code: "de-DE", label: "DE Deutsch" },
  { code: "zh-CN", label: "ZH 中文" },
  { code: "ro-RO", label: "RO Română" },
  { code: "uk-UA", label: "UK Українська" },
  { code: "pt-BR", label: "PT Português" },
  { code: "ru-RU", label: "RU Русский" },
  { code: "it-IT", label: "IT Italiano" },
];

export const FLOWS: Record<string, any> = {
  dolor_toracico: {
    painScale: true,
    disc: [
      "¿Compromiso vía aérea, no respira o inconsciente?",
      "¿Dolor opresivo que irradia a brazo izquierdo, mandíbula o espalda?",
      "¿Sudoración fría, náuseas o sensación de muerte inminente?",
      "¿Aparición súbita (minutos)?",
      "¿Antecedentes de enfermedad cardíaca?",
    ],
    qs: [
      { q: "¿Desde cuándo tiene el dolor?", opts: [{ t: "Minutos / Ahora mismo", v: 3 }, { t: "Horas", v: 2 }, { t: "Días", v: 1 }, { t: "Recurrente", v: 0 }] },
      { q: "¿Aumenta al respirar profundo o moverse?", opts: [{ t: "Sí", v: 1 }, { t: "No", v: 0 }] },
      { q: "¿Tiene fiebre?", opts: [{ t: "No", v: 0 }, { t: "< 38C", v: 1 }, { t: "38-39C", v: 2 }, { t: "> 39C", v: 3 }] },
    ]
  },
  disnea: {
    painScale: false,
    disc: [
      "¿Labios o dedos azulados (cianosis)?",
      "¿No puede hablar frases completas por falta de aire?",
      "¿Aparición brusca, en minutos?",
      "¿Estridor o sibilancias intensas?",
    ],
    qs: [
      { q: "¿Desde cuándo nota la dificultad?", opts: [{ t: "Minutos", v: 3 }, { t: "Horas", v: 2 }, { t: "Días", v: 1 }, { t: "Semanas", v: 0 }] },
      { q: "¿Tiene fiebre o tos?", opts: [{ t: "No", v: 0 }, { t: "Solo tos", v: 1 }, { t: "Fiebre y tos", v: 2 }, { t: "Fiebre alta >38.5C", v: 3 }] },
    ]
  },
  dolor_abdominal: {
    painScale: true,
    disc: [
      "¿Abdomen 'en tabla' (muy duro y doloroso al tocar)?",
      "¿Vómitos con sangre o heces negras (melenas)?",
      "¿Dolor insoportable que no cede?",
      "¿Embarazo conocido o posible?",
    ],
    qs: [
      { q: "¿Tiene fiebre?", opts: [{ t: "No", v: 0 }, { t: "Sí, leve", v: 1 }, { t: "Sí, alta >38.5C", v: 2 }] },
      { q: "¿Vómitos o diarrea?", opts: [{ t: "No", v: 0 }, { t: "Sí, tolerando líquidos", v: 1 }, { t: "Sí, no tolera nada", v: 2 }] },
    ]
  },
  cefalea: {
    painScale: true,
    disc: [
      "¿El peor dolor de cabeza de su vida, de aparición súbita?",
      "¿Rigidez de nuca o fiebre alta?",
      "¿Confusión, somnolencia o dificultad para hablar?",
      "¿Pérdida de fuerza en un lado del cuerpo?",
    ],
    qs: [
      { q: "¿Tiene náuseas o le molesta la luz?", opts: [{ t: "No", v: 0 }, { t: "Sí", v: 1 }] },
      { q: "¿Ha tenido este dolor antes?", opts: [{ t: "Sí, es habitual", v: 0 }, { t: "No, es nuevo", v: 2 }] },
    ]
  },
  fiebre: {
    painScale: false,
    disc: [
      "¿Manchas rojas en la piel que no desaparecen al presionar?",
      "¿Confusión o desorientación?",
      "¿Dificultad para respirar?",
      "¿Rigidez de nuca?",
    ],
    qs: [
      { q: "¿Temperatura actual?", opts: [{ t: "< 38C", v: 0 }, { t: "38-39C", v: 1 }, { t: "> 39C", v: 2 }, { t: "> 40C", v: 3 }] },
      { q: "¿Desde cuándo tiene fiebre?", opts: [{ t: "Horas", v: 1 }, { t: "1-2 días", v: 0 }, { t: "> 3 días", v: 2 }] },
    ]
  },
  // ... other flows could be added here if needed, but for now we use a generic logic for others
};
