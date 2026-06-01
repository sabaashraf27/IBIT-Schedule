<?php
header("Content-Type: application/json");
require_once "../DB/config.php";

// Agar teacher_id diya ho to sirf us teacher ka, warna sab
$teacher_id = isset($_GET['teacher_id']) ? intval($_GET['teacher_id']) : null;

if ($teacher_id) {
    $stmt = $conn->prepare("
        SELECT s.id, t.name AS teacher, t.email, s.course, s.day,
               s.start_time, s.end_time, s.auditorium,
               b.batch_name, b.section
        FROM schedules s
        JOIN teachers t ON s.teacher_id = t.id
        JOIN batches b  ON s.batch_id   = b.id
        WHERE s.teacher_id = ?
        ORDER BY FIELD(s.day,'Monday','Tuesday','Wednesday','Thursday','Friday'), s.start_time
    ");
    $stmt->bind_param("i", $teacher_id);
} else {
    $stmt = $conn->prepare("
        SELECT s.id, t.name AS teacher, t.email, s.course, s.day,
               s.start_time, s.end_time, s.auditorium,
               b.batch_name, b.section
        FROM schedules s
        JOIN teachers t ON s.teacher_id = t.id
        JOIN batches b  ON s.batch_id   = b.id
        ORDER BY FIELD(s.day,'Monday','Tuesday','Wednesday','Thursday','Friday'), s.start_time
    ");
}

$stmt->execute();
$result = $stmt->get_result();

$schedules = [];
while ($row = $result->fetch_assoc()) {
    $schedules[] = $row;
}

echo json_encode($schedules);
$stmt->close();
$conn->close();
?>