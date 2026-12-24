pipeline {
    agent { label 'app-server' }

    environment {
        REPO = 'thinhleduc38/applehouse'
        TAG  = "fe-${BUILD_NUMBER}"
    }

    stages {
        stage('Build') {
            steps {
                sh 'docker build -t $REPO:$TAG .'
            }
        }

        stage('Push') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS',
                )]) {
                    sh 'echo $DOCKER_PASS | docker login -u $DOCKER_USER --password-stdin'
                    sh 'docker push $REPO:$TAG'
                }
            }
        }

        stage('Deploy') {
            steps {
                sh 'docker compose pull'
                sh 'docker compose up -d'
            }
        }

        stage('Verify') {
            steps {
                sh 'curl -fsS -o /dev/null --retry 5 --retry-delay 2 --retry-connrefused http://localhost:8088/'
                sh 'curl -fsS -o /dev/null http://localhost:8088/api/categories'
            }
        }
    }

    post {
        failure {
            sh 'docker logs --tail 50 applehouse-fe || true'
        }
    }
}
