# Yuan Chonghuan's execution (1630) — week 2 project

Question: *When and why was Yuan Chonghuan 袁崇煥 executed, and do the sources agree on what happened?*

The answer is in [`508-coursework/week-02/answer.md`](../../508-coursework/week-02/answer.md)
(copy under `assignments/week-02/answer.md`).

## Materials

- `sources/raw/mingshi_juan259_yuanchonghuan_execution_n196.jpg` — scan of a *Siku quanshu*
  leaf of *Ming shi* juan 259 (Internet Archive `06057040.cn`, page/n196; 2345×3139,
  SHA-256 `88CC5C49…B00265EED`).
- `sources/processed/mingshi_juan259_yuanchonghuan_execution_n196.ocr.md` — OCR transcription,
  column order, the failed OpenRouter/DeepSeek attempts, and the character-level check.
- `code/ocr_openrouter.py` — the OpenRouter OCR attempt (returned 401).

## Method in one line

Internet Archive's own tesseract OCR was unusable for this vertical 四庫全書 page; the
configured LLM API keys were unavailable; the transcription was made by reading the scan
directly and checked character by character against the Wikisource transcription of 明史/卷259.

Second evidence: the *Chongzhen changbian* entry for 崇禎三年八月十六日 (Korean History
Institute's Ming–Qing shilu database), which records the emperor's charges and the order
「命刑部會官磔示」. See the answer for the URL and the evaluation of both sources.
