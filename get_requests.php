<?php
header("Content-Type: application/json");
require_once "../DB/config.php";

$stmt = $conn->prepare("
    SELECT r.id, r.teacher_id, r.type, r.course, r.date, r.reason, r.status, r.submitted_at,
           t.name AS teacher_name, t.email AS teacher_email
    FROM requests r
    JOIN teachers t ON r.teacher_id = t.id
    ORDER BY r.submitted_at DESC
");
$stmt->execute();
$result = $stmt->get_result();

$requests = [];
while ($row = $result->fetch_assoc()) {
    $requests[] = $row;
}

echo json_encode($requests);
$stmt->close();
$conn->close();
?>