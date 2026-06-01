<?php
header("Content-Type: application/json");
require_once "../DB/config.php";

// Approved cancel requests fetch karo with schedule info
// batch_name aur section bhi chahiye student filter ke liye
$stmt = $conn->prepare("
   //API/get_cancelled.php
SELECT r.*, t.name as teacher_name, r.course, r.date
FROM requests r
JOIN teachers t ON r.teacher_id = t.id
WHERE r.type = 'cancel' AND r.status = 'approved'
ORDER BY r.date DESC
");
$stmt->execute();
$result = $stmt->get_result();

$cancelled = [];
while ($row = $result->fetch_assoc()) {
    $cancelled[] = $row;
}

echo json_encode($cancelled);
$stmt->close();
$conn->close();
?>