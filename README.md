# WordPress-ээс Өгөгдөл Салангид Авч Node.js + JSON Вэб Хуудас Хийх Заавар

Энэхүү заавар нь хуучин WordPress сайтын `.sql` өгөгдлийн сангаас зөвхөн хэрэгтэй нийтлэл, зургийн мэдээллийг **Node.js** ашиглан салгаж аваад, дахин **MySQL/SQL сервер ашиглалгүйгээр** цэвэр JSON өгөгдөл дээр суурилсан шинэ вэб хуудас бүтээх эхнээс нь дуусталх алхамчилсан гарын авлага юм.

---

## Төслийн Архитектур (SQL-гүй Шийдэл)

```text
1. GitHub Repository үүсгэх & Локал орчин бэлтгэх
               │
               ▼
2. [dump-wp_yomiuririkou.sql] ──► (Node.js Parser / Түр MySQL) ──► [data/posts.json]
                                                                          │
3. [wp-content/uploads/] ──────────────────────────────────────► [public/images/]
                                                                          │
                                                                          ▼
                                                     4. Node.js (Express / Static Web)
```

---

## Алхам 1: GitHub дээр Төсөл Эхлүүлэх ба Локал Орчин Бэлтгэх

Эхлээд кодоо хувилбарчлан хадгалах (Version Control) зорилгоор GitHub дээр шинэ репозитори үүсгэнэ.

1. **GitHub дээр шинэ Repository үүсгэх:**
   * [GitHub.com](https://github.com) руу орж **New repository** дарна.
   * Нэр өгнө (жишээ нь: `architect-blog-web`).
   * **Create repository** товчийг дарна.

2. **Компьютер дээрээ төслийн хавтас үүсгэж Git-тэй холбох:**
   Terminal (эсвэл VS Code Terminal) нээгээд дараах командуудыг ажиллуулна:
   ```bash
   mkdir architect-blog-web
   cd architect-blog-web
   git init
   git branch -M main
   git remote add origin https://github.com/<ТАНЫ_USERNAME>/architect-blog-web.git
   ```

3. **Node.js төсөл эхлүүлэх (`package.json` үүсгэх):**
   ```bash
   npm init -y
   ```

4. **`.gitignore` файл үүсгэх:**
   Том хэмжээтэй `.sql` файл болон `node_modules`-ийг GitHub руу хуулахгүйн тулд `.gitignore` файл үүсгэж дотор нь бичнэ:
   ```text
   node_modules/
   raw-data/*.sql
   .env
   ```

5. **Анхны commit-ийг GitHub руу илгээх:**
   ```bash
   git add .
   git commit -m "Initial project setup"
   git push -u origin main
   ```

---

## Алхам 2: Төслийн Хавтасны Бүтэц Үүсгэх

Төслийнхөө дотор дараах хавтсуудыг үүсгэнэ:

```text
architect-blog-web/
├── raw-data/               # Хуучин .sql файлыг түр хадгалах (GitHub руу орохгүй)
│   └── dump-wp_yomiuririkou-202612040913.sql
├── scripts/                # Өгөгдөл хөрвүүлэх Node.js скриптүүд
│   └── extract-data.js
├── data/                   # Цэвэрлэж гаргаж авсан JSON өгөгдөл (SQL-ийн оронд)
│   ├── posts.json
│   └── categories.json
├── public/                 # Вэб хуудасны статик файлууд
│   ├── images/             # Хуучин wp-content/uploads доторх зургууд
│   ├── css/
│   └── js/
├── views/ (эсвэл src/)      # Шинэ вэб хуудасны HTML/Template файлууд
├── server.js               # Node.js вэб сервер
├── .gitignore
├── package.json
└── README.md
```

---

## Алхам 3: `.sql` Файлаас Өгөгдлийг Node.js Ашиглан Салгаж Авах

Өгөгдлийг нэг удаа салгаж аваад `data/posts.json` болгон хадгалснаар цаашид ямар ч SQL сервер шаардлагагүй болно. Үүнийг хийх **2 арга** бий:

### Арга А: MySQL суулгахгүйгээр `.sql` файлыг шууд Node.js-ээр унших
Хэрэв компьютер дээрээ MySQL суулгахыг хүсэхгүй байвал `raw-data/*.sql` файл доторх `INSERT INTO \`wp_2_posts\`` мөрүүдийг Node.js скриптээр задлан уншиж `posts.json` үүсгэнэ.

### Арга Б: Түр локал MySQL асаагаад Node.js-ээр JSON болгож татах (Хамгийн найдвартай)
WordPress-ийн `wp_2_posts`, `wp_2_postmeta` (зураг), `wp_2_terms` (ангилал) хүснэгтүүдийг алдаагүй холбохын тулд түр MySQL асаагаад нэг удаа `extract-data.js` ажиллуулна:

1. Шаардлагатай сан суулгах:
   ```bash
   npm install mysql2
   ```
2. `scripts/extract-data.js` скриптийг ажиллуулж `data/posts.json` болон `data/categories.json` файлуудыг үүсгэнэ.
3. Энэ үед скрипт автоматаар:
   * Зөвхөн `post_status = 'publish'` болон `post_type = 'post'` нийтлэлүүдийг шүүнэ.
   * Хуучин дотоод IP хаягийг (`http://172.16.70.250/.../wp-content/uploads/`) шинэ `/images/` зам руу солино.
   * WordPress-ийн илүүц `<!-- wp:... -->` комментуудыг цэвэрлэнэ.
4. `data/posts.json` файл амжилттай үүссэний дараа **MySQL-ийг унтрааж эсвэл устгаж болно.**

---

## Алхам 4: Зургийн Файлуудыг Цэгцлэх

1. Хуучин WordPress серверээс `wp-content/uploads/` хавтсыг татаж авна.
2. Доторх он, сараар ангилагдсан хавтсуудыг (`2024/`, `2025/` гэх мэт) шууд `public/images/` дотор хуулна.
   * Ингэснээр `posts.json` доторх `/images/2025/04/example.jpg` зам шууд ажиллана.

---

## Алхам 5: Node.js (SQL-гүй) Вэб Хуудас Босгох

`data/posts.json` бэлэн болсны дараа та өөрийн хүссэн хэлбэрээр вэб хуудсаа хийнэ:

1. **Express.js ашиглах (Энгийн, ойлгомжтой):**
   ```bash
   npm install express ejs
   ```
   * `server.js` файл дээр `data/posts.json`-ийг уншиж, нүүр хуудас (`/`) дээр нийтлэлүүдийн жагсаалтыг, `/post/:slug` хаяг дээр нийтлэлийн дэлгэрэнгүйг харуулна.
   * Шинэ мэдээ нэмэх бол `data/posts.json` файл руу шинэ объект нэмэхэд л хангалттай.

2. **Хөгжүүлэлтийн явцад GitHub руу хадгалах:**
   ```bash
   git add .
   git commit -m "Extract posts to JSON and setup Node.js web"
   git push origin main
   ```

---

## Дараагийн Алхам (Хөгжүүлэлтийн Дараалал)

- [ ] **1-р шат:** GitHub репозиторийг үүсгэж локал хавтастай холбох.
- [ ] **2-р шат:** `scripts/extract-data.js` бичиж `.sql` файлаас `data/posts.json` гаргаж авах.
- [ ] **3-р шат:** `server.js` болон HTML/CSS загварыг бүтээж нийтлэлүүдийг вэб дээр харуулах.
- [ ] **4-р шат:** Хайлт, ангиллаар шүүх (Filter), хуудаслалт (Pagination) нэмэх.
- [ ] **5-р шат:** Вэб хуудсыг сервер (Render, Railway, Vercel эсвэл өөрийн сервер) дээр байршуулах.