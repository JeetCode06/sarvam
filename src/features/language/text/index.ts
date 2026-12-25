import type { LanguageCode } from "../languages";
import { bengali } from "./bengali";
import { english } from "./english";
import { gujarati } from "./gujarati";
import { hindi } from "./hindi";
import { kannada } from "./kannada";
import { marathi } from "./marathi";
import { punjabi } from "./punjabi";
import type { PageText } from "./PageText";
import { tamil } from "./tamil";
import { telugu } from "./telugu";

export const PAGE_TEXT: Record<LanguageCode, PageText> = {
  "hi-IN": hindi,
  "bn-IN": bengali,
  "mr-IN": marathi,
  "gu-IN": gujarati,
  "pa-IN": punjabi,
  "ta-IN": tamil,
  "te-IN": telugu,
  "kn-IN": kannada,
  "en-IN": english,
};
