# ניהול הבית של משפחת לוי 🏠

אפליקציה ביתית פרטית לניהול משימות, ארונות, מדפים, פריטים ותמונות — בנויה ב-**Vite + React + Tailwind + Supabase**.

## ✨ פיצ'רים

- 🔐 קוד בית להגנה על הכניסה
- 👨‍👩‍👧‍👦 בחירת/יצירת משתמש ביתי (ללא סיסמה)
- ✅ ניהול משימות מלא (סטטוסים, עדיפויות, קטגוריות, שיוך)
- 📦 ניהול אזורי אחסון, פריטים, ותמונות
- 🔍 חיפוש פריטים
- 📜 יומן שינויים אוטומטי
- 📱 PWA מותקן בנייד
- 🌍 עברית מלאה + RTL

## 🚀 התקנה והרצה

### 1. התקנת חבילות

```bash
npm install
```

### 2. יצירת פרויקט Supabase

1. כנסו ל-[supabase.com](https://supabase.com) → **New Project**
2. בחרו שם (לדוגמה `home-levi`) ואזור Europe West
3. סיסמת מסד נתונים חזקה → **Create**
4. המתינו ~2 דקות

### 3. הרצת ה-SQL

1. ב-Supabase → **SQL Editor** → **New query**
2. פתחו את `supabase/schema.sql` → העתיקו את כל התוכן → הדביקו → **RUN**

### 4. יצירת Storage Bucket לתמונות

1. ב-Supabase → **Storage** → **New bucket**
2. שם: `household-images`
3. **Public bucket**: ✅ סמנו
4. **Create bucket**

הוסיפו policy בסיסי (SQL Editor):

```sql
create policy "public_read_household_images"
on storage.objects for select
using (bucket_id = 'household-images');

create policy "anon_upload_household_images"
on storage.objects for insert
with check (bucket_id = 'household-images');

create policy "anon_delete_household_images"
on storage.objects for delete
using (bucket_id = 'household-images');
```

### 5. הגדרת משתני סביבה

1. העתיקו את `.env.example` ל-`.env.local`
2. ערכו את `.env.local`:

```env
VITE_HOUSEHOLD_ACCESS_CODE=levy2024
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```

את ה-URL וה-anon key תמצאו ב-Supabase → **Project Settings → API**.

### 6. הרצה מקומית

```bash
npm run dev
```

פתחו: **http://localhost:3000**

## 📲 התקנה כ-PWA בנייד

- **iOS**: פתחו ב-Safari → שתפו → "הוסף למסך הבית"
- **Android**: פתחו ב-Chrome → תפריט → "התקנה"

## 🌐 פריסה ל-Vercel

1. דחפו את הקוד ל-GitHub
2. כנסו ל-[vercel.com](https://vercel.com) → **New Project** → בחרו את ה-repo
3. בלשונית **Environment Variables** הוסיפו:
   - `VITE_HOUSEHOLD_ACCESS_CODE`
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. **Deploy**

⚠️ **חשוב**: לאחר הפריסה, ב-Project Settings של Vercel תחת **Build & Development** ודאו ש-**Framework Preset = Vite**.

## 🗂️ מבנה הפרויקט

```
src/
├── App.jsx                    Router
├── main.jsx                   Entry point
├── index.css                  Tailwind + עיצוב גלובלי
├── lib/
│   ├── supabase/client.js     Supabase client
│   ├── constants.js           תוויות וצבעים
│   ├── utils.js               פונקציות עזר
│   └── activity.js            לוגר שינויים
├── contexts/
│   └── UserContext.jsx        זיהוי משתמש נוכחי
├── hooks/
│   └── useToast.jsx           הודעות
├── components/
│   ├── ui/                    LoadingState, EmptyState, ...
│   ├── auth/                  HouseholdGate, UserAvatar
│   ├── layout/                Header, BottomNav, AppLayout
│   ├── tasks/                 TaskCard, TaskForm, TaskFilters
│   ├── storage/               StorageAreaCard, StorageItemList, ...
│   └── activity/              ActivityLogList
└── pages/
    ├── UnlockPage.jsx
    ├── SelectUserPage.jsx
    ├── DashboardPage.jsx
    ├── MyTasksPage.jsx
    ├── AllTasksPage.jsx
    ├── NewTaskPage.jsx
    ├── EditTaskPage.jsx
    ├── StorageListPage.jsx
    ├── StorageDetailPage.jsx
    ├── NewStorageAreaPage.jsx
    ├── EditStorageAreaPage.jsx
    ├── SearchItemsPage.jsx
    ├── ActivityPage.jsx
    └── SettingsPage.jsx
```

## 🔒 אבטחה

ה-MVP משתמש ב-Supabase anon key שמותר לקרוא ולכתוב לכל הטבלאות. ההגנה מבוססת על:
1. ה-URL של האפליקציה (סודי)
2. קוד הבית (נמצא ב-env)
3. RLS עם policy "allow_all" (פתוח)

לגרסה מאובטחת יותר, ניתן לעבור ל-Supabase Auth עם משתמשים מלאים ולעדכן את ה-RLS policies לפי `auth.uid()`.

## 🐛 פתרון תקלות

| תקלה | פתרון |
|------|--------|
| "Supabase env vars are missing" | צרו `.env.local` עם הערכים הנכונים והפעילו מחדש את `npm run dev` |
| "קוד הבית לא הוגדר" | חסר `VITE_HOUSEHOLD_ACCESS_CODE` ב-`.env.local` |
| תמונות לא עולות | ודאו שיצרתם bucket בשם `household-images` כ-Public |
| מסך לבן | פתחו DevTools → Console — בדרך כלל זו שגיאת env או שהטבלאות לא נוצרו |

## 📜 רישיון

פרויקט פרטי למשפחת לוי.
