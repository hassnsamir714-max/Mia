# Mia AI

واجهة دردشة عربية مربوطة بـ Gemini.

## التشغيل على Vercel
1. خذ مفتاح API من Google AI Studio: https://aistudio.google.com/apikey
2. في vercel.com اختر Add New → Project واستورد هذا المستودع.
3. في Environment Variables أضف `GEMINI_API_KEY` (واختيارياً `GEMINI_MODEL`، الافتراضي `gemini-3.8-flash`).
4. اضغط Deploy.

> لا تضع المفتاح داخل أي ملف في المستودع.
> الرابط `/api/chat` عام، فأي شخص يصل إليه يستهلك من حصتك. أضف حماية أو حد طلبات قبل نشر الرابط على نطاق واسع.
