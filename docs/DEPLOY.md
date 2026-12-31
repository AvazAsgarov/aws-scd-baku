# Saytı yayımlamaq

Sayt Vercel-də https://aws-scd-baku.vercel.app ünvanındadır. Yayımlamaq üçün Vercel-dəki layihəyə giriş lazımdır. GitHub-a giriş kifayət etmir. Mühit dəyişəni və ya gizli açar lazım deyil.

## Kompüterdən yayımlamaq

İlk dəfə bu kompüterdə:

```bash
git clone https://github.com/AvazAsgarov/aws-scd-baku.git
cd aws-scd-baku
npx vercel login
npx vercel link
```

`link` hansı layihəyə qoşulmağı soruşur. `aws-scd-baku.vercel.app` ünvanı olan **mövcud** layihəni seçin. Yeni layihə yaratsanız, sayt başqa ünvanda açılar, köhnə ünvan dəyişməz. Layihə siyahıda yoxdursa, hesabınızın ona girişi yoxdur, sahibindən istəyin.

Hər yayımlamada:

```bash
git switch main
git pull
git status
npm ci
npm run typecheck
npm run build
npx vercel --prod
```

`git status` "nothing to commit, working tree clean" yazmalıdır. Vercel GitHub-dakı kodu yox, kompüterinizdəki qovluğu göndərir, yarımçıq dəyişiklik də sayta düşə bilər.

Canlı sayta toxunmadan baxmaq üçün `npx vercel` işlədin. O, ayrıca sınaq linki verir.

## GitHub-ı Vercel-ə qoşmaq

Qoşandan sonra `main` branch-inə düşən hər dəyişiklik özü yayımlanır, hər pull request üçün sınaq linki yaranır.

1. Vercel-də layihəni açın, **Settings**, sonra **Git** seçin.
2. **Connected Git Repository** hissəsində başqa repozitoriya varsa, **Disconnect** basın.
3. GitHub-ı seçin və `AvazAsgarov/aws-scd-baku` repozitoriyasını qoşun. Siyahıda görünmürsə, Vercel-in GitHub tətbiqinə bu repozitoriya üçün icazə verilməlidir. İcazəni repozitoriyanın sahibi verir.
4. **Settings**, **Environments**, **Production** hissəsində branch-in `main` olduğunu yoxlayın.
5. Kiçik bir dəyişikliyi `main` branch-inə birləşdirin və **Deployments** siyahısında göründüyünə baxın. Qoşmaq özü köhnə kodu yenidən yayımlamır.

Bilməli olduqlarınız:

- Fork-dan gələn pull request üçün sınaq linkinə Vercel layihəsinin üzvü icazə verir.
- Repozitoriya gizlidirsə (private) və Vercel-in Hobby planı işlədilirsə, yalnız Vercel hesabının sahibinin commit-ləri yayımlanır.

Ətraflı: [Vercel və Git](https://vercel.com/docs/git).

## Yayımlayandan sonra yoxlamaq

Səhifəni gizli pəncərədə açın:

- [ ] [Ana səhifə](https://aws-scd-baku.vercel.app) açılır, etdiyiniz dəyişiklik görünür.
- [ ] Qlobus fırlanır, dayandırmaq düyməsi işləyir.
- [ ] "Join on Luhive" düzgün səhifəni açır.
- [ ] Proqramda sessiya seçiləndə plana düşür, səhifəni yeniləyəndə qalır.
- [ ] Paylaşım kartı və proqram şəkli yüklənir.
- [ ] Spikerlərin şəkilləri, sponsorların loqoları və xəritə görünür.
- [ ] "Source code" bu repozitoriyanı açır.
- [ ] [Davranış qaydaları](https://aws-scd-baku.vercel.app/rules) açılır, olmayan ünvan 404 səhifəsini göstərir.
- [ ] Telefonda menyu işləyir, səhifə yana sürüşmür.
- [ ] Brauzerin konsolunda xəta yoxdur. "Hello from Baku" yazısı normaldır.

Köhnə loqo və ya spiker şəkli görünürsə, brauzer onu yadda saxlayıb. Fayla başqa ad verin, səbəbi [ARCHITECTURE.md](ARCHITECTURE.md#data-flow) faylındadır.

## Geri qaytarmaq

Yeni versiya xarabdırsa, əvvəl köhnəni qaytarın, səbəbi sonra axtarın.

1. Vercel-də layihənin əsas səhifəsində **Production Deployment** hissəsində **Instant Rollback** basın.
2. Əvvəlki versiyanı seçin, **Continue**, sonra **Confirm Rollback** basın.

Terminaldan da olar, ünvanı **Deployments** siyahısından götürün:

```bash
npx vercel rollback <deployment-url>
```

Hobby planında yalnız bir əvvəlki versiyaya qayıtmaq olur.

Sonra xətanı kodda düzəldin və ya dəyişikliyi pull request ilə geri götürün (GitHub-da birləşmiş pull request-də **Revert** düyməsi).

**Vacib:** geri qaytarandan sonra Vercel yeni versiyaları əsas ünvana özü çıxarmır. Düzəliş hazır olanda layihənin əsas səhifəsində **Manage** basın, yeni versiyanı seçin və **Confirm** ilə təsdiqləyin. Terminalda:

```bash
npx vercel promote <deployment-url>
```

Ətraflı: [Vercel, Instant Rollback](https://vercel.com/docs/instant-rollback).
