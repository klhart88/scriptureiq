import { test } from "node:test";
import assert from "node:assert/strict";
import { offeredVoices, pickVoice } from "../src/lib/voice.ts";

const v = (name: string, lang: string) => ({ name, lang, voiceURI: name, default: false, localService: true }) as SpeechSynthesisVoice;
// The voices Chrome on a Mac listed in testing.
const macChrome = ["Google US English|en-US", "Samantha|en-US", "Daniel|en-GB", "Google UK English Female|en-GB", "Google UK English Male|en-GB",
  "Karen|en-AU", "Moira|en-IE", "Boing|en-US", "Eddy (English (United States))|en-US", "Fred|en-US", "Grandma (English (United States))|en-US",
  "Junior|en-US", "Ralph|en-US", "Reed (English (United States))|en-US", "Google español|es-ES"].map((s) => v(...(s.split("|") as [string, string])));

test("only the Google voices are offered on Chrome for Mac", () => {
  const { voices, allNatural } = offeredVoices(macChrome);
  assert.equal(allNatural, true);
  assert.deepEqual(voices.map((x) => x.name).sort(), ["Google UK English Female", "Google UK English Male", "Google US English"]);
});

test("Edge Natural and Apple Enhanced voices count as natural", () => {
  const { voices } = offeredVoices([v("Microsoft Aria Online (Natural) - English (United States)", "en-US"), v("Ava (Enhanced)", "en-US"), v("Fred", "en-US")]);
  assert.equal(voices.length, 2);
});

test("a device with no natural voices gets every usable English voice, best first, without novelty voices", () => {
  const { voices, allNatural } = offeredVoices([v("Samantha", "en-US"), v("Daniel", "en-GB"), v("Boing", "en-US"), v("Fred", "en-US"), v("Karen", "en-AU"), v("Bubbles", "en-US"), v("Moira", "en-IE")]);
  assert.equal(allNatural, false);
  assert.equal(voices[0].name, "Samantha");
  assert.deepEqual(voices.map((x) => x.name).sort(), ["Daniel", "Fred", "Karen", "Moira", "Samantha"]);
});

test("voices with the same name are listed once (iPhone reports Samantha twice)", () => {
  const twin = [{ name: "Samantha", lang: "en-US", voiceURI: "com.apple.voice.compact.en-US.Samantha", default: true, localService: true },
    { name: "Samantha", lang: "en-US", voiceURI: "com.apple.speech.synthesis.voice.samantha", default: false, localService: true },
    { name: "Daniel", lang: "en-GB", voiceURI: "com.apple.voice.compact.en-GB.Daniel", default: false, localService: true }] as SpeechSynthesisVoice[];
  assert.deepEqual(offeredVoices(twin).voices.map((x) => x.name), ["Samantha", "Daniel"]);
});

test("a saved voice that is no longer offered falls back to the best one", () => {
  assert.equal(pickVoice(macChrome, { voiceURI: "Fred", rate: 1 })?.name, "Google US English");
  assert.equal(pickVoice(macChrome, { voiceURI: "Google UK English Male", rate: 1 })?.name, "Google UK English Male");
});

// iPhone/iPad Safari: plain names; the quality tier is only in the voice ID.
const iv = (name: string, uri: string) => ({ name, lang: "en-US", voiceURI: uri, default: false, localService: true }) as SpeechSynthesisVoice;
const iphone = [
  iv("Samantha", "com.apple.voice.compact.en-US.Samantha"),
  iv("Ava", "com.apple.voice.compact.en-US.Ava"),
  iv("Ava", "com.apple.voice.premium.en-US.Ava"),
  iv("Zoe", "com.apple.voice.enhanced.en-US.Zoe"),
  iv("Fred", "com.apple.speech.synthesis.voice.Fred"),
];

test("downloaded Enhanced/Premium voices are offered on iPhone even though their names are plain", () => {
  const { voices, allNatural } = offeredVoices(iphone);
  assert.equal(allNatural, true);
  assert.deepEqual(voices.map((x) => x.voiceURI), ["com.apple.voice.premium.en-US.Ava", "com.apple.voice.enhanced.en-US.Zoe"]);
  assert.equal(pickVoice(iphone, { voiceURI: null, rate: 1 })?.voiceURI, "com.apple.voice.premium.en-US.Ava");
});

test("menu labels show the Apple quality tier", async () => {
  const { voiceLabel } = await import("../src/lib/voice.ts");
  assert.equal(voiceLabel(iphone[2]), "Ava Premium (en-US)");
  assert.equal(voiceLabel(v("Ava (Enhanced)", "en-US")), "Ava Enhanced (en-US)");
  assert.equal(voiceLabel(macChrome[0]), "Google US English (en-US)");
});
