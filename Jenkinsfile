pipeline {
    agent { label 'app-server' }

    options {
        disableConcurrentBuilds()
        timeout(time: 20, unit: 'MINUTES')
    }

    environment {
        REPO = 'thinhleduc38/applehouse'
        // Tag theo mã commit, ví dụ fe-a1b2c3d
        TAG  = "fe-${sh(script: 'git rev-parse --short=7 HEAD', returnStdout: true).trim()}"
        // Giữ tên project cố định, không phụ thuộc tên thư mục workspace của từng nhánh
        COMPOSE_PROJECT_NAME = 'applehouse-fe'
    }

    stages {
        // Mọi nhánh trừ main: main sẽ dùng lại image đã chạy ở staging
        stage('Build') {
            when { not { branch 'main' } }
            steps {
                sh 'docker build -t $REPO:$TAG .'
            }
        }

        stage('Push') {
            when { branch 'staging' }
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS'
                )]) {
                    sh 'echo "$DOCKER_PASS" | docker login -u "$DOCKER_USER" --password-stdin'
                    sh 'docker push $REPO:$TAG'
                }
            }
        }

        stage('Deploy') {
            when { branch 'staging' }
            steps {
                sh 'docker compose pull'
                sh 'docker compose up -d'
            }
        }

        stage('Verify') {
            when { branch 'staging' }
            steps {
                // Bắt buộc: trang chủ phải lên
                sh 'curl -fsS -o /dev/null --retry 5 --retry-delay 2 --retry-connrefused http://localhost:8088/'

                // Chỉ cảnh báo: backend có thể đang tắt
                catchError(buildResult: 'SUCCESS', stageResult: 'UNSTABLE') {
                    sh 'curl -fsS -o /dev/null http://localhost:8088/api/categories'
                }
            }
        }
    }

    post {
        failure {
            script {
                if (env.BRANCH_NAME == 'staging') {
                    sh 'docker logs --tail 50 applehouse-fe || true'
                }
            }
        }
        cleanup {
            script {
                // Nhánh không deploy thì xoá image build thử để đỡ tốn đĩa
                if (env.BRANCH_NAME != 'staging') {
                    sh 'docker rmi $REPO:$TAG || true'
                }
            }
        }
    }
}
