class AniHubDB {
    constructor() {
        this.animeData = null;
        this.episodesData = null;
        this.settingsData = null;
        this.genresData = null;

        // Change tracking for persistence (simulated via localStorage)
        this.STORAGE_KEYS = {
            ANIME: 'anihub_anime_changes',
            EPISODES: 'anihub_episodes_changes',
            SETTINGS: 'anihub_settings_changes'
        };
    }

    async init() {
        // Use absolute paths to work from both root and subfolders
        const baseUrl = window.location.origin + window.location.pathname.split('/').slice(0, -1).join('/').replace('/admin', '') + '/';
        const getUrl = (path) => {
            // If we are in /admin/, we need to go up one level
            if (window.location.pathname.includes('/admin/')) {
                return '../' + path;
            }
            return path;
        };

        if (!this.animeData) {
            const base = await this.fetchJSON(getUrl('data/anime.json'));
            this.animeData = { anime: this.mergeWithStorage(base.anime, this.STORAGE_KEYS.ANIME) };
        }
        if (!this.episodesData) {
            const base = await this.fetchJSON(getUrl('data/episodes.json'));
            this.episodesData = { episodes: this.mergeWithStorage(base.episodes, this.STORAGE_KEYS.EPISODES) };
        }
        if (!this.settingsData) {
            const base = await this.fetchJSON(getUrl('data/settings.json'));
            this.settingsData = this.mergeWithStorage(base, this.STORAGE_KEYS.SETTINGS, true);
        }
        if (!this.genresData) {
            this.genresData = await this.fetchJSON(getUrl('data/genres.json'));
        }
    }

    async fetchJSON(url) {
        try {
            const response = await fetch(url + '?t=' + Date.now());
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error(`Error fetching ${url}:`, error);
            return null;
        }
    }

    mergeWithStorage(baseData, storageKey, isObject = false) {
        const changes = JSON.parse(localStorage.getItem(storageKey) || (isObject ? '{}' : '[]'));
        if (isObject) {
            return { ...baseData, ...changes };
        }
        // For arrays, we append new items. In a real app, we'd handle updates/deletes too.
        return [...baseData, ...changes];
    }

    saveToStorage(storageKey, newData, isObject = false) {
        if (isObject) {
            const changes = JSON.parse(localStorage.getItem(storageKey) || '{}');
            localStorage.setItem(storageKey, JSON.stringify({ ...changes, ...newData }));
        } else {
            const changes = JSON.parse(localStorage.getItem(storageKey) || '[]');
            changes.push(newData);
            localStorage.setItem(storageKey, JSON.stringify(changes));
        }
    }

    async getAnime() {
        await this.init();
        return this.animeData.anime;
    }

    async getAnimeById(id) {
        await this.init();
        return this.animeData.anime.find(a => a.id === id);
    }

    async searchAnime(query) {
        await this.init();
        if (!query) return [];
        query = query.toLowerCase();
        return this.animeData.anime.filter(a =>
            a.title.toLowerCase().includes(query) ||
            a.title_jp.toLowerCase().includes(query)
        );
    }

    async getByGenre(genreName) {
        await this.init();
        return this.animeData.anime.filter(a => a.genres.includes(genreName));
    }

    async getEpisodes(animeId, seasonId) {
        await this.init();
        return this.episodesData.episodes.filter(e => e.anime_id === animeId && e.season_id === seasonId);
    }

    async getEpisodeById(id) {
        await this.init();
        return this.episodesData.episodes.find(e => e.id === id);
    }

    async getSettings() {
        await this.init();
        return this.settingsData;
    }

    async getGenres() {
        await this.init();
        return this.genresData.genres;
    }

    async saveAnime(data) {
        await this.init();
        this.saveToStorage(this.STORAGE_KEYS.ANIME, data);
        this.animeData.anime.push(data);
        return true;
    }

    async saveEpisode(data) {
        await this.init();
        this.saveToStorage(this.STORAGE_KEYS.EPISODES, data);
        this.episodesData.episodes.push(data);
        return true;
    }

    async saveSettings(data) {
        await this.init();
        this.saveToStorage(this.STORAGE_KEYS.SETTINGS, data, true);
        this.settingsData = { ...this.settingsData, ...data };
        return true;
    }

    async updateViews(id) {
        await this.init();
        const anime = this.animeData.anime.find(a => a.id === id);
        if (anime) {
            anime.views = (anime.views || 0) + 1;
            // In a full persistence model, we'd save this too
        }
    }
}

const db = new AniHubDB();
export default db;
