<?php
header("Content-Type: application/json");
session_start();
require_once "../DB/config.php";

$email    = $_POST['username']; // teacher apna email use karta hai
$password = $_POST['password'];

$stmt = $conn->prepare("SELECT id, name, password FROM teachers WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows === 0) {
    echo json_encode(["error" => "Invalid credentials"]);
    exit();
}

$stmt->bind_result($id, $name, $hashed_password);
$stmt->fetch();

if (password_verify($password, $hashed_password)) {
    $_SESSION['teacher_id']   = $id;
    $_SESSION['teacher_name'] = $name;
    echo json_encode(["success" => true, "name" => $name, "id" => $id]);
} else {
    echo json_encode(["error" => "Invalid credentials"]);
}

$stmt->close();
$conn->close();
?>