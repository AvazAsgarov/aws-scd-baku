# Layihəni təhvil almaq

Son yeniləmə: 31 dekabr 2026. Vəziyyət dəyişəndə bu səhifəni də yeniləyin.

## Layihə nədir

AWS Student Community Day Odlar Yurdu tədbirinin bir səhifəlik saytı. Tələbələr burada proqrama baxır, plan yığır və dostlarını çağırır, şirkətlər sponsorluq üçün yazır. Tədbir 2027-ci ilin aprelində Odlar Yurdu Universitetindədir.

Kod Next.js və TypeScript ilə yazılıb. Verilənlər bazası və admin paneli yoxdur: hər dəyişiklik kodda edilir və yenidən yayımlanır.

## Bugünkü vəziyyət

- Yeni dizayn (2.0.0) 27 dekabr 2026-da `main` branch-inə birləşib.
- Repozitoriya bütün tarixçəsi ilə `1brah1m0f/aws-scd-baku` ünvanından `AvazAsgarov/aws-scd-baku` ünvanına köçürülüb. İş yalnız yenisində davam edir.
- https://aws-scd-baku.vercel.app 31 dekabrda yoxlanıb: yeni dizaynı göstərir, amma "Source code" linki hələ köhnə repozitoriyanı açır. Növbəti yayımlama bunu düzəldəcək.
- Vercel yeni repozitoriyaya qoşulmayıb. Vercel layihəsinə girişi olan şəxs saytı əl ilə yayımlayır və ya repozitoriyanı qoşur: [DEPLOY.md](DEPLOY.md).
- Saytda bir spiker var: Avaz Asgarov. Mövzusu hələ yazılmayıb.
- Avtomatik test yoxdur. CI yalnız `typecheck` və `build` yoxlayır.

## Verilmiş qərarlar

| Qərar | Səbəb və nəticə |
| --- | --- |
| Sayt yalnız ingiliscədir | Hər yazı bir dildə saxlanır. Azərbaycan dilindəki köhnə mətn tarixçədədir: [ARCHITECTURE.md](ARCHITECTURE.md#history) |
| Nümunə spiker yoxdur | Ziyarətçi uydurma adı real spiker saya bilər. Siyahıya yalnız gələcəyini təsdiqləyən düşür |
| Sponsor hissəsində ziyarətçi heç nə yazmır və yükləmir | Bu hissə yalnız dəvət edir. "WHO IS NEXT?" şəkildir, yazı sahəsi deyil. Şirkətlər düymə ilə əlaqə saxlayır |
| Sponsorlar: Luhive, Replit Baku, Azerbaijan Startup Community | Üçü də təsdiqlənib. Yenisi təsdiqdən sonra əlavə olunur |

Dizayn qərarları [DESIGN.md](DESIGN.md), texniki qərarlar [ARCHITECTURE.md](ARCHITECTURE.md#performance-decisions) faylındadır.

## Nə çatmır

| Nə | Harada | Kimdən asılıdır |
| --- | --- | --- |
| Dəqiq tarix | `date`, [addımlar](CONTENT.md#tarix) | Təşkilatçılar |
| Spikerlər və mövzular | `lib/speakers.ts`, [addımlar](CONTENT.md#yeni-spiker) | Təşkilatçılar |
| Son proqram. Saatlar və mövzular dəyişə bilər | `lib/event.ts`, `lib/text.ts`, [addımlar](CONTENT.md#proqram) | Təşkilatçılar |
| Sponsorlar üçün forma və ya e-poçt. İndi düymə Instagram-ı açır | `sponsorUrl`, [addımlar](CONTENT.md#sponsor-linki) | Təşkilatçılar |
| Tədbirin öz Luhive səhifəsi. İndi düymə ümumi OYU səhifəsini açır | `registerUrl`, [addımlar](CONTENT.md#qeydiyyat-linki) | Təşkilatçılar |
| Real iPhone-da (Safari) və Firefox-da yoxlama | Siyahı: [DEPLOY.md](DEPLOY.md#yayımlayandan-sonra-yoxlamaq) | Kod |
| Lisenziya | Repozitoriyada `LICENSE` faylı yoxdur | Kodun müəllifləri |

## Haradan başlamaq

1. Saytı [README](../README.md#kompüterdə-işə-salmaq) üzrə işə salın.
2. [CONTRIBUTING.md](../CONTRIBUTING.md) faylını oxuyun və bir issue götürün.
3. Vercel layihəsinə kimin girişi olduğunu öyrənin.
