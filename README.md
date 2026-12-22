# ACard Studio

ACard Studio is a visual block editor and native firmware builder for the **M5Stack Cardputer ADV (ESP32-S3)**.

## Editor
- Scratch-inspired draggable block categories for the Cardputer ADV.
- Click a palette block to add it; drag blocks to rearrange them.
- Edit block settings, move blocks, or delete them.
- A 240 × 135 screen preview for quick visual testing.
- Import older JSON / .airproj project files.

## Build a real firmware .bin
1. Arrange your program and click **Build .bin**.
2. GitHub opens a pre-filled build-request issue. Submit it to start the build.
3. Open the repository's **Actions** tab, select the matching build run, and download the `acard-cardputer-adv-firmware` artifact.

The build compiles generated C++ with ESP-IDF 5.3.2 for the ESP32-S3. The artifact includes the application `.bin`, bootloader, partition table and flash-offset instructions. It is real firmware, not a renamed project file. The app binary alone is not a complete factory-flash bundle.

## Native block support right now
- Show text
- Clear screen
- Wait (seconds)
- Set text colour / set background colour
- Draw pixel
- Draw rectangle / fill rectangle

The compiler deliberately stops and names any unsupported block rather than silently ignoring it. The editor contains more block categories as the planned feature set, but those blocks are not all connected to native hardware yet. See [firmware/ACARD_STUDIO_BUILDS.md](firmware/ACARD_STUDIO_BUILDS.md).

## Firmware foundation
The ESP-IDF firmware also initializes the Cardputer ADV display, probes the keyboard controller, BMI270 IMU and ES8311 audio codec, mounts microSD when available, and runs a hardware benchmark. See [firmware/README.md](firmware/README.md).

## Run the editor
Open `index.html` in a modern browser or host the folder on a static web server.


## Download a Cardputer firmware build from ACARD Studio

Use **Build .bin** in the editor. ACARD Studio sends the project to its server-side build endpoint, waits for the ESP-IDF build, and downloads `acard-cardputer-adv.bin` directly in the browser. The user does not need to open GitHub Actions or download an artifact ZIP.

### One-time site-owner setup

Add a Vercel Production environment variable named `ACARD_GITHUB_TOKEN`. It must be a fine-grained GitHub token limited to this repository with **Actions: Read and write** and **Contents: Read-only** permissions. Redeploy the Vercel project after adding it. The token is used only by the server-side API route and is never sent to the browser.

GitHub Actions performs the ESP-IDF compilation behind the scenes; the browser receives one merged flashable `.bin` file.
