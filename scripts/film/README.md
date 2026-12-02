# QuizoTab product film

Original operational footage was captured at `045cd68f368ba1189e4909f0bc877bd21748593e`. Revision 3 uses fresh quiz and spectator captures from the disposable review launcher on top of `b39de5868930e509bd3c97b0aabbf1705079fa31`, including the immediate rank-total change in this revision. The shot list, English copy, Kiswahili captions and durations are in [story.mjs](story.mjs). The ten chapters use synthetic data.

## Capture

Use the disposable local visual-review launcher at `http://127.0.0.1:3100`. Supply its private browser login manifest and a separate production directory outside Git. The capture process requires Chrome, Playwright Core (optionally set QT_PLAYWRIGHT_CORE to its installed path) and the repository's sharp package. The renderer uses the live page font and requires FFmpeg with libx264 and libwebp on PATH or at FFMPEG.

`node scripts/film/capture.mjs <mode> <absolute-browser-logins.json> <absolute-production-directory>`

Run champion against a completed disposable championship to capture its official standings. Use a fresh disposable fixture for public, organizer, draw, business, quiz and score. Quiz creates and plays a local quiz. Score submits two points through the assigned judge and approves them through the assigned room host. Confirm a clean unused scoring slot first. Reconcile any interrupted submission in the local UI before another capture attempt. Spectator captures the guest code form and expanded public result. Edit-fields recaptures the quiz title and question without starting another game. The one-question reveal check requires a positive award, first place and the same cumulative total before capture. Each completed mode records the checkout in its private source manifest.

## Render and review

`node scripts/film/render.mjs <absolute-production-directory> 0 23`

Place revised captures under a pickups subdirectory to use them in preference to the originals. Both scene indexes are inclusive. Render individual scenes by giving the same index twice. Run `node scripts/film/render.mjs <absolute-production-directory> finish` after all scenes succeed. Keep the UHD master, intermediate frames and source captures outside Git. Publish only the versioned web MP4, poster, captions and transcripts after a visual review. Recheck playback and seeking with the loopback visual-review suite.
