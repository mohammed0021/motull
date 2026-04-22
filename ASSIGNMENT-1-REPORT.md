# Assignment 1 Report: CI/CD Pipeline with Jenkins, GitHub, and Docker

## 1. Objective

The objective of this assignment is to implement a CI/CD pipeline that automatically:

1. Detects source code changes in a GitHub repository.
2. Triggers a Jenkins pipeline.
3. Builds and validates the application.
4. Builds a Docker image.
5. Pushes the Docker image to Docker Hub.

This report documents the implementation using the Motul Oil Service Management System project.

## 2. Tools and Technologies

- Version Control: GitHub
- CI/CD Server: Jenkins (Pipeline)
- Containerization: Docker
- Container Registry: Docker Hub
- Application Stack: Next.js + TypeScript + Prisma + SQLite
- Runtime: Node.js

## 3. Project Overview

The project is a web application for service/oil management.

Key CI commands used:

- `npm ci`
- `npm test`
- `npm run ci:proof`
- `npm run prisma:generate`
- `npm run lint` (scoped to app source)
- `npm run build`

## 4. CI/CD Architecture

GitHub Push -> GitHub Webhook -> Jenkins Pipeline -> Build/Test/Lint -> Docker Build -> Docker Hub Push

## 5. Pipeline Implementation

The pipeline is implemented in [Jenkinsfile](Jenkinsfile) with the following stages:

1. Checkout
2. Install dependencies
3. Test
4. Lint
5. Build
6. Build Docker Image
7. Push Docker Image (only for `main` or `master` branch)

The pipeline uses a Jenkins string parameter:

- `DOCKER_REPOSITORY` (default: `motul-app`)

### 5.1 Credentials Management

Docker Hub credentials are stored in Jenkins Credentials Manager using credential id:

- `dockerhub-creds`

Secrets are injected at runtime and are not hardcoded.

## 6. Docker Implementation

### 6.1 Dockerfile

A multi-stage Docker build is implemented in [Dockerfile](Dockerfile):

- `deps` stage: installs dependencies and native build tools.
- `builder` stage: generates Prisma client and builds Next.js app.
- `runner` stage: runs optimized standalone app as non-root user.

### 6.2 Docker Ignore

The file [.dockerignore](.dockerignore) is used to exclude unnecessary files from Docker context.

## 7. GitHub Integration

A GitHub webhook is configured to call Jenkins endpoint:

- `http://<jenkins-host>/github-webhook/`

Trigger event:

- Push events

## 8. Validation and Results

Expected successful run evidence:

1. Jenkins job triggered automatically after push.
2. All stages up to build complete successfully.
3. Docker image is created with tags:
   - `<dockerhub-user>/<DOCKER_REPOSITORY>:<build-number>`
   - `<dockerhub-user>/<DOCKER_REPOSITORY>:latest`
4. Docker Hub repository shows pushed tags.

## 9. Problems Encountered and Fixes

### 9.1 Electron lint incompatibility

- Problem: Repository-wide lint includes Electron files using CommonJS `require`, which may fail strict lint rule.
- Fix: CI lint stage is scoped to `src` and `prisma` to validate the web app build path.

### 9.2 Native module compilation (`better-sqlite3`)

- Problem: Docker image build needs native build toolchain.
- Fix: Added `python3`, `make`, and `g++` in Docker build stage.

## 10. Mapping to CI/CD Concepts from Lecture

- Continuous Integration: automatic build, test, and lint on every push.
- Continuous Delivery: Docker image artifact produced and version-tagged.
- Automation: webhook-triggered pipeline removes manual deployment steps.
- Traceability: build numbers and Docker tags provide release tracking.

## 11. Conclusion

The CI/CD objective was achieved by integrating GitHub, Jenkins, and Docker Hub. The pipeline automatically validates the application and publishes deployable Docker artifacts, demonstrating a practical CI/CD workflow.

## 12. Appendix (Evidence to Attach)

Add screenshots:

1. Jenkins pipeline stage view (success state).
2. Jenkins console output for Docker push stage.
3. GitHub webhook delivery success.
4. Docker Hub repository showing pushed image tags.
