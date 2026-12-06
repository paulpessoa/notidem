# Releasing Notidem

What changed in each version is in [`../CHANGELOG.md`](../CHANGELOG.md).

## Steps

1. Raise `version` in `extension/manifest.json` and add the changelog entry.
2. `npm test`, then `npm run build` (writes `dist/notidem-vX.Y.Z.zip`, not committed).
3. `npm run smoke`. It needs `playwright` and a Chromium build; `PLAYWRIGHT` and `CHROMIUM` can point to existing installs.
4. Do the manual QA below.
5. Push, so the public privacy policy matches the build you are about to submit.
6. Upload the zip in the Chrome Web Store dashboard and fill the listing from [`STORE-LISTING.md`](STORE-LISTING.md).

## Manual QA (do before submitting)

- [ ] Each of the four AI providers returns a draft with a real key.
- [ ] LinkedIn, logged in: feed comment, reply to a comment, message reply. In the message reply, check that your own messages are not attributed to the other person.
- [ ] LinkedIn: Copy and Insert work, the text appears exactly once, nothing is posted.
- [ ] X, logged in: reply on a post and in a thread. The new-post window shows no button.
- [ ] Quick draft on a few unrelated sites.
- [ ] Dark mode on the host site and in settings.
- [ ] Update from the published 1.0.0: profile, keys, preferences and history are intact.
- [ ] "Clear all data" and profile export/import.

## Known limitations

- LinkedIn and X change their DOM often. Selectors are tested only against the fixtures in `scripts/fixtures/`.
- Networks marked "Coming soon" have no in-page button; only Quick draft works there.
- Analytics is disabled until configured, so network votes stay in the browser.
- Provider model ids are fixed in `extension/src/providers/registry.js` and get retired over time.
