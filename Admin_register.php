<?php
header("Content-Type: application/json");
require_once "../DB/config.php";

$username = $_POST['username'];
$email    = $_POST['email'];
$password = $_POST['password'];

// Check if username already taken
$check = $conn->prepare("SELECT id FROM admins WHERE username = ?");
$check->bind_param("s", $username);
$check->execute();
$check->store_result();

if ($check->num_rows > 0) {
    echo json_encode(["error" => "Username already taken!"]);
    exit();
}

// Hash password — same as sir ka code
$hashed_password = password_hash($password, PASSWORD_DEFAULT);

$stmt = $conn->prepare("INSERT INTO admins (username, email, password) VALUES (?, ?, ?)");
$stmt->bind_param("sss", $username, $email, $hashed_password);

if ($stmt->execute()) {
    echo json_encode(["success" => "Admin registered successfully!"]);
} else {
    echo json_encode(["error" => $stmt->error]);
}

$stmt->close();
$conn->close();
?>