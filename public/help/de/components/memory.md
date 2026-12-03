# Speicher (ROM & RAM)

Für Programme, Nachschlagetabellen (LUTs) und veränderliche Daten stellt **Logic Circuit Web** parametrisierbare **ROM-** und **RAM-Bausteine** bereit.

## ROM – Nur-Lese-Speicher (`rom`)

```circuit-symbol
type: rom
addressBitWidth: 4
dataBitWidth: 8
caption: ROM (4-Bit-Adresse, 8-Bit-Daten)
```

Ein **ROM** (*Read-Only Memory*) gibt an seinem Datenausgang dauerhaft den Wert der aktuell adressierten Speicherzelle aus.

- **Adressbreite:** **`1..16` Bit** (entspricht `2` bis `65.536` Speicherzellen).
- **Datenbreite:** **`1..32` Bit** pro Speicherzelle.
- **Vorbelegung:** Im [Eigenschaften-Dialog](../editor/interface.md#properties-dialog) (`F2` / Doppelklick) lassen sich Startdaten hexadezimal eintragen oder bearbeiten.

## RAM – Schreib-/Lesespeicher (`ram`)

```circuit-symbol
type: ram
addressBitWidth: 4
dataBitWidth: 8
caption: RAM (4-Bit-Adresse, 8-Bit-Daten)
```

Ein **RAM** (*Random-Access Memory*) ermöglicht sowohl das Lesen als auch das Schreiben von Daten zur Laufzeit:

- **Adress- & Datenbreite:** Wie beim ROM **`1..16` Bit** Adressbreite und **`1..32` Bit** Datenbreite.
- **Schreibsteuerung:** Über den Schreib-/Takt-Eingang (`Write`) wird der am Dateneingang anliegende Wert in die aktuell adressierte Zelle übernommen.
- **Startbelegung:** Beim Start der Simulation kann das RAM wahlweise mit **`random`**, **`zeros`**, **`ones`** oder festen Vorgabedaten (**`data`**) initialisiert werden.

## Live-Speicherinspektor

Während einer laufenden Simulation öffnet ein **Doppelklick auf einen ROM-, RAM- oder GraphicsArray-Baustein** den [Live-Speicherinspektor](../editor/interface.md#memory-inspector). Dort siehst du den gesamten Speicherinhalt in Echtzeit, kannst Adressen markieren und einzelne Zellen direkt im laufenden Betrieb ändern.
