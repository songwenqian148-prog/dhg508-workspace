# Week 2 — answer

**Question.** When and why was Yuan Chonghuan 袁崇煥 executed, and do the sources agree on what happened?

**Short answer.** In the eighth month of Chongzhen 3 (September 1630) Yuan Chonghuan, the Liaodong commander, was put to death by *lingchi* (磔) in Beijing. A court chronicle records the emperor's own charges on the 16th of that month — failure of his commission, deception, selling grain to the enemy, executing a general without authority, letting the enemy advance, and refusing battle — and orders the Ministry of Justice to carry out the execution. The *Ming shi* agrees on the month, the manner, and the confiscation of his family, and adds that ``all under heaven thought him wronged'' (天下冤之). The two sources agree on the fact of the execution but disagree about its justice: one preserves the verdict of the throne, the other hints at a miscarriage.

## Evidence 1 — the *Ming shi*, juan 259

**What it says.** ``法司坐崇煥謀叛……三年八月，遂磔崇煥於市，兄弟妻子流三千里，籍其家。崇煥無子，家亦無餘貲，天下冤之。'' The same passage gives the 反間計 story (the emperor was deceived by a plot) and the factional accusation against Qian Longxi.

**Where it is.** An OCRed leaf of the *Siku quanshu* 四庫全書 edition of the *Ming shi*, juan 259 (Internet Archive item `06057040.cn`, page/n196): 
- scan: [`projects/yuan_chonghuan_death/sources/raw/mingshi_juan259_yuanchonghuan_execution_n196.jpg`](../../projects/yuan_chonghuan_death/sources/raw/mingshi_juan259_yuanchonghuan_execution_n196.jpg)
- my OCR: [`...ocr.md`](../../projects/yuan_chonghuan_death/sources/processed/mingshi_juan259_yuanchonghuan_execution_n196.ocr.md)
- checked against the Wikisource text of 明史/卷259 (https://zh.wikisource.org/wiki/明史/卷259).

**Why it is evidence — and why not more.** The *Ming shi* is the official dynastic history, compiled under the Qing (1739). It is late (a century after the event) and its 反間計 story has a political interest in making the Ming emperor look deceived. So I use it for the undated sequence of events and the fact of the execution, not as a verbatim transcript of what was said in 1630.

## Evidence 2 — the *Chongzhen changbian* 崇禎長編, 3rd year, 8th month, 16th day

**What it says.** ``未刻，上御平臺，召輔臣并……諭以袁崇煥付托不效，專恃欺隱，以市米則資盜，以謀欵則斬師，縱敵長驅，頓兵不戰，援兵四集，盡行遣散，及兵薄城下，又潛携喇麻，堅請入城，種種罪惡，命刑部會官磔示……'' (the rest orders the exile of his family, with the death penalty commuted).

**Where it is.** The 史語所藏鈔本崇禎長編 entry, Korean Institute of History's Ming–Qing shilu database: https://sillok.history.go.kr/mc/id/msilok_014_0040_0050_0080_0160_0010 (崇禎三年 八月 十六日).

**Why it is evidence — and why not more.** It is a chronological court record that reports the emperor's charges the same month and orders the execution. But it is a hand-copied manuscript (鈔本), and the text is the throne's own words — it tells me what the court *said* were the reasons, not whether they were true.

## Evaluation

Both sources put the execution in the eighth month of 1630 and describe it as 磔; both involve the charge of 謀叛/欽案 settled by the judicial offices; both agree the family was exiled and the property confiscated. They differ in framing: the *Changbian* records the emperor's case for guilt (selling grain, killing without authority, refusing battle); the *Ming shi* records the verdict but adds 天下冤之 and a story that the emperor was tricked. For that reason my answer separates **fact** (date, manner, sentence) from **interpretation** (guilt). The exact date (16th of the 8th month) comes from the *Changbian*; the *Ming shi* only gives the month. A reader should not treat the later 反間計 narrative as documented fact.

- One more contemporary-style witness, 崇禎實錄, is quoted in a secondary article (凤凰网 2009, https://news.ifeng.com/history/minjianshuoshi/wzbc/200911/1116_7379_1437998_1.shtml) with the same month and a sentence on Qian Longxi. I did not read its scan, so I treat it as a lead, not a third piece of evidence.

## How the OCR was done

The leaf is a vertical, right-to-left, traditional-character 四庫全書 page. Internet Archive's own OCR (tesseract 5.3.0, `-l chi_sim`) produced unusable text (``gs 芝 过 及 本 / 去 式 殉 人 名 民 于`` etc.), so it genuinely needed re-OCR.

Order attempted (as assigned):

1. **LLM API — OpenRouter:** the script is `projects/yuan_chonghuan_death/code/ocr_openrouter.py`; the configured key returned `401 Missing Authentication header` even for a deliberately bogus key, so the gateway was unusable.
2. **LLM API — DeepSeek:** the endpoint answered, but no `DEEPSEEK_API_KEY` was available at that time (the workspace `.env` was empty), so this also failed.
3. **Agent vision (last resort):** I read the page image directly, column by column from right to left, typed the columns and added punctuation separately (the print has none).

Tricks and problems: (a) keep the column order explicit in the file, because a machine reader will otherwise concatenate lines wrong; (b) compare every character with a known transcription of the same passage (Wikisource 明史/卷259) — three editorial variants appeared: 讎/仇, 黨/党, 史褷; (c) mark nothing as certain that I could not match — here every character matched; (d) do not trust the archive's own OCR for vertical Chinese. The transcribed text, the character-level check and the method are recorded in [`sources/processed/...ocr.md`](../../projects/yuan_chonghuan_death/sources/processed/mingshi_juan259_yuanchonghuan_execution_n196.ocr.md).

## Files

| Item | Location |
| --- | --- |
| scan (2345×3139, SHA-256 `88CC…5EED`) | `projects/yuan_chonghuan_death/sources/raw/mingshi_juan259_yuanchonghuan_execution_n196.jpg` |
| OCR text + method + check | `projects/yuan_chonghuan_death/sources/processed/mingshi_juan259_yuanchonghuan_execution_n196.ocr.md` |
| OCR attempt script | `projects/yuan_chonghuan_death/code/ocr_openrouter.py` |
