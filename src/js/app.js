const { forkJoin, from } = require('rxjs');
const { ajax } = require('rxjs/ajax');
const { switchMap, map, catchError } = require('rxjs/operators');

class App {
    constructor() {
        this.container = document.getElementById('posts-container');
        this.init();
    }

    init() {
        this.fetchPosts().subscribe({
            next: (posts) => this.render(posts),
            error: (error) => {
                console.error('Error:', error);
                this.container.innerHTML = '<div class="loading">Ошибка загрузки постов</div>';
            }
        });
    }

    fetchPosts() {
        return ajax.getJSON('http://localhost:3000/posts/latest').pipe(
            switchMap(response => {
                const posts = response.data || [];
                if (posts.length === 0) {
                    return from([[]]);
                }

                // Для каждого поста загружаем комментарии
                const postsWithComments = posts.map(post =>
                    ajax.getJSON(`http://localhost:3000/posts/${post.id}/comments/latest`).pipe(
                        map(commentResponse => ({
                            ...post,
                            comments: commentResponse.data || []
                        })),
                        catchError(() => from([{ ...post, comments: [] }]))
                    )
                );

                return forkJoin(postsWithComments);
            }),
            catchError(() => from([[]]))
        );
    }

    render(posts) {
        if (posts.length === 0) {
            this.container.innerHTML = '<div class="loading">Нет постов</div>';
            return;
        }

        this.container.innerHTML = '';

        posts.forEach(post => {
            const postEl = document.createElement('div');
            postEl.className = 'post';

            // Аватар автора
            const firstLetter = (post.author || 'U')[0].toUpperCase();

            postEl.innerHTML = `
                <div class="post-header">
                    <div class="post-avatar" style="background: ${this.getRandomColor(post.author_id)}">
                        ${firstLetter}
                    </div>
                    <div>
                        <div class="post-author">${post.author || 'Неизвестный'}</div>
                        <div style="font-size: 12px; color: #999;">
                            ${this.formatDate(post.created)}
                        </div>
                    </div>
                </div>
                <div class="post-title">${post.title || 'Без названия'}</div>
                ${post.image ? `<img class="post-image" src="${post.image}" alt="post image">` : ''}
                <div class="post-comments">
                    <div style="font-weight: bold; font-size: 14px; color: #666; margin-bottom: 8px;">
                        💬 Комментарии (${post.comments ? post.comments.length : 0})
                    </div>
                    ${post.comments && post.comments.length > 0 ? post.comments.map(comment => `
                        <div class="comment">
                            <div class="comment-avatar" style="background: ${this.getRandomColor(comment.author_id)}">
                                ${(comment.author || 'U')[0].toUpperCase()}
                            </div>
                            <div class="comment-content">
                                <div class="comment-author">${comment.author || 'Неизвестный'}</div>
                                <div class="comment-text">${comment.content || ''}</div>
                            </div>
                        </div>
                    `).join('') : '<div style="color: #999; font-size: 13px;">Нет комментариев</div>'}
                </div>
            `;

            this.container.appendChild(postEl);
        });
    }

    getRandomColor(id) {
        const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#fee140', '#a18cd1'];
        const index = (id || 0) % colors.length;
        return colors[index];
    }

    formatDate(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleDateString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        }) + ' ' + date.toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

module.exports = App;