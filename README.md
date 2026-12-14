# The Silent Archive

## Open the site

1. Extract the ZIP and keep the files and subfolders together.
2. In VS Code, choose **File → Open Folder** and select the folder containing `index.html`.
3. Double-click `index.html` in File Explorer to preview in your browser. Save changes in VS Code and refresh the browser. You can also use VS Code’s Live Preview extension if you already have it.

There’s no build command, package installation or account setup. The pages, artwork, fonts, cassette, show list and calendar downloads work locally. Music, video, social links, maps and messaging need internet access. If an editor preview blocks the player, open the page in a standard browser or select **Listen on Bandcamp**.

## Edit the site

| File or folder | Contents |
| --- | --- |
| `index.html` | Homepage, cassette lettering, music player and gig poster |
| `archive.html` | Band story, live set, song links and artwork |
| `shows.js` | The list of gigs, with dates, venues, details and links |
| `dates.js` | Date sorting, filters and calendar downloads |
| `style.css` | Colours, typography, layouts and mobile styles |
| `script.js` | Cassette flip, music player, menu and gallery controls |
| `images/` | All seven supplied images with descriptive filenames |
| `design/` | Custom wordmark, cassette, paper textures, icons and barcode |
| `fonts/` | Local typefaces and their licences |

### Change a gig

In `shows.js`, copy a block from its opening brace to the comma after its closing brace. Paste the copy inside the square brackets, then change the values. Use YYYY-MM-DD and a full https address for each link. To show a **Tickets** link, add a `tickets` field with the booking URL next to the `website` field.

For a confirmed door time, enter UK local time and its UTC offset, such as `19:30+00:00` in winter or `19:30+01:00` in summer. Omit the `doors` line for an all-day reminder. On each page load, gigs appear in **Upcoming** through the day of the show in London, then move to **Past shows**. The poster image stays as originally supplied.

The dates on the printed poster were read as December 2026 and January 2027. The Horn on 23 January uses the poster date. The door time and ticket link are open for you to fill in when available.

### Update music, contact or artwork

- The cassette switches between the studio release and the Club 85 set. Edit its labels in `index.html`. The side B link is in `script.js`.
- The Bandcamp embed loads only when a visitor selects **Listen now**. To change releases, update the album links and the player’s `data-src` in both HTML files. Use Bandcamp’s Share / Embed option for the new player address.
- **Message the band** uses your Bandcamp contact form. To use email, change the contact link in each footer to a `mailto:` address.
- To add artwork, save a file in `images/` and copy a link marked `data-photo` in `archive.html`. Set its link and image source to the same file. Update the description and dimensions. The viewer supports swipes, arrow keys and the Escape key.
- The navigation and footer are in both HTML files. Keep shared details in sync.

## Credits and references

The band supplied the artwork, poster and social links. The cassette and ink background were made for this site. Before public release, check permissions for the images featuring film stills or public figures.

- [Fold // No Vacancy on Bandcamp](https://thesilentarchive.bandcamp.com/album/fold-no-vacancy)
- [Band biography on Bandsintown](https://www.bandsintown.com/a/15655130-the-silent-archive)
- [Nick Parsons’ live recording at Club 85, 16 July 2026](https://www.youtube.com/watch?v=-JPtq3aTgeY)
- [Club 85, 10 December 2026](https://club-85.co.uk/gig/buried-on-sunday-the-silent-archive-the-nevers-storm-deva/)
- [The Dublin Castle listings](https://thedublincastle.com/) and [Bugbear’s show details](https://bugbearbookings.com/dublin-castle/)
