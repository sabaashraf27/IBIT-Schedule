<?php
header("Content-Type: application/json");
require_once "../DB/config.php";

$id      = intval($_POST['id']);
$name    = $_POST['name'];
$email   = $_POST['email'];
$phone   = $_POST['phone'];

// Check email duplicate — but exclude current teacher
$check = $conn->prepare("SELECT id FROM teachers WHERE email = ? AND id != ?");
$check->bind_param("si", $email, $id);
$check->execute();
$check->store_result();

if ($check->num_rows > 0) {
    echo json_encode(["error" => "Email already used by another teacher!"]);
    exit();
}

$stmt = $conn->prepare("UPDATE teachers SET name=?, email=?, phone=? WHERE id=?");
$stmt->bind_param("sssi", $name, $email, $phone, $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["error" => $stmt->error]);
}

$stmt->close();
$conn->close();
?>