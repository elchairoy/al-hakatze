# על הקשקש (Al HaKashkash) 🎯🔥

משחק טריוויה מרובה-משתתפים בעברית (`RTL`), מותאם במיוחד לטלפון הנייד!
בכל סיבוב יש קו גבול מספרי (למשל: סרט שיצא לפני 1989, עיר צפונית לירושלים, בעל חיים שחי פחות מ-80 שנה). השחקנים צריכים לתת תשובה שמתקרבת כמה שיותר לגבול — **בלי לחצות אותו**.

---

## הרצה מקומית מיידית (ללא צורך במפתחות API)

המשחק כולל מצב מקומי מובנה (`Local / Demo Mode`) עם `BroadcastChannel` ובוטים לדוגמה:

```bash
npm install
npm run dev
```

- פתחו שני טאבים בדפדפן כדי לשחק מול עצמכם, או לחצו בלובי על **"הוסף בוט לבדיקה"** כדי לשחק מיד לבד.

---

## שלב 1: חיבור חינמי ל-Firebase Firestore (למשחק עם חברים מהטלפון)

1. היכנסו ל-[Firebase Console](https://console.firebase.google.com/) והתחברו עם חשבון Google.
2. לחצו על **Create a project** (או Add project), תנו שם לפרויקט (למשל `al-hakatze`) ולחצו Continue עד ליצירה.
3. בתפריט הצד היכנסו ל-**Build > Firestore Database** ולחצו **Create database**.
4. בחרו מיקום קרוב (למשל `eur3` או `europe-west1`), ובשלב הכללים בחרו **Start in test mode** (או הדביקו את הכללים למטה) ולחצו **Enable**.
   - **כללי אבטחה מומלצים ב-Firestore Rules (לשונית Rules):**
     ```
     rules_version = '2';
     service cloud.firestore {
       match /databases/{database}/documents {
         match /dailyBoards/{boardId} {
           allow read, write: if true;
         }
       }
     }
     ```
5. חזרו למסך הראשי של הפרויקט (Project Overview), לחצו על אייקון ה-**Web (`</>`)** כדי להוסיף אפליקציית Web, תנו לה שם ולחצו **Register app**.
6. העתיקו את הערכים מתוך `firebaseConfig` (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).
7. צרו קובץ `.env` בתיקיית הפרויקט (על בסיס `.env.example`) והדביקו בו את הערכים:
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
8. הפעילו מחדש את `npm run dev` — בחלק העליון של המסך תופיע תגית **"אונליין"** בירוק!

---

## שלב 2: העלאה חינמית לאוויר (Vercel או Netlify)

### אפשרות א': Vercel (מומלץ ומהיר)
1. העלו את תיקיית הפרויקט ל-GitHub (או התקינו Vercel CLI: `npm i -g vercel`).
2. היכנסו ל-[vercel.com](https://vercel.com), לחצו **Add New Project** ובחרו את ה-Repo.
3. תחת **Environment Variables**, הוסיפו את 6 משתני הסביבה (`VITE_FIREBASE_API_KEY` וכו') שהעתקתם מ-Firebase.
4. לחצו **Deploy**. תוך כדקה תקבלו כתובת HTTPS שאפשר לשלוח ישר בוואטסאפ!

### אפשרות ב': Netlify
1. היכנסו ל-[app.netlify.com](https://app.netlify.com) ולחצו **Add new site > Import an existing project**.
2. הגדירו:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
3. תחת **Site configuration > Environment variables** הוסיפו את 6 משתני ה-`VITE_FIREBASE_*`.
4. לחצו **Deploy site**.

---

## בדיקות ופקודות שימושיות

- `npm test` — הרצת בדיקות היחידה (התאמה עברית, חישוב ניקוד, תקינות מאגר השאלות)
- `npm run lint` — בדיקת לינטר
- `npm run build` — בניית גרסת פרודקשן (`tsc -b && vite build`)
