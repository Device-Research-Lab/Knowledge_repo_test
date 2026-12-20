# Lab literature wiki

[Start reading](wiki/index.md) · [Rate comparison](wiki/concepts/throughput.md) · [Editorial instructions](AGENTS.md)

Awaiting review · [1,000 general geothermal papers](review/general-geothermal.md) · [400 silica and superhot resource candidates](review/README.md)

The pilot compares two published software papers. The shared synthesis identifies a missing benchmark. Source records live separately from the public notes.

## Read with an agent

After publication, visit https://device-research-lab.github.io/Knowledge_repo_test/ and use Search. For public GitHub access give your agent the repository URL below. Alternatively select only this repository in an existing GitHub connector with Contents read-only access. No write credentials or model key are needed. For a private repository, use authorized read access.

> Read wiki/index.md in https://github.com/Device-Research-Lab/Knowledge_repo_test. Follow the relevant concept and paper links. Answer my question using the cited publications, include source links and locators, and explain what the evidence leaves unresolved. Do not change the repository.

Try “Under what conditions can we compare the rates reported in these two papers?” A grounded answer should distinguish embedding from clustering and avoid claiming a measured speed ratio.

The repo also contains a [read-only MCP Worker for Cloudflare Workers Free](mcp/cloudflare/README.md). A deployed Worker lets agents in other projects search the wiki and look up sources after signing in with GitHub.

## Local preview

From the checkout root use Git, Bash, GNU sed, Python 3.10+ and Node 24.22.3 with npm. GitHub and the npm registry must be reachable.

```sh
python3 scripts/check.py
python3 scripts/test_check.py
bash scripts/build.sh
python3 scripts/preview.py
```

Open http://127.0.0.1:3000/Knowledge_repo_test/ on the same machine. Stop with Ctrl+C. Rebuild after edits. Optional browser check in a second terminal with Python Playwright and system Chromium at /usr/bin/chromium available — run `python3 scripts/smoke.py`.

The build follows [Quartz hosting](https://quartz.jzhao.xyz/hosting) using an isolated pinned Quartz checkout and its npm lockfile so local and CI builds use the same configuration. Treat .quartz/ and preview/ as disposable. Only wiki/ supplies notes. Validation restricts files and checks inline relative page targets, reciprocal evidence links and source metadata. It cannot assess confidentiality, anchor fragments, scientific accuracy or external availability. Review the entire published text including search data. Keep private notes, credentials and unpublished results outside the repository.

## Add evidence

Launch a Codex cloud task manually with this prompt.

> Ingest [paper URL] according to AGENTS.md. Compare it with the existing wiki, update affected pages, run validation and prepare a pull request describing what changed and what remains uncertain.

The version lookup is an editorial stop condition. For example, `python3 scripts/check.py 10.21105/joss.00861 'Version of record'` returns unchanged.

## Owner release checklist

1. Require review and the build check on the default branch (currently `work`). Block direct pushes and bypass. Review publication rights and workflow changes before merging.
2. Open [Pages settings](https://github.com/Device-Research-Lab/Knowledge_repo_test/settings/pages) and choose **GitHub Actions** as the build source. Restrict the github-pages environment to the default branch and add required reviewers where available.
3. When ready for public release, create the [Actions repository variable](https://github.com/Device-Research-Lab/Knowledge_repo_test/settings/variables/actions) `PUBLISH_WIKI` with value `true`. After review and merge, use [Literature wiki → Run workflow](https://github.com/Device-Research-Lab/Knowledge_repo_test/actions/workflows/wiki.yml) on the default branch if the merge happened before enablement.
4. Check the deployment URL, nested links, search and math. Subsequent default branch pushes rebuild and deploy while enabled. Set the variable to false to pause future releases. This leaves previously published content online.

Pull requests only validate and build. The workflow follows the repository default branch automatically. Only the deployment job receives Pages and OIDC write access.
