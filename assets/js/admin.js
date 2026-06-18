import { protectPage, adminLogout } from './auth.js';
import db from './db.js';

// Protect all admin pages
protectPage();

document.addEventListener('DOMContentLoaded', async () => {
    // Logout Logic
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            adminLogout();
            window.location.href = 'login.html';
        });
    }

    // Dashboard Stats Logic
    if (window.location.pathname.includes('dashboard.html')) {
        await renderDashboard();
    }
});

async function renderDashboard() {
    const anime = await db.getAnime();
    const settings = await db.getSettings();
    const genres = await db.getGenres();

    // Total Episodes Calculation
    let totalEpisodesCount = 0;
    anime.forEach(a => {
        a.seasons.forEach(s => {
            totalEpisodesCount += s.total_episodes;
        });
    });

    // Total Views
    const totalViewsCount = anime.reduce((acc, curr) => acc + (curr.views || 0), 0);

    // Update UI
    document.getElementById('totalAnime').textContent = anime.length;
    document.getElementById('totalEpisodes').textContent = totalEpisodesCount;
    document.getElementById('totalViews').textContent = formatViews(totalViewsCount);
    document.getElementById('totalGenres').textContent = genres.length;

    // Recent Activity (Just the last 5 added anime for now)
    const recentActivity = document.getElementById('recentActivity');
    const recentAnime = [...anime].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5);

    recentActivity.innerHTML = recentAnime.map(a => `
        <tr>
            <td>${a.title}</td>
            <td>Anime</td>
            <td>${new Date(a.created_at).toLocaleDateString()}</td>
        </tr>
    `).join('');
}

function formatViews(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num;
}
