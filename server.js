const express = require('express');
const cors = require('cors');
const { faker } = require('@faker-js/faker');

const app = express();
app.use(cors());
app.use(express.json());

// Генерация данных
function generatePosts(count = 10) {
    const posts = [];
    for (let i = 0; i < count; i++) {
        posts.push({
            id: faker.string.uuid(),
            author_id: faker.string.uuid(),
            title: faker.lorem.sentence({ min: 3, max: 10 }),
            author: faker.person.fullName(),
            avatar: faker.image.avatar(),
            image: Math.random() > 0.5 ? faker.image.urlPicsumPhotos({ width: 600, height: 400 }) : null,
            created: faker.date.recent({ days: 7 }).getTime()
        });
    }
    return posts;
}

function generateComments(postId, count = 3) {
    const comments = [];
    for (let i = 0; i < count; i++) {
        comments.push({
            id: faker.string.uuid(),
            post_id: postId,
            author_id: faker.string.uuid(),
            author: faker.person.fullName(),
            avatar: faker.image.avatar(),
            content: faker.lorem.sentence({ min: 5, max: 15 }),
            created: faker.date.recent({ days: 2 }).getTime()
        });
    }
    return comments;
}

// Хранилище данных
const posts = generatePosts(10);
const comments = {};
posts.forEach(post => {
    comments[post.id] = generateComments(post.id, Math.floor(Math.random() * 3) + 1);
});

// Эндпоинты
app.get('/posts/latest', (req, res) => {
    res.json({
        status: 'ok',
        data: posts
    });
});

app.get('/posts/:postId/comments/latest', (req, res) => {
    const { postId } = req.params;
    const postComments = comments[postId] || [];
    res.json({
        status: 'ok',
        data: postComments.slice(0, 3) // максимум 3 комментария
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});