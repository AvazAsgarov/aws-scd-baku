# Layihəyə kömək etmək

Yalnız yazı, spiker və ya sponsor dəyişirsinizsə, [docs/CONTENT.md](docs/CONTENT.md) kifayətdir. Kod yazmaq istəmirsinizsə, [issue açın](https://github.com/AvazAsgarov/aws-scd-baku/issues/new/choose), məlumatı biz əlavə edək.

Layihəyə yeni qoşulmusunuzsa, əvvəl [docs/HANDOVER.md](docs/HANDOVER.md) faylını oxuyun.

## İşi götürmək

1. [Issue siyahısına](https://github.com/AvazAsgarov/aws-scd-baku/issues) baxın. İş orada yoxdursa, yeni issue açın.
2. İşə başlamazdan əvvəl issue-da "Bunu mən edirəm" yazın. Yazmaq icazəniz varsa, özünüzü **Assignees** hissəsinə əlavə edin.
3. Üzərində başqası olan işi götürməyin, əvvəl ondan soruşun.
4. Davam edə bilmirsinizsə, issue-da yazın ki, başqası götürsün.

Bir sözün düzəlişi kimi kiçik iş üçün issue lazım deyil, birbaşa pull request açın.

## Addımlar

1. Saytı [README](README.md#kompüterdə-işə-salmaq) üzrə kompüterinizdə işə salın. Repozitoriyaya yazmaq icazəniz yoxdursa, əvvəlcə onu fork edin və öz fork-unuzu klonlayın.
2. `main` branch-indən yeni branch açın:

   ```bash
   git switch main
   git pull
   git switch -c content/sponsor-acme
   ```

3. Dəyişikliyi edin və saytda baxın: həm geniş ekranda, həm telefon enində.
4. Yoxlayın:

   ```bash
   npm run typecheck
   npm run build
   ```

5. Commit edin və branch-i göndərin:

   ```bash
   git add -A
   git commit -m "Add Acme to sponsors"
   git push -u origin content/sponsor-acme
   ```

6. GitHub-da `main` üçün pull request açın. Eyni iki yoxlama orada da işləyir.

## Branch adları

Kiçik ingilis hərfləri, sözlərin arasında defis:

| Başlanğıc | Nə üçün | Nümunə |
| --- | --- | --- |
| `content/` | Yazı, tarix, spiker, sponsor | `content/event-date` |
| `design/` | Görünüş | `design/faq-spacing` |
| `fix/` | Xəta | `fix/menu-on-iphone` |
| `feature/` | Yeni imkan | `feature/hall-directions` |
| `docs/` | Sənədlər | `docs/deploy-steps` |

## Commit və pull request

- Commit mesajı ingiliscə olsun, böyük hərflə başlasın və nəyin dəyişdiyini desin: `Add Acme to sponsors`, `Fix menu on small phones`.
- Bir pull request bir mövzu haqqında olsun. Böyük işi hissələrə bölün.
- Görünüş dəyişibsə, əvvəlki və sonrakı şəkli qoyun.
- İş yarımçıqdırsa, **Create draft pull request** seçin.
- `main` branch-inə birbaşa push etməyin.

## Yoxlama və birləşdirmə

- Hər dəyişikliyə müəllifdən başqa ən azı bir nəfər baxsın. Kimin baxacağı [.github/CODEOWNERS](.github/CODEOWNERS) faylındadır.
- Baxan şəxs saytı özü açıb yoxlayır. İrad yazanda nəyin niyə dəyişməli olduğunu desin.
- CI yaşıl olandan və razılıq veriləndən sonra **Squash and merge** ilə birləşdirin, branch-i silin.

## Kim nəyə qərar verir

Bir nəfər bir neçə rolu daşıya bilər.

| Rol | Qərar |
| --- | --- |
| Məzmun | Tarix, spiker, sponsor, proqram və yazılar. Təşkilatçılarla təsdiqi bu rol alır |
| Dizayn | Görünüş, hərəkət, [docs/DESIGN.md](docs/DESIGN.md) qaydaları |
| Kod | Quruluş, paketlər, sürət, [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Buraxılış | Nə vaxt yayımlanır, versiya nömrəsi, Vercel, geri qaytarma |

Razılaşmaq olmursa, müzakirəni issue-da yazın. Son sözü mövzuya aid rol deyir. Artıq verilmiş qərarlar [docs/HANDOVER.md](docs/HANDOVER.md) faylındadır. Onları dəyişmək üçün əvvəl issue açın.

## Konflikt olanda

Ən çox `lib/text.ts`, `lib/event.ts` və `CHANGELOG.md` fayllarında olur, çünki onları hamı dəyişir.

```bash
git switch content/sponsor-acme
git fetch origin
git merge origin/main
```

Fork-da işləyirsinizsə, əvvəl GitHub-da fork-un səhifəsində **Sync fork** düyməsini basın.

Git konflikt olan yerləri `<<<<<<<` və `>>>>>>>` ilə göstərir. Hər iki tərəfin dəyişikliyini oxuyun, lazım olanı saxlayın, işarələri silin. Başqasının yazdığını anlamırsınızsa, silmədən əvvəl ondan soruşun. Sonra:

```bash
npm run typecheck
npm run build
git add -A
git commit
git push
```

- `package-lock.json` faylını əl ilə düzəltməyin. `package.json` düzələndən sonra `git checkout origin/main -- package-lock.json` və `npm install` işlədin.
- `public/baki.svg`, `public/cover.jpg` və `public/map.svg` kodla çəkilir. Skriptdəki konflikti həll edin, sonra `npm run assets` və ya `npm run map` işlədin.

## Göndərməzdən əvvəl

- [ ] `npm run typecheck` və `npm run build` xətasız keçir.
- [ ] Sayt geniş ekranda və telefon enində düzgün görünür.
- [ ] Təsdiqlənməmiş spiker, sponsor, rəqəm və ya tarix yoxdur.
- [ ] Şəkil və ya loqo sahibinin icazəsi ilə qoyulub.
- [ ] Saytın yazıları `lib/text.ts` faylındadır, komponentin içində deyil.
- [ ] Kodun şərhləri ingiliscədir.
- [ ] Yeni paket yoxdur və ya issue-da razılaşdırılıb.
- [ ] Ziyarətçi dəyişikliyi görəcəksə, [CHANGELOG.md](CHANGELOG.md) faylında "Hələ buraxılmayıb" altına bir sətir yazılıb.
- [ ] Sənəddə yazılan nəsə dəyişibsə, sənəd də yenilənib.

Görünüşü dəyişirsinizsə, əvvəl [docs/DESIGN.md](docs/DESIGN.md), kodun quruluşu üçün [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) faylını oxuyun. AI aləti ilə işləyənlər üçün [AGENTS.md](AGENTS.md) var. Alətin yazdığına da siz cavabdehsiniz, göndərməzdən əvvəl oxuyun.

## Buraxılış

Bunu buraxılış roluna cavabdeh olan şəxs edir.

1. Versiyanı seçin. Yazı və düzəliş: `2.0.1`. Yeni imkan: `2.1.0`. Sayt başdan dəyişibsə: `3.0.0`.
2. Yeni branch-də nömrəni dəyişin. Əmr `package.json` və `package-lock.json` fayllarını birlikdə yeniləyir:

   ```bash
   git switch main
   git pull
   git switch -c release-2.0.1
   npm version 2.0.1 --no-git-tag-version
   ```

3. `CHANGELOG.md` faylında "Hələ buraxılmayıb" altındakı sətirləri yeni versiyanın altına köçürün, tarixi yazın.
4. Pull request açın və birləşdirin.
5. Saytı [docs/DEPLOY.md](docs/DEPLOY.md) üzrə yayımlayın və yoxlayın. Vercel bu repozitoriyaya qoşulubsa, birləşdirmə özü yayımlayır.
6. Sayt düzgün işləyirsə, tag qoyun:

   ```bash
   git switch main
   git pull
   git tag v2.0.1
   git push origin v2.0.1
   ```
