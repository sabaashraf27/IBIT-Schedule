<?php
header("Content-Type: application/json");
require_once "../DB/config.php";

$stmt = $conn->prepare("SELECT id, name, email, phone FROM teachers ORDER BY name");
$stmt->execute();
$result = $stmt->get_result();

$teachers = [];
while ($row = $result->fetch_assoc()) {
    $teachers[] = $row;
}

echo json_encode($teachers);
$stmt->close();
$conn->close();
?>