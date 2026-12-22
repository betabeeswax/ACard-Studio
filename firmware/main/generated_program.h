#pragma once
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
static void run_user_program(Display &display) {
  display.text(4, 5, "ACARD STUDIO READY", 0x07FF);
}
