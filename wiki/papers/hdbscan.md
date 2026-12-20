---
title: "hdbscan: Hierarchical density based clustering"
---

Leland McInnes, John Healy, Steve Astels (2017). hdbscan: Hierarchical density based clustering. *Journal of Open Source Software*, 2(11), 205. [DOI 10.21105/joss.00205](https://doi.org/10.21105/joss.00205).

Published · Version of record · [Original full text (PDF)](https://raw.githubusercontent.com/openjournals/joss-papers/master/joss.00205/10.21105.joss.00205.pdf)

## How can we find groups at different densities?

**Method and conditions.** The implementation considers DBSCAN clusterings across neighborhood scales $\epsilon$ and selects groups by stability across those scales. Prediction and soft membership are also available (p. 1, Summary).

**Author interpretation.** The authors argue that this accommodates varying densities and reduces sensitivity to parameter choice relative to DBSCAN (p. 1, Summary).

**Measurements and limits.** Stability here describes selection across scales. The paper gives no timed workload, hardware, repeated trials or numerical throughput for fitting or prediction (pp. 1–2, Summary and References).

**Lab synthesis.** [Which rates would be comparable?](../concepts/throughput.md)
