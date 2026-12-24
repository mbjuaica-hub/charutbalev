# תפילה חרוטה – tfilacharuta.co.il

אתר סידורים בחריטה אישית של M.B JUDAICA.

- `assets/config.js` – הגדרות: טלפון, משלוח, קישור לגיליון המוצרים, קישור לתשלום.
- `data/products.json` – מוצרים זמניים, עד שמחברים את גיליון הגוגל.
- הזמנות: תשלום ב-SUMIT (`functions/api/pay.js`), ואחרי אישור התשלום (`functions/api/confirm.js`) ההזמנה נכנסת לגיליון ולמייל.
- בחירות חובה (נוסח, מידה וכו') מוגדרות גם ב-`assets/app.js` (MUST) וגם ב-`functions/api/pay.js`. לשנות בשניהם יחד.
- המחיר לתשלום מחושב מ-`data/products.json`, לכן לא למלא `productsCsvUrl` בלי לעדכן גם את `functions`.
