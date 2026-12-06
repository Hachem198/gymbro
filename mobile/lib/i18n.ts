import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import * as Localization from "expo-localization";
import enFitness from "@/messages/en/fitness.json";
import frFitness from "@/messages/fr/fitness.json";
import enWidget from "@/messages/en/fitness-widget.json";
import frWidget from "@/messages/fr/fitness-widget.json";
import enCommon from "@/messages/en/common.json";
import frCommon from "@/messages/fr/common.json";

const commonEn = {
  ...enCommon.common,
  back: "Back",
  generate: "Generate",
  regenerate: "Regenerate",
  today: "Today",
  tomorrow: "Tomorrow",
  days: {
    sunday: "Sun",
    monday: "Mon",
    tuesday: "Tue",
    wednesday: "Wed",
    thursday: "Thu",
    friday: "Fri",
    saturday: "Sat",
  },
};

const commonFr = {
  ...frCommon.common,
  back: "Retour",
  generate: "Générer",
  regenerate: "Régénérer",
  today: "Aujourd'hui",
  tomorrow: "Demain",
  days: {
    sunday: "Dim",
    monday: "Lun",
    tuesday: "Mar",
    wednesday: "Mer",
    thursday: "Jeu",
    friday: "Ven",
    saturday: "Sam",
  },
};

const resources = {
  en: {
    translation: {
      gymbro: {
        ...enFitness,
        widget: enWidget.gymbro.widget,
      },
      common: commonEn,
    },
  },
  fr: {
    translation: {
      gymbro: {
        ...frFitness,
        widget: frWidget.gymbro.widget,
      },
      common: commonFr,
    },
  },
};

const deviceLanguage = Localization.getLocales()[0]?.languageCode ?? "en";
const language = deviceLanguage.startsWith("fr") ? "fr" : "en";

if (!i18n.isInitialized) {
  i18n.use(initReactI18next);
}

void i18n
  .init({
    compatibilityJSON: "v4",
    resources,
    lng: language,
    fallbackLng: "en",
    interpolation: {
      prefix: "{",
      suffix: "}",
      escapeValue: false,
    },
    react: { useSuspense: false },
  })
  .then(() => {
    console.log("i18n ready", {
      language,
      sections: Object.keys(enFitness).length,
    });
  })
  .catch((error: unknown) => {
    console.error("i18n init failed", error);
  });

export default i18n;
