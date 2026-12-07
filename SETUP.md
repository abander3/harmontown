# Version 3 — what to upload and connect

## Upload to GitHub

Extract the ZIP. Upload the **contents** of `harmontown-starter` to the repository root, replacing existing files. Preserve the `assets` folder and its contents. Do not upload only the HTML or upload the ZIP itself as the website.

Required pages: `index.html`, `about.html`, `contact.html`, `donate.html`.

Shared files: `styles.css`, `updates.css`, `site.js`, `content.js`, `gallery.js`, plus `assets/pantry-logo.png`, `assets/venmo-qr.svg`, and `assets/cashapp-qr.svg`.

Keep GitHub Pages on the existing branch/root publishing setting. Test the preview before changing the custom domain.

## Donate page

Every header/footer Donate link and donation call to action now leads to `donate.html`. There is no longer a donation placeholder modal.

Venmo uses `https://venmo.com/u/HarmontownFoodPantry1` and displays `@HarmontownFoodPantry1`.

Cash App uses `https://cash.app/$harmontownfoodpantry` and displays `$harmontownfoodpantry`.

The QR files encode exactly those profile URLs. They are generated locally, have no tracking/QR subscription, and do not send payments automatically. The links were built from the tags supplied by leadership; public lookup did not verify the recipient account identities. Have leadership open/scan each and confirm the intended account before launch.

### Connect Givebutter

The existing campaign URL/embed was not included in this conversation, so no campaign identifier has been guessed.

1. For a link button, open `site.js` and set `donationUrl` to the existing HTTPS Givebutter campaign URL. This activates the Givebutter button on the Donate page.
2. For an embedded form, open `donate.html` and find `id="givebutter-form-slot"`. Paste the official widget markup there and install its official loader once on the page as directed by Givebutter. A Wix-specific wrapper is not a reusable widget; use the official Givebutter snippet if the copy does not work.
3. Remove the adjacent placeholder/status box when the embedded form is working. Keep the link button as a fallback if useful.
4. Confirm campaign identity and test mobile layout. Do not paste private API keys, bank details, or administrative credentials into GitHub.

## Facebook Group announcements — important limitation

Confirmed Group URL: `https://www.facebook.com/groups/860601545775673/`.

The scrollable announcement region is in place and links directly to the Group. It is **not an automatically updated feed**. Meta removed the Groups API in April 2024; the public Page timeline widget is not a Group-post feed. We have not installed a broken Page iframe pointing at the Group, scraped private posts, or fabricated announcements.

Until a supported automatic source is agreed, the Group link supplies the latest information with no website edits. For selected updates inside the scrollable box, edit `PANTRY_CONTENT.announcements` in `content.js`:

```js
announcements: [
  {
    title: 'Replace with a real announcement title',
    date: '2026-12-07', // EXAMPLE ONLY: replace with the actual announcement date.
    text: 'Paste confirmed distribution instructions here.',
    url: 'https://www.facebook.com/groups/860601545775673/'
  }
],
```

The empty shipped array is intentional; no real next distribution date was provided. Entries sort newest first and scroll within the box when needed. The list is manually maintained and labels itself accordingly.

Optional: add `facebookPostUrl` for an individual public post **only if Facebook permits that specific post to be embedded**. The site supplies a “Load Facebook post” control and a fallback source link. Public visibility alone does not guarantee a Group post supports embedding. Avoid posting personal client/member details on the website.

If leadership wants an automatic embedded timeline, discuss maintaining a public Facebook Page as the announcement source, or a separate structured announcement source. That is not connected in this revision.

## Video gallery

The gallery replaces the old “See the story” section on Home. It has a featured player, selectable playlist, Previous/Next, and Newest/Oldest sorting.

Edit `PANTRY_CONTENT.videos` in `content.js` to add/remove items. Use real ISO publication dates (`YYYY-MM-DD`) for chronological ordering. Unknown dates remain `null`, show as Undated, and are placed after dated entries in either sort order. Undated items retain their configured order. No publication dates were invented.

### Existing Facebook video

Already configured: `https://www.facebook.com/OXMS1/videos/2239867703421602/`.

“Load video” creates the Facebook video iframe on demand; “Open original on Facebook” remains available. The player sends a request to Facebook when loaded. Playback depends on the video's availability, visibility, embedding permissions, and browser settings; external playback was not verified in this handoff.

### Add your news story

You do not need to attach the video in chat.

1. Export/convert your MOV to an **MP4 containing H.264 video and AAC audio** for broad compatibility. Renaming `.mov` to `.mp4` does not convert it.
2. Upload it into `assets/videos/news-story.mp4` in GitHub, or host the video file at an appropriate public HTTPS location.
3. Open `content.js`, find `id: 'news-story'`, and change `src: ''` to `src: 'assets/videos/news-story.mp4'` (or the public HTTPS file URL).
4. Update title, source, description, and actual date. Optional `poster` is an image URL/path and `captions` is an English WebVTT captions path.
5. Commit the changes and test the published player.

For a quick test before upload, expand **Preview a video from this device** under the gallery. Choosing your MOV/MP4 creates a local browser preview; it does not upload, save, or publish that file and resets on reload. A codec error is explained on screen. This tool is visible only while `SITE.preview` is true.

GitHub's browser upload has a per-file size limit; large news clips may need compression, Git-based uploading within platform limits, or a video hosting service. Do not use Git LFS pointer files as a playable Pages video. If using a hosted video page rather than a direct file URL, provide its embed details before adding a new provider type.

## Logo

The original uploaded logo is included unchanged as `assets/pantry-logo.png`. CSS positions it in a white circular surface beside the centered pantry title on desktop, stacking it above the title on small screens. The original design has generous white margins; the presentation is handled in CSS rather than altering the image. It is used on all four pages.

## Contact / remaining launch work

Contact retains the existing email-draft behavior. It has not been connected to a delivery service. The original Wix form’s email recipient is `harmontownfoodpantry@yahoo.com`; copying HTML does not carry over Wix delivery.

To connect direct submission, configure a pantry-owned form service, set `SITE.contactEndpoint` in `site.js` to its HTTPS endpoint, adapt field names/required hidden values to that service, and test actual receipt. Fields currently post as `firstName`, `lastName`, `email`, and `message`.

Confirm address, staff details, eligibility, dates, and final copy with leadership. After all required connections are tested, set `preview: false` in `site.js`, remove other remaining placeholders, and remove the `noindex, nofollow` robots meta from every HTML page. The preview ribbon and noindex are not access controls.

Continue renewing the Wix domain. Do not cancel the domain subscription. Change website DNS only after testing and approval, preserving any email-related DNS settings.

## Checks performed

- Opened Home and Donate in a real browser; inspected the logo/header, Donate cards, QR display, and gallery layout.
- Tested header navigation to Donate, Venmo tag copying, gallery Previous/Next, and the sort selector.
- Checked JavaScript syntax, local references, unique IDs, primary headings, donation destinations, and QR payloads.
- Live account ownership, Facebook media playback, the unprovided news video, and real donations are not verified. No payment or contact message was sent.
