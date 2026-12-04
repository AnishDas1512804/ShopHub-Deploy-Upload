
pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo 'ShopHub source code downloaded successfully.'
            }
        }

        stage('Verify Project') {
            steps {
                sh '''
                    echo "Checking ShopHub folders..."
                    test -d backend
                    test -d frontend
                    echo "Backend and frontend folders found."
                '''
            }
        }

        stage('Verify Docker') {
            steps {
                sh 'docker --version'
                echo 'Docker is available in Jenkins.'
            }
        }
    }

    post {
        success {
            echo 'ShopHub pipeline completed successfully!'
        }

        failure {
            echo 'ShopHub pipeline failed. Check the console output.'
        }
    }
}
