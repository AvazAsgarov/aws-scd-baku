# AWS Student Community Day Odlar Yurdu

[![CI](https://github.com/AvazAsgarov/aws-scd-baku/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/AvazAsgarov/aws-scd-baku/actions/workflows/ci.yml)

Tələbələrin Odlar Yurdu Universitetində keçirdiyi AWS gününün saytı. Tədbir 2027-ci ilin aprelində olacaq, dəqiq gün hələ təsdiqlənməyib.

**Sayt: https://aws-scd-baku.vercel.app**

*In English: the website of a student-run AWS day at Odlar Yurdu University in Baku, April 2027. The site is in English, this page is in Azerbaijani. For the code, read [AGENTS.md](AGENTS.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).*

![Saytın başlanğıcı: tədbirin adı, nöqtələrdən qurulmuş qlobus və Bakının silueti](docs/images/hero.webp)

| Proqram | Telefonda |
| --- | --- |
| <img src="docs/images/schedule.webp" alt="Üç zalın proqramı cədvəl şəklində" width="620"> | <img src="docs/images/phone.webp" alt="Saytın telefonda görünüşü" width="180"> |

## Saytda nə var

- **Plan.** Ziyarətçi proqramdan sessiya seçir və öz planını yığır. Eyni vaxtda olan iki sessiyadan biri qalır. Plan ziyarətçinin öz brauzerində saxlanır.
- **Paylaşım kartı.** Altı dizayn, üç rəng, post və story ölçüsü. Yazılan ad və şəkil heç yerə göndərilmir.
- **Nöqtələr.** Qlobus, gün sayğacı və mövzu şəkilləri eyni nöqtə üslubundadır. Hamısı kodla çəkilir.
- **Az kod.** Yalnız Next.js, React və React DOM. Verilənlər bazası, API və mühit dəyişəni yoxdur.
- **Hərəkəti azaltmaq.** Cihazda bu seçim açıqdırsa, animasiyalar dayanır, məzmun isə tam görünür.

Bir də ana səhifədə klaviaturada bir şəhərin adını yazın. Hansı şəhər olduğunu tapmaq çətin deyil.

## Kompüterdə işə salmaq

[Node.js](https://nodejs.org) 22 və ya daha yeni versiya lazımdır.

```bash
git clone https://github.com/AvazAsgarov/aws-scd-baku.git
cd aws-scd-baku
npm install
npm run dev
```

Sonra brauzerdə http://localhost:3000 ünvanını açın.

## Nəyi harada dəyişmək olar

| Nə | Harada |
| --- | --- |
| Tarix, linklər, sessiyaların saatı və zalı | `lib/event.ts` |
| Saytın yazıları, sessiyaların adı, suallar | `lib/text.ts` |
| Spikerlər | `lib/speakers.ts`, şəkillər `public/spikerler/` |
| Sponsorlar | `lib/sponsors.ts`, loqolar `public/logo/` |
| Rənglər və ümumi üslub | `app/globals.css` |
| Bölmələrin sırası | `app/page.tsx` |
| Xəritə | `scripts/map.mjs`, sonra `npm run map` |
| Paylaşım şəkli | `scripts/assets.mjs`, sonra `npm run assets` |

Məzmun üçün addımlar və hazır nümunələr [docs/CONTENT.md](docs/CONTENT.md) faylındadır.

## Sənədlər

| Sənəd | Nə üçün |
| --- | --- |
| [docs/HANDOVER.md](docs/HANDOVER.md) | Layihəyə yeni qoşulanlar: vəziyyət, qərarlar, çatışmayanlar |
| [docs/CONTENT.md](docs/CONTENT.md) | Tarixi, spikeri, sponsoru və yazıları dəyişmək |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Bir neçə nəfər birlikdə işləmək, pull request, buraxılış |
| [docs/DEPLOY.md](docs/DEPLOY.md) | Saytı yayımlamaq və geri qaytarmaq |
| [docs/DESIGN.md](docs/DESIGN.md) | Dizayn qaydaları (ingiliscə) |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Kodun quruluşu (ingiliscə) |
| [AGENTS.md](AGENTS.md) | AI alətləri üçün qaydalar (ingiliscə). [CLAUDE.md](CLAUDE.md) də bu fayla baxır |
| [CHANGELOG.md](CHANGELOG.md) | Versiyalarda nə dəyişib |
| [.github/SECURITY.md](.github/SECURITY.md) | Təhlükəsizlik problemini bildirmək |

## Yayımlamaq

Sayt Vercel-dədir. Vercel layihəsinə girişi olan şəxs `main` branch-indən yayımlayır:

```bash
npx vercel --prod
```

İlk dəfədirsə, əvvəl [docs/DEPLOY.md](docs/DEPLOY.md) faylını oxuyun.

## Müəlliflər və hüquqlar

- Təşkilatçılar: Odlar Yurdu Universiteti, OYU Startup and Incubation Center və OYU-dakı AWS Student Builder Group.
- Kod: [1brah1m0f](https://github.com/1brah1m0f) ilk versiyanı, [AvazAsgarov](https://github.com/AvazAsgarov) yeni dizaynı yazıb.
- Xəritə: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
- Şrift: Geologica, SIL Open Font License 1.1.

Layihənin lisenziyası hələ yoxdur. Kod, şəkillər və loqolar ayrı-ayrı sahiblərə məxsusdur. Onları başqa yerdə istifadə etmək üçün sahibindən icazə alın.
