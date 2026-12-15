# The Silent Archive

## Updating the three-cassette version

If the previous Spotify, Bandcamp and Bandsintown release is already in your repository, the five website files to replace together are `index.html`, `archive.html`, `style.css`, `shelf.css` and `dates.js`. This README has also been updated. If you are unsure which version is online, upload the complete folder contents as described below.

Both pages request the new styles and scripts with a version at the end of each local URL. Keep the filenames on disk unchanged. For future releases, change the code after `?v=` in the two HTML files when you edit scripts or styles. The last section of `style.css` includes Bebas Neue so a missing font request cannot change the appearance of the labels.

## Publish to GitHub Pages

1. Extract the ZIP on your computer. Open the folder that contains `index.html`.
2. In your existing band repository on GitHub, choose **Add file → Upload files**. Drag in the files and folders from inside the extracted folder. The top level should contain `index.html`, `archive.html`, `images`, `design` and `fonts` alongside the scripts, styles and `CNAME`. Keep any unrelated repository files.
3. Commit the update to the branch that publishes your site. Your Pages settings are `main` and `/ (root)`. The included `CNAME` keeps `thesilentarchive.co.uk` as the custom domain. Leave the 123 Reg records as they are.
4. Once the Pages deployment finishes, open [the homepage](https://thesilentarchive.co.uk/) and [Live dates](https://thesilentarchive.co.uk/#dates) in a private window. Check that the three labels read **STUDIO**, **LIVE SET** and **ARTWORK**, then expand a gig with **Show info**. Compare the live listings with [Bandsintown](https://www.bandsintown.com/a/15655130-the-silent-archive). On Windows, press **Ctrl + F5** if an older page is still visible.

To edit locally in VS Code, choose **File → Open Folder** and select the extracted site folder. No build or package installation is needed. Open `index.html` in a browser or use Live Preview. Try a viewport of 390 × 844 CSS pixels. The local images, poster, cassette controls and saved gig listings work offline. Online listings, players, maps and social links need an internet connection.

## Music and links

**Listen now** opens the Spotify artist player. Choose **Bandcamp** in the same panel to switch players. The previous player closes when you switch, and closing the panel stops playback. Spotify may offer previews. Use **Open Spotify** or **Open Bandcamp** to go directly to the service if a browser blocks the embedded player.

- [Spotify](https://open.spotify.com/artist/0jMsyjmOT7cry22FEO8kNu) and [Linktree](https://linktr.ee/thesilentarchiveofficial) are in the header and footer of both pages. The footer also links to [Bandsintown](https://www.bandsintown.com/a/15655130-the-silent-archive).
- The site links out to your public profiles. It does not sign in or change any profile. To add a link back to the website on Linktree, add `https://thesilentarchive.co.uk/` as a link titled **Official website**.
- The website player is separate from Spotify’s concert listings. Keep the [Spotify artist URL](https://open.spotify.com/artist/0jMsyjmOT7cry22FEO8kNu) in the Profile section of Bandsintown for Artists. Linktree’s existing **Tour Dates** uses this band’s Bandsintown page.

## Live dates

- Publish new shows in [Bandsintown for Artists](https://artists.bandsintown.com/). The homepage requests the official widget for artist ID `15655130` and uses the dates it can read to build one chronological list. Live and saved gigs share the same Bebas Neue layout.
- **Show info** opens the details. Where the widget provides separate ticket and RSVP links, both are available. A combined **Tickets & RSVP** button opens the public event page if the widget only supplies that link.
- `shows.js` holds the poster dates and past shows. A matching event ID or date and venue combine into one row with the saved address, calendar download and live links. Keep these saved details current if a gig moves, changes venue or gets cancelled.
- If the service is slow, blocked, empty or changes its formatting, the saved dates and **Follow on Bandsintown** link remain available. The site reads the widget with the English date format `D MMM YYYY`. If the service changes its output, check `readListing` in `dates.js`. The poster lists The Horn on 23 January 2027, so it stays visible even if only The Dublin Castle is returned.
- **Past shows** uses the local archive. Saved gigs move there after the day of the show in London. To keep a new show in the archive and available offline, add it to `shows.js`.
- The domain and artist links are public. There are no passwords or API keys to configure. Both music players load only when requested. The homepage contacts Bandsintown for the feed on page load.

## Pick a tape

Click or tap a cassette to change the display above the shelf. Select the same tape again or use the × to bring back the live photo. Click the photo to enlarge it.

- **Studio** loads Bandcamp inside the photo frame. **Play on Spotify** opens the full music panel. Press play to start. Ejecting or switching tapes stops the music.
- **Live Set** links to the Club 85 performance on YouTube. **Choose a song** jumps to the eight tracks on the Archive page.
- **Artwork** lets you swipe through the seven prints. Tap a print to enlarge it. The arrow keys move between prints and Escape closes the viewer.

## Edit the site

| File or folder | Contents |
| --- | --- |
| `index.html` | Homepage, live photo, tape labels, links and gig poster |
| `archive.html` | Band story, live set, song links and artwork |
| `shows.js` | Poster dates, saved gig info and past shows |
| `dates.js` | Bandsintown display, date sorting, filters and calendars |
| `style.css` | Colours, typography, layouts and mobile styles |
| `script.js` | Full-size music player, menu and image viewer |
| `shelf.css` | Home photo frame, cassette graphics and shelf layout |
| `shelf.js` | Tape selection, embedded player, eject and print controls |
| `images/` | Eight original images, including the live photo as `on-stage.webp` |
| `design/` | Bebas Neue logo outlines, cassette graphics, paper textures, icons and barcode |
| `fonts/` | Bebas Neue and its SIL Open Font Licence |

### Change a saved gig

In `shows.js`, copy a block from its opening brace to the comma after its closing brace. Paste the copy inside the square brackets, then change the values. Use YYYY-MM-DD and a full https address for each link. To show a **Tickets** link, add a `tickets` field with the booking URL next to the `website` field.

For a confirmed door time, enter UK local time and its UTC offset, such as `19:30+00:00` in winter or `19:30+01:00` in summer. Omit the `doors` line for an all-day reminder. On each page load, gigs appear in **Upcoming** through the day of the show in London, then move to **Past shows**. The poster image stays as originally supplied.

The dates on the printed poster were read as December 2026 and January 2027. The Horn on 23 January uses the poster date. The door time and ticket link are open for you to fill in when available.

### Update music, contact or artwork

- Edit the three tape labels in `index.html` by searching for `data-tape`. The video and setlist links are in the section marked `id="live"`.
- The Spotify player takes its artist URL from the link marked `data-external="spotify"` in both pages. To change releases, update the album links, track names and the player’s `data-src` in both HTML files. Update the iframe titles in `script.js` and `shelf.js` too. Use Bandcamp’s Share / Embed option for the new player address.
- **Message the band** uses your Bandcamp contact form. To use email, change the contact link in each footer to a `mailto:` address.
- To add artwork, save a file in `images/` and copy a link marked `data-photo` in `archive.html`. Set its link and image source to the same file. Update the description and dimensions. To include the same print on the shelf, copy one of the hidden `art-slide` links in `index.html` and update its two paths and alt text. The print counter updates automatically.
- The navigation and footer are in both HTML files. Keep shared details in sync.

## Reference links

The original images are in `images/`. The framing of the live photograph is controlled in `shelf.css`.

- [Fold // No Vacancy on Bandcamp](https://thesilentarchive.bandcamp.com/album/fold-no-vacancy)
- [Band biography on Bandsintown](https://www.bandsintown.com/a/15655130-the-silent-archive)
- [Live at Club 85, 16 July 2026](https://www.youtube.com/watch?v=-JPtq3aTgeY)
- [Club 85, 10 December 2026](https://club-85.co.uk/gig/buried-on-sunday-the-silent-archive-the-nevers-storm-deva/)
- [The Dublin Castle listings](https://thedublincastle.com/) and [Bugbear’s show details](https://bugbearbookings.com/dublin-castle/)
