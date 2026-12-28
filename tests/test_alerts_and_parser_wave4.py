"""Wave 4 deep unit & edge-case tests for TCL firmware tracker alerts and parser."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from unittest.mock import MagicMock, patch
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

from firmware_tracker import alerts, parser
from firmware_tracker.models import ExtractedBuildDetails, PlatformEntry


def _sample_entry(is_test: bool = False) -> PlatformEntry:
    return PlatformEntry(
        platform="T653T01",
        alt_platform_id="T653T02",
        family_name="Pentonic 700 (T653T01)",
        soc_specs="Quad A73",
        featured_models="C845, C755",
        latest_firmware="V8-T653T01-LF1V999",
        build_number="999",
        release_type="Full OTA (ZIP)",
        package_size="1.8 GB",
        release_date="2026-12-23",
        md5="abc123",
        sha256="def456",
        crc32="12345678",
        changelog="Fixed <b>HDMI</b> <script>",
        download_url="https://example.com/fw.zip",
        all_cdn_urls={"eu": "https://eu.example.com/fw.zip"},
        is_test_release=is_test,
        extracted_details=ExtractedBuildDetails(
            android_version="14",
            os_flavor="Google TV",
            security_patch="2026-12-01",
            build_date_str="2026-12-20",
            fingerprint="fp",
            sdk_level=34,
            incremental_build="inc",
        ),
    )


def test_format_size_and_telegram_message_escaping() -> None:
    assert alerts.format_size("") == "N/A"
    assert alerts.format_size("—") == "N/A"
    assert alerts.format_size("1.8 GB") == "1.8 GB"

    prod_msg = alerts.format_telegram_message(_sample_entry(is_test=False))
    assert "NEW OFFICIAL FIRMWARE RELEASE" in prod_msg
    assert "&lt;script&gt;" in prod_msg
    assert any(
        (urlparse(u).hostname or "") == "eu.example.com"
        for u in re.findall(r'https?://[^\s"\'<>]+', prod_msg)
    )
    assert "DEF" not in prod_msg and "def456" in prod_msg
    assert "0x12345678" in prod_msg
    assert "Android 14" in prod_msg

    test_msg = alerts.format_telegram_message(_sample_entry(is_test=True))
    assert "TEST / BETA BUILD" in test_msg


def test_send_telegram_update_env_and_http(monkeypatch) -> None:
    entry = _sample_entry()
    monkeypatch.delenv("TELEGRAM_BOT_TOKEN", raising=False)
    monkeypatch.delenv("TELEGRAM_CHAT_ID", raising=False)
    assert alerts.send_telegram_update(entry) is False

    monkeypatch.setenv("TELEGRAM_BOT_TOKEN", "fake-token")
    monkeypatch.setenv("TELEGRAM_CHAT_ID", "12345")
    resp = MagicMock(status=200)
    resp.__enter__.return_value = resp
    resp.__exit__.return_value = False
    with patch("urllib.request.urlopen", return_value=resp) as mock_open:
        assert alerts.send_telegram_update(entry) is True
        mock_open.assert_called_once()


def test_parse_chipsets_markdown_and_load_existing(tmp_path: Path, monkeypatch) -> None:
    md = tmp_path / "chipsets.md"
    md.write_text(
        "| Platform Family | Specific IDs | Models | SoC |\n"
        "| :--- | :--- | :--- | :--- |\n"
        "| **Pentonic 700** | **T653T01**, T653T02 | C845 | A73 |\n"
        "| **CN Series (CN)** | **T800T01** | Q10G | A73 |\n",
        encoding="utf-8",
    )
    monkeypatch.setattr(parser, "CHIPSETS_MD", md)
    parsed = parser.parse_chipsets_markdown()
    assert "T653T01" in parsed
    assert parsed["T653T01"]["alt_platform_id"] == "T653T02"
    assert parsed["T653T01"]["region"] == "EU"
    assert parsed["T800T01"]["region"] == "CN"

    missing_md = tmp_path / "missing.md"
    monkeypatch.setattr(parser, "CHIPSETS_MD", missing_md)
    assert parser.parse_chipsets_markdown() == {}

    json_out = tmp_path / "firmwares.json"
    json_out.write_text(
        json.dumps({"firmwares": [{"platform": "T653T01", "latest_firmware": "V1"}]}),
        encoding="utf-8",
    )
    monkeypatch.setattr(parser, "JSON_OUT", json_out)
    loaded = parser.load_existing_platforms()
    assert "T653T01" in loaded

    hist_out = tmp_path / "history.json"
    hist_out.write_text(
        json.dumps({"history": {"T653T01": [{"version": "V8-T653T01-LF1V100"}]}}),
        encoding="utf-8",
    )
    monkeypatch.setattr(parser, "HISTORY_JSON", hist_out)
    hist = parser.load_firmware_history()
    parser.record_firmware_history_entry(hist, _sample_entry())
    assert hist["T653T01"][0]["version"] == "V8-T653T01-LF1V999"


def test_ci_api_failure_alert(monkeypatch) -> None:
    monkeypatch.delenv("GITHUB_ACTIONS", raising=False)
    alerts.check_and_report_ci_api_failure(5, 5, "err")

    monkeypatch.setenv("GITHUB_ACTIONS", "true")
    monkeypatch.setenv("GITHUB_REPOSITORY", "FaserF/TCL-Discussion-Telegram")
    monkeypatch.setenv("GITHUB_TOKEN", "tok")

    list_resp = MagicMock()
    list_resp.read.return_value = b"[]"
    list_resp.__enter__.return_value = list_resp
    list_resp.__exit__.return_value = False

    create_resp = MagicMock(status=201)
    create_resp.__enter__.return_value = create_resp
    create_resp.__exit__.return_value = False

    with patch("urllib.request.urlopen", side_effect=[list_resp, create_resp]) as m_open:
        alerts.check_and_report_ci_api_failure(4, 6, "HMAC failed")
        assert m_open.call_count == 2


def test_writers_and_fota_query(tmp_path: Path, monkeypatch) -> None:
    from firmware_tracker import fota_client, writers
    from firmware_tracker.models import ChannelRelease

    entry = _sample_entry()
    entry.stable = ChannelRelease(version="V8-T653T01-LF1V999")
    entry.beta = ChannelRelease(version="V8-T653T01-LF1R001", is_test_release=True)

    monkeypatch.setattr(writers, "ASSETS_DIR", tmp_path)
    monkeypatch.setattr(writers, "JSON_OUT", tmp_path / "firmwares.json")
    monkeypatch.setattr(writers, "BETA_TEST_JSON", tmp_path / "beta.json")

    writers.write_json([entry], "2026-12-23T05:00:00Z")
    writers.write_beta_test_json([entry], "2026-12-23T05:00:00Z")
    assert json.loads((tmp_path / "firmwares.json").read_text(encoding="utf-8"))["total_platforms"] == 1
    assert json.loads((tmp_path / "beta.json").read_text(encoding="utf-8"))["total_platforms_with_pre_releases"] == 1

    sig = fota_client.tv_fota_sign("KEY", "DEV", "20261223050000")
    assert len(sig) == 32

    xml_ok = (
        b"<response><errorcode>0</errorcode>"
        b"<version>V8-T653T01-LF1V999</version>"
        b"<file_url>https://cdn.example.com/fw.003254.zip</file_url>"
        b"<file_size>2147483648</file_size>"
        b"<md5>abc</md5><release_date>2026-12-23</release_date>"
        b"<description>Update notes</description></response>"
    )
    resp = MagicMock()
    resp.read.return_value = xml_ok
    resp.__enter__.return_value = resp
    resp.__exit__.return_value = False
    with patch("urllib.request.urlopen", return_value=resp):
        parsed = fota_client._single_fota_query("eu", "T653T01", "V8-T653T01-LF1V001")
    assert parsed is not None
    assert parsed["version"] == "V8-T653T01-LF1V999"
    assert parsed["build_number"] == "003254"
    assert "GB" in parsed["package_size"]


def test_save_history_and_write_markdown(tmp_path: Path, monkeypatch) -> None:
    from firmware_tracker import writers
    from firmware_tracker.models import ChannelRelease

    entry = _sample_entry()
    entry.stable = ChannelRelease(version="V8-T653T01-LF1V999")
    entry.beta = ChannelRelease(version="V8-T653T01-LF1R001", is_test_release=True)
    entry.recovery_pkg_url = "https://cdn.example.com/rec.pkg"
    hist = {
        "T653T01": [
            {"version": "V8-T653T01-LF1V999"},
            {"version": "V8-T653T01-LF1V001"},
            {"version": "V8-T653T01-LF1V500", "release_date": "2026-06-01"},
            {"version": "V8-T653T01-LF1V500", "release_date": "2026-06-01"},
        ],
        "_meta": "ignored",
    }
    monkeypatch.setattr(writers, "HISTORY_JSON", tmp_path / "history.json")
    monkeypatch.setattr(writers, "MD_OUT", tmp_path / "firmwares.md")
    monkeypatch.setattr(writers, "NEWS_OUT", tmp_path / "news.json")
    writers.save_firmware_history(hist, [entry])
    saved = json.loads((tmp_path / "history.json").read_text(encoding="utf-8"))
    assert saved["total_archived_releases"] == 1
    assert saved["history"]["T653T01"][0]["version"] == "V8-T653T01-LF1V500"

    writers.write_markdown([entry], "2026-12-23T05:00:00Z", saved["history"])
    md_text = (tmp_path / "firmwares.md").read_text(encoding="utf-8")
    assert "TCL Smart TV Firmware Hub" in md_text
    assert "T653T01" in md_text
    assert "V8-T653T01-LF1V500" in md_text
