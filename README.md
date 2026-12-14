# Chrono-Scale-Studio
Eine freie DAW für Linux

# ChronoScaleStudio

**Eine freie DAW für Linux.** Die Audio-Engine ist in Rust geschrieben, die Oberfläche zieht von PyQt6 nach Rust um.

*A free (libre) digital audio workstation for Linux, with a Rust audio engine and a user interface moving from PyQt6 to Rust.*

ChronoScaleStudio ist **Freie Software** im Sinne der GNU/FSF. Du darfst das Programm für jeden Zweck benutzen, untersuchen,
verändern und weitergeben, auch verändert, solange es frei bleibt (GNU GPL, Version 3 oder später).

## Was drin ist

- **Arranger** mit Spuren, Gruppen, Automation und Clip-Launcher
- **Pianoroll** mit Tonart-Sperre, Quantisieren, Groove und Humanize, Ausdrucks- und Pedal-Bahn, Geister-Ebenen und Notenfunktionen
  (doppelte Noten löschen, Überlappungen entfernen, Pedal ↔ Notenlängen)
- **Drum-Editor** mit Step-Sequenzer, **Notenansicht**, **Audio-Editor**
- **Mixer** und Geräte-Rack, Modulatoren, MIDI-Learn und Hardware-Controller
- **Plugins:** VST3, VST2, CLAP, LV2, LADSPA
- **Eigene Instrumente:** *Saitenwerk*, ein physikalisch modellierter Flügel (Modalsynthese, Saitenresonanz, Halbpedal), und
  *SwarmSynth* (Partikel, Modular, Generativ); SF2-Klänge über FluidSynth
- Aufnahme von Audio und MIDI, Export, Bounce und Freeze

## Stand

Die DAW zieht nach Rust um. Die Audio-Engine läuft bereits in Rust. Das neue Hauptfenster in Rust (egui), genannt »Rahmen«,
übernimmt Stück für Stück die alte PyQt6-Oberfläche. Jede Fassung wird über den ganzen Weg gemessen, von der Taste bis zum Ton.

## Starten (Linux)

```bash
./start_daw.sh            # richtet die Python-Umgebung ein, baut und startet Engine und DAW
./start_daw.sh --rahmen   # dazu gleich das neue Hauptfenster in Rust
```

Gebraucht werden Python 3 mit PyQt6 und Rust (cargo). Für LV2 brauchst du die Pakete deiner Distribution, zum Beispiel unter
Debian, Ubuntu oder Kali: `sudo apt install python3-lilv lilv-utils`. Alles Weitere steht in `requirements.txt`.

## Lizenz

ChronoScaleStudio
Copyright (C) 2026 annoonna (sh)

This program is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as
published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.

This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for more details.

You should have received a copy of the GNU General Public License along with this program. If not, see
<https://www.gnu.org/licenses/>.

VST ist eine Marke der Steinberg Media Technologies GmbH. Das VST-3-SDK steht seit Version 3.8 unter der MIT-Lizenz.
