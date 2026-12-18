"""Φτιάχνει το αυτόνομο αρχείο (διπλό κλικ, χωρίς σύνδεση) από τα αρχεία του φακέλου."""
from base64 import b64encode
from json import dumps
from pathlib import Path
import sys

def build(source, target):
    text = (source / "index.html").read_text(encoding="utf-8")
    style = (source / "workshop.css").read_text(encoding="utf-8")
    media = source / "as"
    images = {
        file.relative_to(media).as_posix(): b64encode(file.read_bytes()).decode("ascii")
        for file in sorted(media.rglob("*"))
        if file.is_file() and file.parent.name != "h"
    }
    text = text.replace('<link href="workshop.css" rel="stylesheet">', '<style>'+style+'</style>')
    for stem in ("periexomeno", "skini", "paixnidi"):
        marker = '<script src="' + stem + '.js"></script>'
        if marker not in text:
            raise ValueError(f"{marker} not found")
        script = (source / (stem + ".js")).read_text(encoding="utf-8")
        script = '<script>' + script.replace('</script',r'<\/script') + '</script>'
        if stem == "periexomeno":
            script = '<script>window.EIKONES=' + dumps(images, separators=(",",":")) + ';</script>\n' + script
        text = text.replace(marker, script)
    target.write_bytes(text.encode("utf-8"))
    print(f"{target.name} built with {len(images)} embedded resources.")

if __name__ == "__main__":
    root = Path(__file__).resolve().parent
    build(root, root / "Tomorrow_We_Open_offline.html")
