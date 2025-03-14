#!/bin/bash

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "Error: gcloud CLI is not installed"
    exit 1
fi

# Check if user is authenticated
if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" &> /dev/null; then
    echo "Error: Not authenticated with gcloud. Please run 'gcloud auth login'"
    exit 1
fi

# Set project ID
PROJECT_ID=$(gcloud config get-value project)
if [ -z "$PROJECT_ID" ]; then
    echo "Error: Project ID not set. Please run 'gcloud config set project YOUR_PROJECT_ID'"
    exit 1
fi

# Enable required APIs
echo "Enabling required APIs..."
gcloud services enable billingbudgets.googleapis.com
gcloud services enable pubsub.googleapis.com

# Create Pub/Sub topic for budget alerts
echo "Creating Pub/Sub topic for budget alerts..."
gcloud pubsub topics create budget-alerts || true

# Create budget alerts from JSON config
echo "Setting up budget alerts..."
gcloud billing budgets create \
    --billing-account=$(gcloud billing accounts list --format="value(ACCOUNT_ID)") \
    --budget-filter="projects/$PROJECT_ID" \
    --display-name="Mailaid Budget Alerts" \
    --budget-amount=50USD \
    --threshold-rules=percent=50,basis=forecasted_spend \
    --threshold-rules=percent=90 \
    --threshold-rules=percent=100 \
    --notifications-pubsub-topic=projects/$PROJECT_ID/topics/budget-alerts \
    --notifications-email=admin@mailaid.app

echo "Budget alerts setup complete!" 