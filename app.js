/**
 * NEOANIME — Основной логический модуль
 */

class AnimeApp {
    constructor() {
        this.currentView = 'home';
        this.currentAnime = null;
        this.currentEpisode = 1;
        this.init();
    }

    init() {
        const start = () => {
            this.renderHome();
            this.renderCatalog();
            this.setupEventListeners();
            this.restoreStateFromHash();
        };

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', start);
        } else {
            start();
        }

        // Отслеживание изменений URL (кнопки Назад / Вперед в браузере)
        window.addEventListener('hashchange', () => this.restoreStateFromHash());
    }

    getDatabase() {
        return window.ANIME_DATABASE || (typeof ANIME_DATABASE !== 'undefined' ? ANIME_DATABASE : []);
    }

    createCardHTML(anime) {
        return `
            <div class="anime-card" onclick="app.openAnime('${anime.id}')">
                <img src="${anime.poster}" alt="${anime.title}" class="anime-card-img" referrerpolicy="no-referrer" loading="lazy">
                <div class="anime-card-overlay"></div>
                <div class="card-badge">★ ${anime.rating}</div>
                <div class="anime-card-content">
                    <div class="anime-card-title">${anime.title}</div>
                    <div class="anime-card-meta">${anime.year} • ${anime.genres[0]}</div>
                </div>
            </div>
        `;
    }

    renderHome() {
        const db = this.getDatabase();
        if (!db || db.length === 0) return;

        const heroAnime = db[0];
        const heroBanner = document.getElementById('heroBanner');
        if (heroBanner && heroAnime) {
            heroBanner.style.backgroundImage = `url('${heroAnime.banner}')`;
            document.getElementById('heroTitle').textContent = heroAnime.title;
            document.getElementById('heroDesc').textContent = heroAnime.description;
            document.getElementById('heroRating').textContent = `★ ${heroAnime.rating}`;
            
            const playBtn = document.getElementById('heroPlayBtn');
            if (playBtn) playBtn.onclick = () => this.openAnime(heroAnime.id);
        }

        const popularGrid = document.getElementById('popularGrid');
        if (popularGrid) {
            popularGrid.innerHTML = db.filter(a => a.isPopular).map(anime => this.createCardHTML(anime)).join('');
        }

        const newGrid = document.getElementById('newReleasesGrid');
        if (newGrid) {
            newGrid.innerHTML = db.filter(a => a.isNew || a.year >= 2022).map(anime => this.createCardHTML(anime)).join('');
        }
    }

    renderCatalog() {
        const catalogGrid = document.getElementById('catalogGrid');
        const db = this.getDatabase();
        if (catalogGrid && db) {
            catalogGrid.innerHTML = db.map(anime => this.createCardHTML(anime)).join('');
        }
    }

    openAnime(animeId, episodeNum = 1) {
        const db = this.getDatabase();
        const anime = db.find(a => a.id === animeId);
        if (!anime) return;

        this.currentAnime = anime;
        this.currentEpisode = episodeNum;
        
        // Фиксируем позицию в URL, чтобы при перезагрузке открылся этот же тайтл и серия
        window.location.hash = `player?id=${animeId}&ep=${episodeNum}`;

        this.switchView('player', false);

        document.getElementById('playerTitle').textContent = anime.title;
        document.getElementById('playerQuickTitle').textContent = anime.title;
        document.getElementById('playerDesc').textContent = anime.description;
        document.getElementById('playerRating').textContent = `★ ${anime.rating}`;
        document.getElementById('playerGenre').textContent = anime.genres.join(', ');
        document.getElementById('playerTotalEp').textContent = `${anime.episodesCount} Эп.`;

        // Серии
        const episodesGrid = document.getElementById('episodesGrid');
        if (episodesGrid && anime.episodes) {
            episodesGrid.innerHTML = anime.episodes.map(ep => `
                <button class="ep-btn ${ep.id === episodeNum ? 'active' : ''}" onclick="app.playEpisode(${ep.id})">
                    ${ep.id}
                </button>
            `).join('');
        }

        this.playEpisode(episodeNum);
    }

    playEpisode(episodeNum = 1) {
        this.currentEpisode = episodeNum;
        const currentEpBadge = document.getElementById('currentEpisodeBadge');
        if (currentEpBadge) {
            currentEpBadge.textContent = `Серия ${episodeNum}`;
        }

        if (this.currentAnime) {
            window.location.hash = `player?id=${this.currentAnime.id}&ep=${episodeNum}`;
        }

        document.querySelectorAll('.ep-btn').forEach((btn, index) => {
            if (index + 1 === episodeNum) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        this.updatePlayerSource(episodeNum);
    }

    updatePlayerSource(episodeNum = this.currentEpisode) {
        if (!this.currentAnime) return;

        const container = document.getElementById('playerWrapper') || document.querySelector('.iframe-player-wrapper');
        if (!container) return;

        // Очищаем контейнер перед инициализацией нового плеера
        container.innerHTML = `<div class="kinobox_player" style="width:100%; height:100%;"></div>`;

        // Пытаемся запустить через официальный скрипт Kinobox SDK
        if (typeof Kinobox !== 'undefined') {
            try {
                new Kinobox('.kinobox_player', {
                    search: {
                        shikimori: this.currentAnime.shikimoriId || undefined,
                        title: !this.currentAnime.shikimoriId ? (this.currentAnime.originalTitle || this.currentAnime.title) : undefined
                    },
                    params: {
                        episode: episodeNum
                    },
                    menu: {
                        enable: true,
                        default: 'players',
                        mobile: 'menu'
                    },
                    players: {
                        kodik: { enable: true, priority: 1 },
                        alloha: { enable: true, priority: 2 },
                        collaps: { enable: true, priority: 3 }
                    }
                }).init();
                return;
            } catch (e) {
                console.warn('Kinobox SDK initialization error, falling back to iframe:', e);
            }
        }

        // Надежный фолбэк на iframe через официальный домен kinobox.in
        const query = encodeURIComponent(this.currentAnime.originalTitle || this.currentAnime.title);
        const shikimParam = this.currentAnime.shikimoriId ? `&shikimori=${this.currentAnime.shikimoriId}` : `&title=${query}`;
        container.innerHTML = `<iframe id="animeIframePlayer" src="https://kinobox.in/box?${shikimParam}&episode=${episodeNum}" style="width:100%; height:100%; border:none;" allowfullscreen allow="autoplay; fullscreen; picture-in-picture"></iframe>`;
    }

    switchView(viewName, updateHash = true) {
        this.currentView = viewName;
        document.querySelectorAll('.tab-view').forEach(v => v.classList.remove('active'));

        const targetView = document.getElementById(`view${viewName.charAt(0).toUpperCase() + viewName.slice(1)}`);
        if (targetView) targetView.classList.add('active');

        if (updateHash && viewName !== 'player') {
            window.location.hash = viewName;
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    restoreStateFromHash() {
        const hash = window.location.hash.replace('#', '');
        if (!hash) {
            this.switchView('home', false);
            return;
        }

        if (hash.startsWith('player')) {
            const params = new URLSearchParams(hash.replace('player?', ''));
            const animeId = params.get('id');
            const ep = parseInt(params.get('ep')) || 1;

            if (animeId) {
                this.openAnime(animeId, ep);
            } else {
                this.switchView('home', false);
            }
        } else if (['home', 'catalog', 'bookmarks', 'history'].includes(hash)) {
            this.switchView(hash, false);
        }
    }

    setupEventListeners() {
        // Кнопка возврата из плеера
        const btnBack = document.getElementById('btnBackFromPlayer');
        if (btnBack) btnBack.onclick = () => this.switchView('home');

        // Клик по логотипам теперь переносит на главный экран
        const logoDesktop = document.getElementById('logoBtn');
        const logoMobile = document.getElementById('mobileLogoBtn');

        if (logoDesktop) logoDesktop.onclick = () => this.switchView('home');
        if (logoMobile) logoMobile.onclick = () => this.switchView('home');
    }
}

const app = new AnimeApp();
