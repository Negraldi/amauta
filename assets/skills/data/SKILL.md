---
name: data
description: "Trigger: analytical work on tabular or database data: ETL and transformation design, joins and enrichment, metric, cohort and KPI definitions, data-quality diagnosis, reviewing an analysis or a SQL, pandas, Polars or R refactor. Contracts first, synthetic checks, real data kept out of the conversation."
license: MIT
metadata:
  author: amauta
  version: "1.0"
---

## Activation Contract

Load this skill when the work defines, transforms, joins, measures or reviews data. File mechanics (encodings, dtypes,
large files) live in `tabular-data`; this skill is about meaning and evidence.

## Hard Rules

- Real data stays out of the conversation: never paste raw rows, identifiers or keys into chat, logs, commits or review
  packets. Report counts, shapes and aggregates. The privacy hook asks before a data file is read; say why the read is
  needed or work on a copy made with `amauta privacy pseudonymize` or `amauta privacy redact`.
- Check a file before sharing anything from it: `amauta privacy scan FILE` lists identifier columns and secrets without
  printing values.
- Contract before code: grain, keys, join cardinality, null and duplicate policy, date roles and population are written
  down before a transform is chosen. Unknown definitions stay unresolved; never invent them.
- Identifiers are text: keep leading zeros and raw values; padding, trimming or case changes need a documented rule.
- No silent first-row deduplication, no unavailable value read as zero, no unmatched row dropped without a count.
- Build checks on synthetic fixtures written for the case, never on copies of real records or private business rules.
- Existing database objects are read-only unless the user authorizes a write; a design does not authorize a connection.
- The project's confirmed definitions win over imported or guessed ones; the selected profile's glossary and sources
  (`amauta profile show`) come next.

## Workflow

Exploration does not require a formal contract, ODD task or an acceptance checklist. Restate the area, population,
layer or version if it matters. State the grain, assumptions and relevant join rules briefly before transforming;
use a suitable sample and report what was checked, the source and the limits. Keep privacy and the hard rules above.
Use existing project notes for durable decisions or reusable findings when writes are authorized.

For an explicitly promoted result or a maintained workflow, use the full path:

1. Frame: question, decision it serves, audience, deliverable, acceptance criteria with stable IDs, definition owners.
   Use [analytical review](references/analytical-review.md).
2. Define: metrics and cohorts per [metrics and cohorts](references/metrics-and-cohorts.md); transformations per
   [transformation](references/transformation.md); row-preserving lookups per [enrichment](references/enrichment.md).
3. Check on synthetic data: boundary dates, ties, duplicates, nulls versus empty versus unmatched, join fan-out,
   small populations. Diagnose missingness, duplicate keys and outliers with aggregates only.
4. Record where every number comes from per [provenance](references/provenance.md). Before a query or script runs
   against a database, and when reviewing one, follow [SQL review](references/sql-review.md).
5. Reconcile and hand over: row and key counts before and after, totals, unresolved questions, limits.
6. Recurring: make it an amauta pipeline with its own scripts per [pipeline recipes](references/pipeline-recipes.md).

## Output Contract

For exploration, return the finding, scope, observed checks and limits. For promotion, also return the contract
(schema, grain, keys, rules), reconciliation, provenance and open questions. Separate sourced facts from assumptions.
A static review supports a static finding only; say which behavior was not executed.
