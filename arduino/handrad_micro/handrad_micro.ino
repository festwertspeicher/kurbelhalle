/*
 * Handrad-Controller für Arduino Micro (ATmega32U4)
 * 2 Handräder, je Encoder + Taster, Versorgung 5 V
 * Kommunikation: USB-Serial, 115200 Baud, zeilenbasiert (\n) – gleiches Protokoll wie die Mega-Version
 * Handshake: Der Browser schickt alle 2,5 s "?", der Micro antwortet "HANDRAD,2,1".
 * Alle Räder und Taster werden unabhängig voneinander gemeldet, nichts blockiert.
 *
 * Arduino -> PC:
 *   E,<d0>,<d1>         Drehung seit der letzten Meldung (in Rasten), nur wenn != 0
 *   B,<i>,<1|0>         Taster i gedrückt (1) / losgelassen (0)
 *   HANDRAD,2,1         Antwort auf "?"
 * PC -> Arduino:
 *   ?   Identifikation      R   Zähler zurücksetzen
 *   S   Status -> S,<p0>,<p1>,<b0>,<b1>
 *
 * Der Micro hat keinen Timer2 wie der Mega. Abgetastet wird deshalb mit Timer3 (10 kHz),
 * damit funktionieren beliebige Pins.
 *
 * Verdrahtung (braun = GND, weiß = 5 V):
 *   Rad 1: blau D4, grau D12, grün D11
 *          (D13 geht nicht als Tastereingang: Dort hängt die Platinen-LED und zieht den Pin
 *           trotz Pull-up unter die HIGH-Schwelle, der Pin liest dann immer LOW.)
 *   Rad 2: blau D7,  grau D6,  grün D5
 * Getestet: grün = Spur A, grau = Spur B, blau = Taster (gedrückt = LOW).
 */

// ===================== KONFIGURATION =====================
const uint8_t NUM = 2;
const uint8_t ENC_A[NUM] = { 11, 5 };   // grün
const uint8_t ENC_B[NUM] = { 12, 6 };   // grau
const uint8_t BTN[NUM]   = { 4, 7 };    // blau (Rad 1 von D13 auf D4 umgesteckt, siehe oben)

const bool INVERT[NUM] = { false, false };  // Rad zählt falsch herum -> true
const int8_t COUNTS_PER_DETENT = 4;          // 4 Flanken pro Raste; bei Bedarf 2 oder 1
const bool BTN_ACTIVE_LOW = true;

const long          BAUD             = 115200;
const unsigned long SEND_INTERVAL_MS = 10;
const unsigned long DEBOUNCE_MS      = 25;

// --- Beruhigung gegen Wackeln (alles in Rasten bzw. Millisekunden) ---
// Hysterese: eine Raste zählt erst, wenn das Rad wirklich die ganze Raste weitergedreht wurde.
// Anlauf: aus dem Stillstand (oder nach einem Richtungswechsel) muss sich das Rad erst
//         START_DETENTS Rasten in eine Richtung drehen – egal wie langsam. Pendelt es dabei
//         zurück (Wackeln beim Anfassen oder Drücken), wird der Anlauf verworfen.
//         Ist das Rad einmal in Bewegung, zählt jede Raste, bis es IDLE_MS stillsteht.
// Tastersperre: 0 = aus (Standard), Drehen und Taster laufen völlig unabhängig.
//         > 0: während der Taster gedrückt ist und so viele ms danach wird das eigene Rad ignoriert.
const uint8_t       START_DETENTS    = 4;    // in Encoder-Rasten (bei 360/Umdrehung = 4°)
const unsigned long JITTER_FORGET_MS = 4000; // halber Anlauf wird nach so langer Pause vergessen
const unsigned long IDLE_MS          = 2000; // so lange Stillstand, dann gilt wieder der Anlauf
const unsigned long BTN_LOCK_MS      = 0;

// Übersetzung: Der Encoder hat DETENTS_PER_REV Rasten pro Umdrehung, an den PC gehen
// REPORT_STEPS_PER_REV Schritte pro Umdrehung. Die Spiele sind auf 100 Schritte pro
// Umdrehung abgestimmt. Kleiner = Rad wirkt träger, größer = empfindlicher.
const long          DETENTS_PER_REV      = 360;
const long          REPORT_STEPS_PER_REV = 100;
// =========================================================

const int8_t QDEC[16] = { 0, -1, 1, 0,  1, 0, 0, -1,  -1, 0, 0, 1,  0, 1, -1, 0 };

volatile uint8_t *encPortA[NUM], *encPortB[NUM];
uint8_t encMaskA[NUM], encMaskB[NUM];
volatile uint8_t encState[NUM];
volatile long    encCount[NUM];
long sentDetents[NUM];
long det[NUM], base[NUM], stepAcc[NUM];
bool moving[NUM];
int8_t lastDir[NUM];
long peak[NUM];
unsigned long pendSince[NUM], lastMoveAt[NUM], btnReleasedAt[NUM];

bool btnStable[NUM], btnLastRaw[NUM];
unsigned long btnChangedAt[NUM];
unsigned long lastSend = 0;

inline uint8_t readEnc(uint8_t i) {
  uint8_t a = (*encPortA[i] & encMaskA[i]) ? 1 : 0;
  uint8_t b = (*encPortB[i] & encMaskB[i]) ? 1 : 0;
  return (a << 1) | b;
}

ISR(TIMER3_COMPA_vect) {
  for (uint8_t i = 0; i < NUM; i++) {
    uint8_t s = readEnc(i), old = encState[i];
    if (s != old) { encCount[i] += QDEC[(old << 2) | s]; encState[i] = s; }
  }
}

void setupTimer3() {               // 16 MHz / 8 = 2 MHz, / 200 = 10 kHz
  cli();
  TCCR3A = 0;
  TCCR3B = (1 << WGM32) | (1 << CS31);
  OCR3A  = 199;
  TIMSK3 = (1 << OCIE3A);
  sei();
}

long readCount(uint8_t i) { noInterrupts(); long c = encCount[i]; interrupts(); return c; }
// Rasten mit Hysterese: erst eine volle Raste weiter (oder zurück) ändert den Wert
long currentDetents(uint8_t i) {
  long c = readCount(i);
  while (c >= (det[i] + 1) * COUNTS_PER_DETENT) det[i]++;
  while (c <= (det[i] - 1) * COUNTS_PER_DETENT) det[i]--;
  return INVERT[i] ? -det[i] : det[i];
}
bool readButtonRaw(uint8_t i) { bool v = digitalRead(BTN[i]); return BTN_ACTIVE_LOW ? !v : v; }

void resetCounters() {
  noInterrupts(); for (uint8_t i = 0; i < NUM; i++) encCount[i] = 0; interrupts();
  for (uint8_t i = 0; i < NUM; i++) { sentDetents[i] = 0; det[i] = 0; base[i] = 0; stepAcc[i] = 0; moving[i] = false; }
}

// Nie blockieren: nur schreiben, wenn im USB-Puffer Platz ist. Sonst bleibt die Meldung
// liegen und geht im nächsten Durchlauf raus (Zählerstände gehen dabei nicht verloren).
inline bool canWrite(int n) { return !Serial || Serial.availableForWrite() >= n; }

void sendStatus() {
  Serial.print('S');
  for (uint8_t i = 0; i < NUM; i++) { Serial.print(','); Serial.print(currentDetents(i)); }
  for (uint8_t i = 0; i < NUM; i++) { Serial.print(','); Serial.print(btnStable[i] ? 1 : 0); }
  Serial.print('\n');
}

void handleSerial() {
  while (Serial.available()) {
    switch (Serial.read()) {
      case '?': if (canWrite(16)) { Serial.print(F("HANDRAD,")); Serial.print(NUM); Serial.print(F(",1\n")); } break;
      case 'R': case 'r': resetCounters(); break;
      case 'S': case 's': sendStatus(); break;
      default: break;
    }
  }
}

void handleButtons() {
  if (!canWrite(12)) return;
  unsigned long now = millis();
  for (uint8_t i = 0; i < NUM; i++) {
    bool raw = readButtonRaw(i);
    if (raw != btnLastRaw[i]) { btnLastRaw[i] = raw; btnChangedAt[i] = now; }
    if (raw != btnStable[i] && now - btnChangedAt[i] >= DEBOUNCE_MS) {
      btnStable[i] = raw;
      if (!raw) btnReleasedAt[i] = now;
      Serial.print(F("B,")); Serial.print(i); Serial.print(','); Serial.print(raw ? 1 : 0); Serial.print('\n');
    }
  }
}

void handleEncoders() {
  unsigned long now = millis();
  if (now - lastSend < SEND_INTERVAL_MS) return;
  if (!canWrite(8 + NUM * 7)) return;
  lastSend = now;
  long delta[NUM]; bool any = false;
  for (uint8_t i = 0; i < NUM; i++) {
    delta[i] = 0;
    long d = currentDetents(i), pend = d - base[i];
    // optionale Tastersperre (nur dieses Rad)
    if (BTN_LOCK_MS && (btnStable[i] || now - btnReleasedAt[i] < BTN_LOCK_MS)) { base[i] = d; moving[i] = false; pendSince[i] = 0; continue; }
    if (pend != 0) {
      int8_t dir = pend > 0 ? 1 : -1;
      if (moving[i] && dir != lastDir[i]) { moving[i] = false; pendSince[i] = 0; peak[i] = 0; }  // Richtungswechsel: neu anlaufen
      if (!moving[i]) {
        long a = labs(pend);
        if (!pendSince[i]) { pendSince[i] = now; peak[i] = 0; }
        if (a + 1 < peak[i]) { base[i] = d; pendSince[i] = 0; peak[i] = 0; continue; }       // pendelt zurück = Wackeln
        if (a > peak[i]) peak[i] = a;
        if (a < START_DETENTS) { if (now - pendSince[i] > JITTER_FORGET_MS) { base[i] = d; pendSince[i] = 0; peak[i] = 0; } continue; }
        moving[i] = true; pendSince[i] = 0; peak[i] = 0;
      }
      lastDir[i] = dir; lastMoveAt[i] = now; stepAcc[i] += pend * REPORT_STEPS_PER_REV; base[i] = d;
    } else if (moving[i] && now - lastMoveAt[i] > IDLE_MS) { moving[i] = false; }
    long out = stepAcc[i] / DETENTS_PER_REV;      // Rest bleibt erhalten, nichts geht verloren
    stepAcc[i] -= out * DETENTS_PER_REV;
    delta[i] = out;
    if (out) any = true;
  }
  if (!any) return;
  Serial.print('E');
  for (uint8_t i = 0; i < NUM; i++) { Serial.print(','); Serial.print(delta[i]); }
  Serial.print('\n');
}

void setup() {
  Serial.begin(BAUD);
  for (uint8_t i = 0; i < NUM; i++) {
    pinMode(ENC_A[i], INPUT_PULLUP); pinMode(ENC_B[i], INPUT_PULLUP); pinMode(BTN[i], INPUT_PULLUP);
    encPortA[i] = portInputRegister(digitalPinToPort(ENC_A[i])); encMaskA[i] = digitalPinToBitMask(ENC_A[i]);
    encPortB[i] = portInputRegister(digitalPinToPort(ENC_B[i])); encMaskB[i] = digitalPinToBitMask(ENC_B[i]);
    encState[i] = readEnc(i); encCount[i] = 0; sentDetents[i] = 0; det[i] = 0; base[i] = 0; stepAcc[i] = 0; moving[i] = false; pendSince[i] = 0; lastMoveAt[i] = 0; btnReleasedAt[i] = 0; lastDir[i] = 0; peak[i] = 0;
    btnStable[i] = btnLastRaw[i] = readButtonRaw(i); btnChangedAt[i] = 0;
  }
  setupTimer3();
  Serial.print(F("HANDRAD,")); Serial.print(NUM); Serial.print(F(",1\n"));
}

void loop() {
  handleSerial();
  handleButtons();
  handleEncoders();
}
