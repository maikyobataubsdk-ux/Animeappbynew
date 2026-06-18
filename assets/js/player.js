import db from './db.js';

document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const animeId = urlParams.get('anime');
    const seasonId = urlParams.get('season');
    const episodeId = urlParams.get('ep');

    if (!animeId || !episodeId) {
        window.location.href = 'index.html';
        return;
    }

    const anime = await db.getAnimeById(animeId);
    const episode = await db.getEpisodeById(episodeId);
    const episodes = await db.getEpisodes(animeId, seasonId);

    if (!anime || !episode) {
        window.location.href = 'index.html';
        return;
    }

    // Update UI
    document.title = `Watching ${anime.title} Ep ${episode.episode_number} - AniHub`;
    document.getElementById('epTitle').textContent = `Episode ${episode.episode_number}: ${episode.title}`;
    document.getElementById('animeName').textContent = anime.title;
    document.getElementById('epDesc').textContent = episode.description || 'No description available for this episode.';

    // Initialize Plyr
    const player = new Plyr('#player', {
        quality: {
            default: 1080,
            options: [1080, 720, 480],
            forced: true,
            onChange: (e) => console.log('Quality changed to', e)
        }
    });

    // Set Video Sources
    const video = document.getElementById('player');
    episode.sources.forEach(source => {
        const s = document.createElement('source');
        s.src = source.url;
        s.type = 'video/mp4'; // Defaulting to mp4 for this sample
        s.size = parseInt(source.quality);
        video.appendChild(s);
    });

    // Subtitles
    if (episode.subtitles && episode.subtitles.length > 0) {
        episode.subtitles.forEach(sub => {
            const track = document.createElement('track');
            track.kind = 'captions';
            track.label = sub.lang;
            track.srclang = sub.lang.toLowerCase().substring(0, 2);
            track.src = sub.url;
            video.appendChild(track);
        });
    }

    // Populate Sidebar Episode List
    const episodeList = document.getElementById('episodeList');
    episodeList.innerHTML = episodes.map(ep => `
        <div class="episode-item ${ep.id === episodeId ? 'active' : ''}" onclick="window.location.href='watch.html?anime=${animeId}&season=${seasonId}&ep=${ep.id}'">
            <img src="${ep.thumbnail || 'https://via.placeholder.com/100x56/12121a/f8fafc?text=No+Thumb'}" class="episode-item-thumb">
            <div class="episode-item-info">
                <div class="episode-item-title">${ep.title}</div>
                <div class="episode-item-meta">Episode ${ep.episode_number} • ${ep.duration}</div>
            </div>
        </div>
    `).join('');

    // Save Progress (localStorage)
    player.on('timeupdate', () => {
        saveProgress(animeId, episodeId, player.currentTime, player.duration);
    });

    // Load Progress
    const savedProgress = loadProgress(animeId, episodeId);
    if (savedProgress) {
        player.once('ready', () => {
            player.currentTime = savedProgress;
        });
    }

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
            e.preventDefault();
            player.togglePlay();
        }
        if (e.code === 'KeyF') {
            player.fullscreen.toggle();
        }
        if (e.code === 'KeyM') {
            player.muted = !player.muted;
        }
    });
});

function saveProgress(animeId, epId, time, duration) {
    const history = JSON.parse(localStorage.getItem('continueWatching') || '[]');
    const index = history.findIndex(h => h.animeId === animeId);

    const progressData = {
        animeId,
        episodeId: epId,
        progress: time,
        duration: duration,
        timestamp: Date.now()
    };

    if (index > -1) {
        history[index] = progressData;
    } else {
        history.push(progressData);
    }

    localStorage.setItem('continueWatching', JSON.stringify(history));
}

function loadProgress(animeId, epId) {
    const history = JSON.parse(localStorage.getItem('continueWatching') || '[]');
    const progress = history.find(h => h.animeId === animeId && h.episodeId === epId);
    return progress ? progress.progress : null;
}
