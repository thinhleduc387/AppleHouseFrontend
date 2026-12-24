pipeline {
    agent { label 'app-server' }

    stages {
        stage('Install') {
            steps {
                echo 'Cài thư viện'
                // sh 'npm ci'
            }
        }

        stage('Build') {
            steps {
                echo 'Build ra thư mục dist/'
                // sh 'npm run build'
                // sh 'ls -lh dist/'
            }
        }

        stage('Deploy') {
            steps {
                echo 'Đưa dist/ vào thư mục Nginx đang phục vụ'
                // sh 'rsync -a --delete dist/ /projects/applehousefe/'
            }
        }

        stage('Verify') {
            steps {
                echo 'Kiểm tra trang đã lên'
                // sh 'curl -fsS -o /dev/null http://localhost/'
            }
        }
    }

    post {
        success {
            echo 'Deploy frontend thành công'
        }
        failure {
            echo 'Pipeline frontend thất bại'
        }
    }
}
