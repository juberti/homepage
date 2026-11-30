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

let activeRecording;
let opener;

function setExpanded(buttons, expanded) {
  for (const button of buttons) button.setAttribute('aria-expanded', String(expanded));
}

function closePlayer() {
  player.remove();
  setExpanded(activeRecording, false);
  opener.focus();
  activeRecording = null;
}
close.addEventListener('click', closePlayer);

for (const link of document.querySelectorAll('.links a[href^="https://www.youtube.com/watch?"], .links a[data-embed]')) {
  const row = link.closest('li');
  const title = row.querySelector('h3').textContent;
  const videoId = new URL(link.href).searchParams.get('v');
  const embed = link.dataset.embed || `https://www.youtube-nocookie.com/embed/${videoId}?playsinline=1`;
  const label = link.textContent === 'Recording' ? 'Play recording' : `Play ${link.textContent}`;
  const recordingButtons = [];
  const preview = Array.from(row.querySelectorAll('.video-preview')).find(photo => photo.href === link.href);

  for (const trigger of [link, preview].filter(Boolean)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = trigger === link ? 'play-video' : trigger.className;
    button.setAttribute('aria-label', `${label}: ${title}`);
    button.setAttribute('aria-expanded', 'false');
    if (trigger === link) button.textContent = label;
    else button.append(trigger.querySelector('img'));
    recordingButtons.push(button);
    trigger.replaceWith(button);
    button.addEventListener('click', () => togglePlayer(button));
  }

  function togglePlayer(button) {
    if (activeRecording === recordingButtons) {
      closePlayer();
      return;
    }
    if (activeRecording) setExpanded(activeRecording, false);
    activeRecording = recordingButtons;
    opener = button;
    setExpanded(recordingButtons, true);
    const url = new URL(embed);
    url.searchParams.set('autoplay', videoId ? '1' : 'true');
    frame.src = url;
    frame.title = `${title} — ${link.textContent}`;
    source.href = link.href;
    source.textContent = videoId ? 'Watch on YouTube' : 'Watch on WebRTC Course';
    row.append(player);
    player.scrollIntoView({ block: 'nearest' });
  }
}
