"""
Official TCL / Leiniao / Cedock firmware URL validation, parsing, and HEAD inspection.
"""

from __future__ import annotations

import re
import urllib.request
from typing import Any
from urllib.parse import urlparse

from .config import OFFICIAL_CDN_DOMAIN_SUFFIXES, OFFICIAL_CDN_EXACT_HOSTS
from .models import classify_firmware_release

_LEINIAO_PATH_RE = re.compile(
    r"^/(?P<year>\d{4})/(?P<month>\d{2})/(?P<day>\d{2})/"
    r"(?P<kind>full|inc|incr|diff|ota|pkg|img)/"
    r"[0-9a-fA-F]+/[0-9a-fA-F]+/"
    r"(?P<filename>V8-[A-Z0-9]+-[A-Z0-9]+(?:\.\d+)?\.(?:zip|pkg|img|bin))$",
    re.IGNORECASE,
)
_FW_FILENAME_RE = re.compile(
    r"^(?P<version>V8-(?P<platform>[A-Z0-9]+)-[A-Z0-9]+)"
    r"(?:\.(?P<build_number>\d{4,8}))?"
    r"(?:_(?P<pkg_tag>PKG|IMG))?"
    r"\.(?P<ext>zip|pkg|img|bin)$",
    re.IGNORECASE,
)


def _format_size_str(raw_size: str | int | None) -> str:
    if raw_size is None:
        return "—"
    try:
        val = int(raw_size)
    except (TypeError, ValueError):
        return str(raw_size)
    if val <= 0:
        return "—"
    for unit in ("B", "KB", "MB", "GB"):
        if val < 1024 or unit == "GB":
            return f"{val:.2f} {unit}" if unit in ("MB", "GB") else f"{val} {unit}"
        val = val / 1024  # type: ignore[assignment]
    return f"{val:.2f} GB"


def is_leiniao_url(url: str) -> bool:
    """Return True if url's hostname is leiniao.com or a subdomain thereof."""
    if not url or not isinstance(url, str):
        return False
    host = (urlparse(url).hostname or "").lower()
    return host == "leiniao.com" or host.endswith(".leiniao.com")


def _is_official_cdn_host(host: str) -> bool:
    host_l = (host or "").strip().lower().split(":")[0]
    if not host_l:
        return False
    if host_l in OFFICIAL_CDN_EXACT_HOSTS:
        return True
    return any(host_l.endswith(sfx) for sfx in OFFICIAL_CDN_DOMAIN_SUFFIXES)


def validate_firmware_url(url: str) -> bool:
    """
    Validates that a manually entered firmware URL uses http/https, points to an
    official TCL / Leiniao / Cedock CDN domain, and ends with a firmware package.
    """
    return parse_firmware_url(url) is not None


def parse_firmware_url(url: str) -> dict[str, Any] | None:
    """
    Parses and validates an official TCL firmware download URL (CN Leiniao FOTA,
    Global Cedock CDN, or celesw.tcl.com service archive).
    """
    raw = (url or "").strip()
    if not raw:
        return None
    parsed = urlparse(raw)
    if parsed.scheme not in ("http", "https") or not _is_official_cdn_host(parsed.netloc):
        return None

    host = parsed.netloc.lower()
    path = parsed.path or ""
    filename = path.rsplit("/", 1)[-1]
    fw_match = _FW_FILENAME_RE.match(filename)
    if not fw_match:
        return None

    version = fw_match.group("version").upper()
    platform = fw_match.group("platform").upper()
    build_number = fw_match.group("build_number") or ""
    pkg_tag = (fw_match.group("pkg_tag") or "").upper()
    ext = fw_match.group("ext").lower()

    region = "EU"
    release_date = "—"
    release_type = "Full OTA (ZIP)"
    if ext in ("pkg", "img", "bin") or pkg_tag in ("PKG", "IMG") or "/FOTA-IMG/" in path:
        release_type = "IMG / PKG Recovery"

    if host.endswith(".api.leiniao.com"):
        region = "CN"
        m_cn = _LEINIAO_PATH_RE.match(path)
        if m_cn:
            release_date = f"{m_cn.group('year')}-{m_cn.group('month')}-{m_cn.group('day')}"
            kind = m_cn.group("kind").lower()
            if kind in ("inc", "incr", "diff"):
                release_type = "Incremental OTA"
            elif kind in ("pkg", "img"):
                release_type = "IMG / PKG Recovery"
    elif host.startswith(("na-", "na.")):
        region = "NA"
    elif host.startswith(("as-", "as.")):
        region = "AS"

    rel_cat, is_test = classify_firmware_release(version, release_type, "")
    return {
        "url": raw,
        "host": host,
        "region": region,
        "is_cn": region == "CN",
        "platform": platform,
        "version": version,
        "build_number": build_number,
        "filename": filename,
        "release_date": release_date,
        "release_type": release_type,
        "release_category": rel_cat,
        "is_test_release": is_test,
    }


def inspect_manual_firmware_url(url: str, timeout: float = 3.0) -> dict[str, Any] | None:
    """
    Validates a manually supplied firmware URL, probes HTTP HEAD for size/date,
    and inspects ZIP metadata via HTTP Range requests when applicable.
    """
    from .extractor import fetch_remote_zip_metadata_range

    parsed = parse_firmware_url(url)
    if not parsed:
        return None

    result = dict(parsed)
    result["package_size"] = "—"
    result["extracted_details"] = None

    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept": "*/*",
        "Connection": "close",
    }
    try:
        req = urllib.request.Request(parsed["url"], headers=headers, method="HEAD")
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            if resp.status in (200, 206):
                cl = resp.headers.get("Content-Length")
                if cl and cl.isdigit():
                    result["package_size"] = _format_size_str(int(cl))
                lm = resp.headers.get("Last-Modified")
                if lm and result["release_date"] == "—":
                    result["release_date"] = lm
    except OSError:
        pass

    if parsed["filename"].lower().endswith(".zip"):
        ext = fetch_remote_zip_metadata_range(parsed["url"], timeout=timeout)
        if ext is not None:
            result["extracted_details"] = ext

    return result
