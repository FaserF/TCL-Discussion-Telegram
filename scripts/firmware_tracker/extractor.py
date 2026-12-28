"""
HTTP Range-based ZIP Central Directory Inspector and OTA metadata extractor.
"""

from __future__ import annotations

import io
import struct
import urllib.error
import urllib.request
import zipfile
import zlib
from typing import Any

from .cn_url_utils import is_leiniao_url
from .fota_client import construct_recovery_cdn_urls
from .models import ExtractedBuildDetails, PlatformEntry
from .ota_metadata import parse_ota_metadata_text
from .parser import record_firmware_history_entry


def parse_zip_central_directory(tail_bytes: bytes) -> dict[str, tuple[int, int, int]]:
    """
    Parses ZIP Central Directory from tail bytes to locate file headers and byte offsets.
    """
    eocd_sig = b"PK"
    pos = tail_bytes.rfind(eocd_sig)
    if pos == -1:
        return {}

    cd_sig = b"PK"
    files: dict[str, tuple[int, int, int]] = {}
    idx = 0
    while True:
        cd_entry = tail_bytes.find(cd_sig, idx, pos)
        if cd_entry == -1:
            break

        method = struct.unpack("<H", tail_bytes[cd_entry + 10 : cd_entry + 12])[0]
        c_size, u_size = struct.unpack("<II", tail_bytes[cd_entry + 20 : cd_entry + 28])
        fn_len, extra_len, comm_len = struct.unpack("<HHH", tail_bytes[cd_entry + 28 : cd_entry + 34])
        offset = struct.unpack("<I", tail_bytes[cd_entry + 42 : cd_entry + 46])[0]

        fname = tail_bytes[cd_entry + 46 : cd_entry + 46 + fn_len].decode("utf-8", errors="ignore")
        files[fname] = (method, c_size, u_size, offset)
        idx = cd_entry + 46 + fn_len + extra_len + comm_len

    return files


def extract_metadata_from_zip_bytes(zip_bytes: bytes) -> ExtractedBuildDetails | None:
    """
    Inspects in-memory zip bytes for META-INF/com/android/metadata.
    """
    try:
        with zipfile.ZipFile(io.BytesIO(zip_bytes)) as zf:
            for item in zf.namelist():
                if item.endswith(("META-INF/com/android/metadata", "metadata")):
                    with zf.open(item) as f:
                        txt = f.read().decode("utf-8", errors="ignore")
                        return parse_ota_metadata_text(txt)
    except (zipfile.BadZipFile, OSError, ValueError, KeyError, RuntimeError):
        return None
    return None


_DEAD_HOSTS: set[str] = set()


def _is_host_dead(url: str) -> bool:
    if not url or not url.startswith("http"):
        return True
    try:
        from urllib.parse import urlparse

        host = urlparse(url).netloc
        return host in _DEAD_HOSTS
    except ValueError:
        return True


def _mark_host_dead(url: str) -> None:
    try:
        from urllib.parse import urlparse

        host = urlparse(url).netloc
        if host:
            _DEAD_HOSTS.add(host)
    except ValueError:
        return


def fetch_remote_zip_metadata_range(url: str, timeout: float = 1.5) -> ExtractedBuildDetails | None:
    """
    Downloads ONLY the ZIP Central Directory and metadata file using HTTP Range headers (~64KB to 1MB total)
    instead of transferring the full 2 GB archive.
    """
    if not url or not url.startswith("http") or _is_host_dead(url):
        return None

    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)",
        "Accept": "*/*",
        "Connection": "close",
    }

    # 1. Fetch the last 1MB of the ZIP to inspect the Central Directory
    req_tail = urllib.request.Request(url, headers={**headers, "Range": "bytes=-1048576"})
    tail_data: bytes | None = None
    try:
        with urllib.request.urlopen(req_tail, timeout=timeout) as resp:
            tail_data = resp.read()
    except (urllib.error.URLError, OSError, ValueError) as exc:
        # If host timed out or connection refused, mark host dead
        err_msg = str(exc).lower()
        if (
            "timed out" in err_msg
            or "refused" in err_msg
            or "unreachable" in err_msg
            or "getaddrinfo failed" in err_msg
        ):
            _mark_host_dead(url)

    if not tail_data:
        if _is_host_dead(url):
            return None
        try:
            req_head = urllib.request.Request(url, headers={**headers, "Range": "bytes=0-1048576"})
            with urllib.request.urlopen(req_head, timeout=timeout) as resp:
                head_data = resp.read()
                return extract_metadata_from_zip_bytes(head_data)
        except (urllib.error.URLError, OSError, ValueError):
            return None

    files = parse_zip_central_directory(tail_data)
    target_name = None
    for fn in files:
        if fn.endswith(("META-INF/com/android/metadata", "metadata", "build.prop")):
            target_name = fn
            break

    if not target_name:
        return extract_metadata_from_zip_bytes(tail_data)

    method, c_size, _u_size, offset = files[target_name]

    req_range = urllib.request.Request(url, headers={**headers, "Range": f"bytes={offset}-{offset + c_size + 256}"})
    try:
        with urllib.request.urlopen(req_range, timeout=timeout) as resp:
            raw_chunk = resp.read()
            if len(raw_chunk) >= 30 and raw_chunk[:4] == b"\x50\x4b\x03\x04":
                loc_fn_len, loc_extra_len = struct.unpack("<HH", raw_chunk[26:30])
                payload_start = 30 + loc_fn_len + loc_extra_len
                comp_data = raw_chunk[payload_start : payload_start + c_size]

                if method == 8:
                    decomp_txt = zlib.decompress(comp_data, -zlib.MAX_WBITS).decode("utf-8", errors="ignore")
                else:
                    decomp_txt = comp_data.decode("utf-8", errors="ignore")

                return parse_ota_metadata_text(decomp_txt)
    except (urllib.error.URLError, OSError, struct.error, zlib.error, ValueError):
        return None

    return None


def probe_remote_recovery_package(urls: list[str], timeout: float = 1.5) -> tuple[str, str] | None:
    """
    Quickly probes candidate CDN URLs using HTTP HEAD to discover if an official IMG/PKG recovery image exists.
    Returns (live_url, formatted_size) if found.
    """
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept": "*/*",
        "Connection": "close",
    }
    for u in urls:
        if not u or not u.startswith("http") or _is_host_dead(u):
            continue
        try:
            req = urllib.request.Request(u, headers=headers, method="HEAD")
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                if resp.status == 200:
                    cl = resp.headers.get("Content-Length")
                    size_str = "—"
                    if cl and cl.isdigit():
                        sz_bytes = int(cl)
                        if sz_bytes > 1024 * 1024 * 1024:
                            size_str = f"{sz_bytes / (1024**3):.2f} GB"
                        else:
                            size_str = f"{sz_bytes / (1024**2):.1f} MB"
                    return (u, size_str)
        except (urllib.error.URLError, OSError, ValueError) as exc:
            err_msg = str(exc).lower()
            if (
                "timed out" in err_msg
                or "refused" in err_msg
                or "unreachable" in err_msg
                or "getaddrinfo failed" in err_msg
            ):
                _mark_host_dead(u)
            continue
    return None


def get_all_candidate_mirrors(platform: str, fw_name: str, build_number: str, default_url: str) -> list[str]:
    """
    Generates all regional CDN mirror endpoints and alternate paths for a given firmware release.
    """
    if not fw_name or fw_name == "—":
        return []

    pdir = "V8" + platform.replace("-", "")
    bno_suffix = f".{build_number}" if build_number else ""

    mirrors = []
    if default_url and default_url.startswith("http"):
        mirrors.append(default_url)

    if default_url and is_leiniao_url(default_url):
        return [m for m in mirrors if m and not _is_host_dead(m)]

    mirrors.extend(
        [
            f"http://eu-update.cedock.com/apps/resource2/{pdir}/{fw_name}/FOTA-OTA/{fw_name}{bno_suffix}.zip",
            f"http://na-update.cedock.com/apps/resource2/{pdir}/{fw_name}/FOTA-OTA/{fw_name}{bno_suffix}.zip",
            f"http://as-update.cedock.com/apps/resource2/{pdir}/{fw_name}/FOTA-OTA/{fw_name}{bno_suffix}.zip",
            f"http://as.update.cedock.com/apps/resource2/{pdir}/{fw_name}/FOTA-OTA/{fw_name}{bno_suffix}.zip",
            f"http://update.cedock.com/apps/resource2/{pdir}/{fw_name}/FOTA-OTA/{fw_name}{bno_suffix}.zip",
            f"http://celesw.tcl.com/CSEU%20TV/Software/{fw_name}.zip",
        ]
    )
    seen = set()
    return [m for m in mirrors if m and not _is_host_dead(m) and not (m in seen or seen.add(m))]


def process_firmware_extractions_sequentially(
    entries: list[PlatformEntry],
    updated_releases: list[PlatformEntry],
    generated_at: str,
    history: dict[str, list[dict[str, Any]]],
    max_missing_per_run: int = 10,
    target_pids: set[str] | None = None,
    force_extract: bool = False,
    writers_module: Any | None = None,
) -> None:
    """
    Sequentially processes firmware packages to extract deep build properties using HTTP Range requests.
    STRICT RULE:
    - ONLY queries when a platform received a new firmware release OR when metadata is missing (null)
      or explicitly forced via CLI.
    - Uses HTTP Range requests to inspect only the ZIP Central Directory in milliseconds without full download.
    - Fast circuit breaker: if remote hosts are unreachable/404 or missing URLs, instantly skips remaining.
    """
    updated_platform_ids = {u.platform for u in updated_releases}

    if target_pids:
        if force_extract:
            pending_entries = [e for e in entries if e.platform in target_pids]
        else:
            pending_entries = [
                e
                for e in entries
                if e.platform in target_pids and (e.extracted_details is None or e.platform in updated_platform_ids)
            ]
    else:
        new_update_entries = [e for e in entries if e.platform in updated_platform_ids]
        missing_entries = [
            e
            for e in entries
            if (e.extracted_details is None or force_extract) and e.platform not in updated_platform_ids
        ]
        pending_entries = new_update_entries + missing_entries[:max_missing_per_run]

    if not pending_entries:
        print("[Firmware Extraction] All targeted releases have verified metadata. Skipping range checks.")
        return

    print(f"\n[Firmware Extraction] Processing {len(pending_entries)} platform(s) for metadata extraction...")

    consecutive_mirror_failures = 0
    updated_any = False
    for idx, e in enumerate(pending_entries):
        if e.platform in updated_platform_ids or force_extract:
            e.extracted_details = None

        print(
            f"  [{idx + 1}/{len(pending_entries)}] Checking firmware metadata for {e.platform} ({e.latest_firmware}) via Range requests...",
            end=" ",
            flush=True,
        )

        if consecutive_mirror_failures >= 3:
            print("CDN Range check skipped (remote hosts unreachable or 404 - circuit breaker activated).")
            continue

        extracted: ExtractedBuildDetails | None = None

        candidate_mirrors = get_all_candidate_mirrors(e.platform, e.latest_firmware, e.build_number, e.download_url)
        if not candidate_mirrors:
            print("CDN Range check skipped (no candidate URLs / remote hosts unreachable).")
            consecutive_mirror_failures += 1
            continue

        for mirror_url in candidate_mirrors:
            extracted = fetch_remote_zip_metadata_range(mirror_url, timeout=1.5)
            if extracted:
                print(
                    f"Extracted via Range ({mirror_url[:40]}...): Android {extracted.android_version} ({extracted.os_flavor})"
                )
                consecutive_mirror_failures = 0
                break

        # Probe for Recovery IMG / PKG package in parallel (international cedock CDN only)
        if not e.recovery_pkg_url and consecutive_mirror_failures < 3 and e.region.upper() != "CN":
            rec_candidates = construct_recovery_cdn_urls(e.region, e.platform, e.latest_firmware, e.build_number)
            rec_res = probe_remote_recovery_package(rec_candidates, timeout=1.0)
            if rec_res:
                e.recovery_pkg_url, e.recovery_pkg_size = rec_res
                if e.stable:
                    e.stable.recovery_pkg_url, e.stable.recovery_pkg_size = rec_res
                print(f"[Recovery IMG/PKG Found]: {e.recovery_pkg_url} ({e.recovery_pkg_size})")

        if not extracted:
            consecutive_mirror_failures += 1
            print("CDN Range check skipped (remote mirrors unreachable or 404).")
            continue

        if extracted:
            e.extracted_details = extracted
            if e.stable and e.stable.version == e.latest_firmware:
                e.stable.extracted_details = extracted
            if e.beta and e.beta.version == e.latest_firmware:
                e.beta.extracted_details = extracted
            if e.test and e.test.version == e.latest_firmware:
                e.test.extracted_details = extracted
            updated_any = True
            record_firmware_history_entry(history, e)
            if writers_module:
                writers_module.write_json(entries, generated_at)
                writers_module.write_beta_test_json(entries, generated_at)
                writers_module.save_firmware_history(history, entries)
                writers_module.write_markdown(entries, generated_at, history)

    if not updated_any:
        print("[Firmware Extraction] Completed (metadata up to date).")
