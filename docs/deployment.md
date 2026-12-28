# Deployment

The image is built once, tested, and then the same image is deployed.

```text
pull request   -> GitHub Actions builds the image and checks every page
push to main   -> the same, and publishes ghcr.io/antonsatt/personal-portfolio:COMMIT
deploy         -> the tag is written in the infrastructure repository, after a yes
Argo CD        -> replaces the pod without downtime
```

GitHub Actions never reaches the server and cannot change what runs there.

## Deploy a change

After the merge, in this repository, with the infrastructure repository beside it:

```bash
git switch main && git pull && ../sort-my-infra/scripts/deploy-app.sh personal-portfolio
```

It waits for the build, takes a backup, deploys and checks the public pages. New
versions of nginx come as pull requests from Renovate and are deployed the same way.

## Versions

A redesign is a new version: a Git tag and a [release](https://github.com/AntonSatt/personal-portfolio/releases)
on the commit that was deployed. Small changes get no version.

After the deploy of a redesign, in this repository on `main`:

```bash
gh release create v3 --target "$(git rev-parse HEAD)" --title "v3: short name" --notes "What is new"
```

## Go back

- **The last change:** revert the commit that wrote the tag in the infrastructure
  repository.
- **A whole version:** write its commit as the image tag in the infrastructure
  repository. `git rev-parse 'v2^{commit}'` prints it.

Argo CD does the rest. The old images are still in GHCR.

## When something fails

- **The build:** nothing has changed on the site. See the step that failed in GitHub
  Actions, or run `docker build -t website . && .github/smoke-test.sh website`.
- **ImagePullBackOff:** the package must be public in GHCR.
