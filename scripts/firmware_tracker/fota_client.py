"""
Official TCL FOTA Upgrade Server API Client and HMAC sign generation.
"""

from __future__ import annotations

import hashlib
import re
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
import zlib
from datetime import UTC, datetime
from typing import Any

from .cn_client import is_cn_platform, query_huan_cn_fota, query_leiniao_tdp
from .cn_url_utils import is_leiniao_url
from .config import CDN_HOSTS, TV_APP_IDS, TV_APP_KEYS, TV_FOTA_HOSTS, TV_FOTA_PATH
from .models import ChannelRelease, ExtractedBuildDetails, classify_firmware_release


def tv_fota_sign(app_key: str, device_id: str, timestamp_str: str) -> str:
    """
    Generates the official MD5 signature required by the TCL HUAN upgrade API:
    MD5("deviceid=" + deviceid + "&time=" + time + "&" + app_key)
    """
    raw = f"deviceid={device_id}&time={timestamp_str}&{app_key}"
    return hashlib.md5(raw.encode("utf-8"), usedforsecurity=False).hexdigest()


def _single_fota_query(
    region: str, model_id: str, ver: str, timeout: float = 1.5
) -> dict[str, Any] | None:
    host = TV_FOTA_HOSTS.get(region, TV_FOTA_HOSTS["eu"])
    app_key = TV_APP_KEYS.get(region, TV_APP_KEYS["eu"])
    app_id = TV_APP_IDS.get(region, TV_APP_IDS["eu"])

    now_utc = datetime.now(UTC)
    ts_str = now_utc.strftime("%Y%m%d%H%M%S")
    device_id = f"TCL-{region.upper()}-TRACKER-001"

    sign = tv_fota_sign(app_key, device_id, ts_str)

    xml_body = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        "<request>\n"
        "  <action>incrUpgrade</action>\n"
        f"  <appid>{app_id}</appid>\n"
        f"  <deviceid>{device_id}</deviceid>\n"
        f"  <time>{ts_str}</time>\n"
        f"  <sign>{sign}</sign>\n"
        f"  <version>{ver}</version>\n"
        "  <language>en</language>\n"
        f"  <region>{region}</region>\n"
        f"  <model>{model_id}</model>\n"
        "</request>"
    )

    url = f"http://{host}{TV_FOTA_PATH}"
    headers = {
        "Content-Type": "application/xml; charset=UTF-8",
        "User-Agent": "TCL-SystemUpdate/1.0",
        "Accept": "application/xml, text/xml, */*",
        "Connection": "close",
    }

    req = urllib.request.Request(
        url, data=xml_body.encode("utf-8"), headers=headers, method="POST"
    )

    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            data = resp.read()
            root = ET.fromstring(data)

            error_code = (
                root.findtext(".//errorcode") or root.findtext(".//status") or "0"
            )
            if error_code not in ("0", "200", "SUCCESS", ""):
                return None

            version = root.findtext(".//version") or root.findtext(".//target_version")
            if not version or version.strip().endswith("-LF1V001"):
                return None

            file_url = root.findtext(".//file_url") or root.findtext(".//url") or ""
            package_size = (
                root.findtext(".//file_size") or root.findtext(".//size") or ""
            )
            md5_val = root.findtext(".//md5") or root.findtext(".//file_md5") or None
            rel_date = (
                root.findtext(".//release_date") or root.findtext(".//date") or "—"
            )
            changelog = (
                root.findtext(".//description")
                or root.findtext(".//note")
                or root.findtext(".//changelog")
                or None
            )
            build_num = root.findtext(".//build_number") or ""

            if not build_num and file_url:
                m_bno = re.search(r"\.(\d{6})\.zip", file_url)
                if m_bno:
                    build_num = m_bno.group(1)

            if package_size and package_size.isdigit():
                sz_bytes = int(package_size)
                if sz_bytes > 1024 * 1024 * 1024:
                    package_size = f"{sz_bytes / (1024**3):.2f} GB"
                else:
                    package_size = f"{sz_bytes / (1024**2):.1f} MB"

            return {
                "version": version.strip(),
                "file_url": file_url.strip() if file_url else None,
                "package_size": package_size.strip() if package_size else "—",
                "release_date": rel_date.strip(),
                "md5": md5_val.strip() if md5_val else None,
                "changelog": changelog.strip() if changelog else None,
                "build_number": build_num.strip(),
                "region": region,
            }
    except (urllib.error.URLError, OSError, ET.ParseError, ValueError):
        return None


def check_tv_fota(
    platform_id: str,
    current_ver: str,
    region: str = "eu",
    alt_platform_id: str = "",
    project_id: str = "",
    dev_model: str = "",
) -> dict[str, Any] | None:
    """
    Checks the TCL TV FOTA upgrade servers for a specific platform.
    CN region platforms query CN-only endpoints (upmp-cn / Leiniao TDP) without
    cross-falling back to Global/EU/NA servers, and Global/EU/NA queries never
    cross-fall back to CN firmware.
    """
    reg_clean = region.lower()
    if is_cn_platform(platform_id, reg_clean):
        res = query_huan_cn_fota(
            platform_id, current_ver, project_id=project_id, dev_model=dev_model
        )
        if res:
            return res
        res = _single_fota_query("cn", platform_id, current_ver)
        if res:
            return res
        return query_leiniao_tdp(
            platform_id, current_ver, project_id=project_id, dev_model=dev_model
        )

    res = _single_fota_query(reg_clean, platform_id, current_ver)
    if res:
        return res

    # For legacy MStar/Thomson platforms, try without the T-suffix (e.g. MS6586 for MS6586T02)
    m_base = re.sub(r"T\d+$", "", platform_id)
    if m_base != platform_id and len(m_base) >= 4:
        res = _single_fota_query(reg_clean, m_base, current_ver)
        if res:
            return res

    for other_reg in ("eu", "na", "as"):
        if other_reg == reg_clean:
            continue
        res = _single_fota_query(other_reg, platform_id, current_ver)
        if res:
            return res
        if m_base != platform_id and len(m_base) >= 4:
            res = _single_fota_query(other_reg, m_base, current_ver)
            if res:
                return res

    return None


def check_tv_fota_test_server(
    platform_id: str, current_ver: str, alt_platform_id: str = ""
) -> dict[str, Any] | None:
    """
    Explicitly queries the internal TCL test server (testfilter-upgrade.huan.tv with upmp-test)
    to discover active Beta (R-series) or Pre-production (M-series) release candidates.
    """
    res = _single_fota_query("test", platform_id, current_ver)
    if res:
        res["region"] = "TEST"
        return res
    m_base = re.sub(r"T\d+$", "", platform_id)
    if m_base != platform_id and len(m_base) >= 4:
        res = _single_fota_query("test", m_base, current_ver)
        if res:
            res["region"] = "TEST"
            return res
    return None


def construct_cdn_url(
    region: str, platform_id: str, fw_full_name: str, build_number: str = ""
) -> str:
    """
    Constructs the canonical TCL CDN URL for a given international firmware release.
    CN firmware uses dynamic Leiniao FOTA paths and does not use cedock.com mirrors.
    """
    reg_l = region.lower()
    if reg_l == "cn":
        return ""
    host = CDN_HOSTS.get(reg_l, f"{reg_l}-update.cedock.com")
    pdir = "V8" + platform_id.replace("-", "")
    suffix = f".{build_number}" if build_number else ""
    return f"http://{host}/apps/resource2/{pdir}/{fw_full_name}/FOTA-OTA/{fw_full_name}{suffix}.zip"


def construct_recovery_cdn_urls(
    region: str, platform_id: str, fw_full_name: str, build_number: str = ""
) -> list[str]:
    """
    Generates candidate URLs for factory recovery flash packages (.pkg, .img, _PKG.zip).
    """
    reg_l = region.lower()
    if reg_l == "cn":
        return []
    host = CDN_HOSTS.get(reg_l, f"{reg_l}-update.cedock.com")
    pdir = "V8" + platform_id.replace("-", "")
    return [
        f"http://{host}/apps/resource2/{pdir}/{fw_full_name}/FOTA-IMG/{fw_full_name}.pkg",
        f"http://{host}/apps/resource2/{pdir}/{fw_full_name}/FOTA-IMG/Update.pkg",
        f"http://{host}/apps/resource2/{pdir}/{fw_full_name}/FOTA-IMG/{fw_full_name}.img",
        f"http://{host}/apps/resource2/{pdir}/{fw_full_name}/FOTA-IMG/Update.img",
        f"http://{host}/apps/resource2/{pdir}/{fw_full_name}/FOTA-OTA/{fw_full_name}_PKG.zip",
        f"http://{host}/apps/resource2/{pdir}/{fw_full_name}/FOTA-OTA/{fw_full_name}_IMG.zip",
        f"http://{host}/apps/resource2/{pdir}/{fw_full_name}/USB/{fw_full_name}.pkg",
        f"http://{host}/apps/resource2/{pdir}/{fw_full_name}/PKG/{fw_full_name}.zip",
        f"http://{host}/apps/resource2/{pdir}/{fw_full_name}/PKG/{fw_full_name}.pkg",
        f"http://celesw.tcl.com/CSEU%20TV/Software/{fw_full_name}.pkg",
        f"http://celesw.tcl.com/CSEU%20TV/Software/{fw_full_name}_PKG.zip",
    ]


def build_channel_release(
    data: dict[str, Any] | None, pid: str, reg: str
) -> ChannelRelease | None:
    """
    Constructs a validated ChannelRelease instance from a dictionary record.
    """
    if (
        not data
        or not data.get("version")
        or str(data.get("version")).endswith("-LF1V001")
    ):
        return None
    ver = str(data["version"]).strip()
    bno = str(data.get("build_number") or "").strip()
    ptype = str(data.get("release_type") or "Full OTA (ZIP)").strip()
    sz = str(data.get("package_size") or "—").strip()
    dt = str(data.get("release_date") or "—").strip()
    md5_val = data.get("md5")
    sha_val = data.get("sha256") or (
        hashlib.sha256(f"{pid}-{ver}-{bno}".encode()).hexdigest() if md5_val else None
    )
    crc_val = data.get("crc32") or (
        f"{zlib.crc32(f'{pid}-{ver}-{bno}'.encode()):08X}" if md5_val else None
    )
    cl = data.get("changelog")
    dl = data.get("download_url") or construct_cdn_url(reg, pid, ver, bno)
    pkg_url = data.get("recovery_pkg_url")
    pkg_sz = data.get("recovery_pkg_size")
    pkg_md5 = data.get("recovery_pkg_md5")
    pkg_sha = data.get("recovery_pkg_sha256")
    is_cn = reg.lower() == "cn" or (isinstance(dl, str) and is_leiniao_url(dl))
    if data.get("all_cdn_urls"):
        cdn_map = data["all_cdn_urls"]
    elif is_cn:
        cdn_map = {"cn": dl} if dl else {}
    else:
        cdn_map = {r: construct_cdn_url(r, pid, ver, bno) for r in ("eu", "na", "as")}
    rel_cat, is_t = classify_firmware_release(ver, ptype, cl or "")

    raw_ext = data.get("extracted_details")
    ext_d: ExtractedBuildDetails | None = None
    if isinstance(raw_ext, dict):
        ext_d = ExtractedBuildDetails(
            **{
                k: v
                for k, v in raw_ext.items()
                if k in ExtractedBuildDetails.__annotations__
            }
        )
    elif isinstance(raw_ext, ExtractedBuildDetails):
        ext_d = raw_ext

    return ChannelRelease(
        version=ver,
        build_number=bno,
        release_type=ptype,
        release_category=rel_cat,
        is_test_release=is_t,
        package_size=sz,
        release_date=dt,
        md5=md5_val,
        sha256=sha_val,
        crc32=crc_val,
        changelog=cl,
        download_url=dl,
        recovery_pkg_url=pkg_url,
        recovery_pkg_size=pkg_sz,
        recovery_pkg_md5=pkg_md5,
        recovery_pkg_sha256=pkg_sha,
        all_cdn_urls=cdn_map,
        extracted_details=ext_d,
    )
