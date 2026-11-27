// Recording links remain ordinary links when JavaScript is unavailable.
const player = document.createElement('div');
player.id = 'talk-player';
player.className = 'talk-player';

const frame = document.createElement('iframe');
frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
frame.allowFullscreen = true;
frame.referrerPolicy = 'strict-origin-when-cross-origin';

const controls = document.createElement('div');
controls.className = 'player-controls';
const source = document.createElement('a');
const close = document.createElement('button');
close.type = 'button';
close.textContent = 'Close player';
controls.append(source, close);
player.append(frame, controls);

let activeButton;
function closePlayer() {
  player.remove();
  activeButton.setAttribute('aria-expanded', 'false');
  activeButton.focus();
  activeButton = null;
}
close.addEventListener('click', closePlayer);

for (const link of document.querySelectorAll('main li a[href^="https://www.youtube.com/watch?"], main li a[data-embed]')) {
  const row = link.closest('li');
  const title = row.querySelector('h3, .item-title').textContent;
  const videoId = new URL(link.href).searchParams.get('v');
  const embed = link.dataset.embed || `https://www.youtube-nocookie.com/embed/${videoId}?playsinline=1`;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'play-video';
  button.setAttribute('aria-expanded', 'false');

  if (link.querySelector('.item-title')) {
    button.classList.add('featured-play');
    button.append(...link.childNodes);
    const label = document.createElement('span');
    label.className = 'play-label';
    label.textContent = 'Play video';
    button.querySelector('.item-title').append(label);
  } else {
    const label = link.textContent === 'Recording' ? 'Play recording' : `Play ${link.textContent}`;
    button.textContent = label;
    button.setAttribute('aria-label', `${label}: ${title}`);
  }

  button.addEventListener('click', () => {
    if (button === activeButton) {
      closePlayer();
      return;
    }
    if (activeButton) activeButton.setAttribute('aria-expanded', 'false');
    player.remove();
    activeButton = button;
    button.setAttribute('aria-expanded', 'true');
    const url = new URL(embed);
    url.searchParams.set('autoplay', videoId ? '1' : 'true');
    frame.src = url;
    frame.title = `${title} — ${link.textContent || 'recording'}`;
    source.href = link.href;
    source.textContent = videoId ? 'Watch on YouTube' : 'Watch on WebRTC Course';
    row.append(player);
    player.scrollIntoView({ block: 'nearest' });
  });
  link.replaceWith(button);
}
