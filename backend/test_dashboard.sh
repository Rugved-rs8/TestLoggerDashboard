#!/usr/bin/env bash
BASE="http://localhost:3000/api"

echo "Listing root..."
curl -s "${BASE}/list?path=/" | jq || curl -s "${BASE}/list?path=/"

echo -e "\nListing test_pipeline_results..."
curl -s "${BASE}/list?path=/test_pipeline_results" | jq || curl -s "${BASE}/list?path=/test_pipeline_results"

echo -e "\nShow a file content..."
curl -s "${BASE}/file?path=/test_pipeline_results/job_12345/integration_test.log"

echo -e "\nDownload a file..."
curl -s -OJ "${BASE}/download?path=/test_pipeline_results/job_12345/integration_test.log"

echo -e "\nDownload a folder (zip)..."
curl -s -OJ "${BASE}/download?path=/test_pipeline_results/job_12345"
