# Lab literature wiki

[Start reading](wiki/index.md) · [Rate comparison](wiki/concepts/throughput.md) · [Editorial instructions](AGENTS.md)

The pilot compares two published software papers. The shared synthesis identifies a missing benchmark. Source records live separately from the public notes.

## Read with an agent

After publication, visit https://device-research-lab.github.io/Knowledge_repo_test/ and use Search. For public GitHub access give your agent the repository URL below. Alternatively select only this repository in an existing GitHub connector with Contents read-only access. No write credentials or model key are needed. For a private repository, use authorized read access.

> Read wiki/index.md in https://github.com/Device-Research-Lab/Knowledge_repo_test. Follow the relevant concept and paper links. Answer my question using the cited publications, include source links and locators, and explain what the evidence leaves unresolved. Do not change the repository.

Try “Under what conditions can we compare the rates reported in these two papers?” A grounded answer should distinguish embedding from clustering and avoid claiming a measured speed ratio.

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

1. Establish main as the default branch and submit the reviewed project through a pull request. For an empty remote, create the initial baseline first. Require review and the build check on main, prohibit direct pushes and bypass, and review workflow changes carefully.
2. Confirm publication rights and visibility. Enable GitHub Actions and select GitHub Actions as the Pages source in Settings → Pages. Restrict the github-pages environment to main and add required reviewers where available.
3. Set the Actions repository variable PUBLISH_WIKI to true only when ready. The next approved merge to main builds and deploys. Pull requests run read-only validation and a preview build. Only the deploy job receives Pages and OIDC write access. Branch protection enforces the merge requirement.
4. Check the deployment URL, nested links, search and math on the live site. A rename or default branch change requires updating the workflow, build paths, smoke test and URLs.
