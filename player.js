/**
 * NeoAnime 2.0 — Custom HTML5 Video Player Controller (Netflix & Crunchyroll Level)
 * Полнофункциональный плеер с поддержкой кастомного UI, таймлайна, горячих клавиш,
 * запоминания прогресса, смены качества, озвучек и картинки в картинке.
 */

import { StorageService } from './storage.js';

export class NeoPlayer {
    constructor() {
        this.video = document.getElementById('nativeVideoPlayer');
        this.wrapper = document.getElementById('customPlayerWrapper');
        this.loader = document.getElementById('playerLoader');
        
        // Control elements
        this.playPauseBtn = document.getElementById('playPauseBtn');
        this.centerPlayPauseBtn = document.getElementById('centerPlayPauseBtn');
        this.timelineContainer = document.getElementById('timelineContainer');
        this.timelineProgress = document.getElementById('timelineProgress');
        this.timelineBuffer = document.getElementById('timelineBuffer');
        this.timelineScrubber = document.getElementById('timelineScrubber');
        this.currentTimeEl = document.getElementById('currentTime');
        this.durationTimeEl = document.getElementById('durationTime');
        this.volumeBtn = document.getElementById('volumeBtn');
        this.volumeSlider = document.getElementById('volumeSlider');
        this.fullscreenBtn = document.getElementById('fullscreenBtn');
        this.pipBtn = document.getElementById('pipBtn');
        this.qualityBtn = document.getElementById('qualityBtn');
        this.qualityMenu = document.getElementById('qualityMenu');
        this.audioTrackBtn = document.getElementById('audioTrackBtn');
        this.audioTrackMenu = document.getElementById('audioTrackMenu');
        this.autoNextCheck = document.getElementById('autoNextCheck');
        this.prevEpBtn = document.getElementById('prevEpBtn');
        this.nextEpBtn = document.getElementById('nextEpBtn');

        this.currentAnime = null;
        this.currentEpisode = 1;
        this.inactivityTimeout = null;
        this.onEpisodeEndedCallback = null;

        this.initEvents();
    }

    initEvents() {
        if (!this.video) return;

        // Video Events
        this.video.addEventListener('play', () => this.updatePlayState(true));
        this.video.addEventListener('pause', () => this.updatePlayState(false));
        this.video.addEventListener('timeupdate', () => this.handleTimeUpdate());
        this.video.addEventListener('progress', () => this.handleBufferUpdate());
        this.video.addEventListener('waiting', () => this.showLoader(true));
        this.video.addEventListener('canplay', () => this.showLoader(false));
        this.video.addEventListener('ended', () => this.handleEnded());

        // Controls Click Events
        this.playPauseBtn.addEventListener('click', () => this.togglePlay());
        this.centerPlayPauseBtn.addEventListener('click', () => this.togglePlay());
        this.video.addEventListener('click', () => this.togglePlay());

        // Timeline Scrubbing
        let isScrubbing = false;
        this.timelineContainer.addEventListener('mousedown', (e) => {
            isScrubbing = true;
            this.scrub(e);
        });
        document.addEventListener('mousemove', (e) => {
            if (isScrubbing) this.scrub(e);
        });
        document.addEventListener('mouseup', () => {
            isScrubbing = false;
        });

        // Volume Controls
        this.volumeSlider.addEventListener('input', (e) => {
            this.video.volume = e.target.value;
            this.video.muted = e.target.value == 0;
        });
        this.volumeBtn.addEventListener('click', () => {
            this.video.muted = !this.video.muted;
            this.volumeSlider.value = this.video.muted ? 0 : this.video.volume;
        });

        // Fullscreen & PiP
        this.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        this.pipBtn.addEventListener('click', () => this.togglePiP());

        // Dropdown Menus
        this.qualityBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.qualityMenu.classList.toggle('active');
            this.audioTrackMenu.classList.remove('active');
        });
        this.audioTrackBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.audioTrackMenu.classList.toggle('active');
            this.qualityMenu.classList.remove('active');
        });

        document.addEventListener('click', () => {
            this.qualityMenu.classList.remove('active');
            this.audioTrackMenu.classList.remove('active');
        });

        // Quality Switch Handler
        this.qualityMenu.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const quality = e.currentTarget.dataset.quality;
                this.changeQuality(quality);
            });
        });

        // User Inactivity Overlay Auto-Hide
        this.wrapper.addEventListener('mousemove', () => this.resetInactivityTimer());
        this.wrapper.addEventListener('mouseleave', () => this.wrapper.classList.add('user-inactive'));

        // Keyboard Shortcuts (Space, F, Arrow Keys)
        document.addEventListener('keydown', (e) => {
            if (document.activeElement.tagName === 'INPUT') return;
            if (this.wrapper.offsetParent === null) return; // Only if player visible

            if (e.code === 'Space') {
                e.preventDefault();
                this.togglePlay();
            } else if (e.code === 'KeyF') {
                e.preventDefault();
                this.toggleFullscreen();
            } else if (e.code === 'ArrowRight') {
                this.video.currentTime += 5;
            } else if (e.code === 'ArrowLeft') {
                this.video.currentTime -= 5;
            }
        });
    }

    loadMedia(anime, episodeNum = 1) {
        this.currentAnime = anime;
        this.currentEpisode = episodeNum;
        
        const videoSrc = anime.videoSources["1080"] || anime.videoSources["720"];
        this.video.src = videoSrc;

        // Restore saved progress
        const savedTime = StorageService.getProgress(anime.id, episodeNum);
        if (savedTime > 0) {
            this.video.currentTime = savedTime;
        }

        this.showLoader(true);
        this.video.play().catch(() => {
            this.updatePlayState(false);
        });

        // Update Overlay Labels
        document.getElementById('playerMediaTitle').innerText = anime.title;
        document.getElementById('playerEpisodeTitle').innerText = `Серия ${episodeNum}`;
        document.getElementById('playerCurrentMeta').innerText = `${anime.title} • Серия ${episodeNum}`;
    }

    togglePlay() {
        if (this.video.paused) {
            this.video.play();
        } else {
            this.video.pause();
        }
    }

    updatePlayState(isPlaying) {
        const playIcons = document.querySelectorAll('.icon-play');
        const pauseIcons = document.querySelectorAll('.icon-pause');

        playIcons.forEach(el => el.style.display = isPlaying ? 'none' : 'block');
        pauseIcons.forEach(el => el.style.display = isPlaying ? 'block' : 'none');
    }

    handleTimeUpdate() {
        if (isNaN(this.video.duration)) return;

        const current = this.video.currentTime;
        const duration = this.video.duration;
        const percent = (current / duration) * 100;

        this.timelineProgress.style.width = `${percent}%`;
        this.timelineScrubber.style.left = `${percent}%`;

        this.currentTimeEl.innerText = this.formatTime(current);
        this.durationTimeEl.innerText = this.formatTime(duration);

        // Periodically save progress to storage
        if (Math.floor(current) % 5 === 0 && this.currentAnime) {
            StorageService.saveProgress(this.currentAnime.id, this.currentEpisode, current);
            StorageService.saveToHistory(this.currentAnime, this.currentEpisode, current);
        }
    }

    handleBufferUpdate() {
        if (this.video.buffered.length > 0 && this.video.duration) {
            const bufferedEnd = this.video.buffered.end(this.video.buffered.length - 1);
            const percent = (bufferedEnd / this.video.duration) * 100;
            this.timelineBuffer.style.width = `${percent}%`;
        }
    }

    scrub(e) {
        const rect = this.timelineContainer.getBoundingClientRect();
        const pos = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
        const percent = pos / rect.width;
        this.video.currentTime = percent * this.video.duration;
    }

    changeQuality(quality) {
        if (!this.currentAnime) return;
        
        const currentTime = this.video.currentTime;
        const isPlaying = !this.video.paused;
        const newSrc = this.currentAnime.videoSources[quality];

        if (newSrc) {
            this.video.src = newSrc;
            this.video.currentTime = currentTime;
            if (isPlaying) this.video.play();
            document.getElementById('selectedQualityText').innerText = `${quality}p`;

            this.qualityMenu.querySelectorAll('.menu-item').forEach(item => {
                item.classList.toggle('active', item.dataset.quality === quality);
            });
        }
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            this.wrapper.requestFullscreen().catch(err => console.error(err));
        } else {
            document.exitFullscreen();
        }
    }

    async togglePiP() {
        try {
            if (document.pictureInPictureElement) {
                await document.exitPictureInPicture();
            } else {
                await this.video.requestPictureInPicture();
            }
        } catch (e) {
            console.error("PiP Error:", e);
        }
    }

    handleEnded() {
        if (this.autoNextCheck.checked && this.onEpisodeEndedCallback) {
            this.onEpisodeEndedCallback();
        }
    }

    showLoader(show) {
        this.loader.classList.toggle('active', show);
    }

    resetInactivityTimer() {
        this.wrapper.classList.remove('user-inactive');
        clearTimeout(this.inactivityTimeout);
        this.inactivityTimeout = setTimeout(() => {
            if (!this.video.paused) {
                this.wrapper.classList.add('user-inactive');
            }
        }, 3000);
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }

    stop() {
        if (this.video) {
            this.video.pause();
            this.video.src = '';
        }
    }
}
