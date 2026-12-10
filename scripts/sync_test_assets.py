"""Copies the graphics team's internal test packages into public/test-assets/.

The packages are released for internal testing only (owner's decision 25.11.2026:
in the test app, but never in the public GitHub repository). public/test-assets/
is therefore listed in .gitignore; the deploy copies it into the app.

Usage: python -I scripts/sync_test_assets.py
Writes public/test-assets/manifest.json:
  { "status": "internal_preview_only", "icons": { "<id>": "<path>" },
    "figures": { "<figure>": { "<view>": { "neutral": path, "color": path } } },
    "exercises": { "<exercise id>": { "<figure>": { "loop": path, "still": path } } },
    "muscleMaps": { "<figure>": { "<view>": path } } }
Muscle maps (D78): entries of kind "muscle-map" with "figure" (male/female),
"view" (front/back) and "file" (an SVG whose regions are <path data-region="…">
with the ids of src/components/figure/muscleRegions.js). Packages named
internal-preview-musclemap-* are picked up automatically.
Packages named internal-preview-icons-v10-* (G20 icon set: muscle/*, type/*,
equipment/*, navigation/*, action/*) are picked up automatically; muscle/* icons
are two-coloured and drawn as <img> by AppIcon.
Paths are relative to the site root (start with /test-assets/).
"""
import hashlib
import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'design-handoff' / 'fitness-graphics'
# Later packages win for the same exercise: the studio clip (D67, user: test only,
# 26.11.) replaces the older glute_bridge clip.
PACKAGES = ['internal-preview-01', 'internal-preview-icons-01', 'internal-preview-studio-01']
TARGET = ROOT / 'public' / 'test-assets'
FIGMA_ICONS = ROOT / 'design-handoff' / 'figma-heute' / 'v7' / 'icons'


# Spellings the graphics team used for G20 ids → the ids the app asks for
# (src/assets/iconIds.js). Both are accepted so a delivery never stays invisible.
ICON_ID_ALIASES = {
    'type/stretching': 'type/stretch',
    'type/plyometric': 'type/plyometrics',
    'equipment/machine': 'equipment/machines',
    'equipment/dumbbell': 'equipment/dumbbells',
}


# Icon packages the USER approved for the app (G20, 07.12.2026: "ja sie gefallen mir").
# They are taken over even while the graphics team's manifest still says
# app_sync/publication_approved = false; their manifests stay untouched.
USER_APPROVED_ICON_PACKAGES = {
    'internal-preview-icons-v10-02',
    'internal-preview-icons-v10-03',
    'internal-preview-icons-v10-04',
    'internal-preview-icons-v10-05',
    # 10.12.2026: full muscle groups, back views and target layers ("ja, übernehmen")
    'internal-preview-icons-v10-06',
}


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    if TARGET.exists():
        shutil.rmtree(TARGET)
    TARGET.mkdir(parents=True)
    manifest = {'status': 'internal_preview_only', 'icons': {}, 'figures': {}, 'exercises': {}, 'muscleMaps': {}}
    copied, problems = 0, []
    # Muscle map packages (D78) follow their own numbering; newer ones win.
    muscle_map_packages = sorted(path.name for path in SOURCE.glob('internal-preview-musclemap-*') if path.is_dir())
    # G20 icon set (E166): internal-preview-icons-v10-NN with { kind: "icon", id, file };
    # later numbers win. Packages without a "files" list (style studies) are skipped,
    # and so are packages the graphics team marks as not for the app
    # ("app_sync": false) or not approved ("publication_approved": false).
    def icon_package_ready(path):
        manifest_path = path / 'manifest.json'
        if not path.is_dir() or not manifest_path.exists():
            return False
        manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
        if 'files' not in manifest:
            return False
        if path.name in USER_APPROVED_ICON_PACKAGES:
            return True
        if manifest.get('app_sync') is False or manifest.get('publication_approved') is False:
            print(f'{path.name}: übersprungen (app_sync/publication_approved = false)')
            return False
        return True

    icon_v10_packages = sorted(path.name for path in SOURCE.glob('internal-preview-icons-v10-*') if icon_package_ready(path))
    for package in PACKAGES + muscle_map_packages + icon_v10_packages:
        base = SOURCE / package
        package_manifest = base / 'manifest.json'
        if not package_manifest.exists():
            problems.append(f'{package}: manifest.json fehlt')
            continue
        for entry in json.loads(package_manifest.read_text(encoding='utf-8'))['files']:
            source = base / entry['file']
            if not source.exists():
                problems.append(f'{package}: {entry["file"]} fehlt')
                continue
            if entry.get('sha256') and sha256(source) != entry['sha256']:
                problems.append(f'{package}: {entry["file"]} Prüfsumme weicht ab')
                continue
            target = TARGET / entry['file']
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, target)
            copied += 1
            url = '/test-assets/' + entry['file'].replace('\\', '/')
            kind = entry['kind']
            if kind == 'icon':
                manifest['icons'][ICON_ID_ALIASES.get(entry['id'], entry['id'])] = url
            elif kind in ('figure-neutral', 'figure-color'):
                views = manifest['figures'].setdefault(entry['figure'], {})
                views.setdefault(entry['view'], {})['color' if kind == 'figure-color' else 'neutral'] = url
            elif kind == 'muscle-map':
                if entry.get('figure') not in ('male', 'female') or entry.get('view') not in ('front', 'back'):
                    problems.append(f'{package}: {entry["file"]} braucht figure (male/female) und view (front/back)')
                    continue
                manifest['muscleMaps'].setdefault(entry['figure'], {})[entry['view']] = url
            elif kind in ('exercise-loop', 'exercise-still'):
                figures = manifest['exercises'].setdefault(entry['id'], {})
                figures.setdefault(entry['figure'], {})['loop' if kind == 'exercise-loop' else 'still'] = url
    # Icons of the Figma design V7 (chosen look, 26.11.) override the older test
    # icons with the same id, e.g. navigation-today.svg -> navigation/today.
    for source in sorted(FIGMA_ICONS.glob('*.svg')):
        group, _, name = source.stem.partition('-')
        target = TARGET / 'figma-v7-icons' / source.name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, target)
        copied += 1
        manifest['icons'][f'{group}/{name}'] = f'/test-assets/figma-v7-icons/{source.name}'
    (TARGET / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'{copied} Dateien kopiert, {len(manifest["icons"])} Icons, '
          f'{len(manifest["exercises"])} Übungen mit Medien, {len(manifest["figures"])} Figuren, '
          f'{sum(len(views) for views in manifest["muscleMaps"].values())} Muskelkarten')
    for line in problems:
        print('Problem:', line)
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
