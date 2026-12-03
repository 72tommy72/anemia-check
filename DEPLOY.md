# نشر Anemia Check على Hugging Face Spaces (مجاني، من غير كارت)

المشروع كله (فرونت + باك + موديل) بيترفع في **Space** واحد بنظام Docker على
Hugging Face — مجاني تماما ومش بيطلب كارت. قاعدة البيانات على **MongoDB Atlas M0** (مجاني).

الوقت المتوقع: حوالي 30 دقيقة.

---

## 1) قاعدة البيانات — MongoDB Atlas

نفس خطوات Render بالظبط (لو عملتها قبل كدا، الرابط جاهز عندك):

1. https://cloud.mongodb.com → حساب → **Cluster** جديد **M0 (Free)**.
2. **Database Access**: مستخدم وباسورد (احفظهم).
3. **Network Access**: **Allow Access from Anywhere** (0.0.0.0/0).
4. **Connect → Drivers → Node.js**: انسخ الرابط، شكله:
   `mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/anemia`

## 2) حساب Hugging Face + الـ Space

1. اعمل حساب على https://huggingface.co/join وأكّد الإيميل.
2. من https://huggingface.co/new-space :
   - **Space name:** `anemia-check`
   - **SDK: Docker** (اختار Docker من القايمة، مش Gradio)
   - **Hardware: CPU basic (FREE)**
   - **Visibility: Public** (عشان الناس تشوفه من البورتفوليو)
3. بعد الإنشاء، رابط التطبيق هيبقى بالشكل ده:
   `https://USERNAME-anemia-check.hf.space`
   (USERNAME هو اسم المستخدم بتاعك على الموقع. اسم الريبو: `https://huggingface.co/spaces/USERNAME/anemia-check`)

## 3) المتغيرات (Secrets)

في صفحة الـ Space: **Settings → Variables and secrets → New secret** وضيف دول واحد واحد:

| المفتاح | القيمة |
| --- | --- |
| `MONGODB_URI` | رابط Atlas من خطوة 1 |
| `JWT_ACCESS_SECRET` | نص عشوائي طويل (الأمر تحت) |
| `PUBLIC_BASE_URL` | `https://USERNAME-anemia-check.hf.space` |
| `FRONTEND_URL` | نفس الرابط |
| `TRUST_PROXY` | `1` |
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `465` |
| `SMTP_SECURE` | `true` |
| `SMTP_USER` | إيميل الجيميل بتاعك |
| `SMTP_PASS` | App Password من https://myaccount.google.com/apppasswords (من غير مسافات) |
| `MAIL_FROM` | `Anemia Check <إيميلك@gmail.com>` |
| `ENABLE_API_DOCS` | `true` |
| `RATE_LIMIT_ENABLED` | `true` |

طلّع الـ JWT_SECRET بالأمر ده:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

> ضيف الـ Secrets الأول وبعدين ارفع الكود، عشان أول build يشتغل صح.

## 4) رفع الكود على الـ Space

من فولدر المشروع على جهازك (النسخة اللي فيها Dockerfile وREADME الجديدين):

```bash
git remote add hf https://huggingface.co/spaces/USERNAME/anemia-check
git push hf main --force
```

- `--force` عادي هنا لأن الـ Space لسه جديد ومفيهوش غير README افتراضي.
- أول مرة هيسألك على Username وPassword:
  - **Username:** اسم المستخدم على Hugging Face
  - **Password:** Access Token — اعمله من https://huggingface.co/settings/tokens (نوع **Write**) وانسخه.

## 5) المتابعة والتجربة

1. افتح صفحة الـ Space → تاب **Logs** وشوف الـ build (أول مرة 5–10 دقايق بيسطّب مكتبات بايثون).
2. لما الحالة تبقى **Running** افتح `https://USERNAME-anemia-check.hf.space`.
3. اعمل حساب بإيميلك الحقيقي → أكّد من الإيميل → ارفع صورة جفن وشوف النتيجة (من غير علامة Demo).
4. جرّب تبديل اللغة عربي/إنجليزي.

## ملاحظات مهمة

- **ممنوع** تشغّل `npm run db:seed` على النسخة المنشورة — حسابات التجربة باسورداتها معروفة.
- الخطة المجانية فيها **16GB رام** — الموديل والباك في نفس الـ container من غير مشاكل.
- الـ Space ممكن ينام لو مفيش زيارات ليومين تقريبا؛ أول زيارة بعدها بتصحيه (بتاخد حوالي دقيقة). ده طبيعي للمجاني.
- أي حاجة بتتخزن على القرص بتتمسح مع إعادة التشغيل — بس بياناتنا كلها في MongoDB، فمفيش مشكلة.
- **الموديل مش تشخيص طبي** (دقته حوالي 80%) — إخلاء المسؤولية موجود في الموقع نفسه.

## في البورتفوليو

ضيف رابط `https://USERNAME-anemia-check.hf.space` على LinkedIn في قسم Projects
مع رابط ريبو GitHub، ووصف مختصر: React + Node.js (Express 5) + MongoDB + موديل
scikit-learn (Python) مرفوعين في Docker container واحد على Hugging Face Spaces.
