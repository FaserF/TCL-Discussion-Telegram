"""
Android OTA metadata key-value parser extracted from extractor.py.
"""

from __future__ import annotations

from datetime import UTC, datetime

from .models import ExtractedBuildDetails


def parse_ota_metadata_text(raw_text: str) -> ExtractedBuildDetails:
    """
    Parses Android OTA metadata property key-value pairs (from META-INF/com/android/metadata).
    """
    props: dict[str, str] = {}
    for line in raw_text.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        if "=" in line:
            k, v = line.split("=", 1)
            props[k.strip()] = v.strip()

    fingerprint = (
        props.get("post-build")
        or props.get("ro.build.fingerprint")
        or props.get("ro.bootimage.build.fingerprint")
        or "—"
    )

    android_ver = "—"
    if fingerprint != "—" and "/" in fingerprint and ":" in fingerprint:
        slash_idx = fingerprint.find("/")
        colon_idx = fingerprint.find(":", slash_idx)
        if colon_idx != -1:
            sub = fingerprint[colon_idx + 1 :]
            next_slash = sub.find("/")
            if next_slash != -1:
                candidate = sub[:next_slash].strip()
                if candidate and (candidate.isdigit() or (len(candidate) <= 3 and candidate[0].isdigit())):
                    android_ver = candidate

    if android_ver == "—":
        for k in (
            "ro.build.version.release",
            "ro.product.build.version.release",
            "android_version",
        ):
            if props.get(k):
                android_ver = props[k]
                break

    dev = props.get("device") or props.get("ro.product.device") or props.get("pre-device") or "—"
    is_cn_build = "_cn" in fingerprint.lower() or "_cn" in dev.lower()

    os_flavor = "Google TV (GTV)"
    gms = "Android_12_GTV"
    if android_ver != "—":
        if is_cn_build:
            gms = f"Android_{android_ver}_CN"
            os_flavor = "Android TV (CN)"
        elif android_ver == "14":
            gms = "Android_14_GTV_U"
            os_flavor = "Google TV (GTV - Android 14 U)"
        elif android_ver == "12":
            gms = "Android_12_GTV"
            os_flavor = "Google TV (GTV)"
        elif android_ver == "11":
            gms = "Android_11_ATV"
            os_flavor = "Android TV (ATV)"
        elif android_ver == "9":
            gms = "Android_9_ATV"
            os_flavor = "Android TV (ATV - Pie)"

    sec_patch = props.get("post-security-patch-level") or props.get("ro.build.version.security_patch") or "—"

    ts_val: int | None = None
    ts_formatted = "—"
    raw_ts = props.get("post-timestamp") or props.get("ro.build.date.utc") or props.get("timestamp")
    if raw_ts and raw_ts.isdigit():
        try:
            ts_val = int(raw_ts)
            dt = datetime.fromtimestamp(ts_val, tz=UTC)
            ts_formatted = dt.strftime("%b %d, %Y")
            if sec_patch == "—":
                sec_patch = dt.strftime("%Y-%m-05")
        except (ValueError, OSError):
            pass

    sdk_val: int | None = None
    raw_sdk = props.get("post-sdk-level") or props.get("ro.build.version.sdk")
    if raw_sdk and raw_sdk.isdigit():
        sdk_val = int(raw_sdk)
    elif android_ver == "14":
        sdk_val = 34
    elif android_ver == "12":
        sdk_val = 31
    elif android_ver == "11":
        sdk_val = 30
    elif android_ver == "9":
        sdk_val = 28

    incr = props.get("post-build-incremental") or props.get("ro.build.version.incremental") or "—"

    return ExtractedBuildDetails(
        android_version=android_ver,
        os_flavor=os_flavor,
        gms_version=gms,
        security_patch=sec_patch,
        build_date_utc=ts_val,
        build_date_str=ts_formatted,
        fingerprint=fingerprint,
        sdk_level=sdk_val,
        incremental_build=incr,
        device_codename=dev,
    )
