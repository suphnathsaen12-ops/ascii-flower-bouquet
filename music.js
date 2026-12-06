(() => {
  'use strict';

  // =========================================================================
  // Music: YouTube "Last Christmas" starting at 1:55, plays continuously
  // (loops back to 1:55 at end). Pre-loads player while gift box is shown so
  // tapping "แตะเพื่อเปิดของขวัญ 🎁" starts audio IMMEDIATELY inside the tap!
  // =========================================================================
  const YT_VIDEO_ID = 'KhqNTjbQ71A';
  const START_SEC = 115; // 1:55

  const btnMusic = document.getElementById('btn-music');
  const musicLabel = document.getElementById('music-label');
  const gift = document.getElementById('gift-overlay');
  const giftText = gift ? gift.querySelector('.gift-text') : null;
  const giftSub = gift ? gift.querySelector('.gift-sub') : null;

  let player = null;
  let ready = false;
  let playing = false;
  let wantPlay = false;
  let giftClosed = false;

  function updateUI() {
    if (!btnMusic) return;
    btnMusic.classList.toggle('playing', playing);
    if (musicLabel) musicLabel.textContent = playing ? '♪ Last Christmas' : '♪ เปิดเพลง';
  }

  // Show gift box immediately so the user gets one clean tap that unlocks sound
  if (gift) {
    gift.classList.add('ready');
    if (giftText) giftText.textContent = 'กำลังเตรียมของขวัญ... 🎁';
    if (giftSub) giftSub.textContent = 'loading music...';
  }

  function markGiftReady() {
    if (giftClosed) return;
    if (giftText) giftText.textContent = 'แตะเพื่อเปิดของขวัญ 🎁';
    if (giftSub) giftSub.textContent = 'tap to open · ♪ Last Christmas';
  }

  function closeGift() {
    if (giftClosed) return;
    giftClosed = true;
    if (gift) gift.classList.add('hidden');
    if (window.__bouquet) window.__bouquet.replay();
  }

  function playFromStart() {
    if (!ready || !player) return false;
    try {
      player.unMute();
      player.setVolume(90);
      player.seekTo(START_SEC, true);
      player.playVideo();
      return true;
    } catch (_) {
      return false;
    }
  }

  window.onYouTubeIframeAPIReady = () => {
    player = new window.YT.Player('yt-player', {
      width: '200',
      height: '200',
      videoId: YT_VIDEO_ID,
      playerVars: {
        autoplay: 0,
        start: START_SEC,
        controls: 0,
        disablekb: 1,
        fs: 0,
        playsinline: 1,
        rel: 0,
      },
      events: {
        onReady: () => {
          ready = true;
          try {
            player.setVolume(90);
            player.cueVideoById({ videoId: YT_VIDEO_ID, startSeconds: START_SEC });
          } catch (_) {}
          markGiftReady();
          if (wantPlay) playFromStart();
        },
        onStateChange: (e) => {
          const S = window.YT.PlayerState;
          if (e.data === S.PLAYING) {
            playing = true;
            closeGift();
          } else if (e.data === S.PAUSED) {
            playing = false;
          } else if (e.data === S.ENDED) {
            playFromStart();
          }
          updateUI();
        },
        onError: () => {
          markGiftReady();
        },
      },
    });
  };

  const tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  tag.onerror = markGiftReady;
  document.head.appendChild(tag);

  // Fallback so gift box is always clickable even on slow networks
  setTimeout(markGiftReady, 2200);

  if (gift) {
    gift.addEventListener('click', () => {
      wantPlay = true;
      // Synchronous play inside user click gesture = instant sound on mobile & desktop!
      if (ready) {
        playFromStart();
        playing = true;
        updateUI();
      }
      closeGift();
    });
  }

  if (btnMusic) {
    btnMusic.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!ready) {
        wantPlay = true;
        return;
      }
      if (playing) {
        wantPlay = false;
        player.pauseVideo();
      } else {
        wantPlay = true;
        player.unMute();
        player.setVolume(90);
        const st = player.getPlayerState ? player.getPlayerState() : -1;
        if (st === window.YT.PlayerState.PAUSED) {
          player.playVideo();
        } else {
          playFromStart();
        }
      }
    });
  }

  updateUI();
})();
