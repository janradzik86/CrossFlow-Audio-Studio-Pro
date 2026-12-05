# UPDATE & DATA RECOVERY GUIDE

## Project Portability & Backups
- Projects are saved as portable JSON manifests (`.cfproj.json`) in `crossflow-studio/data/`.
- To migrate between Windows 11 and Android, copy the `.cfproj.json` file and referenced `.wav` stems.

## Crash Recovery
- Clicking **💾 Zapisz** writes an atomic JSON snapshot to `crossflow-studio/data/<project-id>.cfproj.json`.
- No user files are ever deleted automatically during updates.
