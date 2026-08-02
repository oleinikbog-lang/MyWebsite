/**
 * NeoAnime 2.0 — State Management & Local Storage Service
 * Отвечает за сохранение истории просмотров, прогресса видео и закладок.
 */

const STORAGE_KEYS = {
    BOOKMARKS: 'neoanime_bookmarks_v2',
    HISTORY: 'neoanime_history_v2',
    PROGRESS: 'neoanime_progress_v2',
    SETTINGS: 'neoanime_settings_v2'
};

export class StorageService {
    // --- BOOKMARKS MANAGEMENT ---
    static getBookmarks() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEYS.BOOKMARKS)) || [];
        } catch (e) {
            console.error("Storage error getting bookmarks:", e);
            return [];
        }
    }

    static isBookmarked(animeId) {
        const bookmarks = this.getBookmarks();
        return bookmarks.some(item => item.id === parseInt(animeId, 10));
    }

    static toggleBookmark(anime) {
        let bookmarks = this.getBookmarks();
        const exists = bookmarks.some(item => item.id === anime.id);

        if (exists) {
            bookmarks = bookmarks.filter(item => item.id !== anime.id);
        } else {
            bookmarks.unshift({
                id: anime.id,
                title: anime.title,
                poster: anime.poster,
                rating: anime.rating,
                addedAt: Date.now()
            });
        }

        localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(bookmarks));
        return !exists;
    }

    // --- HISTORY MANAGEMENT ---
    static getHistory() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY)) || [];
        } catch (e) {
            console.error("Storage error getting history:", e);
            return [];
        }
    }

    static saveToHistory(anime, episodeNum = 1, timestamp = 0) {
        let history = this.getHistory();
        history = history.filter(item => item.id !== anime.id);

        history.unshift({
            id: anime.id,
            title: anime.title,
            poster: anime.poster,
            episode: episodeNum,
            timestamp: timestamp,
            updatedAt: Date.now()
        });

        if (history.length > 50) history.pop();
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
    }

    static clearHistory() {
        localStorage.removeItem(STORAGE_KEYS.HISTORY);
    }

    // --- VIDEO PROGRESS TRACKING ---
    static saveProgress(animeId, episodeNum, time) {
        const key = `${animeId}_ep_${episodeNum}`;
        try {
            const progressMap = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROGRESS)) || {};
            progressMap[key] = time;
            localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progressMap));
        } catch (e) {
            console.error("Error saving video progress:", e);
        }
    }

    static getProgress(animeId, episodeNum) {
        const key = `${animeId}_ep_${episodeNum}`;
        try {
            const progressMap = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROGRESS)) || {};
            return progressMap[key] || 0;
        } catch (e) {
            return 0;
        }
    }
}
