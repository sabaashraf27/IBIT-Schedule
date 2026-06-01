<?php
header("Content-Type: application/json");
require_once "../DB/config.php";

$name    = $_POST['name'];
$email   = $_POST['email'];
$phone   = $_POST['phone'];
$password = password_hash("ibit1234", PASSWORD_DEFAULT); 
// default password — teacher baad mein change kar sakta hai

// Check if email already exists
$check = $conn->prepare("SELECT id FROM teachers WHERE email = ?");
$check->bind_param("s", $email);
$check->execute();
$check->store_result();

if ($check->num_rows > 0) {
    echo json_encode(["error" => "Email already exists!"]);
    exit();
}

$stmt = $conn->prepare("INSERT INTO teachers (name, email, phone, password) VALUES (?, ?, ?, ?)");
$stmt->bind_param("ssss", $name, $email, $phone, $password);

if ($stmt->execute()) {
    $newId = $conn->insert_id;
    echo json_encode(["success" => true, "id" => $newId]);
} else {
    echo json_encode(["error" => $stmt->error]);
}

$stmt->close();
$conn->close();
?>