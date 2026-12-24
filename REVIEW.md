# Review instructions

Failure in this repo means broken classic Witcher 3 Gwent rule fidelity (strength calculation order, hero immunity, AI peeking at hidden hand), broken GitHub Pages subpath hosting (`dist/` root-absolute asset 404s), lost local progress/active-match persistence, broken PWA offline caching, or weakened verification checks. Those are always Important.

- Every claim about behavior must cite a `file:line` reference as evidence.
- If a bug is part of a repeated pattern, call out every instance so all get fixed.
- Skip lockfiles and anything `scripts/check.sh` / CI already verifies.
- Style and naming suggestions are a Nit. Report at most 5 Nits per review.
