# Changelog

All notable changes to Sherlock Tin are documented in this file.

## [1.0.0] — Initial Release

First stable release. A simple, offline-first privacy tool for personal use.

### Features
- **Lens Reflection Scan** — live camera with crosshair, optional flashlight
  and zoom (when supported by the device), freeze-frame capture, and
  tap-to-mark suspected reflective spots. Always reports findings as a
  "possible reflective object," never as a confirmed camera.
- **Infrared Camera Check** — live camera with zoom, brightness, and
  contrast controls, plus plain-language instructions for a dark-room
  infrared LED check.
- **Privacy Checklist** — offline checklist of common hidden-camera hiding
  spots across Hotel, Bedroom, Bathroom, Living Room, and Office, with
  per-category and overall progress tracking.
- **History** — locally saved records (date, location name, photo, notes)
  with delete support.
- **Settings** — About and Clear History.

### Stability
- All data is stored in `localStorage` only — no backend, no accounts, no
  network calls.
- Saving a record now correctly reports failure (e.g. device storage full)
  instead of silently discarding the capture.
- The camera stream is acquired once per visit to a scan screen; retaking
  a photo no longer re-requests the camera.
- Friendly, non-crashing handling for denied camera permission,
  unavailable camera hardware, and unavailable/full local storage.
- A top-level error boundary prevents any unexpected error from blank-
  screening the app.
- Routes are code-split so the initial load only downloads what the Home
  screen needs; each feature loads on first visit.

### Known Limitations
- Flashlight (torch) and zoom controls only appear when the device and
  browser expose those capabilities — this varies by platform (e.g. iOS
  Safari does not currently expose torch control to web pages).
- The Infrared Check is a visual aid based on the phone's camera sensor;
  it cannot guarantee detection of all hidden cameras.
- Requires HTTPS (or localhost) for camera access, per browser security
  requirements.
