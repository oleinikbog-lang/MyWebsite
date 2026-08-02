/**
 * NEOANIME — База данных тайтлов (с полным списком серий)
 */

window.ANIME_DATABASE = [
    {
        id: "jujutsu-kaisen",
        shikimoriId: 40748,
        title: "Магическая Битва",
        originalTitle: "Jujutsu Kaisen",
        rating: 9.0,
        quality: "1080p FHD",
        year: 2020,
        genres: ["Экшен", "Фэнтези", "Ужасы"],
        episodesCount: 24,
        description: "Старшеклассник Юдзи Итадори глотает гнилой палец древнего проклятия Двуликого Сукуны и оказывается втянут в смертельно опасный мир магов и проклятий.",
        poster: "https://shikimori.one/system/animes/original/40748.jpg",
        banner: "https://shikimori.one/system/animes/original/40748.jpg",
        isPopular: true,
        isNew: false,
        episodes: Array.from({ length: 24 }, (_, i) => ({
            id: i + 1,
            title: `Серия ${i + 1}`,
            duration: "24 мин"
        }))
    },
    {
        id: "chainsaw-man",
        shikimoriId: 44511,
        title: "Человек-бензопила",
        originalTitle: "Chainsaw Man",
        rating: 8.7,
        quality: "1080p FHD",
        year: 2022,
        genres: ["Экшен", "Ужасы", "Драма"],
        episodesCount: 12,
        description: "Дэндзи — молодой парень, слившийся со своим дьявольским питомцем Почитой, чтобы стать Человеком-бензопилой и охотиться на дьяволов.",
        poster: "https://shikimori.one/system/animes/original/44511.jpg",
        banner: "https://shikimori.one/system/animes/original/44511.jpg",
        isPopular: true,
        isNew: true,
        episodes: Array.from({ length: 12 }, (_, i) => ({
            id: i + 1,
            title: `Серия ${i + 1}`,
            duration: "24 мин"
        }))
    },
    {
        id: "demon-slayer",
        shikimoriId: 38000,
        title: "Клинок, рассекающий демонов",
        originalTitle: "Kimetsu no Yaiba",
        rating: 8.9,
        quality: "1080p FHD",
        year: 2019,
        genres: ["Экшен", "Фэнтези"],
        episodesCount: 26,
        description: "Тандзиро Камадо отправляется в опасное путешествие, чтобы стать истребителем демонов и спасти свою сестру.",
        poster: "https://shikimori.one/system/animes/original/38000.jpg",
        banner: "https://shikimori.one/system/animes/original/38000.jpg",
        isPopular: true,
        isNew: false,
        episodes: Array.from({ length: 26 }, (_, i) => ({
            id: i + 1,
            title: `Серия ${i + 1}`,
            duration: "24 мин"
        }))
    }
];

const ANIME_DATABASE = window.ANIME_DATABASE;
