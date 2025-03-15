#!/bin/bash

# Set the base directory (use first argument or default to ./extension-project)
BASE_DIR=${1:-"./frontend"}

# Function to create directory
create_directory() {
  if [ ! -d "$1" ]; then
    mkdir -p "$1"
    echo "Created directory: $1"
  fi
}

# Function to create an empty file
create_empty_file() {
  dir=$(dirname "$1")
  create_directory "$dir"
  if [ ! -f "$1" ]; then
    touch "$1"
    echo "Created empty file: $1"
  else
    echo "File already exists: $1"
  fi
}

# Create the base directory
create_directory "$BASE_DIR"

# Create root files
create_empty_file "$BASE_DIR/manifest.json"
create_empty_file "$BASE_DIR/background.js"
create_empty_file "$BASE_DIR/popup.html"
create_empty_file "$BASE_DIR/popup.js"

# Create public directory and files
create_empty_file "$BASE_DIR/public/index.html"
create_empty_file "$BASE_DIR/public/favicon.ico"
create_empty_file "$BASE_DIR/public/manifest.json"

# Create src directory and files
create_empty_file "$BASE_DIR/src/index.js"
create_empty_file "$BASE_DIR/src/App.js"

# Create components directories and files
create_empty_file "$BASE_DIR/src/components/Auth/Login.js"
create_empty_file "$BASE_DIR/src/components/Auth/AuthContext.js"

create_empty_file "$BASE_DIR/src/components/Home/Home.js"
create_empty_file "$BASE_DIR/src/components/Home/RecentSearches.js"
create_empty_file "$BASE_DIR/src/components/Home/SmartSuggestions.js"
create_empty_file "$BASE_DIR/src/components/Home/KnowledgeSnapshot.js"

create_empty_file "$BASE_DIR/src/components/Search/SearchBar.js"
create_empty_file "$BASE_DIR/src/components/Search/SearchResults.js"
create_empty_file "$BASE_DIR/src/components/Search/SmartSummary.js"

create_empty_file "$BASE_DIR/src/components/Relationship/RelationshipView.js"

create_empty_file "$BASE_DIR/src/components/Knowledge/KnowledgeBase.js"

create_empty_file "$BASE_DIR/src/components/Common/Navigation.js"
create_empty_file "$BASE_DIR/src/components/Common/TabBar.js"

# Create styles files
create_empty_file "$BASE_DIR/src/styles/App.css"
create_empty_file "$BASE_DIR/src/styles/Home.css"
create_empty_file "$BASE_DIR/src/styles/Search.css"
create_empty_file "$BASE_DIR/src/styles/Relationship.css"
create_empty_file "$BASE_DIR/src/styles/Knowledge.css"

# Create services files
create_empty_file "$BASE_DIR/src/services/api.js"
create_empty_file "$BASE_DIR/src/services/auth.js"

# Create utils files
create_empty_file "$BASE_DIR/src/utils/constants.js"
create_empty_file "$BASE_DIR/src/utils/helpers.js"

# Create package.json
create_empty_file "$BASE_DIR/package.json"

echo "Folder structure created successfully!"