## 1. Text pages

- [x] 1.1 `split_pages.py`: `pages/<file>/<n>.txt` + `.txt.metadata.json` instead of one-page PDFs (emulator run on Unidade 1: 22 `.txt` + 22 metadata, 14,6 KB; second run skips it)
- [x] 1.2 ADR 0022, 0012 `superseded by 0022`, `docs/adr/README.md` list + Indexed unit; README "New documents"
- [x] 1.3 Migration (run by the user): delete old `pages/` and the marker, run the script, ingestion job `COMPLETE`
- [x] 1.4 Check: `used_bytes` drops to about the originals' size; a cited link still opens the original at the page (the user: bar about 0,02 GB, links open the right page)
- [x] 1.5 Evals on all questions vs `2026-12-03_125323`; any worse answer in the Outcome
