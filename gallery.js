/* Public video gallery and manually curated announcement panel. No credentials needed. */
(() => {
  const $ = s => document.querySelector(s);
  const el = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node; };
  const https = value => { try { return new URL(value).protocol === 'https:'; } catch { return false; } };
  const safePath = value => value && !/^[a-z][a-z\d+.-]*:/i.test(value) && !value.startsWith('//');
  const dateValue = value => /^\d{4}-\d{2}-\d{2}$/.test(value || '') ? Date.parse(value + 'T12:00:00Z') : NaN;
  const dateLabel = value => Number.isFinite(dateValue(value)) ? new Date(dateValue(value)).toLocaleDateString('en-US', {month:'long', day:'numeric', year:'numeric', timeZone:'UTC'}) : 'Undated';
  const externalLink = (text, url, className = 'text-link') => { const a = el('a', className, text); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; };
  const feed = $('#group-announcements');
  if (feed) {
    const items = [...PANTRY_CONTENT.announcements].sort((a,b) => (dateValue(b.date) || 0) - (dateValue(a.date) || 0));
    if (items.length) {
      feed.replaceChildren();
      for (const item of items) {
        const article = el('article', 'announcement');
        article.append(el('p','announcement-date',dateLabel(item.date)),el('h3','',item.title),el('p','',item.text));
        if (https(item.facebookPostUrl)) {
          const load = el('button','button secondary-dark','Load Facebook post'); load.type = 'button';
          load.addEventListener('click', () => {
            const frame = el('iframe','post-frame');
            frame.title = item.title + ' on Facebook'; frame.loading = 'lazy';
            frame.src = 'https://www.facebook.com/plugins/post.php?href=' + encodeURIComponent(item.facebookPostUrl) + '&show_text=true&width=350';
            frame.allow = 'encrypted-media; picture-in-picture'; frame.referrerPolicy = 'strict-origin-when-cross-origin';
            load.replaceWith(frame);
          });
          article.append(load);
        }
        if (https(item.url || item.facebookPostUrl)) article.append(externalLink('Read on Facebook',item.url || item.facebookPostUrl));
        feed.append(article);
      }
      $('#announcements-state').textContent = 'Selected updates';
      $('#announcements-note').textContent = 'These updates are added by the website editor. Check the Facebook group for the newest announcements.';
    }
  }
  const gallery = $('#video-gallery');
  if (!gallery) return;
  let videos = PANTRY_CONTENT.videos.map((video, index) => ({...video, index}));
  let selectedId = videos[0]?.id;
  let temporaryUrl = '';
  const player = $('#gallery-player'), list = $('#gallery-list');
  function sorted() {
    const direction = $('#gallery-sort').value === 'oldest' ? 1 : -1;
    return [...videos].sort((a,b) => {
      const da = dateValue(a.date), db = dateValue(b.date);
      if (!Number.isFinite(da) && !Number.isFinite(db)) return a.index-b.index;
      if (!Number.isFinite(da)) return 1;
      if (!Number.isFinite(db)) return -1;
      return direction * (da-db) || a.index-b.index;
    });
  }
  function renderList() {
    list.replaceChildren();
    sorted().forEach(video => {
      const button = el('button','gallery-item'); button.type = 'button';
      button.setAttribute('aria-pressed',String(video.id === selectedId));
      const icon = el('span','gallery-item-icon',video.type === 'facebook' ? 'f' : '▶'); icon.setAttribute('aria-hidden','true');
      const copy = el('span','gallery-item-copy');
      copy.append(el('strong','',video.title),el('span','',video.source + ' · ' + dateLabel(video.date)));
      if (video.type === 'file' && !video.src) copy.append(el('span','pending-label','Awaiting video file'));
      button.append(icon,copy); button.addEventListener('click',() => select(video.id)); list.append(button);
    });
    const order = sorted(), i = order.findIndex(v=>v.id===selectedId);
    $('#gallery-position').textContent = order.length ? (i+1) + ' of ' + order.length : 'No videos';
    $('#gallery-prev').disabled = order.length < 2 || i <= 0;
    $('#gallery-next').disabled = order.length < 2 || i >= order.length-1;
  }
  function select(id) {
    selectedId = id;
    const video = videos.find(v=>v.id===id);
    if (!video) return;
    player.replaceChildren();
    $('#gallery-title').textContent = video.title;
    $('#gallery-meta').textContent = video.source + ' · ' + dateLabel(video.date);
    $('#gallery-description').textContent = video.description || '';
    $('#gallery-external').replaceChildren();
    if (video.type === 'facebook' && https(video.url)) {
      const placeholder = el('div','gallery-placeholder');
      placeholder.append(el('span','gallery-play','▶'),el('h3','','Watch this Facebook video'),el('p','','Load the embedded player, or open the original video on Facebook.'));
      const load = el('button','button','Load video'); load.type='button';
      load.addEventListener('click',()=>{
        const iframe=el('iframe',''); iframe.title=video.title;
        iframe.src='https://www.facebook.com/plugins/video.php?href='+encodeURIComponent(video.url)+'&show_text=false&width=720';
        iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'; iframe.allowFullscreen=true;
        iframe.referrerPolicy='strict-origin-when-cross-origin'; player.replaceChildren(iframe);
      });
      placeholder.append(load); player.append(placeholder);
      $('#gallery-external').append(externalLink('Open original on Facebook',video.url));
    } else if (video.type === 'file' && (safePath(video.src) || https(video.src) || video.src === temporaryUrl && temporaryUrl)) {
      const media=el('video',''); media.controls=true;media.playsInline=true;media.preload='metadata';media.src=video.src;
      if (safePath(video.poster) || https(video.poster)) media.poster=video.poster;
      if (safePath(video.captions) || https(video.captions)) {
        const track=el('track','');track.kind='captions';track.srclang='en';track.label='English';track.src=video.captions;track.default=true;media.append(track);
      }
      media.append(document.createTextNode('Your browser cannot play this video.'));
      media.addEventListener('error',()=>{
        $('#gallery-description').textContent='This browser could not play this file. Try an MP4 encoded with H.264 video and AAC audio, or use the download link.';
      });
      player.append(media);
      const download=el('a','text-link','Open video file');download.href=video.src;download.target='_blank';download.rel='noopener noreferrer';$('#gallery-external').append(download);
    } else {
      const placeholder=el('div','gallery-placeholder');
      placeholder.append(el('span','gallery-play','▶'),el('h3','','News video coming soon'),el('p','','This gallery is ready for the news story. Its video file has not been uploaded yet.'));player.append(placeholder);
    }
    renderList();
  }
  $('#gallery-sort').addEventListener('change',renderList);
  for (const [selector,offset] of [['#gallery-prev',-1],['#gallery-next',1]]) $(selector).addEventListener('click',()=>{
    const order=sorted(),i=order.findIndex(v=>v.id===selectedId),next=order[i+offset];if(next)select(next.id);
  });
  const preview=$('#local-video-preview');
  preview.hidden = !SITE.preview;
  $('#local-video-file').addEventListener('change',e=>{
    const file=e.target.files[0];if(!file)return;
    if(temporaryUrl) URL.revokeObjectURL(temporaryUrl);
    temporaryUrl=URL.createObjectURL(file);
    const news=videos.find(v=>v.id==='news-story');
    if(news){news.src=temporaryUrl;news.description='Local preview: '+file.name+'. This file stays on this device and is not published.';select(news.id);}
    $('#local-preview-status').textContent='Previewing '+file.name+' on this device only. Upload the video and update content.js to publish it.';
  });
  window.addEventListener('pagehide',()=>{if(temporaryUrl) URL.revokeObjectURL(temporaryUrl);});
  if (videos.length) select(selectedId);
  else {player.textContent='Videos will appear here when added.';renderList();}
})();
