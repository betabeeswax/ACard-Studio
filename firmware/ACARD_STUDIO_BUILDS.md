# ACARD Studio native builds

ACARD Studio now sends a build request as a GitHub issue. The trusted repository owner/collaborators can create a request from the editor. GitHub Actions extracts the JSON program, checks every block against the native compiler allowlist, generates C++ and builds a real ESP-IDF firmware image for the Cardputer ADV (ESP32-S3).

## Current native compiler support
- Show text
- Clear screen
- Wait (seconds)
- Set text colour / set background colour
- Draw pixel
- Draw rectangle / fill rectangle

Unsupported blocks deliberately fail the build with the exact block name. They are not silently skipped or represented by fake hardware behavior. More blocks can be connected to native hardware as the firmware runtime grows.

## Build result
The Actions artifact contains:
- `acard-cardputer-adv.bin` — compiled application firmware
- `bootloader.bin`
- `partition-table.bin`
- `FLASH-ME.txt` — default ESP-IDF flash offsets

The application binary is a real ESP32-S3 firmware image. It is not a renamed project file. Use ESP-IDF's `idf.py flash` or an ESP32 flash utility with the offsets in FLASH-ME.txt. The app binary alone is not a complete factory-flash bundle.

## Build request flow
1. In ACARD Studio, click **Build .bin**.
2. GitHub opens a prefilled build-request issue. Submit it.
3. The Actions run compiles the project. Download the `acard-cardputer-adv-firmware` artifact from that run.

Builds are restricted to repository owner/member/collaborator issue authors to prevent public issue spam from starting CI jobs.
