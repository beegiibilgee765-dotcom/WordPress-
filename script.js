// Website-ийн post data
const posts = [
    {
        id: 1,
        title: "My First Blog Post",
        content: "This is my first website.",
        date: "2026/12/02"
    },
    {
        id: 2,
        title: "About This Website",
        content: "I am learning how to build a website.",
        date: "2026/12/01"
    },
    {
        id: 3,
        title: "WordPress Data",
        content: "I will recover old WordPress data.",
        date: "2026/11/30"
    }
];
fetch("http://localhost:8080/my-api/posts.php")

// HTML дотор post-уудыг харуулах
const postContainer = document.getElementById("posts");

posts.forEach(function(post) {

    const section = document.createElement("section");

    section.innerHTML = `
        <p>${post.date}</p>
        <h2>${post.title}</h2>
        <p>${post.content}</p>
    `;

    postContainer.appendChild(section);

});