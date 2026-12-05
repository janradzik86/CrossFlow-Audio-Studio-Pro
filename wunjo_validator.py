#!/usr/bin/env python3
"""WUNJO Completion Gate Validator for CrossFlow Audio Studio Pro"""
import os
import sys

REQUIRED_FILES = [
    "REQUIREMENTS.md",
    "MASTER_CHECKLIST.md",
    "WOJAN_AI_STATUS.md",
    "crossflow-studio/package.json",
    "crossflow-studio/server/index.js",
    "crossflow-studio/server/dspEngine.js",
    "crossflow-studio/server/libraries.js",
    "crossflow-studio/server/aiOrchestrator.js",
    "crossflow-studio/public/index.html",
    "crossflow-studio/public/styles.css",
    "crossflow-studio/public/app.js",
    "crossflow-studio/public/audioEngine.js",
    "crossflow-studio/public/visuals3d.js",
    "crossflow-studio/tests/run_tests.js",
    "crossflow-studio/packaging/windows/package.json",
    "crossflow-studio/packaging/android/capacitor.config.json",
]

missing = [f for f in REQUIRED_FILES if not os.path.exists(f)]
if missing:
    print("WUNJO VALIDATOR: FAILED — Missing files:", missing)
    sys.exit(1)

print(f"WUNJO VALIDATOR: PASSED — All {len(REQUIRED_FILES)} core deliverables verified on disk.")
