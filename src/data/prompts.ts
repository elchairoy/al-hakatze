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
import {
  ANIMAL_GESTATION,
  FAMOUS_BANDS,
  FAMOUS_CREATORS,
  FAMOUS_SCIENTISTS,
  FAMOUS_STADIUMS,
  FOOD_CALORIES,
  HISTORICAL_LEADERS,
  ISLANDS,
  LAKES,
  SOLAR_SYSTEM_BODIES,
  TENNIS_GRAND_SLAMS,
  UCL_WINNERS,
  WORLD_CITIES,
} from './datasets/expanded';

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

const WIKI_ISLAND: WikidataSpec = {
  allowedInstanceOf: ['Q23442', 'Q205895'],
  propertyId: 'P2046',
  extractType: 'quantity',
  scale: 1,
};

const WIKI_LAKE: WikidataSpec = {
  allowedInstanceOf: ['Q23397', 'Q337567', 'Q1254672', 'Q131681'],
  propertyId: 'P2046',
  extractType: 'quantity',
  scale: 1,
};

const WIKI_WORLD_CITY: WikidataSpec = {
  allowedInstanceOf: ['Q515', 'Q5119', 'Q1549591', 'Q1637706'],
  propertyId: 'P1082',
  extractType: 'quantity',
  scale: 1e-6,
};

const WIKI_BAND: WikidataSpec = {
  allowedInstanceOf: ['Q215380', 'Q5741069', 'Q2088357'],
  propertyId: 'P571',
  extractType: 'year',
};

const WIKI_PERSON_BIRTH: WikidataSpec = {
  allowedInstanceOf: ['Q5'],
  propertyId: 'P569',
  extractType: 'year',
};

const WIKI_SOLAR_BODY: WikidataSpec = {
  allowedInstanceOf: ['Q3504248', 'Q634', 'Q2537', 'Q131734', 'Q2199', 'Q3863'],
  propertyId: 'P2386',
  extractType: 'quantity',
  scale: 1,
};

const WIKI_STADIUM: WikidataSpec = {
  allowedInstanceOf: ['Q483110', 'Q1154710', 'Q641226'],
  propertyId: 'P1083',
  extractType: 'quantity',
  scale: 1e-3,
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
    prompt: 'ציינו מדינה שיש בה יותר תושבים מישראל, אבל כמה שיותר קרובה אליה',
    unit: 'מיליון',
    boundaryValue: 9.8,
    boundaryLabel: 'ישראל',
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
    prompt: 'ציינו עיר בירה שנמצאת צפונית לניו יורק, אבל כמה שיותר קרובה לקו הרוחב שלה',
    unit: '° צפון',
    boundaryValue: 40.71,
    boundaryLabel: 'ניו יורק',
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
    prompt: 'ציינו מדינה ששטחה גדול משטח ישראל, אבל כמה שיותר קרובה אליה',
    unit: 'קמ״ר',
    boundaryValue: 22072,
    boundaryLabel: 'ישראל',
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
    prompt: 'ציינו עיר בישראל שאוכלוסייתה קטנה מכפר סבא, אבל כמה שיותר קרובה אליה',
    unit: 'אלף תושבים',
    boundaryValue: 102,
    boundaryLabel: 'כפר סבא',
    direction: 'below',
    minDisplay: 10,
    maxDisplay: 220,
    funFact: 'מודיעין (כ-99 אלף) נמצאת ממש מתחת לכפר סבא (102 אלף), בעוד חדרה (104 אלף) והרצליה (108 אלף) גדולות ממנה!',
    entities: ISRAEL_CITIES,
    wikidata: WIKI_ISRAEL_CITY,
  },
  {
    id: 'geo-5',
    category: 'גיאוגרפיה',
    prompt: 'ציינו הר שגובהו נמוך מהקילימנג׳רו, אבל כמה שיותר קרוב לפסגתו',
    unit: 'מטר',
    boundaryValue: 5895,
    boundaryLabel: 'קילימנג׳רו',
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
    prompt: 'ציינו נהר שאורכו קצר מנהר האמזונס, אבל כמה שיותר קרוב אליו',
    unit: 'ק״מ',
    boundaryValue: 6400,
    boundaryLabel: 'נהר האמזונס',
    direction: 'below',
    minDisplay: 500,
    maxDisplay: 7000,
    funFact: 'יאנגצה (6,300 ק״מ) ומיסיסיפי (6,275 ק״מ) כמעט משתווים לאמזונס, בעוד הנילוס (6,650 ק״מ) ארוך ממנו!',
    entities: RIVERS,
    wikidata: WIKI_RIVER,
  },
  {
    id: 'geo-7',
    category: 'גיאוגרפיה',
    prompt: 'ציינו אי ששטחו קטן מקפריסין, אבל כמה שיותר קרוב אליה',
    unit: 'קמ״ר',
    boundaryValue: 9251,
    boundaryLabel: 'קפריסין',
    direction: 'below',
    minDisplay: 50,
    maxDisplay: 15000,
    funFact: 'פוארטו ריקו (8,870 קמ״ר), קורסיקה (8,680 קמ״ר) וכרתים (8,336 קמ״ר) קטנים רק במעט מקפריסין (9,251 קמ״ר)!',
    entities: ISLANDS,
    wikidata: WIKI_ISLAND,
  },
  {
    id: 'geo-8',
    category: 'גיאוגרפיה',
    prompt: 'ציינו עיר בירה שנמצאת דרומית לירושלים, אבל כמה שיותר קרובה לקו הרוחב שלה',
    unit: '° צפון',
    boundaryValue: 31.77,
    boundaryLabel: 'ירושלים',
    direction: 'below',
    minDisplay: 0,
    maxDisplay: 45,
    funFact: 'עמאן (31.95°) צפונית לירושלים במעט, בעוד קהיר (30.04°) וניו דלהי (28.61°) דרומיות לה!',
    entities: capitalLatEntities,
    wikidata: WIKI_CAPITAL_LAT,
  },
  {
    id: 'geo-9',
    category: 'גיאוגרפיה',
    prompt: 'ציינו אגם או ימה ששטחו גדול מים המלח, אבל כמה שיותר קרוב אליו',
    unit: 'קמ״ר',
    boundaryValue: 605,
    boundaryLabel: 'ים המלח',
    direction: 'above',
    minDisplay: 100,
    maxDisplay: 4000,
    funFact: 'אגם טאופו בניו זילנד (616 קמ״ר) גדול מים המלח ב-11 קמ״ר בלבד, בעוד אגם באלאטון (592 קמ״ר) ואגם ז׳נבה (580 קמ״ר) מעט קטנים ממנו!',
    entities: LAKES,
    wikidata: WIKI_LAKE,
  },
  {
    id: 'geo-10',
    category: 'גיאוגרפיה',
    prompt: 'ציינו עיר בעולם שאוכלוסייתה קטנה מלונדון, אבל כמה שיותר קרובה אליה',
    unit: 'מיליון',
    boundaryValue: 8.9,
    boundaryLabel: 'לונדון',
    direction: 'below',
    minDisplay: 0.5,
    maxDisplay: 14,
    funFact: 'טהראן (8.7 מיליון) וניו יורק (8.3 מיליון) צמודות ללונדון מלמטה, בעוד מקסיקו סיטי (9.2 מיליון) וסיאול (9.5 מיליון) כבר עוברות אותה!',
    entities: WORLD_CITIES,
    wikidata: WIKI_WORLD_CITY,
  },

  // ============================================================================
  // קולנוע ותרבות (6)
  // ============================================================================
  {
    id: 'cin-1',
    category: 'קולנוע ותרבות',
    prompt: 'ציינו סרט מפורסם שיצא לפני הסרט "גלדיאטור", אבל כמה שיותר קרוב אליו',
    unit: 'שנה',
    boundaryValue: 2000,
    boundaryLabel: 'גלדיאטור',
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
    prompt: 'ציינו סרט באורך קצר מהסרט "רוקי", אבל כמה שיותר קרוב לאורכו',
    unit: 'דקות',
    boundaryValue: 120,
    boundaryLabel: 'רוקי',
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
    prompt: 'ציינו סרט ישראלי שיצא לפני "חתונה מאוחרת", אבל כמה שיותר קרוב אליו',
    unit: 'שנה',
    boundaryValue: 2001,
    boundaryLabel: 'חתונה מאוחרת',
    direction: 'below',
    minDisplay: 1960,
    maxDisplay: 2012,
    funFact: 'ההסדר (2000) ומבצע סבתא (1999) יצאו ממש לפני "חתונה מאוחרת" (2001)!',
    entities: ISRAELI_MOVIES,
    wikidata: WIKI_ISRAEL_MOVIE,
  },
  {
    id: 'cin-4',
    category: 'קולנוע ותרבות',
    prompt: 'ציינו סדרת טלוויזיה עם פחות עונות מ"חברים", אבל כמה שיותר קרובה אליה',
    unit: 'עונות',
    boundaryValue: 10,
    boundaryLabel: 'חברים',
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
    prompt: 'ציינו ספר קלאסי שיצא לאור אחרי "הקוסם מארץ עוץ", אבל כמה שיותר קרוב אליו',
    unit: 'שנה',
    boundaryValue: 1900,
    boundaryLabel: 'הקוסם מארץ עוץ',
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
    prompt: 'ציינו משחק וידאו קלאסי שיצא לפני "הסימס", אבל כמה שיותר קרוב אליו',
    unit: 'שנה',
    boundaryValue: 2000,
    boundaryLabel: 'הסימס',
    direction: 'below',
    minDisplay: 1970,
    maxDisplay: 2015,
    funFact: 'קאונטר סטרייק, אייג׳ אוף אמפיירס 2 ו-GTA 2 יצאו כולם ב-1999, בעוד הסימס יצא בפברואר 2000!',
    entities: VIDEO_GAMES,
    wikidata: WIKI_GAME_YEAR,
  },
  {
    id: 'cin-7',
    category: 'קולנוע ותרבות',
    prompt: 'ציינו להקה מפורסמת שהוקמה לפני נירוונה, אבל כמה שיותר קרובה אליה',
    unit: 'שנה',
    boundaryValue: 1987,
    boundaryLabel: 'נירוונה',
    direction: 'below',
    minDisplay: 1960,
    maxDisplay: 2005,
    funFact: 'פיקסיז ואיפה הילד הוקמו ב-1986 — שנה אחת בלבד לפני נירוונה (וגם גרין דיי והחברים של נטאשה, שהוקמו ממש ב-1987 ונפסלות)!',
    entities: FAMOUS_BANDS,
    wikidata: WIKI_BAND,
  },
  {
    id: 'cin-8',
    category: 'קולנוע ותרבות',
    prompt: 'ציינו סרט שאורכו גדול מהסרט "מלחמת הכוכבים" (1977), אבל כמה שיותר קרוב אליו',
    unit: 'דקות',
    boundaryValue: 121,
    boundaryLabel: 'מלחמת הכוכבים',
    direction: 'above',
    minDisplay: 90,
    maxDisplay: 200,
    funFact: 'מגרש השדים (122 דק׳) ומלתעות (124 דק׳) ארוכים ממלחמת הכוכבים (121 דק׳) בדקות ספורות בלבד!',
    entities: movieRuntimeEntities,
    wikidata: WIKI_MOVIE_RUNTIME,
  },
  {
    id: 'cin-9',
    category: 'קולנוע ותרבות',
    prompt: 'ציינו צייר, סופר או מלחין קלאסי שנולד לפני פבלו פיקאסו, אבל כמה שיותר קרוב אליו',
    unit: 'שנה',
    boundaryValue: 1881,
    boundaryLabel: 'פבלו פיקאסו',
    direction: 'below',
    minDisplay: 1750,
    maxDisplay: 1940,
    funFact: 'חיים נחמן ביאליק (1873) ושאול טשרניחובסקי (1875) נולדו ממש לפני פיקאסו (1881), בעוד ג׳יימס ג׳ויס ווירג׳יניה וולף נולדו שנה אחריו (1882)!',
    entities: FAMOUS_CREATORS,
    wikidata: WIKI_PERSON_BIRTH,
  },
  {
    id: 'cin-10',
    category: 'קולנוע ותרבות',
    prompt: 'ציינו סרט מפורסם שיצא אחרי "פארק היורה", אבל כמה שיותר קרוב אליו',
    unit: 'שנה',
    boundaryValue: 1993,
    boundaryLabel: 'פארק היורה',
    direction: 'above',
    minDisplay: 1975,
    maxDisplay: 2015,
    funFact: '1994 הביאה לנו את פורסט גאמפ, ספרות זולה, מלך האריות וחומות של תקווה — שנה אחת אחרי פארק היורה (1993)!',
    entities: movieYearEntities,
    wikidata: WIKI_MOVIE_YEAR,
  },

  // ============================================================================
  // היסטוריה (6)
  // ============================================================================
  {
    id: 'his-1',
    category: 'היסטוריה',
    prompt: 'ציינו אירוע היסטורי שהתרחש לפני הקמת מדינת ישראל, אבל כמה שיותר קרוב אליה',
    unit: 'שנה',
    boundaryValue: 1948,
    boundaryLabel: 'הקמת מדינת ישראל',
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
    prompt: 'ציינו המצאה שנוצרה לפני המצאת המטוס, אבל כמה שיותר קרובה אליו',
    unit: 'שנה',
    boundaryValue: 1903,
    boundaryLabel: 'המצאת המטוס',
    direction: 'below',
    minDisplay: 1780,
    maxDisplay: 1955,
    funFact: 'המזגן החשמלי הומצא ב-1902 — שנה אחת בלבד לפני טיסת האחים רייט! האספירין נרשם ב-1897.',
    entities: INVENTIONS,
  },
  {
    id: 'his-3',
    category: 'היסטוריה',
    prompt: 'ציינו נשיא ארה״ב שהחל לכהן לפני פרוץ מלחמת העולם השנייה, אבל כמה שיותר קרוב אליה',
    unit: 'שנה',
    boundaryValue: 1939,
    boundaryLabel: 'פרוץ מלחמת העולם השנייה',
    direction: 'below',
    minDisplay: 1850,
    maxDisplay: 1980,
    funFact: 'פרנקלין רוזוולט (FDR) נכנס לבית הלבן ב-1933 וכיהן במהלך כל מלחמת העולם השנייה!',
    entities: presidentStartEntities,
  },
  {
    id: 'his-4',
    category: 'היסטוריה',
    prompt: 'ציינו נשיא ארה״ב שכיהן פחות זמן מברק אובמה, אבל כמה שיותר קרוב אליו',
    unit: 'שנים',
    boundaryValue: 8,
    boundaryLabel: 'ברק אובמה',
    direction: 'below',
    minDisplay: 0,
    maxDisplay: 13,
    funFact: 'הארי טרומן כיהן 7.8 שנים ותאודור רוזוולט כיהן 7.5 שנים — קרוב מאוד ל-8 שנים מלאות!',
    entities: presidentTenureEntities,
  },
  {
    id: 'his-5',
    category: 'היסטוריה',
    prompt: 'ציינו ראש ממשלה בישראל שהתחיל לכהן לפני אריאל שרון, אבל כמה שיותר קרוב אליו',
    unit: 'שנה',
    boundaryValue: 2001,
    boundaryLabel: 'אריאל שרון',
    direction: 'below',
    minDisplay: 1948,
    maxDisplay: 2023,
    funFact: 'אהוד ברק החל לכהן ב-1999 — ממש לפני שאריאל שרון נבחר ב-2001!',
    entities: ISRAELI_PMS,
  },
  {
    id: 'his-6',
    category: 'היסטוריה',
    prompt: 'ציינו מותג או חברה עולמית שהוקמו לפני אמזון, אבל כמה שיותר קרובים אליה',
    unit: 'שנה',
    boundaryValue: 1994,
    boundaryLabel: 'אמזון',
    direction: 'below',
    minDisplay: 1920,
    maxDisplay: 2015,
    funFact: 'אנווידיה וצ׳ק פוינט הוקמו ב-1993 — שנה אחת בלבד לפני שאמזון נוסדה ב-1994!',
    entities: GLOBAL_BRANDS,
    wikidata: WIKI_BRAND_YEAR,
  },
  {
    id: 'his-7',
    category: 'היסטוריה',
    prompt: 'ציינו אירוע היסטורי שהתרחש אחרי מלחמת ששת הימים, אבל כמה שיותר קרוב אליה',
    unit: 'שנה',
    boundaryValue: 1967,
    boundaryLabel: 'מלחמת ששת הימים',
    direction: 'above',
    minDisplay: 1945,
    maxDisplay: 2010,
    funFact: 'הנחיתה על הירח התרחשה ב-1969 — שנתיים בלבד אחרי מלחמת ששת הימים (1967)!',
    entities: HISTORICAL_EVENTS,
    wikidata: WIKI_EVENT_YEAR,
  },
  {
    id: 'his-8',
    category: 'היסטוריה',
    prompt: 'ציינו מדען או ממציא שנולד לפני אלברט איינשטיין, אבל כמה שיותר קרוב אליו',
    unit: 'שנה',
    boundaryValue: 1879,
    boundaryLabel: 'אלברט איינשטיין',
    direction: 'below',
    minDisplay: 1640,
    maxDisplay: 1940,
    funFact: 'ליזה מייטנר נולדה ב-1878 — שנה אחת בלבד לפני איינשטיין (1879)! גוליילמו מרקוני נולד ב-1874 ומארי קירי ב-1867.',
    entities: FAMOUS_SCIENTISTS,
    wikidata: WIKI_PERSON_BIRTH,
  },
  {
    id: 'his-9',
    category: 'היסטוריה',
    prompt: 'ציינו מנהיג היסטורי שנולד אחרי דוד בן גוריון, אבל כמה שיותר קרוב אליו',
    unit: 'שנה',
    boundaryValue: 1886,
    boundaryLabel: 'דוד בן גוריון',
    direction: 'above',
    minDisplay: 1800,
    maxDisplay: 1965,
    funFact: 'ג׳ווהרלל נהרו (1889), צ׳ארלס דה גול (1890) ומאו דזה-דונג (1893) נולדו שנים ספורות אחרי דוד בן גוריון (1886)!',
    entities: HISTORICAL_LEADERS,
    wikidata: WIKI_PERSON_BIRTH,
  },
  {
    id: 'his-10',
    category: 'היסטוריה',
    prompt: 'ציינו מותג או חברה עולמית שהוקמו אחרי אפל, אבל כמה שיותר קרובים אליה',
    unit: 'שנה',
    boundaryValue: 1976,
    boundaryLabel: 'אפל',
    direction: 'above',
    minDisplay: 1950,
    maxDisplay: 2015,
    funFact: 'אורקל הוקמה ב-1977 — שנה אחת אחרי אפל (1976), בעוד מיקרוסופט וזארה הוקמו שנה לפניה (1975)!',
    entities: GLOBAL_BRANDS,
    wikidata: WIKI_BRAND_YEAR,
  },

  // ============================================================================
  // טבע ומדע (6)
  // ============================================================================
  {
    id: 'nat-1',
    category: 'טבע ומדע',
    prompt: 'ציינו יסוד כימי שהמספר האטומי שלו קטן מכסף, אבל כמה שיותר קרוב אליו',
    unit: 'מספר אטומי',
    boundaryValue: 47,
    boundaryLabel: 'כסף',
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
    prompt: 'ציינו יסוד כימי שהמספר האטומי שלו גדול מברזל, אבל כמה שיותר קרוב אליו',
    unit: 'מספר אטומי',
    boundaryValue: 26,
    boundaryLabel: 'ברזל',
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
    prompt: 'ציינו בעל חיים שתוחלת החיים הממוצעת שלו נמוכה מתנין, אבל כמה שיותר קרובה אליו',
    unit: 'שנים',
    boundaryValue: 60,
    boundaryLabel: 'תנין',
    direction: 'below',
    minDisplay: 1,
    maxDisplay: 90,
    funFact: 'אלבטרוס (55 שנה), שימפנזה ודולפין (45 שנה) חיים פחות מתנין (60 שנה), בעוד פיל אפריקאי (70) ואדם (80) עוברים אותו!',
    entities: animalLifespanEntities,
  },
  {
    id: 'nat-4',
    category: 'טבע ומדע',
    prompt: 'ציינו בעל חיים שמהירותו המרבית גבוהה מיוסיין בולט, אבל כמה שיותר קרובה אליו',
    unit: 'קמ״ש',
    boundaryValue: 44.7,
    boundaryLabel: 'יוסיין בולט',
    direction: 'above',
    minDisplay: 10,
    maxDisplay: 120,
    funFact: 'חתול בית מגיע ל-48 קמ״ש ושועל ל-50 קמ״ש — מהירים יותר מהאדם המהיר בהיסטוריה!',
    entities: animalSpeedEntities,
  },
  {
    id: 'nat-5',
    category: 'טבע ומדע',
    prompt: 'ציינו בעל חיים שמשקלו הממוצע נמוך מג׳ירפה, אבל כמה שיותר קרוב אליה',
    unit: 'ק״ג',
    boundaryValue: 1200,
    boundaryLabel: 'ג׳ירפה',
    direction: 'below',
    minDisplay: 10,
    maxDisplay: 2500,
    funFact: 'כריש לבן (1,100 ק״ג), ניבתן (1,000 ק״ג) וביזון (900 ק״ג) קלים מעט מג׳ירפה (1,200 ק״ג)!',
    entities: animalWeightEntities,
  },
  {
    id: 'nat-6',
    category: 'טבע ומדע',
    prompt: 'ציינו יסוד כימי שהמספר האטומי שלו קטן מזהב, אבל כמה שיותר קרוב אליו',
    unit: 'מספר אטומי',
    boundaryValue: 79,
    boundaryLabel: 'זהב',
    direction: 'below',
    minDisplay: 1,
    maxDisplay: 95,
    funFact: 'פלטינה (78) ואירידיום (77) צמודים לזהב, בעוד כספית (80) ועופרת (82) כבר מעליו!',
    entities: elementEntities,
    wikidata: WIKI_ELEMENT_NUM,
  },
  {
    id: 'nat-7',
    category: 'טבע ומדע',
    prompt: 'ציינו כוכב לכת או ירח במערכת השמש שקוטרו קטן מכדור הארץ, אבל כמה שיותר קרוב אליו',
    unit: 'ק״מ',
    boundaryValue: 12742,
    boundaryLabel: 'כדור הארץ',
    direction: 'below',
    minDisplay: 500,
    maxDisplay: 20000,
    funFact: 'כוכב הלכת נוגה (12,104 ק״מ) הוא כמעט תאום של כדור הארץ (12,742 ק״מ) — הבדל של כ-638 ק״מ בלבד!',
    entities: SOLAR_SYSTEM_BODIES,
    wikidata: WIKI_SOLAR_BODY,
  },
  {
    id: 'nat-8',
    category: 'טבע ומדע',
    prompt: 'ציינו מאכל שיש בו פחות קלוריות (ל-100 גרם) מפלאפל, אבל כמה שיותר קרוב אליו',
    unit: 'קלוריות',
    boundaryValue: 333,
    boundaryLabel: 'פלאפל',
    direction: 'below',
    minDisplay: 15,
    maxDisplay: 600,
    funFact: 'צ׳יפס (312 קלוריות), דבש (304) והמבורגר (295) צמודים לפלאפל מלמטה, בעוד בורקס (340) וגבינה צהובה (350) עוברים אותו!',
    entities: FOOD_CALORIES,
  },
  {
    id: 'nat-9',
    category: 'טבע ומדע',
    prompt: 'ציינו בעל חיים שמשקלו הממוצע גדול מאריה, אבל כמה שיותר קרוב אליו',
    unit: 'ק״ג',
    boundaryValue: 190,
    boundaryLabel: 'אריה',
    direction: 'above',
    minDisplay: 50,
    maxDisplay: 700,
    funFact: 'דולפין וגנו (כ-200 ק״ג) וטיגריס (220 ק״ג) כבדים רק במעט מאריה (190 ק״ג)!',
    entities: animalWeightEntities,
  },
  {
    id: 'nat-10',
    category: 'טבע ומדע',
    prompt: 'ציינו בעל חיים שמשך ההיריון שלו קצר משל אדם, אבל כמה שיותר קרוב אליו',
    unit: 'ימים',
    boundaryValue: 280,
    boundaryLabel: 'אדם',
    direction: 'below',
    minDisplay: 15,
    maxDisplay: 420,
    funFact: 'אורנגאוטן (260 יום) וגורילה (257 יום) קרובים מאוד להיריון האנושי (280 יום), בעוד פרה (283 יום) עוברת אותו ב-3 ימים בלבד!',
    entities: ANIMAL_GESTATION,
  },

  // ============================================================================
  // ספורט וכללי (6)
  // ============================================================================
  {
    id: 'spt-1',
    category: 'ספורט וכללי',
    prompt: 'ציינו מדינה שאוכלוסייתה קטנה ממצרים, אבל כמה שיותר קרובה אליה',
    unit: 'מיליון',
    boundaryValue: 112,
    boundaryLabel: 'מצרים',
    direction: 'below',
    minDisplay: 5,
    maxDisplay: 150,
    funFact: 'קונגו (102 מיליון) ווייטנאם (99 מיליון) נמצאות ממש מתחת למצרים (112 מיליון), בעוד הפיליפינים (117 מיליון) מעט גדולה ממנה!',
    entities: countryPopEntities,
    wikidata: WIKI_COUNTRY_POP,
  },
  {
    id: 'spt-2',
    category: 'ספורט וכללי',
    prompt: 'ציינו גורד שחקים או מגדל שנמוך ממגדל שנגחאי, אבל כמה שיותר קרוב אליו',
    unit: 'מטר',
    boundaryValue: 632,
    boundaryLabel: 'מגדל שנגחאי',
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
    prompt: 'ציינו נבחרת כדורגל שזכתה בפחות מונדיאלים מברזיל, אבל כמה שיותר קרובה אליה',
    unit: 'זכיות',
    boundaryValue: 5,
    boundaryLabel: 'ברזיל',
    direction: 'below',
    minDisplay: 0,
    maxDisplay: 6,
    funFact: 'גרמניה ואיטליה עומדות על 4 זכיות, וארגנטינה עלתה ל-3 זכיות ב-2022!',
    entities: WORLD_CUP_TEAMS,
  },
  {
    id: 'spt-4',
    category: 'ספורט וכללי',
    prompt: 'ציינו עיר שאירחה אולימפיאדת קיץ לפני סידני, אבל כמה שיותר קרובה אליה',
    unit: 'שנה',
    boundaryValue: 2000,
    boundaryLabel: 'סידני',
    direction: 'below',
    minDisplay: 1948,
    maxDisplay: 2024,
    funFact: 'אטלנטה אירחה ב-1996, ברצלונה ב-1992 וסיאול ב-1988!',
    entities: OLYMPIC_CITIES,
  },
  {
    id: 'spt-5',
    category: 'ספורט וכללי',
    prompt: 'ציינו שחקן NBA שקלע בקריירה פחות ממייקל ג׳ורדן, אבל כמה שיותר קרוב אליו',
    unit: 'נקודות',
    boundaryValue: 32292,
    boundaryLabel: 'מייקל ג׳ורדן',
    direction: 'below',
    minDisplay: 15000,
    maxDisplay: 39000,
    funFact: 'דירק נוביצקי (31,560) ווילט צ׳מברליין (31,419) קרובים מאוד לג׳ורדן, בעוד קובי בראיינט (33,643) עבר אותו!',
    entities: NBA_SCORERS,
  },
  {
    id: 'spt-6',
    category: 'ספורט וכללי',
    prompt: 'ציינו מדינה ששטחה קטן ממצרים, אבל כמה שיותר קרובה אליה',
    unit: 'קמ״ר',
    boundaryValue: 1002450,
    boundaryLabel: 'מצרים',
    direction: 'below',
    minDisplay: 100000,
    maxDisplay: 1400000,
    funFact: 'טנזניה (945 אלף קמ״ר), ניגריה (923 אלף) וונצואלה (916 אלף) נמצאות ממש מתחת למצרים (1,002,450 קמ״ר)!',
    entities: countryAreaEntities,
    wikidata: WIKI_COUNTRY_AREA,
  },
  {
    id: 'spt-7',
    category: 'ספורט וכללי',
    prompt: 'ציינו מועדון כדורגל שזכה בפחות גביעי ליגת האלופות מבאיירן מינכן, אבל כמה שיותר קרוב אליה',
    unit: 'זכיות',
    boundaryValue: 6,
    boundaryLabel: 'באיירן מינכן',
    direction: 'below',
    minDisplay: 0,
    maxDisplay: 10,
    funFact: 'ברצלונה (5 זכיות) ואייאקס (4 זכיות) נמצאות ממש מתחת לבאיירן מינכן וליברפול (6 זכיות)!',
    entities: UCL_WINNERS,
  },
  {
    id: 'spt-8',
    category: 'ספורט וכללי',
    prompt: 'ציינו אצטדיון כדורגל שהקיבולת שלו קטנה מסנטיאגו ברנבאו, אבל כמה שיותר קרוב אליו',
    unit: 'אלף מקומות',
    boundaryValue: 85,
    boundaryLabel: 'סנטיאגו ברנבאו',
    direction: 'below',
    minDisplay: 10,
    maxDisplay: 115,
    funFact: 'קרוק פארק (82.3 אלף), סיגנל אידונה פארק (81.3 אלף) ואצטדיון לוז׳ניקי (81 אלף) צמודים לסנטיאגו ברנבאו (85 אלף)!',
    entities: FAMOUS_STADIUMS,
    wikidata: WIKI_STADIUM,
  },
  {
    id: 'spt-9',
    category: 'ספורט וכללי',
    prompt: 'ציינו טניסאי או טניסאית שזכו בפחות תארי גרנד סלאם ליחידים מרוג׳ר פדרר, אבל כמה שיותר קרוב אליו',
    unit: 'זכיות',
    boundaryValue: 20,
    boundaryLabel: 'רוג׳ר פדרר',
    direction: 'below',
    minDisplay: 0,
    maxDisplay: 25,
    funFact: 'הלן ווילס (19 זכיות), כריס אוורט (18) ומרטינה נברטילובה (18) קרובות מאוד לפדרר (20), בעוד נדאל וגראף (22) כבר עברו אותו!',
    entities: TENNIS_GRAND_SLAMS,
  },
  {
    id: 'spt-10',
    category: 'ספורט וכללי',
    prompt: 'ציינו גורד שחקים או מגדל שגבוה ממגדל אייפל, אבל כמה שיותר קרוב אליו',
    unit: 'מטר',
    boundaryValue: 330,
    boundaryLabel: 'מגדל אייפל',
    direction: 'above',
    minDisplay: 200,
    maxDisplay: 550,
    funFact: 'מגדל טוקיו (333 מ׳) גבוה ממגדל אייפל (330 מ׳) ב-3 מטרים בלבד — והוא אפילו נבנה בהשראתו!',
    entities: SKYSCRAPERS,
    wikidata: WIKI_SKYSCRAPER,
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
  const [y, m, d] = dateKey.split('-').map(Number);
  const startUtc = Date.UTC(2026, 0, 1);
  const currentUtc = Date.UTC(y, m - 1, d);
  const diffDays = Math.floor((currentUtc - startUtc) / (1000 * 60 * 60 * 24));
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

const DAILY_ROUND_COUNT = 7;
const dailyCache = new Map<number, PromptItem[]>();
const lastUsedDay = new Map<string, number>();
let computedUpToDay = -1;

function shuffleInPlace<T>(arr: T[], rng: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickLeastRecentlyUsed(
  pool: PromptItem[],
  rng: () => number
): PromptItem {
  let minDay = Infinity;
  for (const p of pool) {
    const used = lastUsedDay.get(p.id) ?? -Infinity;
    if (used < minDay) minDay = used;
  }
  const candidates = pool.filter(
    (p) => (lastUsedDay.get(p.id) ?? -Infinity) === minDay
  );
  return candidates[Math.floor(rng() * candidates.length)];
}

/**
 * Deterministically computes daily prompt sets up to targetDayIndex using
 * least-recently-used selection so all 5 categories are covered every day
 * and prompts never repeat until the entire bank has been cycled through.
 */
function ensureComputedUpTo(targetDayIndex: number) {
  for (let d = computedUpToDay + 1; d <= targetDayIndex; d++) {
    const rng = mulberry32(hashString(`al-hakatze-lru-v1-${d}`));
    const selected: PromptItem[] = [];
    const selectedIds = new Set<string>();

    for (const cat of CATEGORIES) {
      const pool = PROMPTS.filter((p) => p.category === cat);
      const chosen = pickLeastRecentlyUsed(pool, rng);
      selected.push(chosen);
      selectedIds.add(chosen.id);
    }

    for (let k = 0; k < DAILY_ROUND_COUNT - CATEGORIES.length; k++) {
      const remaining = PROMPTS.filter((p) => !selectedIds.has(p.id));
      const chosen = pickLeastRecentlyUsed(remaining, rng);
      selected.push(chosen);
      selectedIds.add(chosen.id);
    }

    for (const p of selected) {
      lastUsedDay.set(p.id, d);
    }
    shuffleInPlace(selected, rng);
    dailyCache.set(d, selected);
    computedUpToDay = d;
  }
}

/**
 * Deterministically selects 7 prompts for a given YYYY-MM-DD date using LRU
 * rotation across the full prompt bank.
 */
export function getDailyPrompts(dateKey = getTodayDateKey()): PromptItem[] {
  const dayIndex = getDailyDayNumber(dateKey) - 1;
  ensureComputedUpTo(dayIndex);
  return [...dailyCache.get(dayIndex)!];
}

/** Random 5-prompt selection (kept for backward compatibility/testing). */
export function selectMatchPrompts(): PromptItem[] {
  return getDailyPrompts(getTodayDateKey());
}
