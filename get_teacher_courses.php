<?php
header("Content-Type: application/json");
session_start();
require_once "../DB/config.php";

$teacher_id = $_SESSION['teacher_id'] 
              ?? (isset($_GET['teacher_id']) ? intval($_GET['teacher_id']) : null);

if (!$teacher_id) {
    echo json_encode([]);
    exit();
}

$stmt = $conn->prepare("
    SELECT s.id, s.course, b.batch_name AS batch, b.section
    FROM schedules s
    JOIN batches b ON s.batch_id = b.id
    WHERE s.teacher_id = ?
    GROUP BY s.id
");
$stmt->bind_param("i", $teacher_id);
$stmt->execute();
$result = $stmt->get_result();

$courses = [];
while ($row = $result->fetch_assoc()) {
    $courses[] = $row;
}

echo json_encode($courses);
$stmt->close();
$conn->close();
?>