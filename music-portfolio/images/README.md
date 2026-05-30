# Music Portfolio — Images

Drop your assets here. Filenames are referenced directly from `index.html`
and `style.css`, so swapping requires no code changes.

| Filename          | Where it appears                                |
|-------------------|-------------------------------------------------|
| hero.jpg          | Fullscreen hero (used for both BW & vivid layers)|
| album-1..4.jpg    | Latest Music card grid                          |
| video-poster.jpg  | Video section poster                            |
| photo-1..6.jpg    | Field Notes gallery                             |

## Notes
- A single `hero.jpg` is fine — the muted/vivid layers are produced via
  CSS `filter`. If you want a crisper effect, ship `hero-mute.jpg` and
  `hero-vivid.jpg` and update the two `.hero-bg-*` rules in `style.css`.
- The hero image should have its subject roughly centred so the splash
  reveal lands on the artist.
- ~2400px wide for the hero, ~1200px square for albums, ~1600x900 for
  the video poster, varied for gallery photos.
