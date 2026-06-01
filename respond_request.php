<?php
header("Content-Type: application/json");
require_once "../DB/config.php";

$id     = intval($_POST['id']);
$status = $_POST['status']; // 'approved' or 'rejected'

if (!in_array($status, ['approved', 'rejected'])) {
    echo json_encode(["error" => "Invalid status"]);
    exit();
}

$stmt = $conn->prepare("UPDATE requests SET status = ? WHERE id = ?");
$stmt->bind_param("si", $status, $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["error" => $stmt->error]);
}

$stmt->close();
$conn->close();
?>