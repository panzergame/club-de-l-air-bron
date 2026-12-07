#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.10,<3.14"
# dependencies = [
#     "requests",
#     "pillow",
#     "rembg[cpu]",
#     "prompt_toolkit>=3.0.52",
# ]
# ///
"""Create a draft article in Strapi from a folder of images.

Usage: tools/create_article.py <image_folder> [--env production] [--dry-run]
"""

import argparse
import datetime
import json
import mimetypes
import os
import re
import subprocess
import sys
import tempfile
import unicodedata
from pathlib import Path

import requests
from PIL import Image, ImageOps
from prompt_toolkit import prompt
from prompt_toolkit.shortcuts import choice, confirm
from prompt_toolkit.validation import Validator

REPO_ROOT = Path(__file__).resolve().parent.parent
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
COVER_NAME = "coverture.png"
COVER_SIZE = 1280
COVER_MARGIN = 0.05
# Tags hardcoded in nodes/articles.tsx (domainesMeta).
DOMAINS = ["avion", "blinde", "voiture"]
SCALES = ["1/72", "1/48", "1/35"]
MODELS = ["birefnet-general", "isnet-general-use", "u2net"]
ROOT_FOLDER = "articles"

# Python < 3.13 does not know .webp, and Strapi only accepts image/* uploads.
mimetypes.add_type("image/webp", ".webp")


# --------------------------------------------------------------------------- input


NOT_EMPTY = Validator.from_callable(lambda text: bool(text.strip()), error_message="required", move_cursor_to_end=True)
OTHER = object()


def ask(message, default="", validator=NOT_EMPTY, is_password=False):
    return prompt(f"{message}: ", default=default, validator=validator, is_password=is_password).strip()


def choose(message, options, allow_other=False, default=None):
    """options: values, or (value, label) pairs."""
    items = [o if isinstance(o, tuple) else (o, o) for o in options]
    if allow_other:
        items.append((OTHER, "other…"))
    value = choice(f"{message}:", options=items, default=default, mouse_support=True)
    return ask(message) if value is OTHER else value


def is_iso_date(text):
    try:
        datetime.date.fromisoformat(text.strip())
        return True
    except ValueError:
        return False


def ask_date():
    validator = Validator.from_callable(is_iso_date, error_message="expected YYYY-MM-DD", move_cursor_to_end=True)
    return ask("Date", datetime.date.today().isoformat(), validator)


def ask_description(use_editor):
    if use_editor:
        editor = os.environ.get("VISUAL") or os.environ.get("EDITOR") or "vi"
        with tempfile.NamedTemporaryFile("w+", suffix=".md", delete=False) as f:
            path = f.name
        try:
            subprocess.run([editor, path], check=True)
            return Path(path).read_text(encoding="utf-8")
        finally:
            os.unlink(path)
    print("Description (paste the email text):")
    return prompt("", multiline=True, bottom_toolbar=" Esc then Enter (or Alt+Enter) to finish ")


def open_preview(path, enabled):
    if enabled:
        subprocess.Popen(["xdg-open", str(path)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


# --------------------------------------------------------------------------- text


def slugify(text):
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def natural_key(path):
    return [int(part) if part.isdigit() else part.lower() for part in re.split(r"(\d+)", path.name)]


LINE_BLOCK_RE = re.compile(r"^\s*([-*+>•]|\d+[.)])\s")


def unwrap_email(text):
    """Join hard-wrapped email lines: the site renders with remark-breaks, so each
    remaining single newline would become a <br>."""
    lines = text.replace("\r\n", "\n").replace("\r", "\n").split("\n")
    if "-- " in lines:
        lines = lines[: lines.index("-- ")]

    paragraphs, current = [], []
    for raw in lines:
        line = raw.rstrip()
        if not line.strip():
            if current:
                paragraphs.append(current)
                current = []
        elif not current or LINE_BLOCK_RE.match(line):
            current.append(line.strip())
        else:
            current[-1] = f"{current[-1]} {line.strip()}"
    if current:
        paragraphs.append(current)
    return "\n\n".join("\n".join(p) for p in paragraphs)


def strip_host(url):
    return re.sub(r"^https?://[^/]+", "", url)


def build_content(description, image_urls):
    # Images separated by single newlines stay in one paragraph, which the site
    # groups into a single gallery (make_images_group in src/components/mardown.tsx).
    images = "\n".join(f"![]({strip_host(url)})" for url in image_urls)
    return f"{description}\n\n{images}\n" if description else f"{images}\n"


# --------------------------------------------------------------------------- cover


def remove_background(source, destination, model):
    from rembg import new_session, remove

    print(f"Removing background with {model} (first run downloads the model)...")
    image = ImageOps.exif_transpose(Image.open(source))
    cutout = remove(image, session=new_session(model)).convert("RGBA")

    alpha = cutout.getchannel("A").point(lambda a: 255 if a > 16 else 0)
    bbox = alpha.getbbox()
    if bbox is None:
        raise RuntimeError("background removal produced an empty image")
    subject = cutout.crop(bbox)

    side = round(max(subject.size) * (1 + 2 * COVER_MARGIN))
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(subject, ((side - subject.width) // 2, (side - subject.height) // 2), subject)
    if side > COVER_SIZE:
        canvas = canvas.resize((COVER_SIZE, COVER_SIZE), Image.LANCZOS)
    canvas.save(destination)


def make_cover(folder, images, args):
    destination = folder / COVER_NAME
    if destination.exists():
        open_preview(destination, args.preview)
        if confirm(f"{COVER_NAME} already exists, reuse it?"):
            return destination

    image_options = []
    for path in images:
        with Image.open(path) as image:
            width, height = ImageOps.exif_transpose(image).size
        image_options.append((path, f"{path.name}  ({width}×{height})"))

    source = choose("Cover image", image_options)
    model = args.model
    while True:
        open_preview(source, args.preview)
        remove_background(source, destination, model)
        open_preview(destination, args.preview)
        print(f"Wrote {destination}")
        action = choose("Cover OK?", [
            ("accept", "accept"),
            ("model", f"regenerate with another model (current: {model})"),
            ("image", "pick another image"),
        ], default="accept")
        if action == "accept":
            return destination
        if action == "model":
            model = choose("Model", MODELS, allow_other=True, default=model if model in MODELS else None)
        else:
            source = choose("Cover image", image_options, default=source)


# --------------------------------------------------------------------------- strapi


def load_env(name):
    env = {}
    path = REPO_ROOT / f".env.{name}"
    if path.exists():
        for line in path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, value = line.split("=", 1)
                env[key.strip()] = value.strip().strip("\"'")
    env.update({k: v for k, v in os.environ.items() if k.startswith("STRAPI_")})
    return env


class Strapi:
    def __init__(self, env):
        try:
            self.url = self.resolve_url(env["STRAPI_API_URL"].rstrip("/"))
            self.api = requests.Session()
            self.api.headers["Authorization"] = f"Bearer {env['STRAPI_TOKEN']}"
        except KeyError as e:
            sys.exit(f"Missing {e.args[0]} in env file or environment")
        self.env = env
        self.admin = None
        self.uploaded_ids = []

    @staticmethod
    def resolve_url(url):
        # requests turns a redirected POST into a GET, so resolve redirects such as
        # http -> https once, up front.
        final = requests.get(f"{url}/_health", timeout=10).url
        return re.sub(r"/_health$", "", final)

    @staticmethod
    def check(response):
        if not response.ok:
            raise RuntimeError(f"{response.request.method} {response.url}: {response.status_code} {response.text}")
        if not response.content:
            return None
        if "json" not in response.headers.get("Content-Type", ""):
            raise RuntimeError(f"{response.request.method} {response.url}: expected JSON, got {response.headers.get('Content-Type')}")
        return response.json()

    def check_token(self):
        # Empty bodies make Strapi fail validation (400) only once the token is
        # authorized, so anything else means the token cannot write; nothing is created.
        for path, kwargs in (("/api/articles", {"json": {}}), ("/api/upload", {"data": {}})):
            response = self.api.post(f"{self.url}{path}", allow_redirects=False, **kwargs)
            if response.status_code != 400:
                sys.exit(f"POST {response.url} with STRAPI_TOKEN returned {response.status_code}, "
                         "expected 400: check the URL and use a full-access API token")

    def login_admin(self):
        # Media folders can only be created through the admin API, not with an API token.
        email = self.env.get("STRAPI_ADMIN_EMAIL") or ask("Strapi admin email")
        password = self.env.get("STRAPI_ADMIN_PASSWORD") or ask("Strapi admin password", is_password=True)
        data = self.check(requests.post(f"{self.url}/admin/login", json={"email": email, "password": password}))
        self.admin = requests.Session()
        self.admin.headers["Authorization"] = f"Bearer {data['data']['token']}"

    def ensure_folder(self, names):
        """Return (folder id, whether the leaf already existed)."""
        tree = self.check(self.admin.get(f"{self.url}/upload/folder-structure"))["data"]
        parent_id, existed = None, True
        for name in names:
            match = next((f for f in tree if f["name"] == name), None)
            if match is None:
                created = self.check(self.admin.post(f"{self.url}/upload/folders", json={"name": name, "parent": parent_id}))
                parent_id, tree, existed = created["data"]["id"], [], False
            else:
                parent_id, tree, existed = match["id"], match.get("children", []), True
        return parent_id, existed

    def upload(self, path, folder_id):
        mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
        with path.open("rb") as fh:
            data = self.check(self.api.post(
                f"{self.url}/api/upload",
                files={"files": (path.name, fh, mime)},
                data={"folder": str(folder_id)},
            ))
        self.uploaded_ids.append(data[0]["id"])
        return data[0]

    def rollback(self):
        for file_id in self.uploaded_ids:
            try:
                self.api.delete(f"{self.url}/api/upload/files/{file_id}")
            except requests.RequestException:
                print(f"  could not delete uploaded file {file_id}", file=sys.stderr)

    def create_draft(self, fields):
        data = self.check(self.api.post(f"{self.url}/api/articles", params={"status": "draft"}, json={"data": fields}))
        return data["data"]["documentId"]

    def admin_url(self, document_id):
        return f"{self.url}/admin/content-manager/collection-types/api::article.article/{document_id}"


# --------------------------------------------------------------------------- main


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("folder", type=Path, help="folder containing the article images")
    parser.add_argument("--env", default="development", help="use .env.<ENV> (default: development)")
    parser.add_argument("--editor", action="store_true", help="write the description in $EDITOR")
    parser.add_argument("--model", default=MODELS[0], help=f"rembg model (default: {MODELS[0]})")
    parser.add_argument("--no-preview", dest="preview", action="store_false", help="do not open images with xdg-open")
    parser.add_argument("--dry-run", action="store_true", help="print the result without calling Strapi")
    args = parser.parse_args()

    folder = args.folder.resolve()
    images = sorted(
        (p for p in folder.iterdir() if p.suffix.lower() in IMAGE_EXTENSIONS and p.name != COVER_NAME),
        key=natural_key,
    )
    if not images:
        sys.exit(f"No images in {folder}")
    print(f"{len(images)} images in {folder}")

    strapi = None
    if not args.dry_run:
        strapi = Strapi(load_env(args.env))
        print(f"Strapi: {strapi.url}")
        strapi.check_token()
        strapi.login_admin()

    title = ask("Title")
    domain = choose("Domain", DOMAINS)
    scale = choose("Scale", SCALES, allow_other=True)
    date = ask_date()
    author = ask("Author")
    description = unwrap_email(ask_description(args.editor))
    cover = make_cover(folder, images, args)

    slug = slugify(title)
    folder_path = [ROOT_FOLDER, domain, scale.replace("/", ""), slug]
    fields = {"titre": title, "echelle": scale, "domaine": domain, "date": date, "auteur": author}

    if args.dry_run:
        urls = [f"/uploads/{p.name}" for p in images]
        print(f"\nFolder: {'/'.join(folder_path)}\nCover: {cover}\nFields: {json.dumps(fields, ensure_ascii=False)}")
        print(f"\n{build_content(description, urls)}")
        return

    try:
        folder_id, existed = strapi.ensure_folder(folder_path)
        if existed and not confirm(f"Folder {'/'.join(folder_path)} already exists, upload into it anyway?"):
            sys.exit("Aborted")
        print(f"Uploading to {'/'.join(folder_path)}...")
        cover_file = strapi.upload(cover, folder_id)
        urls = []
        for i, path in enumerate(images, 1):
            print(f"  [{i}/{len(images)}] {path.name}")
            urls.append(strapi.upload(path, folder_id)["url"])
        fields["couverture"] = [cover_file["id"]]
        fields["content"] = build_content(description, urls)
        document_id = strapi.create_draft(fields)
    except (Exception, KeyboardInterrupt):
        if strapi.uploaded_ids:
            print(f"Failed, deleting {len(strapi.uploaded_ids)} uploaded files", file=sys.stderr)
            strapi.rollback()
        raise

    print(f"\nDraft created: {strapi.admin_url(document_id)}")


if __name__ == "__main__":
    main()
