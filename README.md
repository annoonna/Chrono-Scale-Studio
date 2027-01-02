https://chronoscalestudio.github.io/

# ChronoScaleStudio

**Eine freie Digital Audio Workstation (DAW) für Linux — von Py_DAW zu Rust.**

[Deutsch](#deutsch) · [English](#english) · [Fehler melden / Report issues](https://github.com/annoonna/Chrono-Scale-Studio/issues)

## Deutsch

ChronoScaleStudio ist die Weiterentwicklung von [Py_DAW](https://github.com/annoonna/Py_DAW). Die Audio-Engine ist in Rust implementiert. Die bisherige Python-/PyQt6-Oberfläche wird schrittweise durch native Rust-Komponenten ersetzt. Das neue Hauptfenster heißt **Rahmen** und nutzt egui. Das Projekt befindet sich in aktiver Entwicklung; einzelne Funktionen können experimentell sein.

### Funktionen

- Audio- und MIDI-Aufnahme, Arranger, Clip-Launcher und Mixer
- Pianoroll, Tonart-Sperre, Quantisierung, Automation und Drum-Step-Sequenzer
- Instrumente und Effekte, darunter Saitenwerk, SwarmSynth und SF2 über FluidSynth
- Plugin-Hosting für VST2, VST3, CLAP, LV2 und LADSPA (abhängig von verfügbaren Komponenten und Plugins)
- Audioexport, Bounce, Freeze, MIDI-Learn und Hardware-Controller

### 1. Voraussetzungen

Linux mit grafischer Desktop-Umgebung, Bash, Python 3 (das Startskript bevorzugt 3.13, 3.12 oder 3.11, sofern vorhanden), Rust/Cargo, Internetzugang beim ersten Start und ausreichend freier Speicherplatz für die Abhängigkeiten und Builds (mehrere GB). Eine funktionierende Audio-Ausgabe über z. B. PipeWire/ALSA wird empfohlen. Das Startskript erkennt Debian/Ubuntu/Kali sowie Arch/SteamOS; das bedeutet keine Garantie für jede Distributionsversion. Windows und macOS sind nicht Gegenstand dieses Leitfadens.

Debian / Ubuntu / Kali – empfohlene Basis für den Build:

```bash
sudo apt update
sudo apt install git unzip curl python3 python3-venv python3-pip python3-dev build-essential pkg-config libasound2-dev libudev-dev
```

Arch Linux:

```bash
sudo pacman -S --needed git unzip curl python python-pip base-devel pkgconf alsa-lib
```

SteamOS: Das System kann schreibgeschützt sein. Systempakete nicht ungeprüft verändern; die Arch-Befehle sind keine garantierte SteamOS-Installationsanleitung.

Falls Rust/Cargo noch fehlt, installiere die aktuelle stabile Toolchain über die offizielle Anleitung: <https://rustup.rs/>.

```bash
# Nach der Rustup-Installation im aktuellen Terminal:
source "$HOME/.cargo/env"
rustc --version
cargo --version
```

### 2. Herunterladen und entpacken

Auf der [Projektseite](https://github.com/annoonna/Chrono-Scale-Studio) die gewünschte TEAM_READY-ZIP-Datei herunterladen. Der Quellcode befindet sich innerhalb dieser ZIP-Datei. Alternativ per Git (Beispiel für Version 0.0.23.049):

```bash
cd "$HOME"
git clone https://github.com/annoonna/Chrono-Scale-Studio.git
cd Chrono-Scale-Studio
mkdir -p "$HOME/ChronoScaleStudio-0.0.23.049"
unzip ChronoScaleStudio_v0_0_23_049_TEAM_READY.zip -d "$HOME/ChronoScaleStudio-0.0.23.049"
cd "$HOME/ChronoScaleStudio-0.0.23.049"
chmod +x start_daw.sh
```

Bei einer anderen Version ZIP-Dateiname und Zielordner entsprechend anpassen. Wer die ZIP bereits im Browser heruntergeladen hat, kann sie direkt in einen eigenen Ordner entpacken und dort das Terminal öffnen. Nicht über eine bestehende Installation entpacken.

### 3. Starten

```bash
./start_daw.sh
```

Das Skript prüft Systempakete, richtet bei Bedarf die lokale virtuelle Python-Umgebung `myenv` ein, installiert Python-Pakete, baut C- und Rust-Komponenten und startet die DAW. Cargo muss für Rust-Builds bereits verfügbar sein. Der erste Start kann wegen Downloads und Kompilierung erheblich länger dauern als spätere Starts. Optionale KI-/Video-Abhängigkeiten können ebenfalls groß sein.

**Hinweis zu Systemrechten:** Das Skript kann `sudo` für Systempakete anfordern und versucht standardmäßig Echtzeitrechte einzurichten (Audio-Gruppe, PAM-/systemd-Limits und Speicher-Sperrgrenzen). Prüfe die Änderungen vor Zustimmung. Wer die Echtzeit-Konfiguration überspringen möchte:

```bash
PYDAW_RECHTE=0 ./start_daw.sh
```

Systempakete können dabei weiterhin angefordert werden. Die DAW als normaler Benutzer starten, nicht mit `sudo`. Nach genehmigten Änderungen an Echtzeitrechten kann eine erneute Anmeldung oder ein Neustart erforderlich sein. Andere laufende Py_DAW-/ChronoScaleStudio-Sitzungen vorher schließen: Das Startskript beendet alte Engine-Prozesse und entfernt deren Socket.

### 4. Das neue Rust-Fenster ausprobieren

```bash
./start_daw.sh --rahmen
```

Der Rahmen wird zusätzlich geöffnet, sofern die benötigten Komponenten erfolgreich gebaut wurden. Er befindet sich im Umbau und ist noch kein vollständiger Ersatz der bisherigen Oberfläche.

### 5. Erste Schritte in der DAW

1. Ein neues Projekt erstellen und unter einem eigenen Namen speichern.
2. In den Audio-Einstellungen das passende Ausgabegerät prüfen.
3. Eine Instrumentenspur hinzufügen und ein verfügbares Instrument auswählen.
4. Einen MIDI-Clip anlegen, in der Pianoroll Noten einzeichnen und abspielen.
5. Im Mixer die Lautstärke prüfen und bei Bedarf Effekte hinzufügen.
6. Das Projekt speichern. Für die Weitergabe als Audiodatei die Exportfunktion verwenden.

Für Audioaufnahmen das gewünschte Eingabegerät wählen, eine Audiospur vorbereiten und die Aufnahme aktivieren. Vor lauten Testsignalen die Abhörlautstärke reduzieren. Menünamen und Positionen können sich während der Migration ändern.

### 6. Startoptionen

| Befehl | Bedeutung |
|---|---|
| `./start_daw.sh` | Standardstart |
| `./start_daw.sh --rahmen` | Neues Rust-Hauptfenster zusätzlich öffnen |
| `./start_daw.sh --rebuild` | Python-Pakete erneut installieren und C-Erweiterungen neu bauen; kein garantierter vollständiger Rust-Clean-Build |
| `./start_daw.sh --visual` | Visual-Fenster zusätzlich anfordern |
| `./start_daw.sh --native` | Experimentelle native Qt6-UI, sofern bereits gebaut; sonst Python-UI |
| `./start_daw.sh --both` | Beide UIs für Debugging, sofern verfügbar |
| `PYDAW_RECHTE=0 ./start_daw.sh` | Echtzeit-Konfiguration überspringen |
| `PYDAW_ADC_INPUT=0 ./start_daw.sh` | Mikrofoneingang der Rust-Engine deaktivieren |
| `PYDAW_AUDIO_WARP=0 ./start_daw.sh` | Audio-Warp deaktivieren |

### 7. Updates und Fehlerbehebung

Neue ZIP-Versionen in einen separaten Ordner entpacken. Eigene Projekte, Samples und Einstellungen sichern. Bei einem geklonten Repository aktualisiert `git pull --ff-only` nur den Repository-Ordner, nicht die bereits entpackte DAW. Rust-Builds können versionsübergreifend das Standardlager `~/.cache/ChronoScaleStudio` (bzw. `$XDG_CACHE_HOME/ChronoScaleStudio`) verwenden.

- **Permission denied:** `chmod +x start_daw.sh` oder `bash start_daw.sh`.
- **cargo fehlt:** Rustup einrichten und `source "$HOME/.cargo/env"` ausführen.
- **Kein Ton:** Ausgabegerät, Lautstärke, Audio-Engine und Terminalmeldungen prüfen; andere DAW-Sitzungen schließen.
- **Rust-Build fehlgeschlagen:** `bau_engine.log`, `bau_oberflaeche.log`, `bau_noten.log` und ggf. `bau_rose.log` prüfen. Nicht alle Logdateien entstehen bei jedem Start.
- **Fehlende Python-Pakete:** `./start_daw.sh --rebuild` versuchen und Installationsmeldungen prüfen. Einige Skriptabschnitte melden wegen Pipelines möglicherweise Erfolg trotz Fehlern; im Zweifel die eigentliche Fehlermeldung suchen.
- **LV2 fehlt:** Unter Debian/Ubuntu/Kali `sudo apt install python3-lilv lilv-utils` prüfen.

Startprotokoll speichern (Bash):

```bash
set -o pipefail
./start_daw.sh 2>&1 | tee start_daw.log
```

Bei [GitHub Issues](https://github.com/annoonna/Chrono-Scale-Studio/issues) bitte Version, Distribution, Python-/Rust-Version, Reproduktionsschritte und relevante Logauszüge angeben. Persönliche Pfade, Zugangsdaten und andere private Informationen vor Veröffentlichung entfernen.

Weitere Dokumentation befindet sich in der entpackten ZIP unter `PROJECT_DOCS/` und `docs/`, darunter das Bote-Handbuch und das Video-Handbuch. Ältere Unterlagen befinden sich teilweise im separaten Projektarchiv.

## English

ChronoScaleStudio is a free (libre) digital audio workstation for Linux and the successor to [Py_DAW](https://github.com/annoonna/Py_DAW). Its audio engine is implemented in Rust. The Python/PyQt6 interface is gradually being replaced by Rust components, including the new egui main window called **Rahmen**. This is active development software, and some features are experimental.

Features include audio and MIDI recording, arrangement, clip launching, piano roll, scale lock, automation, drum sequencing, mixing, native instruments such as Saitenwerk and SwarmSynth, plugin hosting and audio export.

### Installation and quick start

You need Linux with a graphical desktop, Bash, Python 3, Rust/Cargo, a working audio setup, internet access for the initial installation and several GB of free disk space. Debian-family distributions and Arch/SteamOS are detected by the launcher, but compatibility with every release is not guaranteed. SteamOS may have a read-only system partition.

Debian / Ubuntu / Kali build prerequisites:

```bash
sudo apt update
sudo apt install git unzip curl python3 python3-venv python3-pip python3-dev build-essential pkg-config libasound2-dev libudev-dev
```

Arch Linux:

```bash
sudo pacman -S --needed git unzip curl python python-pip base-devel pkgconf alsa-lib
```

Install stable Rust from <https://rustup.rs/> if Cargo is missing, then run `source "$HOME/.cargo/env"` and verify `cargo --version`.

Download the TEAM_READY archive from the [repository](https://github.com/annoonna/Chrono-Scale-Studio), or use Git (example version 0.0.23.049):

```bash
cd "$HOME"
git clone https://github.com/annoonna/Chrono-Scale-Studio.git
cd Chrono-Scale-Studio
mkdir -p "$HOME/ChronoScaleStudio-0.0.23.049"
unzip ChronoScaleStudio_v0_0_23_049_TEAM_READY.zip -d "$HOME/ChronoScaleStudio-0.0.23.049"
cd "$HOME/ChronoScaleStudio-0.0.23.049"
chmod +x start_daw.sh
./start_daw.sh
```

Adjust the archive name and directory for newer versions. The launcher creates the Python environment, attempts dependency installation and builds native components as needed. The initial launch can take considerably longer than subsequent launches.

**System changes:** The launcher may request sudo for packages and, by default, real-time permissions (audio group, PAM/systemd limits and memory locking). Review these changes before approving. To skip real-time configuration, run `PYDAW_RECHTE=0 ./start_daw.sh`. Package installation may still request sudo. Do not run the entire DAW as root. Log out and back in or reboot if needed after permission changes. Close other Py_DAW/ChronoScaleStudio sessions before launching because the script stops old engine processes.

Try the new Rust window using `./start_daw.sh --rahmen`. The German section above contains all launcher options. `--native` and `--both` require a separately built experimental native Qt6 interface; `--rebuild` is not a full Rust clean build.

### Your first project

Create a project, verify the audio output, add an instrument track, create a MIDI clip, enter notes in the piano roll and press play. Check mixer levels, save the project and use audio export to render a file. Interface labels and locations may change during migration.

### Updates and troubleshooting

Extract each new archive into its own directory and back up your projects and samples. If the launcher is not executable, use `chmod +x start_daw.sh` or `bash start_daw.sh`. If Rust compilation fails, inspect the available `bau_*.log` files, especially `bau_engine.log` and `bau_oberflaeche.log`. For dependency issues, try `./start_daw.sh --rebuild` and check the actual error messages.

```bash
set -o pipefail
./start_daw.sh 2>&1 | tee start_daw.log
```

Report reproducible problems via [GitHub Issues](https://github.com/annoonna/Chrono-Scale-Studio/issues), including version, Linux distribution, Python/Rust versions, steps to reproduce and relevant logs. Remove private information before posting.

## Lizenz / License

ChronoScaleStudio — Copyright (C) 2026 annoonna (sh).

Free software under the GNU General Public License, version 3 or (at your option) any later version, as stated by the current project. See the repository's [LICENSE](https://github.com/annoonna/Chrono-Scale-Studio/blob/main/LICENSE) and applicable third-party notices. Distributed without warranty.
