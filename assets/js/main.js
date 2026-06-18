import db from './db.js';

document.addEventListener('DOMContentLoaded', async () => {
    // Shared UI Elements
    initNavbar();
    initSearch();

    // Page Specific Logic
    const path = window.location.pathname;
    if (path.endsWith('index.html') || path === '/') {
        await initHomepage();
    } else if (path.endsWith('genres.html')) {
        await initGenresPage();
    } else if (path.endsWith('search.html')) {
        await initSearchPage();
    }

    // Load Footer Settings
    await initFooter();
});

function initNavbar() {
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

function initSearch() {
    const searchBtn = document.getElementById('searchBtn');
    const closeSearch = document.getElementById('closeSearch');
    const searchOverlay = document.getElementById('searchOverlay');
    const searchInput = document.getElementById('globalSearchInput');
    const searchResults = document.getElementById('searchResults');

    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            searchOverlay.style.display = 'block';
            searchInput.focus();
            document.body.style.overflow = 'hidden';
        });
    }

    if (closeSearch) {
        closeSearch.addEventListener('click', () => {
            searchOverlay.style.display = 'none';
            document.body.style.overflow = 'auto';
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', debounce(async (e) => {
            const query = e.target.value;
            if (query.length < 2) {
                searchResults.innerHTML = '';
                return;
            }
            const results = await db.searchAnime(query);
            renderAnimeGrid(results, searchResults);
        }, 300));
    }
}

async function initHomepage() {
    const settings = await db.getSettings();
    const anime = await db.getAnime();

    // Hero Section
    const heroAnime = anime.find(a => a.id === settings.hero_anime_id) || anime[0];
    if (heroAnime) {
        document.getElementById('heroBg').style.backgroundImage = `url(${heroAnime.banner})`;
        document.getElementById('heroTitle').textContent = heroAnime.title;
        document.getElementById('heroDesc').textContent = heroAnime.description;
        document.getElementById('heroWatchBtn').href = `anime.html?id=${heroAnime.id}`;
        document.getElementById('heroMeta').innerHTML = `
            <span>⭐ ${heroAnime.rating}</span>
            <span>${heroAnime.release_year}</span>
            <span>${heroAnime.type}</span>
        `;
    }

    // Trending
    renderAnimeGrid(anime.filter(a => a.trending).slice(0, 6), document.getElementById('trendingGrid'));

    // New Releases
    renderAnimeGrid(anime.filter(a => a.new_release).slice(0, 6), document.getElementById('newReleasesGrid'));

    // Popular
    renderAnimeGrid([...anime].sort((a, b) => b.views - a.views).slice(0, 6), document.getElementById('popularGrid'));

    // Genres
    const genres = await db.getGenres();
    const genreGrid = document.getElementById('genreGrid');
    genreGrid.innerHTML = genres.map(g => `
        <div class="genre-card" onclick="window.location.href='genres.html?genre=${g.name}'">
            <span class="genre-icon">${g.icon}</span>
            <span style="font-weight: 600;">${g.name}</span>
        </div>
    `).join('');
}

async function initFooter() {
    const settings = await db.getSettings();
    document.getElementById('footerTagline').textContent = settings.tagline;
    document.getElementById('footerCopyright').textContent = settings.footer_text;

    const socialLinks = document.getElementById('footerLinks');
    if (settings.social_links.telegram) {
        socialLinks.innerHTML += `<a href="${settings.social_links.telegram}" class="btn-icon"><i class="lucide-send"></i></a>`;
    }
    if (settings.social_links.discord) {
        socialLinks.innerHTML += `<a href="${settings.social_links.discord}" class="btn-icon"><i class="lucide-message-square"></i></a>`;
    }
}

export function renderAnimeGrid(animeList, container) {
    if (!container) return;
    if (animeList.length === 0) {
        container.innerHTML = '<p style="color: var(--text-muted);">No anime found.</p>';
        return;
    }
    container.innerHTML = animeList.map(a => `
        <div class="anime-card fade-in-up" onclick="window.location.href='anime.html?id=${a.id}'">
            ${a.new_release ? '<span class="badge badge-new">New</span>' : ''}
            <img src="${a.cover}" class="anime-card-poster" alt="${a.title}" loading="lazy">
            <div class="anime-card-overlay">
                <h3 class="anime-card-title">${a.title}</h3>
                <div class="anime-card-meta">
                    <span>⭐ ${a.rating}</span>
                    <span>${a.type}</span>
                </div>
            </div>
        </div>
    `).join('');
}

function debounce(func, delay) {
    let timeout;
    return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), delay);
    };
}
