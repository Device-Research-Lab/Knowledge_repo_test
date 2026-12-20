# Geothermal reading queue

[Browse 1,000 additional general geothermal papers by topic](general-geothermal.md)

## Silica and superhot resources

[Browse 497 candidate papers](geothermal-500.csv) collected on 2026-12-20 from Stanford's geothermal workshop archive (427) and OSTI (70). The remaining PDFs span 4,961 pages. All entries await editorial review. Quartz only builds the reviewed wiki.

## Where to start

The first 79 titles match the silica or superhot resource vocabulary. Start with these questions and use the linked PDF pages to check the authors' conclusions.

- [Menengai silencer deposits, p. 8](https://pangea.stanford.edu/ERE/pdf/IGAstandard/SGW/2025/Auko.pdf#page=8) — Which measurements distinguish the two deposits? Can solid composition establish a rate of deposition?
- [Silicic acid polymerization, p. 7](https://pangea.stanford.edu/ERE/pdf/IGAstandard/SGW/2024/Juhri.pdf#page=7) — How do the authors distinguish polymerization from adsorption? What could confound the relationship with iron?

## Citation hold

OSTI 15013195 remains queued. The preprint requests author permission before citation (PDF p. 2). Check for a published version or permission before using its results.

## Using the CSV

Filter by `core_title_match` for title hits. The remaining 418 are broader leads from text screening, including reservoir studies. Superhot search terms include site names such as Krafla and Newberry and related terms such as magma. A match alone establishes neither temperature nor relevance to precipitation. Quartz may refer to host rock.

`topic` gives the first matching group in this order — silica and quartz, superhot resources, scale and corrosion, geochemistry, reservoir processes. `open_page` targets the first PDF page with the most hits in that group, including cover sheets in the count. `term` gives a search phrase on that page. Use `other_matches` for other groups and their page numbers. Some viewers ignore page fragments. References, OCR errors and passing mentions can affect ranking.

## Evidence status

The screen used archive metadata, extracted text, approximate title matching, identifier checks against the existing collection, PDF hashes and passage overlap between candidates. The CSV preserves archive attribution and available DOIs. Use `record` for metadata and `sha256` to check the exact file. PDFs and extracted text stay outside Git.

Before citing an entry, follow the [editorial instructions](../AGENTS.md). Verify authors, version, related publications, corrections and retractions, then read the entire paper and manually check the cited passages. Alternate versions may remain. Remove a candidate from the queue when its review is complete.
