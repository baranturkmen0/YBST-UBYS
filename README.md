# Öğrenci Portalı

UBYS benzeri bu örnek uygulamada öğrenciler Supabase Auth ile giriş yapar, kayıtlı oldukları dersleri ve sınav notlarını görüntüler. Next.js, oturumu sunucuda doğrular. Supabase RLS politikaları her öğrenciye kendi kayıtlarını gösterir.

## Kurulum

1. Node.js 20.9 veya daha yeni bir sürümle `npm ci` çalıştır.
2. `.env.example` dosyasını `.env.local` olarak kopyala. Supabase proje URL'sini ve publishable anahtarını ekle.
3. `supabase/migrations` altındaki migration'ı hedef Supabase projesine uygula. Migration 50 hayalî öğrenci, 6 ders, 150 ders kaydı ve 300 sınav notu oluşturur.
4. Supabase Dashboard → Authentication → Users bölümünde e-posta ve şifreyle bir test kullanıcısı oluştur. Kullanıcının UUID'sini ilgili öğrenciye bağlamak için SQL Editor'da aşağıdaki sorguyu çalıştır. Her öğrenci için en fazla bir Auth hesabı bağlanabilir.
5. `npm run dev` ile uygulamayı aç. `/panel` giriş isteyecek. `/api/notlar` oturumsuz isteklere 401 döndürecek.

```sql
update public.portal_students
set user_id = 'KULLANICI_UUID'
where student_number = '20260001';
```

## Vercel

GitHub deposunu Vercel'e Next.js projesi olarak içe aktar. Vercel ortam değişkenlerine `.env.example` içindeki iki değeri ekle. Sunucuya özel Supabase anahtarları uygulama için gerekmiyor. Bir öğrenci oturumuyla paneli ve not API'sini doğrula.
