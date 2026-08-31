import type { Locale } from "@/lib/i18n";

export type DiagnosticProfile = {
  id: string;
  title: string;
  summary: string;
  actions: string[];
  secondaryLabels: string[];
};

export type DiagnosticResult = {
  grade: string;
  gradeLabel: string;
  learningLanguage: string;
  learningLanguageLabel: string;
  concerns: string[];
  profile: DiagnosticProfile;
};

type ResultSearchParams = Record<string, string | string[] | undefined>;

type ProfileCopy = Omit<DiagnosticProfile, "id" | "secondaryLabels"> & { label: string };

const profiles: Record<Locale, Record<string, ProfileCopy>> = {
  ru: {
    reading: {
      label: "Чтение и понимание текста",
      title: "Первый приоритет — разделить технику чтения и понимание",
      summary: "Нужно отдельно проверить точность чтения, смысл прочитанного и место, где ребёнок начинает угадывать или теряет нить текста.",
      actions: ["дать короткий текст по возрасту", "отметить замены, пропуски и понимание", "выбрать один навык для практики на 4 недели"]
    },
    math: {
      label: "Математика и задачи",
      title: "Первый приоритет — найти потерянный математический шаг",
      summary: "Важно отделить вычисления от понимания условия и проверить, где именно ребёнок перестаёт понимать последовательность решения.",
      actions: ["проверить базовые операции без подсказки", "попросить пересказать условие задачи", "зафиксировать первый шаг, на котором возникает ошибка"]
    },
    writing: {
      label: "Письмо и диктант",
      title: "Первый приоритет — определить тип письменной ошибки",
      summary: "Почерк, правило, слуховое восприятие и самопроверка — разные навыки. Сначала нужно понять, какой из них создаёт основную трудность.",
      actions: ["посмотреть короткий образец письма", "разделить ошибки правила и оформления", "выбрать один повторяющийся элемент для тренировки"]
    },
    homework: {
      label: "Самостоятельное выполнение уроков",
      title: "Первый приоритет — найти место, где ребёнок останавливается",
      summary: "Сопротивление часто начинается не из-за лени, а в момент непонятной инструкции, усталости или страха ошибки.",
      actions: ["наблюдать первые 10 минут без постоянных подсказок", "разделить задание на короткие шаги", "помогать только в точке остановки"]
    },
    attention: {
      label: "Внимание и завершение задания",
      title: "Первый приоритет — уточнить рабочий отрезок ребёнка",
      summary: "Нужно посмотреть, сколько времени ребёнок удерживает понятную задачу и что именно происходит перед тем, как он отвлекается или бросает её.",
      actions: ["дать одну короткую и понятную инструкцию", "засечь устойчивый рабочий отрезок без давления", "проверить, помогает ли визуальный план из 2–3 шагов"]
    },
    confidence: {
      label: "Уверенность и страх ошибок",
      title: "Первый приоритет — вернуть безопасную попытку",
      summary: "Сначала важно понять, на каких заданиях ребёнок замолкает или отказывается пробовать, и отделить пробел в навыке от страха ошибиться.",
      actions: ["начать с задания, где возможен успех", "просить объяснить ход мысли, а не только ответ", "отмечать попытку и конкретный верный шаг"]
    }
  },
  kk: {
    reading: {
      label: "Оқу және мәтінді түсіну",
      title: "Бірінші басымдық — оқу техникасы мен түсінуді бөлу",
      summary: "Оқу дәлдігін, оқылған мағынаны және баланың қай жерде болжай бастайтынын немесе мәтін желісін жоғалтатынын бөлек тексеру керек.",
      actions: ["жасына сай қысқа мәтін беру", "ауыстыру, тастап кету және түсінуді белгілеу", "4 аптаға бір дағдыны жаттығуға таңдау"]
    },
    math: {
      label: "Математика және есептер",
      title: "Бірінші басымдық — жоғалған математикалық қадамды табу",
      summary: "Есептеуді шартты түсінуден бөліп, баланың шешу ретін нақты қай жерде түсінбей қалатынын тексеру маңызды.",
      actions: ["негізгі амалдарды көмексіз тексеру", "есеп шартын өз сөзімен айтуды сұрау", "қате пайда болатын алғашқы қадамды белгілеу"]
    },
    writing: {
      label: "Жазу және диктант",
      title: "Бірінші басымдық — жазудағы қате түрін анықтау",
      summary: "Қолжазу, ереже, есту арқылы қабылдау және өзін тексеру — бөлек дағдылар. Алдымен негізгі қиындықты тудырғанын табу керек.",
      actions: ["қысқа жазу үлгісін қарау", "ереже мен рәсімдеу қатесін бөлу", "қайталанатын бір элементті жаттығуға таңдау"]
    },
    homework: {
      label: "Үй тапсырмасын өз бетінше орындау",
      title: "Бірінші басымдық — баланың тоқтайтын жерін табу",
      summary: "Қарсылық жалқаулықтан емес, түсініксіз нұсқау, шаршау немесе қателесуден қорқу сәтінде басталуы мүмкін.",
      actions: ["алғашқы 10 минутты тұрақты көмексіз бақылау", "тапсырманы қысқа қадамдарға бөлу", "тек тоқтаған жерде көмектесу"]
    },
    attention: {
      label: "Зейін және тапсырманы аяқтау",
      title: "Бірінші басымдық — баланың тұрақты жұмыс уақытын нақтылау",
      summary: "Бала түсінікті тапсырманы қанша уақыт ұстайтынын және алаңдамай тұрып не болатынын бақылау керек.",
      actions: ["бір қысқа әрі түсінікті нұсқау беру", "қысымсыз тұрақты жұмыс уақытын белгілеу", "2–3 қадамдық көрнекі жоспар көмектесе ме, тексеру"]
    },
    confidence: {
      label: "Сенімділік және қателесуден қорқу",
      title: "Бірінші басымдық — қауіпсіз әрекет етуге жағдай жасау",
      summary: "Бала қай тапсырмада үндемей немесе әрекеттен бас тартатынын анықтап, дағдыдағы олқылықты қателесу қорқынышынан бөлу маңызды.",
      actions: ["сәтті орындай алатын тапсырмадан бастау", "тек жауапты емес, ойлау жолын түсіндіруді сұрау", "әрекеті мен нақты дұрыс қадамын атап өту"]
    }
  }
};

const gradeLabels: Record<Locale, Record<string, string>> = {
  ru: { preschool: "Подготовка к школе", "1": "1 класс", "2": "2 класс", "3": "3 класс", "4": "4 класс" },
  kk: { preschool: "Мектепке дайындық", "1": "1 сынып", "2": "2 сынып", "3": "3 сынып", "4": "4 сынып" }
};

const learningLanguageLabels: Record<Locale, Record<string, string>> = {
  ru: { ru: "Русский", kk: "Казахский", both: "Русский и казахский" },
  kk: { ru: "Орысша", kk: "Қазақша", both: "Қазақша және орысша" }
};

const concernIds = new Set(Object.keys(profiles.ru));

export function diagnosticResultSlug(locale: Locale) {
  return locale === "ru" ? "rezultat" : "natizhe";
}

export function buildDiagnosticResultHref(locale: Locale, input: Pick<DiagnosticResult, "grade" | "learningLanguage" | "concerns">) {
  const params = new URLSearchParams({
    grade: input.grade,
    language: input.learningLanguage,
    concerns: input.concerns.join(",")
  });

  return `/${locale}/diagnostika/${diagnosticResultSlug(locale)}?${params.toString()}`;
}

function firstString(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function parseDiagnosticResult(locale: Locale, searchParams: ResultSearchParams): DiagnosticResult | null {
  const grade = firstString(searchParams.grade) || "";
  const learningLanguage = firstString(searchParams.language) || "";
  const rawConcerns = firstString(searchParams.concerns) || "";
  const concerns = [...new Set(rawConcerns.split(",").filter((value) => concernIds.has(value)))].slice(0, 6);

  if (!gradeLabels[locale][grade] || !learningLanguageLabels[locale][learningLanguage] || concerns.length === 0) {
    return null;
  }

  return {
    grade,
    gradeLabel: gradeLabels[locale][grade],
    learningLanguage,
    learningLanguageLabel: learningLanguageLabels[locale][learningLanguage],
    concerns,
    profile: buildDiagnosticProfile(locale, concerns)
  };
}

export function buildDiagnosticProfile(locale: Locale, concerns: string[]): DiagnosticProfile {
  const localeProfiles = profiles[locale];
  const primaryId = concerns.find((concern) => localeProfiles[concern]) || "homework";
  const primary = localeProfiles[primaryId];
  const secondaryLabels = concerns
    .filter((concern) => concern !== primaryId && localeProfiles[concern])
    .map((concern) => localeProfiles[concern].label);

  return { id: primaryId, title: primary.title, summary: primary.summary, actions: primary.actions, secondaryLabels };
}
