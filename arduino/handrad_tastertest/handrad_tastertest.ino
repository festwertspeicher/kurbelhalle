/*
 * Tastertest für Arduino Micro – nur die beiden blauen Drähte
 * Zeigt jede halbe Sekunde den Pegel von D13 (blau 1) und D7 (blau 2)
 * und meldet jeden Wechsel sofort. Die Encoder-Pins werden hier gar nicht gelesen.
 *
 * Erwartung in Ruhe: beide HIGH. Beim Drücken: LOW.
 * Steht D13 schon in Ruhe auf LOW und ändert sich beim Drücken nicht,
 * zieht die Platinen-LED den Pin herunter (siehe Hinweise in der Ausgabe).
 */
const uint8_t PINS[] = { 13, 7 };
const char* NAMES[]  = { "blau 1 (D13)", "blau 2 (D7)" };
uint8_t last[2];
unsigned long lastPrint = 0;
unsigned long lowCount[2], samples = 0;

void setup() {
  Serial.begin(115200);
  while (!Serial && millis() < 4000) {}
  for (uint8_t i = 0; i < 2; i++) { pinMode(PINS[i], INPUT_PULLUP); last[i] = digitalRead(PINS[i]); }
  Serial.println(F("Tastertest: Taster 1 und 2 nacheinander druecken und halten."));
}

void loop() {
  samples++;
  for (uint8_t i = 0; i < 2; i++) {
    uint8_t v = digitalRead(PINS[i]);
    if (!v) lowCount[i]++;
    if (v != last[i]) {
      last[i] = v;
      Serial.print(F("  WECHSEL: ")); Serial.print(NAMES[i]); Serial.println(v ? F(" -> HIGH (losgelassen)") : F(" -> LOW (gedrueckt)"));
    }
  }
  if (millis() - lastPrint >= 500) {
    lastPrint = millis();
    for (uint8_t i = 0; i < 2; i++) {
      Serial.print(NAMES[i]); Serial.print(F(" = ")); Serial.print(last[i] ? F("HIGH") : F("LOW "));
      Serial.print(F(" (")); Serial.print(lowCount[i] * 100 / samples); Serial.print(F(" % LOW)   "));
      lowCount[i] = 0;
    }
    samples = 0;
    Serial.println();
  }
}
