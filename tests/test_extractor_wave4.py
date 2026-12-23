"""Wave 4 tests for TCL firmware tracker extractor (HTTP Range ZIP metadata)."""

from __future__ import annotations

import io
import struct
import sys
import zipfile
import zlib
from pathlib import Path
from unittest.mock import MagicMock, patch

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

from firmware_tracker import extractor  # noqa: E402


def _make_zip_with_metadata(text: str) -> bytes:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("META-INF/com/android/metadata", text)
    return buf.getvalue()


def _make_synthetic_tail(fname: str, c_size: int, u_size: int, offset: int) -> bytes:
    fn = fname.encode("utf-8")
    cd = bytearray(46)
    cd[0:4] = b"PK\x01\x02"
    struct.pack_into("<H", cd, 10, 8)
    struct.pack_into("<II", cd, 20, c_size, u_size)
    struct.pack_into("<HHH", cd, 28, len(fn), 0, 0)
    struct.pack_into("<I", cd, 42, offset)
    return bytes(cd) + fn + b"PK\x05\x06"


def test_extract_metadata_from_zip_bytes() -> None:
    meta = "post-build=TCL/G10/G10:14/UTT1.240101.001/AS50:user/release-keys\npost-timestamp=1786113311\n"
    raw = _make_zip_with_metadata(meta)
    details = extractor.extract_metadata_from_zip_bytes(raw)
    assert details is not None
    assert details.android_version == "14"
    assert extractor.extract_metadata_from_zip_bytes(b"not-a-zip") is None


def test_parse_zip_central_directory_and_dead_hosts() -> None:
    assert extractor.parse_zip_central_directory(b"nope") == {}
    tail = _make_synthetic_tail("META-INF/com/android/metadata", 10, 20, 0)
    files = extractor.parse_zip_central_directory(tail)
    assert "META-INF/com/android/metadata" in files
    assert files["META-INF/com/android/metadata"] == (8, 10, 20, 0)

    extractor._DEAD_HOSTS.clear()
    assert extractor._is_host_dead("") is True
    assert extractor._is_host_dead("https://ok.example.com/a.zip") is False
    extractor._mark_host_dead("https://dead.example.com/a.zip")
    assert extractor._is_host_dead("https://dead.example.com/b.zip") is True
    assert extractor.fetch_remote_zip_metadata_range("https://dead.example.com/b.zip") is None
    extractor._DEAD_HOSTS.clear()


def test_fetch_remote_zip_metadata_range_deflated() -> None:
    meta = b"post-build=TCL/G09/G09:12/STT1.230101/AR11:user/release-keys\n"
    comp = zlib.compressobj(level=6, wbits=-zlib.MAX_WBITS)
    comp_bytes = comp.compress(meta) + comp.flush()
    local_hdr = b"\x50\x4b\x03\x04" + b"\x00" * 22 + struct.pack("<HH", 0, 0) + comp_bytes
    tail = _make_synthetic_tail("META-INF/com/android/metadata", len(comp_bytes), len(meta), 0)

    r1 = MagicMock()
    r1.read.return_value = tail
    r1.__enter__.return_value = r1
    r1.__exit__.return_value = False

    r2 = MagicMock()
    r2.read.return_value = local_hdr
    r2.__enter__.return_value = r2
    r2.__exit__.return_value = False

    with patch("urllib.request.urlopen", side_effect=[r1, r2]):
        details = extractor.fetch_remote_zip_metadata_range("https://cdn.example.com/fw.zip")
    assert details is not None
    assert details.android_version == "12"


def test_fetch_remote_zip_metadata_range_timeout_and_head_fallback() -> None:
    extractor._DEAD_HOSTS.clear()
    with patch("urllib.request.urlopen", side_effect=TimeoutError("timed out")):
        assert extractor.fetch_remote_zip_metadata_range("https://slow.example.com/fw.zip") is None
    assert extractor._is_host_dead("https://slow.example.com/fw.zip") is True

    raw = _make_zip_with_metadata("post-build=TCL/G10/G10:14/U/AS1:user/release-keys\n")
    r_empty = MagicMock()
    r_empty.read.return_value = b""
    r_empty.__enter__.return_value = r_empty
    r_empty.__exit__.return_value = False

    r_head = MagicMock()
    r_head.read.return_value = raw
    r_head.__enter__.return_value = r_head
    r_head.__exit__.return_value = False

    with patch("urllib.request.urlopen", side_effect=[r_empty, r_head]):
        res = extractor.fetch_remote_zip_metadata_range("https://head.example.com/fw.zip")
    assert res is not None and res.android_version == "14"
    extractor._DEAD_HOSTS.clear()


def test_mirrors_recovery_probe_and_sequential_extraction() -> None:
    from firmware_tracker.models import (
        ChannelRelease,
        ExtractedBuildDetails,
        PlatformEntry,
    )

    extractor._DEAD_HOSTS.clear()
    assert extractor.get_all_candidate_mirrors("T653T01", "", "", "") == []
    mirrors = extractor.get_all_candidate_mirrors(
        "T653T01", "V8-T653T01-LF1V999", "003254", "http://primary.example.com/fw.zip"
    )
    assert len(mirrors) >= 5 and mirrors[0] == "http://primary.example.com/fw.zip"
    cn_mirrors = extractor.get_all_candidate_mirrors(
        "T653T01", "V8-T653T01-LF1V999", "003254", "http://file-fota-tv.api.leiniao.com/fw.zip"
    )
    assert len(cn_mirrors) == 1

    head_resp = MagicMock(status=200, headers={"Content-Length": str(2 * 1024**3)})
    head_resp.__enter__.return_value = head_resp
    head_resp.__exit__.return_value = False
    with patch("urllib.request.urlopen", return_value=head_resp):
        res = extractor.probe_remote_recovery_package(["http://rec.example.com/r.pkg"])
    assert res is not None and "GB" in res[1]

    entry = PlatformEntry(
        platform="T653T01",
        alt_platform_id="T653T02",
        family_name="Pentonic 700",
        soc_specs="A73",
        featured_models="C845",
        latest_firmware="V8-T653T01-LF1V999",
        build_number="003254",
        download_url="http://primary.example.com/fw.zip",
        stable=ChannelRelease(version="V8-T653T01-LF1V999"),
    )
    fake_details = ExtractedBuildDetails(android_version="14", os_flavor="GTV")
    mock_writers = MagicMock()
    with (
        patch.object(extractor, "fetch_remote_zip_metadata_range", return_value=fake_details),
        patch.object(extractor, "probe_remote_recovery_package", return_value=("http://r.pkg", "1.0 GB")),
    ):
        extractor.process_firmware_extractions_sequentially(
            [entry], [entry], "2026-12-23T05:00:00Z", {}, writers_module=mock_writers
        )
    assert entry.extracted_details == fake_details
    assert entry.recovery_pkg_url == "http://r.pkg"
    mock_writers.write_json.assert_called_once()
    extractor._DEAD_HOSTS.clear()
