name: Literature wiki
on:
  pull_request:
  push:
  workflow_dispatch:
permissions:
  contents: read
jobs:
  build:
    if: github.event_name == 'pull_request' || github.ref == format('refs/heads/{0}', github.event.repository.default_branch)
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          persist-credentials: false
      - uses: actions/setup-node@v4
        with:
          node-version: 24.22.3
      - run: python3 scripts/test_check.py
      - run: bash scripts/build.sh
      - uses: actions/upload-pages-artifact@v3
        if: github.event_name != 'pull_request' && vars.PUBLISH_WIKI == 'true'
        with:
          path: preview/Knowledge_repo_test
  deploy:
    needs: build
    concurrency: github-pages
    if: github.event_name != 'pull_request' && vars.PUBLISH_WIKI == 'true'
    permissions:
      pages: write
      id-token: write
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.publish.outputs.page_url }}
    steps:
      - uses: actions/deploy-pages@v4
        id: publish
## Owner release checklist

1. Require review and the build check on the default branch (currently `work`). Block direct pushes and bypass. Review publication rights and workflow changes before merging.
2. Open [Pages settings](https://github.com/Device-Research-Lab/Knowledge_repo_test/settings/pages) and choose **GitHub Actions** as the build source. Restrict the github-pages environment to the default branch and add required reviewers where available.
3. When ready for public release, create the [Actions repository variable](https://github.com/Device-Research-Lab/Knowledge_repo_test/settings/variables/actions) `PUBLISH_WIKI` with value `true`. After review and merge, use [Literature wiki → Run workflow](https://github.com/Device-Research-Lab/Knowledge_repo_test/actions/workflows/wiki.yml) on the default branch if the merge happened before enablement.
4. Check the deployment URL, nested links, search and math. Subsequent default branch pushes rebuild and deploy while enabled. Set the variable to false to pause future releases. This leaves previously published content online.

Pull requests only validate and build. The workflow follows the repository default branch automatically. Only the deployment job receives Pages and OIDC write access.
