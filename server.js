const express = require("express");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = Number(process.env.PORT || 3000);

const postsPath = path.join(__dirname, "data", "posts.json");
const categoriesPath = path.join(
  __dirname,
  "data",
  "categories.json"
);

function readJsonFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return [];
  }

  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

app.use(express.json());

// Хэрэв images хавтас байгаа бол зураг serve хийнэ
app.use(
  "/images",
  express.static(path.join(__dirname, "images"))
);

app.get("/", (req, res) => {
  res.json({
    message: "WordPress JSON API ажиллаж байна",
    endpoints: ["/api/posts", "/api/categories"],
  });
});

app.get("/api/posts", (req, res) => {
  try {
    const posts = readJsonFile(postsPath);
    const siteId = req.query.siteId;

    if (siteId) {
      return res.json(
        posts.filter(
          (post) => String(post.siteId) === String(siteId)
        )
      );
    }

    res.json(posts);
  } catch (error) {
    res.status(500).json({
      error: "posts.json уншихад алдаа гарлаа",
    });
  }
});

app.get("/api/posts/:id", (req, res) => {
  try {
    const posts = readJsonFile(postsPath);

    const post = posts.find(
      (item) => String(item.id) === String(req.params.id)
    );

    if (!post) {
      return res.status(404).json({
        error: "Нийтлэл олдсонгүй",
      });
    }

    res.json(post);
  } catch (error) {
    res.status(500).json({
      error: "posts.json уншихад алдаа гарлаа",
    });
  }
});

app.get("/api/categories", (req, res) => {
  try {
    const categories = readJsonFile(categoriesPath);
    res.json(categories);
  } catch (error) {
    res.status(500).json({
      error: "categories.json уншихад алдаа гарлаа",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server: http://localhost:${PORT}`);
  console.log(`Posts: http://localhost:${PORT}/api/posts`);
  console.log(
    `Categories: http://localhost:${PORT}/api/categories`
  );
});