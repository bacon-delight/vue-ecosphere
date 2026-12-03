<!--
Title: "fix(<Component>): <what changes>" or "feat(<Component>): <what it adds>".
Opened by an AI agent (for example through the Ecosphere skill)? End the body with a line that
reads exactly "Reported by an AI agent", and the pull request is labelled agent-reported.
No private code, names, URLs or data from the app that hit the problem.
-->

## What is wrong

<!-- For an accessibility fix, cite the WCAG success criterion. Link the issue if there is one. -->

## How to reproduce

## The fix

<!-- What changed: the component in `src/lib/components/`, its test in `tests/`, and its docs page in `src/docs/pages/` (Vue and React samples kept in step). -->

## Tests

<!-- The test that failed before this change and passes now. -->

## Checklist

- [ ] `npm run type-check && npm test && npm run build` passes
- [ ] A line under `## Unreleased` in `CHANGELOG.md` (no version bump)
- [ ] react-ecosphere needs the same fix: no / yes, and that pull request is linked
