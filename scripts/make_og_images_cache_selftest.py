#!/usr/bin/env python3
"""Local-only cache equivalence and invalidation checks; no service requests."""
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import sys
from unittest.mock import patch
import make_og_images as og

with TemporaryDirectory(prefix="maya-og-cache-") as directory:
    tmp = Path(directory)
    output = tmp / "legacy.webp"
    cache = tmp / "cache"
    render = og.render
    with patch.object(og, "ROOT", tmp), patch.object(sys, "argv", ["selftest", "--repair-missing", "--local-only"]), patch.object(og, "render", wraps=render) as calls:
        args = (output, "Legacy guide", "Tools Maya", "Guide", cache, [])
        assert not og.repair_card(*args)
        cold = output.read_bytes()
        output.unlink()
        assert og.repair_card(*args) and calls.call_count == 1
        assert output.read_bytes() == cold
        output.unlink()
        assert not og.repair_card(*args[:-1], ["legacy"]) and calls.call_count == 2
        assert output.read_bytes() == cold
        record_file = cache / "legacy.json"
        record = json.loads(record_file.read_text())
        record["image"] = "not-base64"
        record_file.write_text(json.dumps(record))
        output.unlink()
        assert not og.repair_card(*args) and calls.call_count == 3
        assert output.read_bytes() == cold
        output.unlink()
        assert not og.repair_card(output, "Changed guide", "Tools Maya", "Guide", cache, [])
        assert calls.call_count == 4 and output.read_bytes() != cold
        output.unlink()
        assert og.repair_card(output, "Changed guide", "Tools Maya", "Guide", cache, [])
        assert calls.call_count == 4
        blocked = tmp / "blocked"
        blocked.write_text("not a directory")
        output.unlink()
        assert not og.repair_card(output, "Legacy guide", "Tools Maya", "Guide", blocked, [])
        assert calls.call_count == 5 and output.read_bytes() == cold
        output.unlink()
        assert not og.repair_card(output, "Legacy guide", "Tools Maya", "Guide", None, [])
        assert calls.call_count == 6 and output.read_bytes() == cold
print("PASS legacy OG byte-equivalent cold/warm cache, selected refresh, changed input invalidation, corrupt/unavailable cache fallback")
