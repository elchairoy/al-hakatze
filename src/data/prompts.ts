import type { Category, EntityOption, PromptItem, WikidataSpec } from '../types/game';
import {
  COUNTRIES,
  ISRAEL_CITIES,
  MOUNTAINS,
  RIVERS,
} from './datasets/geo';
import { ANIMALS, CHEMICAL_ELEMENTS } from './datasets/science';
import {
  CLASSIC_BOOKS,
  ISRAELI_MOVIES,
  TV_SHOWS,
  VIDEO_GAMES,
  WORLD_MOVIES,
} from './datasets/culture';
import {
  GLOBAL_BRANDS,
  HISTORICAL_EVENTS,
  INVENTIONS,
  ISRAELI_PMS,
  NBA_SCORERS,
  OLYMPIC_CITIES,
  SKYSCRAPERS,
  US_PRESIDENTS,
  WORLD_CUP_TEAMS,
} from './datasets/historyAndGeneral';

const countryPopEntities: EntityOption[] = COUNTRIES.map((c) => ({
  name: c.name,
  value: c.popM,
  aliases: c.aliases,
}));

const countryAreaEntities: EntityOption[] = COUNTRIES.map((c) => ({
  name: c.name,
  value: c.areaKm2,
  aliases: c.aliases,
}));

const capitalLatEntities: EntityOption[] = COUNTRIES.map((c) => ({
  name: c.capital,
  value: c.capitalLat,
  aliases: c.capitalAliases,
}));

const movieYearEntities: EntityOption[] = WORLD_MOVIES.map((m) => ({
  name: m.name,
  value: m.year,
  aliases: m.aliases,
}));

const movieRuntimeEntities: EntityOption[] = WORLD_MOVIES.map((m) => ({
  name: m.name,
  value: m.runtimeMin,
  aliases: m.aliases,
}));

const elementEntities: EntityOption[] = CHEMICAL_ELEMENTS.map((el) => ({
  name: el.name,
  value: el.atomicNumber,
  aliases: el.aliases,
}));

const animalLifespanEntities: EntityOption[] = ANIMALS.map((a) => ({
  name: a.name,
  value: a.lifespanY,
  aliases: a.aliases,
}));

const animalSpeedEntities: EntityOption[] = ANIMALS.map((a) => ({
  name: a.name,
  value: a.speedKmh,
  aliases: a.aliases,
}));

const animalWeightEntities: EntityOption[] = ANIMALS.map((a) => ({
  name: a.name,
  value: a.weightKg,
  aliases: a.aliases,
}));

const presidentStartEntities: EntityOption[] = US_PRESIDENTS.map((p) => ({
  name: p.name,
  value: p.startYear,
  aliases: p.aliases,
}));

const presidentTenureEntities: EntityOption[] = US_PRESIDENTS.map((p) => ({
  name: p.name,
  value: p.yearsInOffice,
  aliases: p.aliases,
}));

const WIKI_COUNTRY_POP: WikidataSpec = {
  allowedInstanceOf: ['Q6256', 'Q3624078', 'Q7275'],
  propertyId: 'P1082',
  extractType: 'quantity',
  scale: 1e-6,
};

const WIKI_COUNTRY_AREA: WikidataSpec = {
  allowedInstanceOf: ['Q6256', 'Q3624078', 'Q7275'],
  propertyId: 'P2046',
  extractType: 'quantity',
  scale: 1,
};

const WIKI_CAPITAL_LAT: WikidataSpec = {
  allowedInstanceOf: ['Q5119', 'Q515', 'Q1549591'],
  propertyId: 'P625',
  extractType: 'latitude',
};

const WIKI_ISRAEL_CITY: WikidataSpec = {
  allowedInstanceOf: ['Q515', 'Q3957', 'Q1549591', 'Q12813115', 'Q532', 'Q161729'],
  requiredClaims: { P17: ['Q801'] },
  propertyId: 'P1082',
  extractType: 'quantity',
  scale: 1e-3,
};

const WIKI_MOUNTAIN: WikidataSpec = {
  allowedInstanceOf: ['Q8502', 'Q207326', 'Q8072'],
  propertyId: 'P2044',
  extractType: 'quantity',
  scale: 1,
};

const WIKI_RIVER: WikidataSpec = {
  allowedInstanceOf: ['Q4022', 'Q355304', 'Q55659167'],
  propertyId: 'P2043',
  extractType: 'quantity',
  scale: 1,
};

const WIKI_MOVIE_YEAR: WikidataSpec = {
  allowedInstanceOf: ['Q11424', 'Q24869', 'Q202866'],
  propertyId: 'P577',
  extractType: 'year',
};

const WIKI_MOVIE_RUNTIME: WikidataSpec = {
  allowedInstanceOf: ['Q11424', 'Q24869', 'Q202866'],
  propertyId: 'P2047',
  extractType: 'quantity',
  scale: 1,
};

const WIKI_ISRAEL_MOVIE: WikidataSpec = {
  allowedInstanceOf: ['Q11424', 'Q24869'],
  requiredClaims: { P495: ['Q801'] },
  propertyId: 'P577',
  extractType: 'year',
};

const WIKI_TV_SEASONS: WikidataSpec = {
  allowedInstanceOf: ['Q5398426', 'Q15416', 'Q581714'],
  propertyId: 'P2437',
  extractType: 'quantity',
  scale: 1,
};

const WIKI_BOOK_YEAR: WikidataSpec = {
  allowedInstanceOf: ['Q7725634', 'Q47461344', 'Q571', 'Q8261'],
  propertyId: 'P577',
  extractType: 'year',
};

const WIKI_GAME_YEAR: WikidataSpec = {
  allowedInstanceOf: ['Q7889'],
  propertyId: 'P577',
  extractType: 'year',
};

const WIKI_EVENT_YEAR: WikidataSpec = {
  allowedInstanceOf: ['Q1190554', 'Q198', 'Q178561', 'Q13418847', 'Q180684', 'Q3199915', 'Q124757'],
  propertyId: 'P585',
  fallbackPropertyIds: ['P580'],
  extractType: 'year',
};

const WIKI_BRAND_YEAR: WikidataSpec = {
  allowedInstanceOf: ['Q4830453', 'Q783794', 'Q431289', 'Q891723', 'Q6881511'],
  propertyId: 'P571',
  extractType: 'year',
};

const WIKI_ELEMENT_NUM: WikidataSpec = {
  allowedInstanceOf: ['Q11344'],
  propertyId: 'P1086',
  extractType: 'quantity',
  scale: 1,
};

const WIKI_SKYSCRAPER: WikidataSpec = {
  allowedInstanceOf: ['Q11303', 'Q12518', 'Q41176', 'Q811979', 'Q4989906'],
  propertyId: 'P2048',
  extractType: 'quantity',
  scale: 1,
};

export const CATEGORIES: Category[] = [
  'גיאוגרפיה',
  'קולנוע ותרבות',
  'היסטוריה',
  'טבע ומדע',
  'ספורט וכללי',
];

export const PROMPTS: PromptItem[] = [
  // ============================================================================
  // גיאוגרפיה (6)
  // ============================================================================
  {
    id: 'geo-1',
    category: 'גיאוגרפיה',
    prompt: 'ציינו מדינה שיש בה יותר תושבים מישראל (9.8 מיליון), אבל כמה שיותר קרובה ל-9.8 מיליון',
    unit: 'מיליון',
    boundaryValue: 9.8,
    boundaryLabel: 'ישראל (9.8 מיליון)',
    direction: 'above',
    minDisplay: 0,
    maxDisplay: 60,
    funFact: 'באזרבייג׳ן (10.1 מיליון), פורטוגל (10.3 מיליון) ויוון (10.4 מיליון) יש אוכלוסייה כמעט זהה לזו של ישראל, בעוד הונגריה (9.6 מיליון) מעט קטנה יותר!',
    entities: countryPopEntities,
    wikidata: WIKI_COUNTRY_POP,
  },
  {
    id: 'geo-2',
    category: 'גיאוגרפיה',
    prompt: 'ציינו עיר בירה שנמצאת צפונית לניו יורק (40.71° צפון), אבל כמה שיותר קרובה לקו הרוחב שלה',
    unit: '° צפון',
    boundaryValue: 40.71,
    boundaryLabel: 'ניו יורק (40.71°)',
    direction: 'above',
    minDisplay: 25,
    maxDisplay: 65,
    funFact: 'טשקנט (41.30°), טירנה (41.33°) ורומא (41.90°) נמצאות ממש מעט צפונית לניו יורק — בעוד מדריד (40.42°) דווקא דרומית לה!',
    entities: capitalLatEntities,
    wikidata: WIKI_CAPITAL_LAT,
  },
  {
    id: 'geo-3',
    category: 'גיאוגרפיה',
    prompt: 'ציינו מדינה ששטחה גדול משטח ישראל (22,072 קמ״ר), אבל כמה שיותר קרובה ל-22,072 קמ״ר',
    unit: 'קמ״ר',
    boundaryValue: 22072,
    boundaryLabel: 'ישראל (22,072 קמ״ר)',
    direction: 'above',
    minDisplay: 10000,
    maxDisplay: 120000,
    funFact: 'בליז (22,966 קמ״ר) וג׳יבוטי (23,200 קמ״ר) גדולות מישראל במעט בלבד, בעוד סלובניה (20,273 קמ״ר) מעט קטנה ממנה!',
    entities: countryAreaEntities,
    wikidata: WIKI_COUNTRY_AREA,
  },
  {
    id: 'geo-4',
    category: 'גיאוגרפיה',
    prompt: 'ציינו עיר בישראל שאוכלוסייתה קטנה מ-100 אלף תושבים, אבל כמה שיותר קרובה ל-100 אלף',
    unit: 'אלף תושבים',
    boundaryValue: 100,
    boundaryLabel: '100 אלף תושבים',
    direction: 'below',
    minDisplay: 10,
    maxDisplay: 220,
    funFact: 'מודיעין (כ-99 אלף) נמצאת ממש על הקו, בעוד כפר סבא (102 אלף) וחדרה (104 אלף) כבר חצו את רף ה-100 אלף!',
    entities: ISRAEL_CITIES,
    wikidata: WIKI_ISRAEL_CITY,
  },
  {
    id: 'geo-5',
    category: 'גיאוגרפיה',
    prompt: 'ציינו הר שגובהו נמוך מהקילימנג׳רו (5,895 מ׳), אבל כמה שיותר קרוב לפסגתו',
    unit: 'מטר',
    boundaryValue: 5895,
    boundaryLabel: 'קילימנג׳רו (5,895 מ׳)',
    direction: 'below',
    minDisplay: 1000,
    maxDisplay: 7000,
    funFact: 'הר אלברוס (5,642 מ׳) והר דמאוונד (5,610 מ׳) קרובים לקילימנג׳רו, בעוד קוטופקסי באקוודור (5,897 מ׳) גבוה ממנו ב-2 מטרים בלבד!',
    entities: MOUNTAINS,
    wikidata: WIKI_MOUNTAIN,
  },
  {
    id: 'geo-6',
    category: 'גיאוגרפיה',
    prompt: 'ציינו נהר שאורכו קצר מנהר האמזונס (6,400 ק״מ), אבל כמה שיותר קרוב ל-6,400',
    unit: 'ק״מ',
    boundaryValue: 6400,
    boundaryLabel: 'אמזונס (6,400 ק״מ)',
    direction: 'below',
    minDisplay: 500,
    maxDisplay: 7000,
    funFact: 'יאנגצה (6,300 ק״מ) ומיסיסיפי (6,275 ק״מ) כמעט משתווים לאמזונס, בעוד הנילוס (6,650 ק״מ) ארוך ממנו!',
    entities: RIVERS,
    wikidata: WIKI_RIVER,
  },

  // ============================================================================
  // קולנוע ותרבות (6)
  // ============================================================================
  {
    id: 'cin-1',
    category: 'קולנוע ותרבות',
    prompt: 'ציינו סרט מפורסם שיצא לפני שנת 2000, אבל כמה שיותר קרוב לשנת 2000',
    unit: 'שנה',
    boundaryValue: 2000,
    boundaryLabel: 'שנת 2000',
    direction: 'below',
    minDisplay: 1965,
    maxDisplay: 2010,
    funFact: '1999 הייתה אחת השנים הגדולות בתולדות הקולנוע: המטריקס, מועדון קרב, החוש השישי, גרין מייל ואמריקן ביוטי יצאו כולם רגע לפני המילניום!',
    entities: movieYearEntities,
    wikidata: WIKI_MOVIE_YEAR,
  },
  {
    id: 'cin-2',
    category: 'קולנוע ותרבות',
    prompt: 'ציינו סרט באורך קצר משעתיים (120 דקות), אבל כמה שיותר קרוב ל-120 דקות',
    unit: 'דקות',
    boundaryValue: 120,
    boundaryLabel: '120 דקות (שעתיים)',
    direction: 'below',
    minDisplay: 75,
    maxDisplay: 175,
    funFact: 'אישה יפה והאזרח קיין הם 119 דקות, שתיקת הכבשים 118 דקות, ורוקי בדיוק 120 דקות — פסילה על חודו של דקה!',
    entities: movieRuntimeEntities,
    wikidata: WIKI_MOVIE_RUNTIME,
  },
  {
    id: 'cin-3',
    category: 'קולנוע ותרבות',
    prompt: 'ציינו סרט ישראלי שיצא לפני שנת 2000, אבל כמה שיותר קרוב לשנת 2000',
    unit: 'שנה',
    boundaryValue: 2000,
    boundaryLabel: 'שנת 2000',
    direction: 'below',
    minDisplay: 1960,
    maxDisplay: 2012,
    funFact: '1999 הביאה לנו גם את "מבצע סבתא", "החברים של יאנה" ו"צומת וולקן" — ממש על סף שנת 2000!',
    entities: ISRAELI_MOVIES,
    wikidata: WIKI_ISRAEL_MOVIE,
  },
  {
    id: 'cin-4',
    category: 'קולנוע ותרבות',
    prompt: 'ציינו סדרת טלוויזיה שהסתיימה עם פחות מ-10 עונות, אבל כמה שיותר קרובה ל-10',
    unit: 'עונות',
    boundaryValue: 10,
    boundaryLabel: '10 עונות',
    direction: 'below',
    minDisplay: 1,
    maxDisplay: 16,
    funFact: 'חברים וסמולוויל נעצרו על 10 עונות בדיוק (נפסלות!), בעוד סיינפלד, המשרד, סקראבס והפיג׳מות סיימו ב-9 עונות!',
    entities: TV_SHOWS,
    wikidata: WIKI_TV_SEASONS,
  },
  {
    id: 'cin-5',
    category: 'קולנוע ותרבות',
    prompt: 'ציינו ספר קלאסי שיצא לאור אחרי שנת 1900, אבל כמה שיותר קרוב לשנת 1900',
    unit: 'שנה',
    boundaryValue: 1900,
    boundaryLabel: 'שנת 1900',
    direction: 'above',
    minDisplay: 1850,
    maxDisplay: 1975,
    funFact: 'הקוסם מארץ עוץ יצא בדיוק ב-1900, כלבם של בני בסקרוויל ב-1902 וקול קדומים ב-1903!',
    entities: CLASSIC_BOOKS,
    wikidata: WIKI_BOOK_YEAR,
  },
  {
    id: 'cin-6',
    category: 'קולנוע ותרבות',
    prompt: 'ציינו משחק וידאו קלאסי שיצא לפני שנת 2000, אבל כמה שיותר קרוב לשנת 2000',
    unit: 'שנה',
    boundaryValue: 2000,
    boundaryLabel: 'שנת 2000',
    direction: 'below',
    minDisplay: 1970,
    maxDisplay: 2015,
    funFact: 'קאונטר סטרייק, אייג׳ אוף אמפיירס 2 ו-GTA 2 יצאו כולם ב-1999, בעוד הסימס יצא בפברואר 2000!',
    entities: VIDEO_GAMES,
    wikidata: WIKI_GAME_YEAR,
  },

  // ============================================================================
  // היסטוריה (6)
  // ============================================================================
  {
    id: 'his-1',
    category: 'היסטוריה',
    prompt: 'ציינו אירוע היסטורי שהתרחש לפני הקמת מדינת ישראל (1948), אבל כמה שיותר קרוב ל-1948',
    unit: 'שנה',
    boundaryValue: 1948,
    boundaryLabel: 'הקמת המדינה (1948)',
    direction: 'below',
    minDisplay: 1900,
    maxDisplay: 1975,
    funFact: 'החלטת כ״ט בנובמבר ופרשת אקסודוס התרחשו ב-1947, חודשים ספורים לפני הכרזת העצמאות!',
    entities: HISTORICAL_EVENTS,
    wikidata: WIKI_EVENT_YEAR,
  },
  {
    id: 'his-2',
    category: 'היסטוריה',
    prompt: 'ציינו המצאה שנוצרה לפני המצאת המטוס (1903), אבל כמה שיותר קרובה לשנת 1903',
    unit: 'שנה',
    boundaryValue: 1903,
    boundaryLabel: 'המטוס (1903)',
    direction: 'below',
    minDisplay: 1780,
    maxDisplay: 1955,
    funFact: 'המזגן החשמלי הומצא ב-1902 — שנה אחת בלבד לפני טיסת האחים רייט! האספירין נרשם ב-1897.',
    entities: INVENTIONS,
  },
  {
    id: 'his-3',
    category: 'היסטוריה',
    prompt: 'ציינו נשיא ארה״ב שהחל לכהן לפני מלחמת העולם השנייה (1939), אבל כמה שיותר קרוב ל-1939',
    unit: 'שנה',
    boundaryValue: 1939,
    boundaryLabel: 'פרוץ מלחמת העולם ה-2 (1939)',
    direction: 'below',
    minDisplay: 1850,
    maxDisplay: 1980,
    funFact: 'פרנקלין רוזוולט (FDR) נכנס לבית הלבן ב-1933 וכיהן במהלך כל מלחמת העולם השנייה!',
    entities: presidentStartEntities,
  },
  {
    id: 'his-4',
    category: 'היסטוריה',
    prompt: 'ציינו נשיא ארה״ב שכיהן פחות זמן מברק אובמה (8 שנים), אבל כמה שיותר קרוב ל-8 שנים',
    unit: 'שנים',
    boundaryValue: 8,
    boundaryLabel: '8 שנות כהונה',
    direction: 'below',
    minDisplay: 0,
    maxDisplay: 13,
    funFact: 'הארי טרומן כיהן 7.8 שנים ותאודור רוזוולט כיהן 7.5 שנים — קרוב מאוד ל-8 שנים מלאות!',
    entities: presidentTenureEntities,
  },
  {
    id: 'his-5',
    category: 'היסטוריה',
    prompt: 'ציינו ראש ממשלה בישראל שהתחיל לכהן לפני שנת 2000, אבל כמה שיותר קרוב לשנת 2000',
    unit: 'שנה',
    boundaryValue: 2000,
    boundaryLabel: 'שנת 2000',
    direction: 'below',
    minDisplay: 1948,
    maxDisplay: 2023,
    funFact: 'אהוד ברק החל לכהן ביולי 1999, בעוד אריאל שרון נבחר ב-2001.',
    entities: ISRAELI_PMS,
  },
  {
    id: 'his-6',
    category: 'היסטוריה',
    prompt: 'ציינו מותג או חברה עולמית שהוקמו לפני האינטרנט העולמי (1990), אבל כמה שיותר קרובים ל-1990',
    unit: 'שנה',
    boundaryValue: 1990,
    boundaryLabel: '1990',
    direction: 'below',
    minDisplay: 1920,
    maxDisplay: 2015,
    funFact: 'רד בול הוקמה ב-1987, סיסקו ודל ב-1984 — בעוד אנווידיה (1993) ואמזון (1994) כבר נולדו בעידן האינטרנט!',
    entities: GLOBAL_BRANDS,
    wikidata: WIKI_BRAND_YEAR,
  },

  // ============================================================================
  // טבע ומדע (6)
  // ============================================================================
  {
    id: 'nat-1',
    category: 'טבע ומדע',
    prompt: 'ציינו יסוד כימי שהמספר האטומי שלו קטן מכסף (47), אבל כמה שיותר קרוב ל-47',
    unit: 'מספר אטומי',
    boundaryValue: 47,
    boundaryLabel: 'כסף (47)',
    direction: 'below',
    minDisplay: 1,
    maxDisplay: 70,
    funFact: 'פלדיום (46), רודיום (45) ורותניום (44) צמודים לכסף בטבלה המחזורית — אגב, כל ה-118 יסודות נתמכים כאן (כולל סימול כימי כמו Pd)!',
    entities: elementEntities,
    wikidata: WIKI_ELEMENT_NUM,
  },
  {
    id: 'nat-2',
    category: 'טבע ומדע',
    prompt: 'ציינו יסוד כימי שהמספר האטומי שלו גדול מברזל (26), אבל כמה שיותר קרוב ל-26',
    unit: 'מספר אטומי',
    boundaryValue: 26,
    boundaryLabel: 'ברזל (26)',
    direction: 'above',
    minDisplay: 10,
    maxDisplay: 60,
    funFact: 'קובלט (27), ניקל (28), נחושת (29) ואבץ (30) נמצאים מיד אחרי הברזל!',
    entities: elementEntities,
    wikidata: WIKI_ELEMENT_NUM,
  },
  {
    id: 'nat-3',
    category: 'טבע ומדע',
    prompt: 'ציינו בעל חיים שתוחלת החיים הממוצעת שלו נמוכה מ-50 שנה, אבל כמה שיותר קרובה ל-50',
    unit: 'שנים',
    boundaryValue: 50,
    boundaryLabel: '50 שנה',
    direction: 'below',
    minDisplay: 1,
    maxDisplay: 90,
    funFact: 'שימפנזה, דולפין, היפופוטם וקרנף לבן חיים כ-45 שנה בממוצע — ממש מתחת לקו ה-50!',
    entities: animalLifespanEntities,
  },
  {
    id: 'nat-4',
    category: 'טבע ומדע',
    prompt: 'ציינו בעל חיים שמהירותו המרבית גבוהה מיוסיין בולט (44.7 קמ״ש), אבל כמה שיותר קרובה אליו',
    unit: 'קמ״ש',
    boundaryValue: 44.7,
    boundaryLabel: 'יוסיין בולט (44.7 קמ״ש)',
    direction: 'above',
    minDisplay: 10,
    maxDisplay: 120,
    funFact: 'חתול בית מגיע ל-48 קמ״ש ושועל ל-50 קמ״ש — מהירים יותר מהאדם המהיר בהיסטוריה!',
    entities: animalSpeedEntities,
  },
  {
    id: 'nat-5',
    category: 'טבע ומדע',
    prompt: 'ציינו בעל חיים שמשקלו הממוצע נמוך מטון (1,000 ק״ג), אבל כמה שיותר קרוב ל-1,000 ק״ג',
    unit: 'ק״ג',
    boundaryValue: 1000,
    boundaryLabel: 'טון אחד (1,000 ק״ג)',
    direction: 'below',
    minDisplay: 10,
    maxDisplay: 2500,
    funFact: 'ביזון שוקל כ-900 ק״ג ופרה כ-700 ק״ג, בעוד ג׳ירפה (1,200 ק״ג) והיפופוטם (1,500 ק״ג) עוברים את הטון!',
    entities: animalWeightEntities,
  },
  {
    id: 'nat-6',
    category: 'טבע ומדע',
    prompt: 'ציינו יסוד כימי שהמספר האטומי שלו קטן מזהב (79), אבל כמה שיותר קרוב ל-79',
    unit: 'מספר אטומי',
    boundaryValue: 79,
    boundaryLabel: 'זהב (79)',
    direction: 'below',
    minDisplay: 1,
    maxDisplay: 95,
    funFact: 'פלטינה (78) ואירידיום (77) צמודים לזהב, בעוד כספית (80) ועופרת (82) כבר מעליו!',
    entities: elementEntities,
    wikidata: WIKI_ELEMENT_NUM,
  },

  // ============================================================================
  // ספורט וכללי (6)
  // ============================================================================
  {
    id: 'spt-1',
    category: 'ספורט וכללי',
    prompt: 'ציינו מדינה שאוכלוסייתה קטנה מ-100 מיליון תושבים, אבל כמה שיותר קרובה ל-100 מיליון',
    unit: 'מיליון',
    boundaryValue: 100,
    boundaryLabel: '100 מיליון תושבים',
    direction: 'below',
    minDisplay: 5,
    maxDisplay: 150,
    funFact: 'וייטנאם (99 מיליון) נמצאת סנטימטר מ-100 מיליון, בעוד קונגו (102 מיליון) ומצרים (112 מיליון) כבר מעבר לגבול!',
    entities: countryPopEntities,
    wikidata: WIKI_COUNTRY_POP,
  },
  {
    id: 'spt-2',
    category: 'ספורט וכללי',
    prompt: 'ציינו גורד שחקים או מגדל שנמוך ממגדל שנגחאי (632 מ׳), אבל כמה שיותר קרוב ל-632 מ׳',
    unit: 'מטר',
    boundaryValue: 632,
    boundaryLabel: 'מגדל שנגחאי (632 מ׳)',
    direction: 'below',
    minDisplay: 100,
    maxDisplay: 720,
    funFact: 'מגדל השעון במכה (601 מ׳) ומרכז פינג אן (599 מ׳) קרובים לשנגחאי, בעוד טוקיו סקייטרי גבוה ממנו ב-2 מטרים (634 מ׳)!',
    entities: SKYSCRAPERS,
    wikidata: WIKI_SKYSCRAPER,
  },
  {
    id: 'spt-3',
    category: 'ספורט וכללי',
    prompt: 'ציינו נבחרת כדורגל שזכתה בפחות מונדיאלים מברזיל (5 זכיות), אבל כמה שיותר קרובה ל-5',
    unit: 'זכיות',
    boundaryValue: 5,
    boundaryLabel: 'ברזיל (5 זכיות)',
    direction: 'below',
    minDisplay: 0,
    maxDisplay: 6,
    funFact: 'גרמניה ואיטליה עומדות על 4 זכיות, וארגנטינה עלתה ל-3 זכיות ב-2022!',
    entities: WORLD_CUP_TEAMS,
  },
  {
    id: 'spt-4',
    category: 'ספורט וכללי',
    prompt: 'ציינו עיר שאירחה אולימפיאדת קיץ לפני שנת 2000, אבל כמה שיותר קרובה לשנת 2000',
    unit: 'שנה',
    boundaryValue: 2000,
    boundaryLabel: 'שנת 2000',
    direction: 'below',
    minDisplay: 1948,
    maxDisplay: 2024,
    funFact: 'אטלנטה אירחה ב-1996, ברצלונה ב-1992 וסיאול ב-1988!',
    entities: OLYMPIC_CITIES,
  },
  {
    id: 'spt-5',
    category: 'ספורט וכללי',
    prompt: 'ציינו שחקן NBA שקלע בקריירה פחות ממייקל ג׳ורדן (32,292 נק׳), אבל כמה שיותר קרוב אליו',
    unit: 'נקודות',
    boundaryValue: 32292,
    boundaryLabel: 'מייקל ג׳ורדן (32,292 נק׳)',
    direction: 'below',
    minDisplay: 15000,
    maxDisplay: 39000,
    funFact: 'דירק נוביצקי (31,560) ווילט צ׳מברליין (31,419) קרובים מאוד לג׳ורדן, בעוד קובי בראיינט (33,643) עבר אותו!',
    entities: NBA_SCORERS,
  },
  {
    id: 'spt-6',
    category: 'ספורט וכללי',
    prompt: 'ציינו מדינה ששטחה קטן ממיליון קמ״ר, אבל כמה שיותר קרובה למיליון קמ״ר',
    unit: 'קמ״ר',
    boundaryValue: 1000000,
    boundaryLabel: 'מיליון קמ״ר',
    direction: 'below',
    minDisplay: 100000,
    maxDisplay: 1400000,
    funFact: 'טנזניה (945 אלף קמ״ר), ניגריה (923 אלף) וונצואלה (916 אלף) נמצאות ממש מתחת למיליון, בעוד מצרים (1,002,450 קמ״ר) חוצה את המיליון!',
    entities: countryAreaEntities,
    wikidata: WIKI_COUNTRY_AREA,
  },
];

export const PROMPT_MAP: Record<string, PromptItem> = Object.fromEntries(
  PROMPTS.map((p) => [p.id, p])
);

/**
 * Returns local calendar date key in YYYY-MM-DD format.
 */
export function getTodayDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns sequential day number since 2026-01-01 (e.g. #349).
 */
export function getDailyDayNumber(dateKey: string): number {
  const start = new Date('2026-01-01T00:00:00');
  const current = new Date(`${dateKey}T00:00:00`);
  const diffDays = Math.floor(
    (current.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );
  return Math.max(1, diffDays + 1);
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministically selects 7 prompts for a given YYYY-MM-DD date:
 * 1 from each of the 5 categories + 2 additional distinct prompts from the remaining pool,
 * so every player worldwide gets the exact same 7 questions on that day.
 */
export function getDailyPrompts(dateKey = getTodayDateKey()): PromptItem[] {
  const rng = mulberry32(hashString(`al-hakatze-${dateKey}`));
  const selected: PromptItem[] = [];
  const selectedIds = new Set<string>();

  for (const cat of CATEGORIES) {
    const pool = PROMPTS.filter((p) => p.category === cat);
    const chosen = pool[Math.floor(rng() * pool.length)];
    if (chosen) {
      selected.push(chosen);
      selectedIds.add(chosen.id);
    }
  }

  // Pick 2 additional distinct prompts from the remaining pool
  const remaining = PROMPTS.filter((p) => !selectedIds.has(p.id));
  for (let k = 0; k < 2 && remaining.length > 0; k++) {
    const idx = Math.floor(rng() * remaining.length);
    const [extra] = remaining.splice(idx, 1);
    if (extra) {
      selected.push(extra);
      selectedIds.add(extra.id);
    }
  }

  for (let i = selected.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [selected[i], selected[j]] = [selected[j], selected[i]];
  }

  return selected;
}

/** Random 5-prompt selection (kept for backward compatibility/testing). */
export function selectMatchPrompts(): PromptItem[] {
  return getDailyPrompts(getTodayDateKey());
}
