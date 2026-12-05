# Project 4: Ayah per name and the ayah quiz

**Goal:** connect each Name to the Quran with text that is copied, never
written, and turn that into a quiz made only of Quran text.

## What was built

- `scripts/build-ayat.js` reads the Tanzil Quran text and picks one ayah per
  Name, only where the Name plainly refers to Allah:
  - right after the word Allah ("Allah, the King, the Truth"),
  - right after "He" ("and He is the Mighty, the Wise"),
  - in a chain following one of those,
  - as a closing pair near "Allah" or "your Lord" ("Allah is Forgiving, Merciful"),
  - after "sufficient is Allah as ...".
  The shortest such ayah is chosen.
- Result: **52 of 99 Names have an ayah.** The other 47 have none and show
  none. Nothing was filled in by hand.
- `data/ayat.json`: Uthmani Arabic from Tanzil plus eight published
  translations (en Saheeh International, fr Hamidullah, tr Diyanet, id
  Ministry of Religious Affairs, ur Jalandhry, bn Muhiuddin Khan, fa Makarem
  Shirazi, bs Korkut). Every string has its own source record.
- Name detail screen shows the ayah, its translation, the reference and the
  Tanzil credit.
- Ayah quiz (card in the Learn tab): shows an ayah and asks which Name is in
  it. Wrong options never include a Name that appears anywhere in that ayah.
  The ayah text is never altered or blanked.

## Approaches considered

1. A hand-written list of ayat per Name. Rejected: that is writing religious
   content from memory.
2. Any ayah containing the word. Rejected: it links Al-Malik to the king of
   Egypt and Al-Azeem to the Throne.
3. Strict patterns, human check after. **Chosen.**

## Not built

- "Mentioned N times in the Quran". A script cannot count this safely.
- Surah names. The reference is shown as numbers (59:23).
- Recitation audio.
