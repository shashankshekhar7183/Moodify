# Face-API.js Models

This folder should contain the face-api.js model files.

## Setup Instructions

1. Download the models from: https://github.com/justadudewhohacks/face-api.js-models

2. Extract and place the following files in this directory:
   - `tiny_face_detector_model-weights_manifest.json`
   - `tiny_face_detector_model-shard1`
   - `face_landmark_68_model-weights_manifest.json`
   - `face_landmark_68_model-shard1`
   - `face_recognition_model-weights_manifest.json`
   - `face_recognition_model-shard1`
   - `face_recognition_model-shard2`
   - `face_expression_model-weights_manifest.json`
   - `face_expression_model-shard1`

3. Or use this command to download them:
   ```bash
   # Navigate to public folder
   cd public
   
   # Create models directory
   mkdir -p models
   
   # Download models (using curl or wget)
   # You can also manually download from the GitHub link above
   ```

Alternatively, you can use a CDN by modifying the EmotionDetection component to load models from:
`https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/`

