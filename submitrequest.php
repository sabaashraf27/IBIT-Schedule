<?php
header("Content-Type: application/json");
session_start();
require_once "../DB/config.php";

if (!isset($_SESSION['teacher_id'])) {
    echo json_encode(["error" => "Unauthorized — please log in again from the teacher login page."]);
    exit();
}

$teacher_id = (int) $_SESSION['teacher_id'];
$type       = isset($_POST['type']) ? trim((string) $_POST['type']) : '';
$course     = isset($_POST['course']) ? trim((string) $_POST['course']) : '';
$date       = isset($_POST['date']) ? trim((string) $_POST['date']) : '';
$reason     = isset($_POST['reason']) ? trim((string) $_POST['reason']) : '';

if ($teacher_id <= 0 || $type === '' || $course === '' || $date === '' || $reason === '') {
    echo json_encode(["error" => "type, course, date, and reason are required."]);
    exit();
}

// Optional: teacher sends schedule_id for validation only (works with or without DB column).
$schedule_id = (isset($_POST['schedule_id']) && $_POST['schedule_id'] !== '')
    ? (int) $_POST['schedule_id']
    : 0;

if ($schedule_id > 0) {
    $verify = $conn->prepare("SELECT id FROM schedules WHERE id = ? AND teacher_id = ?");
    $verify->bind_param("ii", $schedule_id, $teacher_id);
    $verify->execute();
    $verify->store_result();
    if ($verify->num_rows === 0) {
        echo json_encode(["error" => "Invalid class selection for this teacher."]);
        $verify->close();
        $conn->close();
        exit();
    }
    $verify->close();
}

$stmt = $conn->prepare("
    INSERT INTO requests (teacher_id, type, course, date, reason)
    VALUES (?, ?, ?, ?, ?)
");
$stmt->bind_param("issss", $teacher_id, $type, $course, $date, $reason);

if ($stmt->execute()) {
    echo json_encode(["success" => "Request submitted!"]);
} else {
    echo json_encode(["error" => $stmt->error]);
}

$stmt->close();
$conn->close();
?>