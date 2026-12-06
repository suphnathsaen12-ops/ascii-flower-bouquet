(() => {
  'use strict';

  // =========================================================================
  // Music: YouTube "Last Christmas" starting at 1:55, plays through to the end
  // (then loops back to 1:55). Tries to autoplay with sound immediately.
  // Browsers that block sound-autoplay get a one-tap "gift" screen instead.
  // =========================================================================
  const YT_VIDEO_ID = 'KhqNTjbQ71A';
  const START_SEC = 115; // 1:55

  const btnMusic = document.getElementById('btn-music');
  const musicLabel = document.getElementById('music-label');
  const gift = document.getElementById('gift-overlay');

  let player = null;
  let ready = false;
  let playing = false;
  let wantPlay = true; // we want sound right away
  let giftClosed = false;

  function updateUI() {
    if (!btnMusic) return;
    btnMusic.classList.toggle('playing', playing);
    if (musicLabel) musicLabel.textContent = playing ? '♪ Last Christmas' : '♪ เปิดเพลง';
  }

  function closeGift() {
    if (giftClosed) return;
    giftClosed = true;
    if (gift) gift.classList.add('hidden');
    if (window.__bouquet) window.__bouquet.replay(); // bloom starts together with the music
  }

  function showGift() {
    if (giftClosed || !gift) return;
    gift.classList.add('ready');
  }

  function playFromStart() {
    if (!ready) return;
    try {
      player.unMute();
      player.setVolume(90);
      player.seekTo(START_SEC, true);
      player.playVideo();
    } catch (_) {}
  }

  window.onYouTubeIframeAPIReady = () => {
    player = new window.YT.Player('yt-player', {
      width: '200',
      height: '200',
      videoId: YT_VIDEO_ID,
      playerVars: { autoplay: 1, start: START_SEC, controls: 0, disablekb: 1, fs: 0, playsinline: 1, rel: 0 },
      events: {
        onReady: () => {
          ready = true;
          if (wantPlay) playFromStart();
          // If the browser blocked autoplay with sound, show the tap-to-open gift
          setTimeout(() => { if (!playing) showGift(); }, 1500);
        },
        onStateChange: (e) => {
          const S = window.YT.PlayerState;
          if (e.data === S.PLAYING) {
            playing = true;
            closeGift();
          } else if (e.data === S.PAUSED) {
            playing = false;
          } else if (e.data === S.ENDED) {
            playFromStart(); // keep going: loop back to 1:55
          }
          updateUI();
        },
        onError: () => { showGift(); },
      },
    });
  };

  const tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  tag.onerror = showGift;
  document.head.appendChild(tag);

  // Safety: if YouTube never loads, still let the user open the gift
  setTimeout(() => { if (!playing) showGift(); }, 4000);

  if (gift) {
    gift.addEventListener('click', () => {
      wantPlay = true;
      playFromStart();
      closeGift();
    });
  }

  if (btnMusic) {
    btnMusic.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!ready) return;
      if (playing) {
        wantPlay = false;
        player.pauseVideo();
      } else {
        wantPlay = true;
        player.unMute();
        player.playVideo();
      }
    });
  }

  updateUI();
})();
