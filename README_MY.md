# WordPress မှ ဒေတာများကို သီးခြားထုတ်ယူပြီး Node.js + JSON ဖြင့် ဝဘ်ဆိုက်တည်ဆောက်ခြင်း လမ်းညွှန်

ဤလမ်းညွှန်တွင် ရှိပြီးသား WordPress ဝဘ်ဆိုက်၏ `.sql` ဒေတာဘေ့စ်မှ လိုအပ်သော ဆောင်းပါးများနှင့် ပုံများဆိုင်ရာ အချက်အလက်များကို **Node.js** အသုံးပြု၍ သီးခြားထုတ်ယူပြီး၊ နောက်ပိုင်းတွင် **MySQL/SQL Server ကို ထပ်မံအသုံးပြုရန် မလိုအပ်ဘဲ** JSON ဒေတာကို အခြေခံထားသော ဝဘ်ဆိုက်အသစ်တစ်ခု တည်ဆောက်နိုင်ရန် အစမှအဆုံး အဆင့်ဆင့် ရှင်းပြထားသော လမ်းညွှန်ဖြစ်သည်။

---

## ပရောဂျက်၏ ဖွဲ့စည်းပုံ (SQL မလိုအပ်သော ဖြေရှင်းနည်း)

```text
1. GitHub Repository ဖန်တီးခြင်းနှင့် Local Environment ပြင်ဆင်ခြင်း
                         |
                         v
2. [dump-wp_yomiuririkou.sql] --> (Node.js Parser / ယာယီ MySQL) --> [data/posts.json]
                                                                                  |
3. [wp-content/uploads/] -----------------------------------------> [public/images/]
                                                                                  |
                                                                                  v
                                                               4. Node.js (Express / Static Web)
```

---

## အဆင့် 1: GitHub တွင် ပရောဂျက်စတင်ခြင်းနှင့် Local Environment ပြင်ဆင်ခြင်း

ပထမဦးစွာ Source Code များကို ဗားရှင်းအလိုက် သိမ်းဆည်းစီမံနိုင်ရန် (Version Control) GitHub တွင် Repository အသစ်တစ်ခု ဖန်တီးပါ။

### 1. GitHub တွင် Repository အသစ်ဖန်တီးခြင်း

- [GitHub.com](https://github.com) သို့ ဝင်ရောက်ပြီး **New repository** ကို နှိပ်ပါ။
- Repository အမည်တစ်ခု သတ်မှတ်ပါ (ဥပမာ - `architect-blog-web`)။
- **Create repository** ခလုတ်ကို နှိပ်ပါ။

### 2. ကွန်ပျူတာတွင် Project Folder ဖန်တီးပြီး Git နှင့် ချိတ်ဆက်ခြင်း

Terminal (သို့မဟုတ် VS Code Terminal) ကို ဖွင့်ပြီး အောက်ပါ Command များကို လုပ်ဆောင်ပါ။

```bash
mkdir architect-blog-web
cd architect-blog-web
git init
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/architect-blog-web.git
```

### 3. Node.js Project စတင်ခြင်း

`package.json` ဖိုင်ကို ဖန်တီးရန် အောက်ပါ Command ကို အသုံးပြုပါ။

```bash
npm init -y
```

### 4. `.gitignore` ဖိုင် ဖန်တီးခြင်း

အရွယ်အစားကြီးမားသော `.sql` ဖိုင်များနှင့် `node_modules` Folder ကို GitHub သို့ Upload မလုပ်မိစေရန် `.gitignore` ဖိုင်တစ်ခု ဖန်တီးပြီး အောက်ပါအကြောင်းအရာများကို ထည့်သွင်းပါ။

```text
node_modules/
raw-data/*.sql
.env
```

### 5. ပထမဆုံး Commit ကို GitHub သို့ ပေးပို့ခြင်း

```bash
git add .
git commit -m "Initial project setup"
git push -u origin main
```

---

## အဆင့် 2: Project Folder ဖွဲ့စည်းပုံ ဖန်တီးခြင်း

Project Folder အတွင်းတွင် အောက်ပါအတိုင်း Folder နှင့် File များကို ဖန်တီးပါ။

```text
architect-blog-web/
├── raw-data/               # WordPress မှရရှိသော .sql ဖိုင်ကို ယာယီသိမ်းဆည်းရန် (GitHub သို့ မတင်ပါ)
│   └── dump-wp_yomiuririkou-202612040913.sql
├── scripts/                # ဒေတာပြောင်းလဲရန် Node.js Script များ
│   └── extract-data.js
├── data/                   # သန့်စင်ပြီး ထုတ်ယူထားသော JSON ဒေတာများ (SQL အစားထိုး)
│   ├── posts.json
│   └── categories.json
├── public/                 # ဝဘ်ဆိုက်၏ Static File များ
│   ├── images/             # WordPress ၏ wp-content/uploads မှ ပုံများ
│   ├── css/
│   └── js/
├── views/ (သို့မဟုတ် src/) # ဝဘ်ဆိုက်အသစ်၏ HTML/Template ဖိုင်များ
├── server.js               # Node.js Web Server
├── .gitignore
├── package.json
└── README.md
```

---

## အဆင့် 3: Node.js အသုံးပြု၍ `.sql` ဖိုင်မှ ဒေတာများ ထုတ်ယူခြင်း

ဒေတာများကို တစ်ကြိမ်သာ ထုတ်ယူပြီး `data/posts.json` အဖြစ် သိမ်းဆည်းထားပါက နောက်ပိုင်းတွင် SQL Server မည်သည့်အမျိုးအစားကိုမျှ ထပ်မံအသုံးပြုရန် မလိုအပ်တော့ပါ။

ဤလုပ်ငန်းစဉ်ကို လုပ်ဆောင်ရန် **နည်းလမ်း ၂ မျိုး** ရှိပါသည်။

### နည်းလမ်း A: MySQL မတပ်ဆင်ဘဲ Node.js ဖြင့် `.sql` ဖိုင်ကို တိုက်ရိုက်ဖတ်ခြင်း

ကွန်ပျူတာတွင် MySQL တပ်ဆင်လိုခြင်းမရှိပါက `raw-data/*.sql` ဖိုင်အတွင်းရှိ `INSERT INTO \`wp_2_posts\`` စာကြောင်းများကို Node.js Script အသုံးပြု၍ ဖတ်ရှုခွဲခြမ်းစိတ်ဖြာပြီး `posts.json` ဖိုင်ကို ဖန်တီးနိုင်ပါသည်။

### နည်းလမ်း B: Local MySQL ကို ယာယီဖွင့်ပြီး Node.js ဖြင့် JSON အဖြစ် ထုတ်ယူခြင်း (အကြံပြုထားသော နည်းလမ်း)

WordPress ၏ `wp_2_posts`, `wp_2_postmeta` (ပုံများဆိုင်ရာ အချက်အလက်များ) နှင့် `wp_2_terms` (အမျိုးအစားခွဲခြားမှုများ) ကဲ့သို့သော Table များကို မှန်ကန်စွာ ချိတ်ဆက်အသုံးပြုနိုင်ရန် MySQL ကို ယာယီဖွင့်ပြီး `extract-data.js` ကို တစ်ကြိမ်သာ လုပ်ဆောင်ပါ။

**1. လိုအပ်သော Package ကို Install လုပ်ခြင်း**

```bash
npm install mysql2
```

**2.** `scripts/extract-data.js` Script ကို လုပ်ဆောင်ပြီး အောက်ပါဖိုင်များကို ဖန်တီးပါ။

- `data/posts.json`
- `data/categories.json`

**3.** ဤအချိန်တွင် Script သည် အောက်ပါလုပ်ငန်းများကို အလိုအလျောက် လုပ်ဆောင်ပေးမည်ဖြစ်သည်။

- `post_status = 'publish'` နှင့် `post_type = 'post'` ဖြစ်သော ထုတ်ဝေပြီးသား ဆောင်းပါးများကိုသာ ရွေးချယ်မည်။
- ယခင် Internal IP Address (`http://172.16.70.250/.../wp-content/uploads/`) ကို လမ်းကြောင်းအသစ်ဖြစ်သော `/images/` သို့ ပြောင်းလဲမည်။
- WordPress ၏ မလိုအပ်သော Block Comment များဖြစ်သည့် `<!-- wp:... -->` ကို ဖယ်ရှားသန့်စင်မည်။

**4.** `data/posts.json` ဖိုင်ကို အောင်မြင်စွာ ဖန်တီးပြီးပါက **MySQL ကို ပိတ်နိုင်သည် သို့မဟုတ် ဖျက်ပစ်နိုင်သည်။**

---

## အဆင့် 4: ပုံဖိုင်များကို စနစ်တကျ စီစဉ်ခြင်း

**1.** ယခင် WordPress Server မှ `wp-content/uploads/` Folder တစ်ခုလုံးကို Download ပြုလုပ်ပါ။

**2.** အတွင်းရှိ နှစ်နှင့်လအလိုက် ခွဲထားသော Folder များ (`2024/`, `2025/` စသည်တို့) ကို `public/images/` အတွင်းသို့ တိုက်ရိုက် Copy ကူးထည့်ပါ။

- ဤနည်းဖြင့် `posts.json` အတွင်းရှိ `/images/2025/04/example.jpg` ကဲ့သို့သော ပုံလမ်းကြောင်းများကို တိုက်ရိုက်အသုံးပြုနိုင်မည်ဖြစ်သည်။

---

## အဆင့် 5: Node.js (SQL မလိုအပ်သော) ဝဘ်ဆိုက် တည်ဆောက်ခြင်း

`data/posts.json` ဖိုင် အဆင်သင့်ဖြစ်သွားပါက မိမိနှစ်သက်သည့် ပုံစံအတိုင်း ဝဘ်ဆိုက်ကို တည်ဆောက်နိုင်ပါသည်။

### 1. Express.js အသုံးပြုခြင်း (ရိုးရှင်းပြီး နားလည်ရလွယ်ကူသော နည်းလမ်း)

လိုအပ်သော Package များကို Install လုပ်ပါ။

```bash
npm install express ejs
```

`server.js` ဖိုင်အတွင်းတွင် အောက်ပါလုပ်ငန်းများကို လုပ်ဆောင်ပါ။

- `data/posts.json` ဖိုင်ကို ဖတ်ရှုပါ။
- ပင်မစာမျက်နှာ (`/`) တွင် ဆောင်းပါးများစာရင်းကို ပြသပါ။
- `/post/:slug` လိပ်စာတွင် သက်ဆိုင်ရာ ဆောင်းပါး၏ အသေးစိတ်အချက်အလက်များကို ပြသပါ။
- ဆောင်းပါးအသစ် ထည့်သွင်းလိုပါက `data/posts.json` ဖိုင်အတွင်း Object အသစ်တစ်ခု ထည့်သွင်းရုံဖြင့် လုံလောက်ပါသည်။

### 2. Development လုပ်ဆောင်နေစဉ် GitHub တွင် သိမ်းဆည်းခြင်း

```bash
git add .
git commit -m "Extract posts to JSON and setup Node.js web"
git push origin main
```

---

## နောက်ထပ် လုပ်ဆောင်ရမည့် အဆင့်များ (Development Roadmap)

- [ ] **အဆင့် 1:** GitHub Repository ကို ဖန်တီးပြီး Local Project Folder နှင့် ချိတ်ဆက်ပါ။
- [ ] **အဆင့် 2:** `.sql` ဖိုင်မှ `data/posts.json` ကို ထုတ်ယူနိုင်ရန် `scripts/extract-data.js` ကို ရေးသားပါ။
- [ ] **အဆင့် 3:** `server.js` နှင့် HTML/CSS Design ကို တည်ဆောက်ပြီး ဝဘ်ဆိုက်ပေါ်တွင် ဆောင်းပါးများကို ပြသပါ။
- [ ] **အဆင့် 4:** Search Function၊ Category Filter နှင့် Pagination တို့ကို ထည့်သွင်းပါ။
- [ ] **အဆင့် 5:** ဝဘ်ဆိုက်ကို Hosting Server (Render, Railway, Vercel သို့မဟုတ် ကိုယ်ပိုင် Server) ပေါ်တွင် Deploy လုပ်ပါ။

---

## နောက်ဆုံး ရည်မှန်းချက်

ယခင် WordPress ဝဘ်ဆိုက်မှ အသုံးဝင်သော ဆောင်းပါးများနှင့် ပုံများကို ပြန်လည်အသုံးပြု၍ **Node.js နှင့် JSON ကိုသာ အခြေခံထားသော သီးခြားဝဘ်ဆိုက်အသစ်တစ်ခု** တည်ဆောက်ရန်ဖြစ်သည်။

ထိုသို့ တည်ဆောက်ခြင်းဖြင့် အမြဲတမ်း MySQL/SQL Database Server တစ်ခုကို အသုံးပြုထားရန် မလိုအပ်တော့ဘဲ ဝဘ်ဆိုက်ကို ပိုမိုရိုးရှင်းစွာ စီမံခန့်ခွဲနိုင်မည်ဖြစ်သည်။