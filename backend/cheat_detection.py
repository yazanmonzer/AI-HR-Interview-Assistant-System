from flask import Flask, request, jsonify
import cv2
import numpy as np
import mediapipe as mp
from scipy.spatial.transform import Rotation as R
import io
import time
import os
import json


mp_face_mesh = mp.solutions.face_mesh
face_mesh = mp_face_mesh.FaceMesh(static_image_mode=False, max_num_faces=1, refine_landmarks=True)

D_REAL_IRIS = 12.0
FOCAL_LENGTH_CAM = 500
Z_THRESHOLD = 0.05
SMOOTH_HISTORY_Z = 10

REGION_HALF_SIZE_MM = 25.0
MOVE_THRESHOLD_MM = 25.0
OUT_TOLERANCE_FRAMES = 4
CHEATING_SECONDS = 5.0
INIT_HISTORY_FRAMES = 10
SMOOTH_HISTORY_FRAMES = 30
alpha = 0.8
fps_default = 30.0

z_values_history = []
current_region = None
regions = []
history_recent_centers = []
gaze_vector_smoothed = None
nose_forward_vector = None
gaze_hits = []



def project_2d_to_3d(x_pixel, y_pixel, z_rel, camera_matrix, tvec_z_abs, z_scale=360):
    pt2d = np.array([x_pixel, y_pixel, 1.0])
    ray = np.linalg.inv(camera_matrix) @ pt2d
    ray /= np.linalg.norm(ray)
    z_abs = tvec_z_abs + z_rel * z_scale
    return ray * z_abs


def project_point_cam_to_pixel(point3d, camera_matrix):
    X, Y, Z = point3d
    if Z <= 1e-6:
        return np.array([0.0, 0.0])
    fx = camera_matrix[0, 0];
    fy = camera_matrix[1, 1];
    cx = camera_matrix[0, 2];
    cy = camera_matrix[1, 2]
    x = (fx * X) / Z + cx
    y = (fy * Y) / Z + cy
    return np.array([x, y])


def fit_sphere_to_points(pts):
    if pts.shape[0] < 4:
        return np.zeros(3), 0
    A = np.hstack((2 * pts, np.ones((pts.shape[0], 1))))
    b = np.sum(pts ** 2, axis=1)
    try:
        x = np.linalg.lstsq(A, b, rcond=None)[0]
        center = x[:3]
        radius = np.sqrt(np.sum(center ** 2) + x[3])
        return center, radius
    except np.linalg.LinAlgError:
        return np.zeros(3), 0


def intersect_ray_with_z_plane(origin, direction, z_plane):
    if direction[2] == 0:
        return None
    direction = direction / np.linalg.norm(direction)
    t = (z_plane - origin[2]) / direction[2]
    return origin + t * direction


def get_iris_info(landmarks, side, frame_dims):
    h, w = frame_dims
    if side == "left":
        points = [landmarks[474], landmarks[475], landmarks[476], landmarks[477]]
        center_idx = 473
    else:
        points = [landmarks[469], landmarks[470], landmarks[471], landmarks[472]]
        center_idx = 468
    center = landmarks[center_idx]
    center_2d = np.array([center.x * w, center.y * h])
    p1 = np.array([points[0].x * w, points[0].y * h])
    p3 = np.array([points[2].x * w, points[2].y * h])
    diameter = np.linalg.norm(p1 - p3)
    return diameter, center.z, center_2d


def calculate_depth_from_iris(landmarks, frame_dims):
    global z_values_history
    h, w = frame_dims
    z_value = 0.0
    try:
        left_iris_diam, z_left, left_iris_center_px = get_iris_info(landmarks, "left", (h, w))
        right_iris_diam, z_right, right_iris_center_px = get_iris_info(landmarks, "right", (h, w))
        if z_left < z_right:
            iris_diam_to_use = left_iris_diam
        else:
            iris_diam_to_use = right_iris_diam
        if iris_diam_to_use > 0:
            z_value = (D_REAL_IRIS * FOCAL_LENGTH_CAM) / iris_diam_to_use
        if z_value > 0:
            z_values_history.append(z_value)
            if len(z_values_history) > SMOOTH_HISTORY_Z:
                z_values_history.pop(0)
            final_z = np.mean(z_values_history)
        else:
            final_z = 0.0
    except (IndexError, TypeError):
        final_z = 0.0 if not z_values_history else z_values_history[-1]
    z_diff = abs(z_left - z_right) if 'z_left' in locals() and 'z_right' in locals() else 0.0
    return final_z, z_diff, left_iris_center_px, right_iris_center_px


def directed_yaw_angle_between_vectors(a, b):
    a_yaw = np.array([a[0], 0, a[2]])
    b_yaw = np.array([b[0], 0, b[2]])
    dot_yaw = np.dot(a_yaw, b_yaw)
    cross_yaw = np.cross(a_yaw, b_yaw)[1]
    denom_yaw = np.linalg.norm(a_yaw) * np.linalg.norm(b_yaw)
    if denom_yaw == 0:
        yaw_angle = 0
    else:
        yaw_angle = np.degrees(np.arctan2(cross_yaw, dot_yaw))
    return yaw_angle


def directed_pitch_angle_between_vectors(a, b):
    a_pitch = np.array([a[1], a[2]])
    b_pitch = np.array([b[1], b[2]])
    dot_pitch = np.dot(a_pitch, b_pitch)
    cross_pitch = a_pitch[0] * b_pitch[1] - a_pitch[1] * b_pitch[0]
    denom_pitch = np.linalg.norm(a_pitch) * np.linalg.norm(b_pitch)
    if denom_pitch == 0:
        pitch_angle = 0.0
    else:
        pitch_angle = np.degrees(np.arctan2(cross_pitch, dot_pitch))
    return pitch_angle



app = Flask(__name__)


@app.route('/process_frame', methods=['POST'])
def process_frame():
    global gaze_vector_smoothed, nose_forward_vector, regions, current_region, history_recent_centers, z_values_history

    frame_bytes = request.get_data()

    frame_number = request.args.get("frame_number", type=int, default=0)
    video_fps = request.args.get("video_fps", type=float, default=30.0)

    nparr = np.frombuffer(frame_bytes, np.uint8)
    frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if frame is None:
        return jsonify({"error": "Failed to decode image"}), 400

    h, w = frame.shape[:2]
    focal_length = w
    cx, cy = w / 2, h / 2
    camera_matrix = np.array([[focal_length, 0, cx], [0, focal_length, cy], [0, 0, 1]], dtype=np.float64)

    results = face_mesh.process(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))

    gaze_hit_result = None
    regions_summary = []

    if results.multi_face_landmarks:
        landmarks = results.multi_face_landmarks[0].landmark
        final_z, z_diff, left_iris_center_px, right_iris_center_px = calculate_depth_from_iris(landmarks, (h, w))
        tvec_z_abs = final_z

        lm_rp = landmarks[468]
        lm_lp = landmarks[473]

        lm_rp_3d = np.array([lm_rp.x, lm_rp.y, lm_rp.z])
        lm_lp_3d = np.array([lm_lp.x, lm_lp.y, lm_lp.z])

        right_pupil_3d_cam = project_2d_to_3d(lm_rp_3d[0] * w, lm_rp_3d[1] * h, lm_rp_3d[2], camera_matrix, tvec_z_abs)
        left_pupil_3d_cam = project_2d_to_3d(lm_lp_3d[0] * w, lm_lp_3d[1] * h, lm_lp_3d[2], camera_matrix, tvec_z_abs)

        right_eye_indices = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246]
        left_eye_indices = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398]

        right_eye_xyz_rel = np.array([[landmarks[i].x, landmarks[i].y, landmarks[i].z] for i in right_eye_indices])
        left_eye_xyz_rel = np.array([[landmarks[i].x, landmarks[i].y, landmarks[i].z] for i in left_eye_indices])

        right_eye_center_rel, _ = fit_sphere_to_points(right_eye_xyz_rel)
        left_eye_center_rel, _ = fit_sphere_to_points(left_eye_xyz_rel)

        right_eye_center_3d_cam = project_2d_to_3d(right_eye_center_rel[0] * w, right_eye_center_rel[1] * h,
                                                   right_eye_center_rel[2], camera_matrix, tvec_z_abs)
        left_eye_center_3d_cam = project_2d_to_3d(left_eye_center_rel[0] * w, left_eye_center_rel[1] * h,
                                                  left_eye_center_rel[2], camera_matrix, tvec_z_abs)

        lm_nose_tip = landmarks[1]
        nose_tip_3d_cam = project_2d_to_3d(lm_nose_tip.x * w, lm_nose_tip.y * h, lm_nose_tip.z, camera_matrix,
                                           tvec_z_abs)
        lm_nose_bridge = landmarks[168]
        nose_bridge_3d_cam = project_2d_to_3d(lm_nose_bridge.x * w, lm_nose_bridge.y * h, lm_nose_bridge.z,
                                              camera_matrix, tvec_z_abs)

        virtual_nose_tip_3d = np.array([nose_tip_3d_cam[0], nose_bridge_3d_cam[1], nose_tip_3d_cam[2]])
        nose_forward_vector0 = (virtual_nose_tip_3d - nose_bridge_3d_cam)

        if np.linalg.norm(nose_forward_vector0) != 0:
            nose_forward_vector0 /= np.linalg.norm(nose_forward_vector0)

        if nose_forward_vector is None:
            nose_forward_vector = nose_forward_vector0.copy()
        else:
            nose_forward_vector = (alpha * nose_forward_vector + (1 - alpha) * nose_forward_vector0)
            nose_forward_vector /= np.linalg.norm(nose_forward_vector)

        gaze_vector_right = (right_pupil_3d_cam - right_eye_center_3d_cam)
        gaze_vector_left = (left_pupil_3d_cam - left_eye_center_3d_cam)
        if np.linalg.norm(gaze_vector_right) > 1e-6:
            gaze_vector_right /= np.linalg.norm(gaze_vector_right)
        if np.linalg.norm(gaze_vector_left) > 1e-6:
            gaze_vector_left /= np.linalg.norm(gaze_vector_left)

        gaze_vector_avg = (gaze_vector_left + gaze_vector_right) / 2.0
        gaze_vector_avg /= np.linalg.norm(gaze_vector_avg)

        if gaze_vector_smoothed is None:
            gaze_vector_smoothed = gaze_vector_avg.copy()
        else:
            gaze_vector_smoothed = (alpha * gaze_vector_smoothed + (1 - alpha) * gaze_vector_avg)
            gaze_vector_smoothed /= np.linalg.norm(gaze_vector_smoothed)

        new_gaze_vector = gaze_vector_smoothed.copy()
        directed_yaw = directed_yaw_angle_between_vectors(gaze_vector_smoothed, nose_forward_vector)
        directed_pitch = directed_pitch_angle_between_vectors(gaze_vector_smoothed, nose_forward_vector)

        scaled_angle_x = -1 * directed_yaw * 0.2
        scaled_angle_y = -1 * directed_pitch * 0.2

        r = R.from_euler('y', [scaled_angle_x], degrees=True)
        new_gaze_vector = r.apply(gaze_vector_smoothed).squeeze()
        rv = R.from_euler('x', [scaled_angle_y], degrees=True)
        new_gaze_vector = rv.apply(new_gaze_vector).squeeze()

        avg_eye_origin = (right_eye_center_3d_cam + left_eye_center_3d_cam) / 2.0
        gaze_hit = intersect_ray_with_z_plane(avg_eye_origin, new_gaze_vector, 250)

        if gaze_hit is not None:
            pt_px = project_point_cam_to_pixel(gaze_hit, camera_matrix)

            gaze_hit_result = gaze_hit.tolist()

            frames_needed_for_cheat = int(CHEATING_SECONDS * video_fps)

            history_recent_centers.append(gaze_hit)
            if len(history_recent_centers) > SMOOTH_HISTORY_FRAMES:
                history_recent_centers.pop(0)

            if current_region is None:
                if len(history_recent_centers) >= INIT_HISTORY_FRAMES:
                    arr = np.array(history_recent_centers)
                    new_center = np.median(arr, axis=0)
                    current_region = {
                        "center": new_center,
                        "start_frame": frame_number,
                        "end_frame": frame_number,
                        "inside_count": 0,
                        "outside_count": 0,
                        "flagged": False
                    }
                    regions.append(current_region)
            else:
                dx = gaze_hit[0] - current_region["center"][0]
                dy = gaze_hit[1] - current_region["center"][1]

                if abs(dx) <= REGION_HALF_SIZE_MM and abs(dy) <= REGION_HALF_SIZE_MM:
                    current_region["inside_count"] += 1
                    current_region["outside_count"] = 0
                    current_region["end_frame"] = frame_number
                    if (not current_region["flagged"]) and (current_region["inside_count"] >= frames_needed_for_cheat):
                        current_region["flagged"] = True
                else:
                    current_region["outside_count"] += 1
                    if current_region["outside_count"] > OUT_TOLERANCE_FRAMES:
                        recent_for_center = np.array(history_recent_centers[-INIT_HISTORY_FRAMES:]) if len(
                            history_recent_centers) >= INIT_HISTORY_FRAMES else np.array(history_recent_centers)
                        if recent_for_center.size > 0:
                            candidate_center = np.median(recent_for_center, axis=0)
                            dist_move = np.linalg.norm(candidate_center[:2] - current_region["center"][:2])
                            if dist_move >= MOVE_THRESHOLD_MM:
                                current_region = {
                                    "center": candidate_center,
                                    "start_frame": frame_number,
                                    "end_frame": frame_number,
                                    "inside_count": 0,
                                    "outside_count": 0,
                                    "flagged": False
                                }
                                regions.append(current_region)
                            else:
                                current_region["outside_count"] = 0
                                current_region["inside_count"] = 0
                        else:
                            current_region["outside_count"] = 0
                            current_region["inside_count"] = 0

    for r in regions:
        center_to_send = r["center"].tolist() if isinstance(r["center"], np.ndarray) else r["center"]
        regions_summary.append({
            "center": center_to_send,
            "start_frame": r["start_frame"],
            "end_frame": r["end_frame"],
            "flagged": r["flagged"]
        })

    return jsonify({
        "status": "success",
        "frame_number": frame_number,
        "gaze_hit": gaze_hit_result,
        # "gaze_hit_pixel": pt_px.tolist(),
        "regions_summary": regions_summary,
        "current_region": {
            "center": current_region["center"].tolist() if current_region and isinstance(current_region["center"],
                                                                                         np.ndarray) else (
                current_region["center"] if current_region else None),
            "start_frame": current_region["start_frame"] if current_region else None,
            "end_frame": current_region["end_frame"] if current_region else None,
            "flagged": current_region["flagged"] if current_region else None
        }
    })


if __name__ == '__main__':
    regions = []
    current_region = None
    history_recent_centers = []
    gaze_vector_smoothed = None
    nose_forward_vector = None
    z_values_history = []

    app.run(host='0.0.0.0', port=5000, debug=False)