<?php
// submitrequest_updated.php
// Replace your existing submitrequest.php with this file.
// Only change from original: schedule_id is now also stored so
// admin approval can notify the correct batch + section.

header("Content-Type: application/json");
session_start();
require_once "../DB/config.php";

// ── Auth check ────────────────────────────────────────────────
if (!isset($_SESSION['teacher_id'])) {
    echo json_encode(["error" => "Unauthorized"]);
    exit();
}

$teacher_id  = $_SESSION['teacher_id'];
$type        = $_POST['type']        ?? '';
$course      = $_POST['course']      ?? '';
$date        = $_POST['date']        ?? '';
$reason      = $_POST['reason']      ?? '';
$schedule_id = isset($_POST['schedule_id']) ? intval($_POST['schedule_id']) : null;
// schedule_id: teacher apne portal me jo class select kare us ka schedules.id bheje
// Agar schedule_id nahi bheja to NULL store hoga (backward compatible)

if (!$type || !$course || !$date || !$reason) {
    echo json_encode(["error" => "type, course, date, and reason are required"]);
    exit();
}

// ── Optional: verify schedule belongs to this teacher ─────────
if ($schedule_id) {
    $verify = $conn->prepare("SELECT id FROM schedules WHERE id = ? AND teacher_id = ?");
    $verify->bind_param("ii", $schedule_id, $teacher_id);
    $verify->execute();
    $verify->store_result();
    if ($verify->num_rows === 0) {
        echo json_encode(["error" => "Invalid schedule selected"]);
        $verify->close();
        $conn->close();
        exit();
    }
    $verify->close();
}

// ── Insert request — same structure as original + schedule_id ─
$stmt = $conn->prepare("
    INSERT INTO requests (teacher_id, schedule_id, type, course, date, reason)
    VALUES (?, ?, ?, ?, ?, ?)
");
$stmt->bind_param("iissss", $teacher_id, $schedule_id, $type, $course, $date, $reason);

if ($stmt->execute()) {
    echo json_encode(["success" => "Request submitted!"]);
} else {
    echo json_encode(["error" => $stmt->error]);
}

$stmt->close();
$conn->close();
?>
