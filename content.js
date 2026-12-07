/* Edit this file to update announcements and the video gallery.
   Use real publication dates as YYYY-MM-DD or YYYY-MM; null means unknown.
   Keep private keys/passwords out of this public file. See SETUP.md. */
const PANTRY_CONTENT = {
  facebookGroupUrl: 'https://www.facebook.com/groups/860601545775673/',
  // This is a MANUALLY maintained list, not an automatically synchronized Group feed.
  // Example item (replace with a real announcement before enabling):
  // { title: 'Distribution announcement', date: 'YYYY-MM-DD', text: 'Confirmed details', url: 'https://www.facebook.com/groups/.../posts/.../' }
  // Optional facebookPostUrl: a public, individually embeddable Facebook post URL.
  announcements: [],
  videos: [
    {
      id: 'facebook-community-video',
      title: 'Community food assistance',
      source: 'Facebook · OXMS1',
      date: '2026-05', // Month confirmed; exact day was not supplied.
      description: 'A video selected by Harmontown Food Pantry leadership.',
      type: 'facebook',
      url: 'https://www.facebook.com/OXMS1/videos/2239867703421602/'
    },
    {
      id: 'news-story',
      title: 'Pantry news story',
      source: 'News coverage',
      date: '2026-11', // Month confirmed; exact day was not supplied.
      description: 'A news story about Harmontown Food Pantry.',
      type: 'file',
      src: 'news-story.mp4', // Upload beside index.html; no assets subfolder needed.
      poster: '', // Optional image path.
      captions: '' // Optional WebVTT file path, e.g. 'assets/videos/news-story.en.vtt'.
    }
  ]
};
