import cv2 as cv
import mediapipe as mp
import numpy as np
import time

mp_face_mesh = mp.solutions.face_mesh
face_mesh = mp_face_mesh.FaceMesh(min_detection_confidence=0.5, min_tracking_confidence=0.5)

cap = cv.VideoCapture(0)

left_count, right_count, down_count = 0, 0, 0
check_interval = 3.0
last_check = 0

try:
    while cap.isOpened():
        success, image = cap.read()
        if not success:
            continue

        img_h, img_w, _ = image.shape
        rgb = cv.cvtColor(cv.flip(image, 1), cv.COLOR_BGR2RGB)
        results = face_mesh.process(rgb)

        if results.multi_face_landmarks:
            face_2d, face_3d = [], []
            for idx, lm in enumerate(results.multi_face_landmarks[0].landmark):
                if idx in [33, 263, 1, 61, 291, 199]:
                    x, y = int(lm.x * img_w), int(lm.y * img_h)
                    face_2d.append([x, y])
                    face_3d.append([x, y, lm.z])

                    if idx == 1:
                        nose_2d = (x, y)
                        nose_3d = (x, y, lm.z * 3000)

            if len(face_2d) >= 4 and len(face_3d) >= 4:
                face_2d, face_3d = np.array(face_2d, dtype=np.float64), np.array(face_3d, dtype=np.float64)
                cam_matrix = np.array([[img_w, 0, img_w / 2],
                                       [0, img_w, img_h / 2],
                                       [0, 0, 1]])
                dist_matrix = np.zeros((4, 1), dtype=np.float64)

                success, rot_vec, trans_vec = cv.solvePnP(face_3d, face_2d, cam_matrix, dist_matrix)
                if success:
                    rmat, _ = cv.Rodrigues(rot_vec)
                    angles, _, _, _, _, _ = cv.RQDecomp3x3(rmat)
                    x, y, z = angles[0] * 360, angles[1] * 360, angles[2] * 360

                    now = time.time()
                    if now - last_check >= check_interval:
                        last_check = now
                        if y < -10:
                            left_count += 1
                        elif y > 10:
                            right_count += 1
                        elif x < -10:
                            down_count += 1

                        print(f"Left: {left_count}, Right: {right_count}, Down: {down_count}")

        if cv.waitKey(1) & 0xFF == ord("q"):
            break
finally:
    cap.release()
    cv.destroyAllWindows()
