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

## Go back

Revert the commit that wrote the tag in the infrastructure repository. The old image
is still in GHCR.

## When something fails

- **The build:** nothing has changed on the site. See the step that failed in GitHub
  Actions, or run `docker build -t website . && .github/smoke-test.sh website`.
- **ImagePullBackOff:** the package must be public in GHCR.
