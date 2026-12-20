# Geothermal reading queue

[Browse 1,000 additional general geothermal papers by topic](general-geothermal.md)

## Silica and superhot resources

[Browse 466 candidate papers](geothermal-500.csv) collected on 2026-12-20 from Stanford's geothermal workshop archive (396) and OSTI (70). The remaining PDFs span 4,762 pages. All entries await editorial review. Quartz only builds the reviewed wiki.

[Read the comparison of three studies of metals in silica](../wiki/concepts/metals-in-silica.md). The first 67 titles in the queue match the silica or superhot resource vocabulary.

## Review progress on 2026-12-20

34 studies moved into the wiki. All 1,466 remaining local PDFs matched their queued SHA-256 hashes (15,285 pages across both lists). A text search of the first 4,500 characters of each extraction flagged the following notices. Scans and later pages may contain others. This screen does not establish publication status.

**Citation holds.** These seven preprints request author permission before citation. Locate a published version or confirm permission before using results.

[OSTI 15005086, p. 2](https://www.osti.gov/servlets/purl/15005086#page=2) · [OSTI 15013307, p. 2](https://www.osti.gov/servlets/purl/15013307#page=2) · [OSTI 15013195, p. 2](https://www.osti.gov/servlets/purl/15013195#page=2) · [OSTI 6145696, p. 1](https://www.osti.gov/servlets/purl/6145696#page=1) · [OSTI 15013256, p. 2](https://www.osti.gov/servlets/purl/15013256#page=2) · [OSTI 632507, p. 1](https://www.osti.gov/servlets/purl/632507#page=1) · [OSTI 10123674, p. 1](https://www.osti.gov/servlets/purl/10123674#page=1)

**Accepted manuscripts.** Compare these copies to the published versions before selecting the source to cite.

[OSTI 2298933, p. 1](https://www.osti.gov/servlets/purl/2298933#page=1) · [OSTI 1478321, p. 1](https://www.osti.gov/servlets/purl/1478321#page=1) · [OSTI 1408810, p. 1](https://www.osti.gov/servlets/purl/1408810#page=1)

## Incomplete full text

[IGAstandard 431](https://pangea.stanford.edu/ERE/db/IGAstandard/record_detail.php?id=431) remains queued. The [Stanford PDF](https://pangea.stanford.edu/ERE/pdf/IGAstandard/SGW/1997/Lowenstern.pdf) downloaded again on 2026-12-20 matched the archived hash. Printed p. 38 ends mid-sentence and p. 39 is a map. The file stops there. Retrieve the rest of the 1997 proceedings paper before citing its temperature estimates. The related [USGS report](https://doi.org/10.3133/ofr97291) has a different title and needs a version comparison.

## Using the CSV

Filter by `core_title_match` for title hits. The remaining 399 are broader leads from text screening, including reservoir studies. Superhot search terms include site names such as Krafla and Newberry and related terms such as magma. A match alone establishes neither temperature nor relevance to precipitation. Quartz may refer to host rock.

`topic` gives the first matching group in this order — silica and quartz, superhot resources, scale and corrosion, geochemistry, reservoir processes. `open_page` targets the first PDF page with the most hits in that group, including cover sheets in the count. `term` gives a search phrase on that page. Use `other_matches` for other groups and their page numbers. Some viewers ignore page fragments. References, OCR errors and passing mentions can affect ranking.

## Evidence status

The screen used archive metadata, extracted text, approximate title matching, identifier checks against the existing collection, PDF hashes and passage overlap between candidates. The CSV preserves archive attribution and available DOIs. Use `record` for metadata and `sha256` to check the exact file. PDFs and extracted text stay outside Git.

Before citing an entry, follow the [editorial instructions](../AGENTS.md). Verify authors, version, related publications, corrections and retractions, then read the entire paper and manually check the cited passages. Alternate versions may remain. Remove a candidate from the queue when its review is complete.
