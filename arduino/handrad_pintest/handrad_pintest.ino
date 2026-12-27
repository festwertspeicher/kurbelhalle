/*
 * Handrad-Pintest für Arduino Micro
 * Findet heraus, welcher Draht Encoder-Spur A, Spur B oder Taster ist
 * und ob die Drähte wirklich zum selben Controller gehören.
 *
 * Bedienung: Seriellen Monitor öffnen (115200 Baud), dann nacheinander
 *   1. nur Rad 1 mindestens 5 Rasten am Stück in eine Richtung drehen
 *   2. nur Taster 1 drücken und eine halbe Sekunde halten
 *   3. dasselbe für Rad 2 und Taster 2
 * Nach jeder Aktion (gut 1 s Ruhe) erscheint eine Auswertung. Kleines Wackeln,
 *   z. B. beim Hochnehmen oder Ablegen des Handrads, wird ignoriert.
 */

const uint8_t PINS[] = { 4, 12, 11, 7, 6, 5 };
const char* NAMES[]  = { "blau 1", "grau 1", "gruen 1", "blau 2", "grau 2", "gruen 2" };
const uint8_t N = sizeof(PINS);

uint8_t  lastLevel[N];
uint16_t edges[N];
unsigned long lowSince[N], lowMax[N];
uint16_t pairAlt[N][N];      // wie oft Pin j direkt nach Pin i gewechselt hat
int8_t   lastChanged = -1;
unsigned long lastActivity = 0;
bool isEncoder[N];              // schon als Encoder erkannt -> nie Taster
unsigned long highSince[N], highMax[N];
uint8_t restLevel[N];           // Ruhepegel beim Start
int16_t  quad[N][N];         // Drehrichtung für Paar (i = A, j = B)

void resetStats() {
  for (uint8_t i = 0; i < N; i++) {
    edges[i] = 0; lowMax[i] = 0; highMax[i] = 0; highSince[i] = lastLevel[i] == HIGH ? millis() : 0;
    lowSince[i] = lastLevel[i] == LOW ? millis() : 0;
    for (uint8_t j = 0; j < N; j++) { pairAlt[i][j] = 0; quad[i][j] = 0; }
  }
  lastChanged = -1;
}

void setup() {
  Serial.begin(115200);
  while (!Serial && millis() < 4000) {}
  for (uint8_t i = 0; i < N; i++) { pinMode(PINS[i], INPUT_PULLUP); lastLevel[i] = restLevel[i] = digitalRead(PINS[i]); isEncoder[i] = false; }
  resetStats();
  Serial.println(F("Handrad-Pintest bereit. Ruhezustand:"));
  for (uint8_t i = 0; i < N; i++) {
    Serial.print(F("  D")); Serial.print(PINS[i]); Serial.print(F(" (")); Serial.print(NAMES[i]);
    Serial.print(F(") = ")); Serial.println(lastLevel[i] ? F("HIGH") : F("LOW"));
  }
  Serial.println(F("Jetzt ein Rad drehen oder einen Taster druecken ..."));
}

// Mindestweg: erst so viele Quadratur-Schritte in eine Richtung zählen als Drehung
// (ca. 4 pro Raste). Ein Taster muss so lange gedrückt bleiben.
const int16_t       MIN_NET_STEPS = 16;   // ~4 Rasten
const unsigned long MIN_PRESS_MS  = 300;
const uint16_t      MAX_PRESS_EDGES = 8;

unsigned long longestLow(uint8_t i) {
  unsigned long lm = lowMax[i];
  if (lastLevel[i] == LOW && lowSince[i]) lm = max(lm, millis() - lowSince[i]);
  return lm;
}

void printPin(uint8_t i) {
  Serial.print(F("D")); Serial.print(PINS[i]); Serial.print(F(" (")); Serial.print(NAMES[i]); Serial.print(F(")"));
}

void report() {
  bool found = false;
  bool used[N] = { false };
  // Encoder: zwei Pins, die sich abwechselnd umschalten und netto weit genug in eine Richtung laufen
  for (uint8_t i = 0; i < N; i++) for (uint8_t j = i + 1; j < N; j++) {
    int16_t q = quad[i][j];
    if (abs(q) < MIN_NET_STEPS) continue;
    if (!found) Serial.println(F("---------------- Auswertung ----------------"));
    found = true; used[i] = used[j] = true; isEncoder[i] = isEncoder[j] = true;
    Serial.print(F("  => ENCODER: ")); printPin(i); Serial.print(F(" + ")); printPin(j);
    Serial.print(F("   Weg: ")); Serial.print(abs(q)); Serial.println(F(" Schritte"));
    Serial.print(F("     Wenn du im Uhrzeigersinn gedreht hast: A = D"));
    Serial.print(q >= 0 ? PINS[i] : PINS[j]); Serial.print(F(", B = D")); Serial.println(q >= 0 ? PINS[j] : PINS[i]);
  }
  // Taster: nie ein erkannter Encoder-Pin, wenige Flanken, lange vom Ruhepegel weg
  for (uint8_t i = 0; i < N; i++) {
    if (used[i] || isEncoder[i] || !edges[i]) continue;
    unsigned long hm = highMax[i];
    if (lastLevel[i] == HIGH && highSince[i]) hm = max(hm, millis() - highSince[i]);
    bool restHigh = restLevel[i] == HIGH;
    unsigned long held = restHigh ? longestLow(i) : hm;
    if (edges[i] <= MAX_PRESS_EDGES && held >= MIN_PRESS_MS) {
      if (!found) Serial.println(F("---------------- Auswertung ----------------"));
      found = true;
      Serial.print(F("  => TASTER: ")); printPin(i);
      Serial.print(restHigh ? F("  gedrueckt = LOW") : F("  gedrueckt = HIGH (Oeffner!)"));
      Serial.print(F(", gehalten ")); Serial.print(held); Serial.println(F(" ms"));
    }
  }
  if (!found) Serial.println(F("  (kleine Bewegung ignoriert - weiter drehen bzw. Taster laenger halten)"));
}

void loop() {
  for (uint8_t i = 0; i < N; i++) {
    uint8_t v = digitalRead(PINS[i]);
    if (v == lastLevel[i]) continue;
    edges[i]++;
    if (!isEncoder[i] && edges[i] <= 6) { Serial.print(F("    D")); Serial.print(PINS[i]); Serial.print(F(" (")); Serial.print(NAMES[i]); Serial.println(v ? F(") -> HIGH") : F(") -> LOW")); }
    if (v == LOW) { lowSince[i] = millis(); if (highSince[i]) { highMax[i] = max(highMax[i], millis() - highSince[i]); highSince[i] = 0; } }
    else { highSince[i] = millis(); if (lowSince[i]) { lowMax[i] = max(lowMax[i], millis() - lowSince[i]); lowSince[i] = 0; } }
    if (lastChanged >= 0 && lastChanged != (int8_t)i) {
      pairAlt[lastChanged][i]++;
      // Quadratur: wechselt B, nachdem A gewechselt hat, und sind beide gleich -> A eilt voraus
      uint8_t a = lastChanged, b = i;
      uint8_t la = digitalRead(PINS[a]);
      if (la == v) quad[a][b]++; else quad[a][b]--;
      if (a > b) { quad[b][a] -= (la == v) ? 1 : -1; }
    }
    lastChanged = i;
    lastLevel[i] = v;
    lastActivity = millis();
  }
  if (lastActivity && millis() - lastActivity > 1200) {
    report();
    resetStats();
    lastActivity = 0;
  }
}
