import cv2
import time
import face_recognition

known_image = face_recognition.load_image_file("./faces/ammar.jpg")
known_encoding = face_recognition.face_encodings(known_image)[0]

video_capture = cv2.VideoCapture(0)
check_interval_s = 3.0
last_check = 0.0
mismatch_count = 0

try:
    while True:
        ret, frame_bgr = video_capture.read()
        if not ret:
            break

        now = time.time()
        if now - last_check >= check_interval_s:
            last_check = now
            small = cv2.resize(frame_bgr, (0, 0), fx=0.25, fy=0.25)
            rgb = cv2.cvtColor(small, cv2.COLOR_BGR2RGB)
            encodings = face_recognition.face_encodings(rgb)

            if not encodings:
                mismatch_count += 1
            else:
                match = face_recognition.compare_faces([known_encoding], encodings[0], tolerance=0.6)[0]
                if not match:
                    mismatch_count += 1

        print("Mismatch count:", mismatch_count)

        if cv2.waitKey(1) & 0xFF == ord('q'):
            break
finally:
    video_capture.release()
    cv2.destroyAllWindows()
