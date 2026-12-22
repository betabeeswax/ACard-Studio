# ACard OS — native firmware

This ESP-IDF application targets the **M5Stack Cardputer ADV (K132-Adv, ESP32-S3)**. It provides the native display and hardware bring-up used by ACARD Studio's generated programs.

## Build locally

Use ESP-IDF 5.3 or newer with the ESP32-S3 target:

```bash
cd firmware
idf.py set-target esp32s3
idf.py build
idf.py -p YOUR_SERIAL_PORT flash monitor
```

## Current hardware foundation

- Native C++ application using ESP-IDF (not Arduino or MicroPython).
- ST7789V2 display initialization over SPI and a minimal built-in text renderer.
- I2C bus probing for the ADV keyboard controller (TCA8418), BMI270 IMU and ES8311 audio codec.
- Optional microSD mounting using the ADV SPI pin map.
- On-device CPU, display, heap and microSD benchmark suite.
- Serial benchmark output uses a `BENCH,` CSV-style record.

## ACARD Studio generated programs

The firmware includes `generated_program.h`. The build workflow replaces its default program with C++ generated from the submitted ACARD Studio block project.

The native compiler currently supports:
- Show text
- Clear screen
- Wait (seconds)
- Set text colour and set background colour
- Draw pixel
- Draw rectangle and fill rectangle

Any other block causes a clear build error naming the unsupported block. Keyboard input, sensors, audio playback/recording, Wi-Fi/BLE, IR, battery services, and the other editor categories are not yet connected to the native program runtime.

## Benchmark meanings

- **CPU Mops/s**: 1.2 million deterministic integer-mixing iterations divided by elapsed microseconds.
- **Display Mpixel/s**: pixels pushed during eight full-screen fills divided by elapsed time.
- **Heap**: free 8-bit-capable heap and largest contiguous free block at measurement time.
- **microSD kB/s**: sequential 256 KiB write test, skipped if no card is mounted.

Benchmarks are real only after flashing and running on the physical Cardputer ADV. CI builds cannot measure device performance.
