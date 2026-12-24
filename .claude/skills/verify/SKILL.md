---
name: verify
description: Run and verify Gwent Academy from a fresh state like a real user before delivery.
---

# Verify

1. Run `bash scripts/check.sh` and confirm exit code 0.
2. Start a local preview server: `npx vite preview --host 127.0.0.1 --port 4173`.
3. Verify the rendered Home page, Guided Battle flow (Mulligan -> Play Card -> Pass), Lesson sandbox, and an invalid-move / empty-state path (e.g., Decoy on empty board) with zero uncaught console or page errors.
4. Stop the preview server cleanly and report exact observed output.
