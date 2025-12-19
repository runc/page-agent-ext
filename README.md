# Page Agent Extension

A lightweight browser extension built with native HTML, CSS, and JavaScript.

## Project Structure

```
page-agent-ext/
├── manifest.json      # Extension configuration
├── popup.html         # Popup interface
├── popup.css          # Popup styles
├── popup.js           # Popup logic
├── background.js      # Background service worker
├── content.js         # Content script (runs on web pages)
└── README.md          # This file
```

## Installation

### Chrome/Edge

1. Open `chrome://extensions/` (or `edge://extensions/`)
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `page-agent-ext` folder

### Firefox

1. Open `about:debugging#/runtime/this-firefox`
2. Click "Load Temporary Add-on"
3. Select the `manifest.json` file

## Features

- Adds a draggable "play" button to every webpage
- Click the "play" button to inject Page Agent library into the current page
- Alternative: Use the extension popup to inject Page Agent directly

## Usage

1. After installation, visit any webpage
2. You'll see a blue "play" button in the top-right corner
3. Drag the button to reposition it anywhere on the page
4. Click the "play" button to inject the Page Agent library
5. Alternatively, click the extension icon and use the "Inject Now" button

The extension injects this script:
```html
<script
  src="https://cdn.jsdelivr.net/npm/page-agent@latest/dist/umd/page-agent.js"
  crossorigin="true"
  type="text/javascript"
></script>
```

## Development

All files are plain HTML, CSS, and JavaScript - no build process required. Simply edit the files and reload the extension to see changes.
