# Məzmunu dəyişmək

Bu sənəd tarixi, sponsoru, spikeri və ya yazını dəyişmək istəyənlər üçündür. Kod yazmağı bilmək lazım deyil.

Faktlar `lib/event.ts`, yazılar `lib/text.ts` faylındadır. Saytın dili ingiliscədir, ona görə yeni yazılar da ingiliscə olmalıdır.

Fayllara toxunanda:

- Dırnaqları, vergülləri və mötərizələri silməyin.
- Yazılar tək dırnaq (`'`) arasındadır. Yazının içində apostrof lazımdırsa, `’` işarəsini qoyun: `'You don’t need anything.'`. Adi `'` işarəsi kodu pozur.
- Dəyişiklikdən sonra `npm run dev` ilə sayta baxın, sonra `npm run typecheck` və `npm run build` işlədin.

Mündəricat: [tarix](#tarix), [qeydiyyat linki](#qeydiyyat-linki), [sponsor linki](#sponsor-linki), [yeni sponsor](#yeni-sponsor), [yeni spiker](#yeni-spiker), [proqram](#proqram), [suallar](#suallar), [tələbə sayı](#tələbə-sayı), [xəritə](#xəritə), [paylaşım şəkli](#paylaşım-şəkli)

## Tarix

`lib/event.ts` faylında `date` sətrini doldurun. Format il-ay-gün olmalıdır. `15.04.2027` kimi yazılsa, sayt yığılmayacaq.

```ts
date: '2027-04-15',
```

Bundan sonra özü dəyişənlər:

- Səhifənin başında "April 2027" əvəzinə dəqiq gün, "day to be announced" əvəzinə "09:00 to 17:30" yazılır.
- Sayğac ayın 1-nə yox, tədbir gününə qədər sayır. Təqvim günlərini Bakı vaxtı ilə sayır: bir gün əvvəl 1, həmin gün 0 göstərir. Yazısı da dəyişir: `T.days.day` (tək və cəm forması), tədbir günü `T.days.today`. Altındakı cümlə `T.days.textSet` olur. Tədbir günü bitəndən sonra sayğac səhifədən itir.
- Proqramda "My plan" hissəsində "Copy" düyməsinin yerinə "Add to calendar" gəlir. O, seçilmiş sessiyaları `.ics` faylı kimi endirir.
- Tədbir günü gedən sessiyanın yanında "on now" yazılır.
- Proqram şəklində və iştirakçı kartlarında dəqiq gün görünür.
- Axtarış sistemləri üçün təsvirə gün düşür, tədbir məlumatı (schema.org) əlavə olunur.

Əl ilə dəyişməli olduğunuz yerlər:

1. `lib/text.ts`, `faq.list`: "What date is it?" sualının cavabı hələ gün bilinmir deyir.

   ```ts
   ['What date is it?', 'It is on 15 April 2027. Doors open at 09:00.'],
   ```

2. `lib/text.ts`, `last`: səhifənin sonundakı yazı tarixin sonra deyiləcəyini yazır. Qeydiyyatın vəziyyətinə uyğun yazın.

   ```ts
   last: ['See you on 15 April', 'Join us on Luhive. We will tell you there when registration opens.'],
   ```

3. `scripts/assets.mjs`: paylaşım şəklindəki tarix ayrıca yazılıb. `'April 2027'` yazısını dəyişin, sonra `npm run assets` işlədin.

   ```js
   text('15 April 2027', 92, 402, 44, 700, HOT);
   ```

Saatlar da təsdiqlənibsə, `lib/text.ts` faylında `prog.note` ("The schedule is not final yet...") və `pic.note` ("Times may still change") yazılarını yeniləyin.

## Qeydiyyat linki

Tədbirin öz Luhive səhifəsi açılanda `lib/event.ts` faylında `registerUrl` sətrini dəyişin. Aşağıdakı ünvan nümunədir.

```ts
registerUrl: 'https://oyu.luhive.com/tedbirin-sehifesi',
```

Menyudakı "Join", səhifənin başındakı və sonundakı "Join on Luhive" düymələri bu linki açır. Düymələrin yazısı `lib/text.ts` faylında `nav.join` və `register` sətirlərindədir.

`registerUrl` boş olanda (`''`) iki düymənin yerinə "Registration opens soon" yazılır, menyudakı "Join" isə görünmür. Sətrin özünü silməyin.

## Sponsor linki

`sponsorUrl` boş olanda sponsorlar bölməsindəki düymə Instagram səhifəsini açır və üstündə "Message us on Instagram" yazılır. Forma və ya e-poçt ünvanı yazsanız, düymə onu açır və yazısı "Write to us" olur.

```ts
sponsorUrl: 'mailto:ad@example.com',
```

## Yeni sponsor

1. Loqonun fonu şəffaf olmalıdır, ən yaxşısı SVG faylıdır. Loqo açıq fonda göstərilir, ona görə ağ variantı görünməyəcək.
2. Faylı `public/logo/` qovluğuna qoyun. Adını kiçik hərflərlə, boşluqsuz yazın: `acme.svg`.
3. `lib/sponsors.ts` faylında siyahının sonuna, `];` işarəsindən əvvəl bir sətir əlavə edin:

```ts
{ id: 'acme', logo: 'acme.svg', alt: 'Acme', w: 240, h: 60, url: 'https://example.com', text: 'What the company does, in one short line' },
```

| Sahə | Mənası |
| --- | --- |
| `id` | Qısa ad, siyahıda təkrarlanmamalıdır |
| `logo` | `public/logo/` qovluğundakı faylın adı |
| `alt` | Şəkli görməyənlər üçün şirkətin adı |
| `w`, `h` | Loqo faylının öz eni və hündürlüyü. SVG-də `viewBox` sətrinin son iki rəqəmidir. Sayt loqonun ölçüsünü bu nisbətdən özü hesablayır, ona görə loqonun ətrafındakı boş yeri kəsin |
| `text` | Loqonun altındakı qısa izah |
| `url` | Şirkətin saytı. Məcburi deyil, yazılmasa loqo link olmur |
| `name` | Yalnız loqonun içində şirkətin adı yoxdursa. Ad loqonun yanında yazılır |

`name` yazanda `alt` boş qalsın, yoxsa ekran oxuyan proqram adı iki dəfə deyir:

```ts
{ id: 'acme', logo: 'acme.svg', alt: '', w: 96, h: 96, name: 'Acme', text: 'What the company does, in one short line' },
```

Sponsorlar siyahıdakı sıra ilə görünür. Onlardan sonra həmişə "WHO IS NEXT?" lövhəsi qalır. O, sadəcə yazıdır, ziyarətçi ora heç nə yaza bilmir. Yazıları `lib/text.ts` faylında `sp.next` və `sp.nextText` sətirlərindədir.

Mövcud loqonu dəyişəndə yeni fayla başqa ad verin. Brauzerlər köhnə şəkli ən azı bir gün yadda saxlayır.

## Yeni spiker

Yalnız gələcəyini təsdiqləyən spikerləri əlavə edin.

1. Şəkil portret olsun, nisbəti 4:5, eni təxminən 600 piksel (600 × 750). Başqa nisbətdə olsa, kənarları kəsilir. AVIF, WebP və ya JPG ola bilər.
2. Faylı `public/spikerler/` qovluğuna qoyun: `ad-soyad.webp`.
3. `lib/speakers.ts` faylında siyahıya əlavə edin:

```ts
{
  name: 'Ad Soyad',
  role: 'Cloud engineer',
  topic: 'Your first AWS project',
  session: 'cloud',
  photo: '/spikerler/ad-soyad.webp',
  link: 'https://www.linkedin.com/in/ad-soyad/',
},
```

`name` və `role` məcburidir, qalanları bilinməyəndə sətri silin. Şəkil olmasa, yerində spikerin adının baş hərfləri görünür.

- `session`: `lib/event.ts` faylındakı `PROGRAM` siyahısından sessiyanın `id`-si. Yazılanda spikerin adı proqramda, sessiyanın saatı və zalı isə spikerin yanında görünür. `id` səhv yazılsa, xəta çıxmır, sadəcə bunlar görünmür.
- `topic`: çıxışın mövzusu, yalnız sessiyanın adından fərqlidirsə. Yazılmasa, sessiyanın adı göstərilir. `session` da yoxdursa, sayt özü "We will post the topic soon" yazır.
- `link`: `https://` ilə başlayan tam ünvan, yoxsa sayt yığılmır. Yazısı ünvandan götürülür: LinkedIn, GitHub, Instagram, X, YouTube və Medium öz adı ilə, qalan saytlar `example.com` kimi görünür.

## Proqram

Saat və zal `lib/event.ts` faylında `PROGRAM` siyahısındadır:

```ts
{ id: 'panel', from: '16:00', to: '17:00', hall: 'main' },
```

Ad və izah `lib/text.ts` faylında, `sessions` hissəsində eyni `id` ilə yazılır:

```ts
panel: ['Panel: your first job', 'Companies and graduates talk, you ask questions'],
```

Yeni sessiya üçün hər iki sətir lazımdır. Biri çatmasa və ya `id`-lər fərqli olsa, `npm run typecheck` xəta göstərir.

- `hall`: `main` (Main hall), `ws` (Workshop) və ya `second` (Second hall).
- Saatlar 09:00 ilə 17:30 arasında və 10 dəqiqəlik addımla olmalıdır: `11:10` olar, `11:15` olmaz. Cədvəl bu addımla qurulub.
- Bir zalda iki sessiyanın saatı üst-üstə düşməsin.
- `wide: true`: hamı üçün olan hissə, cədvəldə bütün zalların eni boyu görünür (qeydiyyat, nahar).
- `all: true`: saatlarla açıq olan hissə, başqa sessiya ilə toqquşmur (networking).
- Mövcud `id`-ni dəyişməyin. İştirakçının planı onun brauzerində bu `id` ilə saxlanır, dəyişsə, sessiya plandan düşür.

Tədbirin başlama və ya bitmə saatı dəyişərsə, bu siyahı kifayət etmir. 09:00 və 17:30 ayrıca `lib/meta.ts`, `lib/text.ts`, `components/hero/Hero.tsx` və proqram cədvəlinin kodunda da yazılıb. Belə dəyişikliyi kod yazan biri ilə edin.

## Suallar

`lib/text.ts` faylında `faq.list` siyahısına sətir əlavə edin. Birinci yazı sual, ikinci cavabdır:

```ts
['Do I have to stay until the end?', 'No. Come to what interests you and leave when you want.'],
```

Suallar siyahıdakı sıra ilə görünür və təkrarlanmamalıdır.

## Tələbə sayı

"We expect 200+ students" cümləsi `lib/text.ts` faylında iki yerdədir: `about.facts` və `sp.ask`. Rəqəm dəyişəndə ikisini də yeniləyin.

## Xəritə

Xəritə hazır şəkildir (`public/map.svg`), küçələr OpenStreetMap-dən götürülür. Onu yalnız məkan dəyişəndə yeniləmək lazımdır.

1. `scripts/map.mjs` faylında `BOX` (xəritənin sərhədləri), `PLACES` (məkan və metroların koordinatları) və `QUERY` içində `way(290818692)` (universitet binasının OpenStreetMap nömrəsi) dəyərlərini dəyişin. Xəritədəki narıncı nişan həmin binanın öz konturudur. `PLACES.venue` binanın ortası olmalıdır, ad yazısı ora baxır. Binanın OpenStreetMap-də `amenity` qeydi olmalıdır, yoxsa narıncı çəkilmir.
2. İnternet qoşulu olanda işlədin:

   ```bash
   npm run map
   ```

3. Terminalda hər yer üçün iki rəqəm çıxacaq. Onları `lib/text.ts` faylında `place.pins` siyahısına `x` və `y` kimi yazın.

   ```ts
   { name: 'Ganjlik', x: 30.9, y: 42.4 },
   ```

4. Terminalda xəritənin ölçüsü 1400x788 deyilsə, `components/sections/Venue.tsx` faylında `height`, `components/sections/Venue.module.css` faylında isə `1400/788` və `1.777` (en ÷ hündürlük) dəyərlərini də dəyişin.
5. `lib/event.ts` faylında `mapUrl`, `lib/text.ts` faylında `host`, `address`, `place.metro` və `place.alt` yazılarını yeniləyin.

"Map data © OpenStreetMap contributors" yazısını silməyin, məlumatdan istifadənin şərtidir.

## Paylaşım şəkli

Saytın linki paylaşılanda `public/cover.jpg` görünür. Şəkli əl ilə çəkmək lazım deyil:

```bash
npm run assets
```

Bu əmr `public/cover.jpg` və şəhərin siluetini (`public/baki.svg`) yenidən çəkir. Şəkildəki ad, tarix və məkan `scripts/assets.mjs` faylında ayrıca yazılıb, `lib/event.ts` və `lib/text.ts` dəyişəndə özü yenilənmir. Əmrdən sonra şəkli açıb baxın və dəyişən faylları da commit edin.

GitHub repozitoriyasının linki paylaşılanda görünən şəkil ayrıca yüklənir. Bunun üçün də `public/cover.jpg` götürülür: GitHub-da **Settings**, **General**, **Social preview**. Şəkil dəyişəndə onu repozitoriyanın sahibi yenidən yükləməlidir.
