"""INONDA Crystal 2027: presentation layer for all three websites (sapphire / emerald / topaz).

Adds one stylesheet, self-hosted fonts and next-page prefetching. Page text is never changed.
Usage: python tools/inonda_crystal.py site|org|homes     Undo: add --remove
"""
from pathlib import Path
import re
import shutil
import sys

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(__file__).with_name('crystal')
VERSION = '20270102-crystal-13'
MARKER = r'<!-- INONDA CRYSTAL START -->.*?<!-- INONDA CRYSTAL END -->'
GOOGLE = r'[ \t]*(?:<noscript>\s*)?<link\b[^>]*fonts\.googleapis\.com/css2[^>]*>(?:\s*</noscript>)?\n?'


def write_assets(site):
    folder = ROOT / ('dist' if site == 'homes' else 'public/assets')
    (folder / 'fonts').mkdir(parents=True, exist_ok=True)
    for part in ('.bin', '-wide.bin', '-start.jpg', '-start-wide.jpg', '.webp', '-sm.jpg'):
        if (SOURCE / f'{site}-film{part}').exists():
            shutil.copyfile(SOURCE / f'{site}-film{part}', folder / f'header-film{part}')
    for source in [SOURCE / 'inonda-crystal.css', SOURCE / 'inonda-film.js', SOURCE / 'inonda-works.js',
                   *sorted(SOURCE.glob('footer-works*')), *sorted((SOURCE / 'fonts').iterdir())]:
        shutil.copyfile(source, folder / source.relative_to(SOURCE))


def enhance_crystal(text, site, remove=False):
    if '<main' not in text or '</head>' not in text or 'http-equiv="refresh"' in text:
        return text
    text = re.sub(MARKER, '', text, flags=re.S)
    if remove:
        return text
    base = './' if site == 'homes' else '/assets/'
    if 'lang="he"' not in text[:400] and site != 'homes':
        text = re.sub(GOOGLE, '', text)  # fonts are self-hosted now; Hebrew keeps its web font
    include = ('<!-- INONDA CRYSTAL START -->'
               f'<link rel="stylesheet" href="{base}inonda-crystal.css?v={VERSION}">'
               '<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>'
               '<!-- INONDA CRYSTAL END -->')
    text = text.replace('</head>', include + '</head>', 1)
    if re.search(r'class="(?:living-hero|hero|masthead)"', text):  # home pages only: film header, never the old picture
        text = re.sub(r'(<body\b[^>]*>)', r"\1<!-- INONDA CRYSTAL START --><script>document.body.classList.add('has-film')</script><!-- INONDA CRYSTAL END -->", text, count=1)
        if (SOURCE / f'{site}-film.bin').exists():
            text = text.replace('</body>', f'<!-- INONDA CRYSTAL START --><script src="{base}inonda-film.js?v={VERSION}"></script><!-- INONDA CRYSTAL END --></body>', 1)
    # every page: the film of real jobs at the top of the footer
    return text.replace('</body>', f'<!-- INONDA CRYSTAL START --><script src="{base}inonda-works.js?v={VERSION}" defer></script><!-- INONDA CRYSTAL END --></body>', 1)


def update_site(site, remove=False):
    if not remove:
        write_assets(site)
    folder = ROOT / ('dist' if site == 'homes' else 'public')
    count = 0
    for path in folder.rglob('*.html'):
        if path.name.startswith('__'):
            continue
        before = path.read_text(encoding='utf-8')
        after = enhance_crystal(before, site, remove)
        if after != before:
            path.write_text(after, encoding='utf-8')
            count += 1
    print(f'{site}: crystal design {"removed from" if remove else "applied to"} {count} pages')


if __name__ == '__main__':
    if len(sys.argv) < 2 or sys.argv[1] not in ('site', 'org', 'homes'):
        raise SystemExit('Usage: python tools/inonda_crystal.py site|org|homes [--remove]')
    update_site(sys.argv[1], '--remove' in sys.argv)
