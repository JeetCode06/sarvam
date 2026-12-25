import { describe, expect, it } from "vitest";
import { guessLanguage } from "./languages";

describe("guessLanguage", () => {
  it.each([
    ["শুধু একবার premium দিতে হবে", "bn-IN"],
    ["सुरक्षा plus में हर साल सिर्फ ₹50,000", "hi-IN"],
    ["ஒரு முறை மட்டும் premium", "ta-IN"],
    ["You pay only once", "en-IN"],
    ["", "en-IN"],
    ["बस एक বার শুধু একবার টাকা দেবেন", "bn-IN"],
  ])("reads %j as %s", (text, language) => {
    expect(guessLanguage(text)).toBe(language);
  });
});
