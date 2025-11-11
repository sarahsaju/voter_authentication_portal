#!/usr/bin/env python3
"""
Real-time face verification:
- Prompts for roll number
- Fetches the registered voter's record from MongoDB (by id_visible)
- Turns on the default camera; press 's' to capture a frame
- The captured face is compared to the stored face for that ID using facenet embeddings
- Prints SIM and MATCH/NO_MATCH based on threshold 0.59 and overlays result on the camera window

Notes:
- Requires pymongo, facenet-pytorch, torch, opencv-python, pillow
- If you want to run without Mongo for testing, alter the code to point directly to a stored image path
"""

import os
import sys
import time
import cv2
import numpy as np
import torch
from pymongo import MongoClient
from facenet_pytorch import InceptionResnetV1, MTCNN

THRESHOLD = 0.59  # fixed threshold as requested

# MongoDB URI: prefer env var, fallback to the previously used URI
MONGO_URI = os.environ.get('MONGO_URI') or "mongodb+srv://sarahsaju05:Sarah2005@cluster0.6ythqkk.mongodb.net/?appName=Cluster0"
DB_NAME = os.environ.get('DB_NAME', 'voter_verification')

# Setup device and models
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
resnet = InceptionResnetV1(pretrained='vggface2').eval().to(device)
mtcnn = MTCNN(image_size=160, margin=10, device=device)


def to_rgb_pil(img_bgr):
    from PIL import Image
    rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
    return Image.fromarray(rgb)


def get_embedding(img_bgr_or_pil):
    """Return L2-normalized embedding or None if no face detected."""
    if img_bgr_or_pil is None:
        return None
    if isinstance(img_bgr_or_pil, np.ndarray):
        img = to_rgb_pil(img_bgr_or_pil)
    else:
        img = img_bgr_or_pil

    face_tensor = mtcnn(img)
    if face_tensor is None:
        return None
    with torch.no_grad():
        face_tensor = face_tensor.unsqueeze(0).to(device)
        emb = resnet(face_tensor).cpu().numpy().flatten()
    return emb / np.linalg.norm(emb)


def cosine_similarity(a, b):
    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)))


def find_stored_image_path(voter_doc):
    """Try a few candidate locations for the stored face image."""
    base_dir = os.path.dirname(__file__)
    fname = voter_doc.get('face_path') if voter_doc else None
    if not fname:
        return None
    candidates = [
        os.path.join(base_dir, 'passport_images', fname),
        os.path.join(base_dir, 'uploads', fname),
        os.path.join('D:', 'sarah', 'openlab', 'passport_images', fname),
    ]
    for p in candidates:
        if p and os.path.exists(p):
            return p
    return None


def main():
    try:
        client = MongoClient(MONGO_URI)
    except Exception as e:
        print('Could not connect to MongoDB:', e)
        return

    db = client[DB_NAME]
    voters = db['voters']

    roll = input('Enter roll number / ID (id_visible): ').strip()
    if not roll:
        print('No roll number provided; exiting')
        return

    voter = voters.find_one({'id_visible': roll})
    if not voter:
        print('No voter found for id_visible =', roll)
        return

    # notify user that details were fetched and show the registered name
    print('Details fetched')
    print('Name:', voter.get('name', '(unknown)'))

    stored_path = find_stored_image_path(voter)
    if not stored_path:
        print('Stored face image not found for voter; checked common locations')
        return

    stored_img = cv2.imread(stored_path)
    if stored_img is None:
        print('Could not read stored image at', stored_path)
        return

    stored_emb = get_embedding(stored_img)
    if stored_emb is None:
        print('No face detected in stored image; cannot verify')
        return

    print('Found stored image:', stored_path)
    print('Starting camera. Press s to capture, q to quit.')

    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print('Could not open camera')
        return

    window_name = 'Realtime Face Verify - press s to capture, q to quit'
    cv2.namedWindow(window_name, cv2.WINDOW_NORMAL)

    try:
        while True:
            ret, frame = cap.read()
            if not ret:
                print('Camera read failed')
                break

            display = frame.copy()
            cv2.putText(display, f'Roll: {roll} - Press s to capture, q to quit', (10, 30),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2)
            cv2.imshow(window_name, display)

            key = cv2.waitKey(1) & 0xFF
            if key == ord('q'):
                break
            elif key == ord('s'):
                # capture and verify
                captured = frame.copy()
                print('Captured frame - detecting face...')
                captured_emb = get_embedding(captured)
                if captured_emb is None:
                    print('No face detected in captured frame. Try again.')
                    # show a quick visual message
                    cv2.putText(display, 'No face detected. Try again.', (10, 60),
                                cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 255), 2)
                    cv2.imshow(window_name, display)
                    cv2.waitKey(1000)
                    continue

                sim = cosine_similarity(captured_emb, stored_emb)
                print(f'SIM:{sim:.4f}')
                result_text = 'MATCH' if sim >= THRESHOLD else 'NO_MATCH'
                print(result_text)

                # overlay result on the captured image and show for 2.5s
                overlay = captured.copy()
                color = (0, 255, 0) if result_text == 'MATCH' else (0, 0, 255)
                cv2.putText(overlay, f'{result_text} (SIM={sim:.3f})', (10, 50),
                            cv2.FONT_HERSHEY_SIMPLEX, 1.0, color, 3)
                cv2.imshow(window_name, overlay)
                # wait a bit so user sees result
                cv2.waitKey(2500)
                break

    finally:
        cap.release()
        cv2.destroyAllWindows()
        client.close()


if __name__ == '__main__':
    main()
