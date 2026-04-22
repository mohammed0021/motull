# Motul Service Manager

Motul Service Manager is a Next.js + Prisma + SQLite application for car oil-service records.

## Local Development

1. Install dependencies:

```bash
npm ci
```

2. Generate Prisma client:

```bash
npm run prisma:generate
```

3. Run dev server:

```bash
npm run dev
```

4. Open `http://localhost:3000`.

## Assignment 1 CI/CD Implementation (Jenkins + GitHub + Docker)

This repository includes CI/CD assignment artifacts:

1. Pipeline definition: `Jenkinsfile`
2. Container build: `Dockerfile`
3. Docker context optimization: `.dockerignore`
4. Assignment report template: `ASSIGNMENT-1-REPORT.md`

### Jenkins Prerequisites

1. Install Jenkins plugins:
   - Pipeline
   - Git
   - GitHub
   - Docker Pipeline
   - Credentials Binding
2. Add Docker Hub credentials in Jenkins:
   - Credentials id: `dockerhub-creds`
   - Type: Username with password/token

### GitHub Webhook

1. In GitHub repository settings, add webhook URL:
   - `http://<jenkins-host>/github-webhook/`
2. Content type: `application/json`
3. Event: Push events

### Jenkins Pipeline Stages

1. Checkout
2. Install (`npm ci`)
3. Test (`npm test`)
4. Lint (`npx eslint src prisma --ext .ts,.tsx`)
5. Build (`npm run prisma:generate` + `npm run build`)
6. Build Docker image
7. Push Docker image to Docker Hub (on `main`/`master`)

### Docker Image Naming

Jenkinsfile uses a parameter named `DOCKER_REPOSITORY` (default: `motul-app`).

Final image tags will be:

1. `<dockerhub-username>/<DOCKER_REPOSITORY>:<BUILD_NUMBER>`
2. `<dockerhub-username>/<DOCKER_REPOSITORY>:latest`

### Assignment Proof Commands

Use this single command locally to generate CI proof for your report:

```bash
npm run ci:proof
```

It runs install, test, lint, Prisma generation, and production build in sequence.

### Report File

Complete and submit:

- `ASSIGNMENT-1-REPORT.md`
