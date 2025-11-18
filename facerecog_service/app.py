#!/usr/bin/env python3
"""
Flask Microservice for Real-Time Face Verification
- Accepts HTTP POST requests: multipart/form-data with voterId + image
- Returns JSON: {success, sim, name, stdout, stderr, code}
- Uses facenet-pytorch embeddings and cosine similarity
- Threshold: 0.59 (configurable via FACE_SIM_THRESHOLD env var)
"""

import os
import cv2
import numpy as np
import torch
from flask import Flask, request, jsonify
from werkzeug.utils import secure_filename
from facenet_pytorch import InceptionResnetV1, MTCNN
from PIL import Image
import io

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max

THRESHOLD = float(os.environ.get('FACE_SIM_THRESHOLD', '0.59'))
# Use relative path - passport_images folder is now inside the project
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PASSPORT_IMAGES_DIR = os.environ.get('PASSPORT_IMAGES_DIR', os.path.join(BASE_DIR, 'passport_images'))

# Setup device and models (load once)
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
print(f'[Flask] Using device: {device}')
print(f'[Flask] Passport images directory: {PASSPORT_IMAGES_DIR}')
resnet = InceptionResnetV1(pretrained='vggface2').eval().to(device)
mtcnn = MTCNN(image_size=160, margin=10, device=device)
print(f'[Flask] Models loaded. Threshold: {THRESHOLD}')


def to_rgb_pil(img_bgr):
    """Convert BGR image to PIL RGB."""
    rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
    return Image.fromarray(rgb)

def get_embedding(img_bgr_or_pil):
    """Compute L2-normalized embedding; return None if no face detected."""
    if img_bgr_or_pil is None:
        return None
    if isinstance(img_bgr_or_pil, np.ndarray):
        img = to_rgb_pil(img_bgr_or_pil)
    else:
        img = img_bgr_or_pil
    
    # Try to detect face - use looser margin for better detection
    try:
        face_tensor = mtcnn(img)
        if face_tensor is None:
            print(f'[Flask] MTCNN: No face detected in image')
            return None
        with torch.no_grad():
            face_tensor = face_tensor.unsqueeze(0).to(device)
            emb = resnet(face_tensor).cpu().numpy().flatten()
        normalized_emb = emb / np.linalg.norm(emb)
        print(f'[Flask] Face embedding computed successfully, norm={np.linalg.norm(emb):.4f}')
        return normalized_emb
    except Exception as e:
        print(f'[Flask] Error in get_embedding: {str(e)}')
        return None

def cosine_similarity(a, b):
    """Compute cosine similarity between two embeddings."""
    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)))

def find_stored_image(voter_id):
    """Find stored image by voter_id in multiple candidate locations."""
    candidates = [
        os.path.join(PASSPORT_IMAGES_DIR, f"{voter_id}.jpg"),
        os.path.join(PASSPORT_IMAGES_DIR, f"{voter_id}.png"),
    ]
    for path in candidates:
        if os.path.exists(path):
            return path
    return None


@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'threshold': THRESHOLD}), 200

@app.route('/verify-face', methods=['POST'])
def verify_face():
    """
    POST /verify-face
    Multipart form data:
      - id_visible: string (voter ID, e.g., "AM.EN.U4ECE23108")
      - image: file (probe image from webcam)
    
    Returns JSON:
      {"success": bool, "sim": float, "name": string, "stdout": string, "stderr": string, "code": int}
    """
    try:
        voter_id = request.form.get('id_visible', '').strip()
        if not voter_id:
            return jsonify({'success': False, 'message': 'id_visible required'}), 400
        
        if 'image' not in request.files:
            return jsonify({'success': False, 'message': 'image required'}), 400
        
        image_file = request.files['image']
        if image_file.filename == '':
            return jsonify({'success': False, 'message': 'no file selected'}), 400
        
        print(f'[Flask] Verifying voter: {voter_id}, image: {image_file.filename}')
        
        # Read image from request
        image_bytes = image_file.read()
        nparr = np.frombuffer(image_bytes, np.uint8)
        probe_img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if probe_img is None:
            err = 'Could not decode image - may be corrupted'
            print(f'[Flask] ERROR: {err}')
            return jsonify({'success': False, 'message': err, 'stdout': '', 'stderr': err, 'code': 1}), 400
        
        print(f'[Flask] Probe image decoded: shape={probe_img.shape}')
        
        # Find stored image
        stored_path = find_stored_image(voter_id)
        if not stored_path:
            stdout_msg = f'Stored image not found for {voter_id}. Checked in: {PASSPORT_IMAGES_DIR}'
            print(f'[Flask] ERROR: {stdout_msg}')
            return jsonify({
                'success': False,
                'message': 'stored image not found',
                'stdout': stdout_msg,
                'stderr': '',
                'code': 1,
                'sim': None
            }), 404
        
        print(f'[Flask] Found stored image: {stored_path}')
        
        # Load stored image
        stored_img = cv2.imread(stored_path)
        if stored_img is None:
            stdout_msg = f'Could not read stored image at {stored_path}'
            print(f'[Flask] ERROR: {stdout_msg}')
            return jsonify({
                'success': False,
                'message': 'could not read stored image',
                'stdout': stdout_msg,
                'stderr': '',
                'code': 1,
                'sim': None
            }), 500
        
        print(f'[Flask] Stored image loaded: shape={stored_img.shape}')
        
        # Get embeddings
        print(f'[Flask] Computing embedding for stored image...')
        stored_emb = get_embedding(stored_img)
        if stored_emb is None:
            stdout_msg = 'No face detected in stored image'
            print(f'[Flask] ERROR: {stdout_msg}')
            return jsonify({
                'success': False,
                'message': 'no face in stored image',
                'stdout': stdout_msg,
                'stderr': '',
                'code': 1,
                'sim': None
            }), 400
        
        print(f'[Flask] Computing embedding for probe image...')
        probe_emb = get_embedding(probe_img)
        if probe_emb is None:
            stdout_msg = 'No face detected in probe image'
            print(f'[Flask] ERROR: {stdout_msg}')
            return jsonify({
                'success': False,
                'message': 'no face in probe image',
                'stdout': stdout_msg,
                'stderr': '',
                'code': 1,
                'sim': None
            }), 400
        
        # Compute similarity
        sim = cosine_similarity(probe_emb, stored_emb)
        matched = sim >= THRESHOLD
        
        print(f'[Flask] SIM={sim:.4f}, THRESHOLD={THRESHOLD}, MATCHED={matched}')
        
        stdout_msg = f'SIM:{sim:.4f}\n{"MATCH" if matched else "NO_MATCH"}'
        
        return jsonify({
            'success': matched,
            'sim': round(sim, 4),
            'name': voter_id,
            'stdout': stdout_msg,
            'stderr': '',
            'code': 0
        }), 200
    
    except Exception as e:
        import traceback
        stderr_msg = traceback.format_exc()
        print(f'[Flask] EXCEPTION: {stderr_msg}')
        return jsonify({
            'success': False,
            'message': 'internal server error',
            'stdout': '',
            'stderr': stderr_msg,
            'code': 500
        }), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
