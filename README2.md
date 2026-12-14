# Guide to Extracting Data from WordPress and Building a Node.js + JSON Website

This guide provides a complete, step-by-step walkthrough for extracting only the necessary post and image data from an old WordPress site's `.sql` database using **Node.js**, then building a new website based entirely on clean JSON data without requiring a MySQL/SQL server.

---

## Project Architecture (SQL-Free Solution)

```text
1. Create a GitHub Repository & Set Up the Local Environment
                         |
                         v
2. [dump-wp_yomiuririkou.sql] --> (Node.js Parser / Temporary MySQL) --> [data/posts.json]
                                                                                  |
3. [wp-content/uploads/] -----------------------------------------> [public/images/]
                                                                                  |
                                                                                  v
                                                               4. Node.js (Express / Static Web)
```

---

## Step 1: Initialize the Project on GitHub and Set Up the Local Environment

First, create a GitHub repository to manage and track your source code using Version Control.

### 1. Create a New GitHub Repository

- Go to [GitHub.com](https://github.com).
- Click **New repository**.
- Enter a repository name (for example: `architect-blog-web`).
- Click **Create repository**.

### 2. Create a Project Folder on Your Computer and Connect It to Git

Open a Terminal (or VS Code Terminal) and execute the following commands:

```bash
mkdir architect-blog-web
cd architect-blog-web
git init
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/architect-blog-web.git
```

### 3. Initialize the Node.js Project

Create a `package.json` file:

```bash
npm init -y
```

### 4. Create a `.gitignore` File

To prevent large `.sql` files and the `node_modules` directory from being uploaded to GitHub, create a `.gitignore` file with the following contents:

```text
node_modules/
raw-data/*.sql
.env
```

### 5. Make the Initial Commit and Push It to GitHub

```bash
git add .
git commit -m "Initial project setup"
git push -u origin main
```

---

## Step 2: Create the Project Folder Structure

Inside your project directory, create the following folders and files:

```text
architect-blog-web/
├── raw-data/               # Temporary storage for the old .sql file (excluded from GitHub)
│   └── dump-wp_yomiuririkou-202612040913.sql
├── scripts/                # Node.js scripts for data extraction and conversion
│   └── extract-data.js
├── data/                   # Clean JSON data (replacing the SQL database)
│   ├── posts.json
│   └── categories.json
├── public/                 # Static website files
│   ├── images/             # Images from the old wp-content/uploads directory
│   ├── css/
│   └── js/
├── views/ (or src/)        # HTML/Template files for the new website
├── server.js               # Node.js web server
├── .gitignore
├── package.json
└── README.md
```

---

## Step 3: Extract Data from the `.sql` File Using Node.js

By extracting the data once and saving it as `data/posts.json`, you will no longer need an SQL server for the new website.

There are **two possible approaches**:

### Method A: Read the `.sql` File Directly Using Node.js Without Installing MySQL

If you do not want to install MySQL on your computer, you can write a Node.js script to parse the `INSERT INTO \`wp_2_posts\`` statements inside the `raw-data/*.sql` file and generate `posts.json`.

### Method B: Temporarily Run a Local MySQL Server and Export the Data Using Node.js (Recommended)

To reliably retrieve and connect data from WordPress tables such as `wp_2_posts`, `wp_2_postmeta` (images), and `wp_2_terms` (categories), temporarily run MySQL and execute `extract-data.js` once.

**1. Install the required package:**

```bash
npm install mysql2
```

**2.** Run the `scripts/extract-data.js` script to generate:

- `data/posts.json`
- `data/categories.json`

**3.** During extraction, the script will automatically:

- Filter only published posts where `post_status = 'publish'` and `post_type = 'post'`.
- Replace old internal IP addresses (`http://172.16.70.250/.../wp-content/uploads/`) with the new `/images/` paths.
- Remove unnecessary WordPress block comments such as `<!-- wp:... -->`.

**4.** Once `data/posts.json` has been successfully generated, you can shut down or completely remove MySQL.

---

## Step 4: Organize the Image Files

**1.** Download the `wp-content/uploads/` directory from the old WordPress server.

**2.** Copy the year- and month-organized folders (such as `2024/`, `2025/`, etc.) directly into `public/images/`.

- This ensures that image paths inside `posts.json`, such as `/images/2025/04/example.jpg`, will work correctly.

---

## Step 5: Build the Node.js Website Without SQL

Once `data/posts.json` is ready, you can build your website using your preferred approach.

### 1. Use Express.js (Simple and Easy to Understand)

Install the required packages:

```bash
npm install express ejs
```

In `server.js`:

- Read the `data/posts.json` file.
- Display a list of posts on the homepage (`/`).
- Display individual post details at `/post/:slug`.
- To add a new article, simply add a new object to the `data/posts.json` file.

### 2. Save Your Development Progress to GitHub

```bash
git add .
git commit -m "Extract posts to JSON and setup Node.js web"
git push origin main
```

---

## Next Steps (Development Roadmap)

- [ ] **Phase 1:** Create a GitHub repository and connect it to the local project folder.
- [ ] **Phase 2:** Write `scripts/extract-data.js` to extract data from the `.sql` file and generate `data/posts.json`.
- [ ] **Phase 3:** Build `server.js` and the HTML/CSS layout to display articles on the website.
- [ ] **Phase 4:** Add search functionality, category filtering, and pagination.
- [ ] **Phase 5:** Deploy the website to a hosting platform (Render, Railway, Vercel, or your own server).

---

## Final Goal

Build a completely independent website using Node.js and JSON, reusing the valuable content and images from the old WordPress website Without requiring a permanent MySQL/SQL database.



ds