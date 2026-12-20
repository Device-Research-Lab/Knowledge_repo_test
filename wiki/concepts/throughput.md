---
title: Can we compare processing rates?
---

**Lab synthesis · unresolved.** Neither paper reports a numerical rate. [UMAP](../papers/umap.md) (p. 1, Summary) compares embedding speed qualitatively with t-SNE. [HDBSCAN](../papers/hdbscan.md) (p. 1, Summary) discusses robustness relative to DBSCAN. These claims address different outcomes and give no basis for ranking the tools by speed.

## What counts as one completed observation?

An observation can receive coordinates in an existing map ([UMAP](../papers/umap.md), p. 1, Summary) or a cluster prediction ([HDBSCAN](../papers/hdbscan.md), p. 1, Summary). Timing the first and second operations separately could identify a bottleneck in a proposed pipeline. It would not establish that one can replace the other.

## Proposed benchmark

For a fixed batch of $N$ observations processed in $t$ seconds, define throughput as

$$
R = \frac{N}{t}\quad [\mathrm{observations}\,\mathrm{s}^{-1}].
$$

Compare alternative pipelines only for the same final task and quality threshold. Match input dimensions, preprocessing, batch size, hardware and threads. Record software versions and parameters. Separate initial fitting from steady-state prediction, define whether timing includes data transfer, and report variation over repeated runs.

**Open question.** Would embedding before clustering reduce total time at comparable cluster quality? Neither [UMAP](../papers/umap.md) nor [HDBSCAN](../papers/hdbscan.md) tests this joint workload (both p. 1, Summary).

[Return to the wiki](../index.md)
