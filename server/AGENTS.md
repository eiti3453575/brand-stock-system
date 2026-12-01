# AGENTS.md — הנחיות ומוסכמות פיתוח לפרויקט (brand-stock-system)


## 1. סקירת הפרויקט וטכנולוגיות
מערכת צד שרת לניהול מותגים ומלאי מוצרים.
**סביבת ריצה ופריימוורק:** Node.js, Express 5 (עם תמיכה מלאה ב-ES6 Modules: import / export וסיומות .js).
**מסד נתונים:** MongoDB Atlas עם Mongoose.
**ולידציית קלט:** Joi.
**אימות והרשאות:** JWT (jsonwebtoken) ו-bcryptjs.
**ניהול משתני סביבה:** שימוש בדגל המובנה --env-file=.env של Node.js (ללא ספריית dotenv) וריכוז המשתנים בקובץ config/env.js.
**בדיקות יחידה (Unit Testing):** שימוש במנוע הבדיקות המובנה של Node.js (node --test ו-node:assert/strict).
## 2. מבנה תיקיות הפרויקט (server/)
כל קובץ חדש שנוצר בפרויקט חייב להישמר במיקום המתאים ובאותיות קטנות (camelCase) תואמות בדיוק:
config/ — קובצי הגדרות מערכת ומשתני סביבה (env.js).
models/ — סכמות ומודלים של Mongoose (שם הקובץ באות קטנה ביחיד, למשל: brand.js, product.js, user.js).
validations/ — סכמות ולידציה של Joi לבדיקת גוף הבקשה (req.body) (למשל: brandValidation.js, productValidation.js, userValidation.js).
controllers/ — לוגיקה עסקית ופעולות מול מסד הנתונים (למשל: brandControllers.js, productControllers.js, userControllers.js).
routes/ — הגדרת נתיבי API וחיבור מידלוורים (למשל: brandRoutes.js, productRoutes.js, userRoutes.js).
middlewares/ — מידלוורים רוחביים:
appError.js — מחלקה מותאמת לשגיאות תפעוליות (AppError היורשת מ-Error).
errorHandler.js — מידלוור מרכזי לטיפול בכל השגיאות.
validateMiddleware.js — מידלוור גנרי להרצת ולידציית Joi.
authMiddleware.js — אימות טוקן JWT מתוך כותרת Authorization והצמדת req.user.
roleMiddleware.js — בדיקת הרשאות לפי תפקיד המשתמש (authorizeRoles).
utils/ — פונקציות עזר (generateToken.js).
tests/ — בדיקות יחידה ואינטגרציה (*.test.js).
app.js — קובץ הכניסה הראשי של השרת, חיבור ל-MongoDB ורישום הנתיבים והמידלוורים.
## 3. עקרונות ומוסכמות קוד מחייבות
**טיפול בשגיאות (Express 5):**
אין לעטוף פונקציות async ב-Controllers בבלוקים מיותרים של try/catch.
בכל מקרה של שגיאה עסקית (כגון רשומה שלא נמצאה - 404, או קלט לא תקין - 400), יש לזרוק שגיאה באמצעות throw new AppError('הודעה', statusCode).
שגיאות שנזרקות נתפסות אוטומטית ועוברות אל errorHandler.js המרכזי (המטפל גם בשגיאות Mongoose כגון CastError, ValidationError ו-11000).
2. **קודי סטטוס ותגובות HTTP:**
בפעולות שליפה ועדכון (GET, PUT) אין לציין res.status(200) במפורש (הסטטוס חוזר כברירת מחדל דרך res.json(...)).
בפעולת יצירה (POST) יש להחזיר סטטוס 201 עם הרשומה שנוצרה.
בפעולת מחיקה (DELETE) יש להחזיר סטטוס 204 ללא גוף תשובה (res.status(204).send()).
3. **ולידציה (Joi):**
כל נתיב POST או PUT חייב לעבור דרך validate(schema) לפני ההגעה ל-Controller.
מידלוור הוולידציה משתמש בערך value שחוזר מ-schema.validate ומעדכן את req.body = value, או זורק AppError עם קוד 400 במקרה של שגיאה.
4. **מודלים וקשרי גומלין ב-MongoDB:**
קשרי גומלין בין ישויות עצמאיות (כגון Product המשויך ל-Brand) ממומשים באמצעות ref (mongoose.Schema.Types.ObjectId).
מידע השייך בלעדית לישות האב (כגון פריטי מלאי stockItems בתוך Product) ממומש כ-embedded.
לפני יצירה או עדכון של רשומה עם ref, חובה לוודא שהישות המקושרת אכן קיימת במסד הנתונים.
שימוש ב-.populate() מתבצע אך ורק בפעולות שליפה (GET) הזקוקות למידע המשולב, ולא בפעולות יצירה, עדכון או מחיקה.
5. **אבטחה ו-JWT:**
לעולם אין לקבל מזהה משתמש (userId) ישירות מגוף הבקשה (req.body) או מהפרמטרים — רק מתוך הטוקן המפוענח (req.user.id).
טוקן חסר או לא תקין מחזיר סטטוס 401, וחוסר הרשאה לתפקיד מחזיר סטטוס 403.
6. **ניקיון קבצים ומבנה הריפו:**
אין להעלות node_modules או קובצי package.json מחוץ לתיקיית server/.
אין להשאיר קובצי גיבוי או שכפולים בתיקיות הפרויקט.
## 4. בדיקות יחידה (Unit Testing) ו-Pre-commit (חובה לכל סוכן AI)
**כתיבת בדיקות לכל שינוי:** בכל יצירה או עדכון של פונקציה, מחלקה, סכמת ולידציה, Middleware או Controller — חובה לכתוב או לעדכן בדיקות יחידה רלוונטיות בתיקיית server/tests/ (כולל כיסוי של מקרי קצה ושגיאות).
**הרצת בדיקות לפני Commit:** חובה להריץ npm test מתוך תיקיית server/ לאחר כל שינוי ולפני ביצוע git commit.
**חסימת Commit בכישלון:** אם אחת או יותר מהבדיקות נכשלות (מחזירות שגיאה) — **אין לבצע commit** עד לתיקון מלא של הקוד או הבדיקה ומעבר תקין של 100% מהבדיקות.
## 5. כללי עבודה ב-Git ו-GitHub
**אין לעבוד או לדחוף ישירות לענף main.**
כל פיצ'ר, תיקון או תיעוד מתבצע בענף נפרד שנפתח מתוך main מעודכן.
מיזוג לענף main מתבצע אך ורק דרך Pull Request ולאחר אישור (Code Review) של השותפה.