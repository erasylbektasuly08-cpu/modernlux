# Генератор страниц услуг Modernlux. Запуск: python3 tools/build_pages.py
# Тексты правятся в списке PAGES ниже; после запуска обновляются папки uslugi/* и sitemap.xml.
import json, os, html, datetime

SITE = "https://www.modernlux.kz"
PHONE = "+7 707 912 21 61"
WA = "https://wa.me/77079122161"
ADDR = "пр. Улы Дала 45/1, Астана"
TODAY = datetime.date.today().isoformat()

STEPS = [
    ("Заявка", "Пишете в WhatsApp, что нужно и куда. Отвечаем с ориентировочной ценой."),
    ("Замер", "Приезжаем на объект, фотографируем фасад и снимаем размеры."),
    ("Макет", "Показываем вывеску на фото вашего фасада и правим, пока не понравится."),
    ("Производство", "Изготавливаем конструкцию по согласованному макету."),
    ("Монтаж", "Устанавливаем своей бригадой и подключаем подсветку."),
]

SOGL = ("Нужно ли согласовывать вывеску?",
        "Да. С 1 октября 2026 года вывески в Казахстане согласуются с акиматом до установки: "
        "эскиз подаётся через egov.kz или в канцелярию акимата, это бесплатно, срок — 4 рабочих дня. "
        "Вывеска частного бизнеса пишется на казахском языке, другие языки можно добавить; "
        "в Астане эскиз также проверяют на соответствие дизайн-коду города.")

PAGES = [
  dict(slug="fasadnye-vyveski", nav="Фасадные вывески",
    title="Фасадные вывески в Астане — изготовление и монтаж | Modernlux",
    desc="Фасадные вывески и объёмные буквы с подсветкой в Астане: лицевая подсветка, контражур, комбинированная. Замер, макет на фото фасада, производство и монтаж. " + PHONE,
    h1="Фасадные вывески в Астане",
    lead="Объёмные буквы и логотипы для магазинов, кафе, салонов и бизнес-центров. Делаем под ключ: замер, макет на фото вашего фасада, производство и монтаж своей бригадой.",
    img="/img/fasadnaya-vyveska-s-obemnymi-bukvami-v-a.webp", alt="Фасадная вывеска с объёмными буквами в Астане — Modernlux",
    kind="Фасадная вывеска",
    blocks=[
      ("Какие бывают фасадные вывески", [
        "<b>Объёмные буквы с лицевой подсветкой</b> — светится лицевая часть буквы. Классика для магазинов и кафе: хорошо читается вечером издалека.",
        "<b>Буквы с контражуром</b> — свет уходит на стену и создаёт ореол вокруг букв. Смотрится дорого, подходит для ресторанов, салонов и офисов.",
        "<b>Комбинированная подсветка</b> — лицо и контражур вместе, вывеска заметна и днём, и ночью.",
        "<b>Буквы без подсветки</b> — для интерьера или фасадов с хорошим внешним освещением.",
      ]),
      ("Как выбрать размер", [
        "Размер букв зависит от того, откуда вывеску должны читать: с тротуара, через дорогу или с проспекта. На замере посмотрим фасад и предложим высоту букв, а на макете покажем, как вывеска будет выглядеть на вашем здании.",
        "Посмотреть вывеску на своём фасаде можно прямо на сайте — в разделе <a href=\"/#try\">3D-примерка</a>.",
      ]),
    ],
    faq=[SOGL,
      ("Сколько стоит фасадная вывеска?", "Цена зависит от количества и высоты букв, типа подсветки и монтажа. Пришлите фото фасада и название в WhatsApp — ответим с ориентировочной ценой. Можно также воспользоваться <a href=\"/#quote\">расчётом на сайте</a>."),
      ("Вы делаете монтаж?", "Да, монтируем своей бригадой и подключаем подсветку."),
    ]),
  dict(slug="panel-kronshteyny", nav="Панель-кронштейны",
    title="Панель-кронштейны в Астане — изготовление | Modernlux",
    desc="Панель-кронштейны (консоли) с подсветкой в Астане: односторонние и двусторонние, прямоугольные, круглые и фигурные. Изготовление и монтаж. " + PHONE,
    h1="Панель-кронштейны в Астане",
    lead="Световая консоль крепится перпендикулярно фасаду, поэтому вашу вывеску видно пешеходам с обеих сторон тротуара. Подходит для аптек, кофеен, салонов и магазинов на первых этажах.",
    img="/img/panel-kronshteyn-svetovoy-korob-na-fasad.webp", alt="Панель-кронштейн, световой короб на фасаде — Modernlux, Астана",
    kind="Панель-кронштейн",
    blocks=[
      ("Варианты", [
        "<b>Двусторонний</b> — изображение с двух сторон, самый популярный вариант для улицы.",
        "<b>Односторонний</b> — когда конструкцию видно только с одной стороны.",
        "<b>Форма</b> — прямоугольная, круглая или фигурная по контуру логотипа.",
      ]),
      ("Когда нужен кронштейн", [
        "Если основная вывеска висит над входом, прохожие, идущие вдоль фасада, её почти не видят. Кронштейн «ловит» взгляд с тротуара и показывает, где именно вход.",
      ]),
    ],
    faq=[SOGL,
      ("Сколько стоит панель-кронштейн?", "Зависит от размера, формы и количества сторон. Напишите размеры или пришлите фото фасада — рассчитаем. Ориентир можно получить в <a href=\"/#quote\">расчёте на сайте</a>."),
    ]),
  dict(slug="svetovye-koroba", nav="Световые лайтбоксы",
    title="Световые короба и лайтбоксы в Астане | Modernlux",
    desc="Световые короба (лайтбоксы) в Астане: фасадные, подвесные, круглые и фигурные, с полноцветной печатью. Изготовление и монтаж. " + PHONE,
    h1="Световые короба и лайтбоксы в Астане",
    lead="Лайтбокс светится целиком и хорошо виден днём и вечером. Подходит для фасадов, входных групп, витрин и интерьера — от небольшого круглого логотипа до световых панелей в торговом центре.",
    img="/img/kruglyy-svetovoy-korob-s-logotipom-izgot.webp", alt="Круглый световой короб с логотипом — Modernlux, Астана",
    kind="Лайтбокс",
    blocks=[
      ("Какие делаем", [
        "<b>Фасадные световые короба</b> — прямоугольные и фигурные, над входом или на фасаде.",
        "<b>Подвесные лайтбоксы</b> — для интерьера, кафе и торговых залов.",
        "<b>Круглые короба с логотипом</b> — часто используются как кронштейн.",
        "<b>Световые панели с печатью</b> — для брендирования стен и торговых центров.",
      ]),
      ("Наши работы", [
        "Световые панели с орнаментом для ТРЦ, подвесной лайтбокс для кофейни, монтаж подвесных коробов в интерьере — смотрите в разделе <a href=\"/#works\">Наши работы</a>.",
      ]),
    ],
    faq=[SOGL,
      ("Сколько стоит лайтбокс?", "Зависит от размера, количества сторон и монтажа. Пришлите размеры или фото места — посчитаем, или воспользуйтесь <a href=\"/#quote\">расчётом на сайте</a>."),
    ]),
  dict(slug="navigatsionnye-tablichki", nav="Навигационные таблички",
    title="Навигационные таблички в Астане — для офисов и клиник | Modernlux",
    desc="Навигационные таблички и указатели в Астане для офисов, клиник, бизнес-центров: акрил, композит, ПВХ. Изготовление и монтаж. " + PHONE,
    h1="Навигационные таблички в Астане",
    lead="Указатели, номера кабинетов, таблички на двери и стенды для офисов, клиник и бизнес-центров. Делаем в едином стиле с вашим брендом.",
    img="/img/navigatsionnaya-tablichka-iz-akrila-so-s.webp", alt="Навигационная табличка из акрила — Modernlux, Астана",
    kind="Табличка",
    blocks=[
      ("Что входит в навигацию", [
        "Указатели направлений в коридорах и холлах, номера и названия кабинетов, таблички на двери, поэтажные планы и информационные стенды.",
        "<b>Материалы:</b> акрил, композит, ПВХ — подбираем под интерьер и бюджет.",
      ]),
    ],
    faq=[("Можно сделать много одинаковых табличек?", "Да, делаем серии табличек в одном стиле для всего здания."),
      ("Сколько стоит?", "Зависит от материала, размера и количества. Напишите, сколько табличек нужно, — рассчитаем.")]),
  dict(slug="tablichki", nav="Таблички",
    title="Таблички на заказ в Астане — фасадные и офисные | Modernlux",
    desc="Таблички на заказ в Астане: фасадные таблички с режимом работы, офисные, на дистанционных держателях. Акрил, композит, ПВХ. " + PHONE,
    h1="Таблички на заказ в Астане",
    lead="Фасадные таблички с названием и режимом работы, офисные таблички, таблички на дистанционных держателях. Аккуратно, быстро и в стиле вашего бренда.",
    img="/img/akrilovaya-tablichka-na-distantsionnyh-d.webp", alt="Акриловая табличка на дистанционных держателях — Modernlux, Астана",
    kind="Табличка",
    blocks=[
      ("Варианты", [
        "<b>Фасадная табличка</b> — название, вид деятельности и режим работы у входа.",
        "<b>Офисная табличка</b> — для дверей, ресепшена и переговорных.",
        "<b>На дистанционных держателях</b> — табличка «парит» над стеной, выглядит солидно.",
        "<b>Материалы:</b> акрил, композит, ПВХ.",
      ]),
    ],
    faq=[SOGL, ("Сколько стоит табличка?", "Зависит от материала, размера и количества. Ориентир — в <a href=\"/#quote\">расчёте на сайте</a>, точную цену скажем в WhatsApp.")]),
  dict(slug="interernaya-reklama", nav="Интерьерная реклама",
    title="Интерьерная реклама в Астане — логотипы, буквы, оформление | Modernlux",
    desc="Интерьерная реклама в Астане: логотипы на ресепшен, объёмные буквы в интерьере, световые панели, подвесные лайтбоксы. Изготовление и монтаж. " + PHONE,
    h1="Интерьерная реклама в Астане",
    lead="Логотип на ресепшене, объёмные буквы на стене, световые панели и подвесные лайтбоксы — оформляем офисы, салоны, кафе и торговые пространства.",
    img="/img/interernaya-reklama-logotip-na-resepshen.webp", alt="Интерьерная реклама: логотип на ресепшене — Modernlux, Астана",
    kind="Интерьерная реклама",
    blocks=[
      ("Что делаем", [
        "<b>Логотипы на ресепшен</b> — объёмные, с подсветкой или без.",
        "<b>Объёмные буквы в интерьере</b> — например, буквы под золото, как для BARACAT.",
        "<b>Световые панели и подвесные короба</b> — для залов, кафе и торговых центров.",
      ]),
    ],
    faq=[("Сколько стоит?", "Зависит от размеров и материалов. Пришлите фото помещения в WhatsApp — предложим варианты и рассчитаем.")]),
  dict(slug="pechat-bannerov", nav="Печать баннеров",
    title="Печать баннеров в Астане — 2 000 ₸ за м² | Modernlux",
    desc="Широкоформатная и интерьерная печать в Астане: баннер, винил, бэклит, перфоплёнка, холст, прозрачная плёнка. 2 000 ₸ за м². Пресс-воллы на ферме. " + PHONE,
    h1="Печать баннеров в Астане",
    lead="Широкоформатная и интерьерная печать — 2 000 ₸ за квадратный метр. Баннеры с люверсами, пресс-воллы на ферме, печать на плёнке и холсте.",
    img="/img/brending-trts-svetovye-paneli-s-ornament.webp", alt="Печать для брендирования — Modernlux, Астана",
    kind="Печать",
    blocks=[
      ("Что печатаем — 2 000 ₸/м²", [
        "<b>Интерьерная печать:</b> винил 140 г матовый или глянцевый, печать с контурной резкой, прозрачная плёнка, холст 300 г, бэклит, перфоплёнка, баннер.",
        "<b>Широкоформатная печать:</b> баннер.",
        "<b>Проклейка баннера с люверсами</b> — для крепления на стену или ферму.",
      ]),
      ("Пресс-волл на ферме", [
        "Примерить баннер на ферме можно в <a href=\"/#try\">3D-примерке</a>: выберите размер, впишите логотип или загрузите свой макет.",
      ]),
    ],
    faq=[("Сколько стоит печать?", "2 000 ₸ за м². Например, баннер 3 × 2 м = 6 м² = 12 000 ₸. Посчитать свой размер можно в <a href=\"/#quote\">расчёте на сайте</a>.")]),
]

CSS = """*{box-sizing:border-box;margin:0}
:root{--red:#E31E24;--ink:#17181C;--steel:#5B5E66;--rule:#E3E4E8;--wall:#F4F4F6;--paper:#fff}
body{font:400 17px/1.6 Onest,"Segoe UI",Arial,sans-serif;color:var(--ink);background:var(--paper)}
a{color:var(--ink)}
.wrap{max-width:1080px;margin:0 auto;padding:0 20px}
.top{background:#141518;color:#fff;position:sticky;top:0;z-index:5}
.top .wrap{display:flex;align-items:center;gap:20px;height:64px}
.brand{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font:800 1.1rem Onest,sans-serif}
.brand i{width:34px;height:34px;border-radius:50%;background:var(--red);display:grid;place-items:center;font-style:normal;font-weight:800}
.top nav{margin-left:auto;display:flex;gap:18px}
.top nav a{color:#fff;text-decoration:none;font-weight:600;font-size:.95rem}
.tel{border:1.5px solid rgba(255,255,255,.5);border-radius:999px;padding:7px 14px}
.crumbs{font-size:.88rem;color:var(--steel);padding:22px 0 0}
.crumbs a{color:var(--steel)}
.hero{display:grid;grid-template-columns:1.1fr 1fr;gap:36px;align-items:center;padding:26px 0 46px}
h1{font:800 clamp(2rem,4.4vw,3.1rem)/1.08 Onest,sans-serif;letter-spacing:-.02em}
.lead{font-size:1.12rem;color:var(--steel);margin-top:16px}
.hero img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:14px;background:#1D1E22}
.cta{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.btn{display:inline-flex;align-items:center;gap:8px;padding:14px 22px;border-radius:10px;font-weight:700;text-decoration:none}
.btn-wa{background:#25D366;color:#0B2E17}.btn-red{background:var(--red);color:#fff}.btn-line{border:1.5px solid var(--rule)}
section{padding:40px 0;border-top:1px solid var(--rule)}
h2{font:800 clamp(1.4rem,2.6vw,1.9rem)/1.2 Onest,sans-serif;margin-bottom:16px}
section p+p{margin-top:12px}
ul.list{padding-left:20px;display:grid;gap:10px}
ol.steps{list-style:none;padding:0;display:grid;grid-template-columns:repeat(5,1fr);gap:12px;counter-reset:s}
ol.steps li{background:var(--wall);border-radius:12px;padding:16px;counter-increment:s;font-size:.93rem;color:var(--steel)}
ol.steps li b{display:block;color:var(--ink);font-size:1rem;margin-bottom:4px}
ol.steps li b::before{content:counter(s) ". ";color:var(--red)}
details{border:1px solid var(--rule);border-radius:12px;padding:14px 18px;margin-top:10px}
summary{font-weight:700;cursor:pointer}
details p{margin-top:10px;color:var(--steel)}
.other{display:flex;flex-wrap:wrap;gap:10px}
.other a{border:1.5px solid var(--rule);border-radius:999px;padding:8px 16px;text-decoration:none;font-weight:600;font-size:.95rem}
.final{background:#141518;color:#fff;border-radius:16px;padding:32px;margin:10px 0 40px}
.final p{color:#C9CACF;margin-top:8px}
footer{background:#0D0E11;color:#9A9CA3;font-size:.9rem;padding:24px 0}
footer a{color:#C9CACF}
@media (max-width:820px){.hero{grid-template-columns:1fr}.top nav a:not(.tel){display:none}ol.steps{grid-template-columns:1fr 1fr}}
"""

def page(p):
    url = f"{SITE}/uslugi/{p['slug']}/"
    wa_text = f"Здравствуйте! Интересует: {p['nav'].lower()}. Пришлю фото и размеры."
    wa = WA + "?text=" + __import__("urllib.parse").parse.quote(wa_text)
    others = "".join(f'<a href="/uslugi/{q["slug"]}/">{q["nav"]}</a>' for q in PAGES if q is not p)
    blocks = "".join(
        f"<section><div class=\"wrap\"><h2>{t}</h2>" +
        ("<ul class=\"list\">" + "".join(f"<li>{x}</li>" for x in items) + "</ul>" if any(x.startswith("<b>") for x in items) else "".join(f"<p>{x}</p>" for x in items)) +
        "</div></section>" for t, items in p["blocks"])
    faq = "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in p["faq"])
    strip = lambda h: __import__("re").sub("<[^>]+>", "", h)
    ld = [
      {"@context":"https://schema.org","@type":"Service","name":p["h1"],"serviceType":p["nav"],"description":p["desc"],
       "areaServed":{"@type":"City","name":"Астана"},"url":url,"image":SITE+p["img"],
       "provider":{"@type":"LocalBusiness","name":"Modernlux","telephone":"+77079122161","url":SITE+"/",
         "address":{"@type":"PostalAddress","streetAddress":"пр. Улы Дала 45/1","addressLocality":"Астана","addressCountry":"KZ"}}},
      {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[
        {"@type":"ListItem","position":1,"name":"Главная","item":SITE+"/"},
        {"@type":"ListItem","position":2,"name":p["nav"],"item":url}]},
      {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[
        {"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":strip(a)}} for q,a in p["faq"]]},
    ]
    steps = "".join(f"<li><b>{a}</b>{b}</li>" for a, b in STEPS)
    return f"""<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(p['title'])}</title>
<meta name="description" content="{html.escape(p['desc'])}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:title" content="{html.escape(p['title'])}">
<meta property="og:description" content="{html.escape(p['desc'])}"><meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}{p['img']}"><meta property="og:locale" content="ru_KZ">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Onest:wght@400;600;700;800&display=swap">
<link rel="stylesheet" href="/uslugi/page.css">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body>
<header class="top"><div class="wrap"><a class="brand" href="/"><i>M</i>Modernlux</a>
<nav><a href="/#services">Услуги</a><a href="/#works">Работы</a><a href="/#try">3D-примерка</a><a href="/#quote">Расчёт</a><a class="tel" href="tel:+77079122161">{PHONE}</a></nav></div></header>
<main>
<div class="wrap crumbs"><a href="/">Главная</a> / <a href="/#services">Услуги</a> / {p['nav']}</div>
<div class="wrap hero"><div><h1>{p['h1']}</h1><p class="lead">{p['lead']}</p>
<div class="cta"><a class="btn btn-wa" href="{wa}" target="_blank" rel="noopener">Написать в WhatsApp</a><a class="btn btn-line" href="tel:+77079122161">Позвонить {PHONE}</a></div></div>
<img src="{p['img']}" alt="{html.escape(p['alt'])}" width="800" height="600" fetchpriority="high"></div>
{blocks}
<section><div class="wrap"><h2>Как мы работаем</h2><ol class="steps">{steps}</ol></div></section>
<section><div class="wrap"><h2>Частые вопросы</h2>{faq}</div></section>
<section><div class="wrap"><h2>Другие услуги</h2><div class="other">{others}</div></div></section>
<div class="wrap"><div class="final"><h2>Рассчитаем вашу вывеску</h2><p>Пришлите фото фасада и размеры в WhatsApp — ответим с ориентировочной ценой. Адрес: {ADDR}.</p>
<div class="cta"><a class="btn btn-wa" href="{wa}" target="_blank" rel="noopener">Написать в WhatsApp</a><a class="btn btn-red" href="/#quote">Расчёт на сайте</a></div></div></div>
</main>
<footer><div class="wrap">© Modernlux, Астана. Изготовление и монтаж вывесок и наружной рекламы, {ADDR}. <a href="tel:+77079122161">{PHONE}</a> · <a href="https://www.instagram.com/modernlux.kz/">Instagram</a></div></footer>
</body></html>
"""

os.makedirs("uslugi", exist_ok=True)
open("uslugi/page.css", "w").write(CSS)
for p in PAGES:
    os.makedirs(f"uslugi/{p['slug']}", exist_ok=True)
    open(f"uslugi/{p['slug']}/index.html", "w").write(page(p))

urls = [(SITE + "/", "1.0")] + [(f"{SITE}/uslugi/{p['slug']}/", "0.8") for p in PAGES]
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(
    f"  <url><loc>{u}</loc><lastmod>{TODAY}</lastmod><priority>{pr}</priority></url>\n" for u, pr in urls) + "</urlset>\n"
open("sitemap.xml", "w").write(sm)
print("ok", len(PAGES), "pages")
