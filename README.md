# Prabandham words

A static site for learning the old Tamil words of the Nalayira Divya Prabandham.

- `/learn/` : a daily lesson of six new words from all categories plus review, lessons by category, a calendar of learning days, and an English / Tamil switch. Progress stays in the browser.
- `/games/` : three games with the same words and progress.
- `/words/` (also opened by `/`) : all 18,819 words, by category (`#category`) or alphabetical (`#alphabet`).

Categories, English meanings and transliteration were made by Claude, an AI, and need a scholar's check.
Where the books give no short Tamil meaning, the Tamil meaning was written by Claude too.

## Sources and licence

- நாலாயிர திவ்யப் பிரபந்த அகராதி, ஸ்ரீ பார்த்தஸாரதி அய்யங்கார், 1963, digital edition 2025, CC BY-NC-SA 4.0
- திவ்யப் பிரபந்த அருஞ்சொல் அகராதி, சு. பாலசாரநாதன், CC0 1.0
- Flower photos in `flowers/`: Wikimedia Commons, made smaller. Photographer, licence and source page of each are in `data/flowers.json` and under the photo;
  each photo keeps its own licence. Claude matched the plants to the words, and no expert has checked them.

The two dictionaries were merged, sorted into groups and translated. The site and its data, apart from the photos, are shared under
[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), for non-commercial use.

`data/` is generated from the workbook by a script; do not edit it by hand.
