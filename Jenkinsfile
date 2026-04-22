pipeline {
  agent any

  parameters {
    string(name: 'GIT_REPOSITORY_URL', defaultValue: 'https://github.com/YOUR_USERNAME/YOUR_REPO.git', description: 'GitHub repository URL')
    string(name: 'GIT_BRANCH', defaultValue: 'main', description: 'Branch to build')
    string(name: 'GIT_CREDENTIALS_ID', defaultValue: '', description: 'Optional Jenkins credentials id for private GitHub repos')
    string(name: 'DOCKER_REPOSITORY', defaultValue: 'motul-app', description: 'Docker Hub repository name without username (example: motul-app)')
  }

  options {
    timestamps()
    disableConcurrentBuilds()
  }

  environment {
    DOCKER_CREDENTIALS = 'dockerhub-creds'
    DOCKER_IMAGE = ''
  }

  stages {
    stage('Validate Branch') {
      steps {
        sh '''
          set -e
          echo "Checking branch ${GIT_BRANCH} in ${GIT_REPOSITORY_URL}"
          if ! git ls-remote --heads "${GIT_REPOSITORY_URL}" "${GIT_BRANCH}" | grep -q "${GIT_BRANCH}"; then
            echo "ERROR: Branch '${GIT_BRANCH}' was not found in ${GIT_REPOSITORY_URL}."
            echo "Available branches are:"
            git ls-remote --heads "${GIT_REPOSITORY_URL}" | sed 's?.*refs/heads/??'
            exit 1
          fi
        '''
      }
    }

    stage('Checkout') {
      steps {
        deleteDir()
        script {
          def gitArgs = [branch: "*/${params.GIT_BRANCH}", url: params.GIT_REPOSITORY_URL]
          if (params.GIT_CREDENTIALS_ID?.trim()) {
            gitArgs.credentialsId = params.GIT_CREDENTIALS_ID.trim()
          }
          git gitArgs
        }
      }
    }

    stage('Install') {
      steps {
        sh 'npm ci'
      }
    }

    stage('Test') {
      steps {
        sh 'npm test'
      }
    }

    stage('Lint') {
      steps {
        sh 'npx eslint src prisma --ext .ts,.tsx'
      }
    }

    stage('Build') {
      steps {
        sh 'npm run prisma:generate'
        sh 'npm run build'
      }
    }

    stage('Build Docker Image') {
      steps {
        withCredentials([usernamePassword(credentialsId: env.DOCKER_CREDENTIALS, usernameVariable: 'DOCKERHUB_USER', passwordVariable: 'DOCKERHUB_TOKEN')]) {
          script {
            env.DOCKER_IMAGE = "${DOCKERHUB_USER}/${params.DOCKER_REPOSITORY}"
          }
          sh 'docker build -t ${DOCKER_IMAGE}:${BUILD_NUMBER} -t ${DOCKER_IMAGE}:latest .'
        }
      }
    }

    stage('Push Docker Image') {
      when {
        anyOf {
          branch 'main'
          branch 'master'
        }
      }
      steps {
        withCredentials([usernamePassword(credentialsId: env.DOCKER_CREDENTIALS, usernameVariable: 'DOCKERHUB_USER', passwordVariable: 'DOCKERHUB_TOKEN')]) {
          sh 'echo "$DOCKERHUB_TOKEN" | docker login -u "$DOCKERHUB_USER" --password-stdin'
          sh 'docker push ${DOCKER_IMAGE}:${BUILD_NUMBER}'
          sh 'docker push ${DOCKER_IMAGE}:latest'
          sh 'docker logout'
        }
      }
    }
  }

  post {
    success {
      echo 'CI/CD pipeline completed successfully.'
    }
    failure {
      echo 'Pipeline failed. Check stage logs for details.'
    }
    always {
      archiveArtifacts artifacts: 'next.config.ts,package.json,prisma/schema.prisma', onlyIfSuccessful: false
    }
  }
}
