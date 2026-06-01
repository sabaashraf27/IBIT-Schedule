<?php
header("Content-Type: application/json");
session_start();
require_once "../DB/config.php";

$username = $_POST['username'];
$password = $_POST['password'];

$stmt = $conn->prepare("SELECT id, username, password FROM admins WHERE username = ?");
$stmt->bind_param("s", $username);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows === 0) {
    echo json_encode(["error" => "Invalid username or password"]);
    exit();
}

$stmt->bind_result($id, $uname, $hashed_password);
$stmt->fetch();

// password_verify — sir ke code wala concept
if (password_verify($password, $hashed_password)) {
    $_SESSION['admin_id']   = $id;
    $_SESSION['admin_name'] = $uname;
    echo json_encode(["success" => "Login successful", "redirect" => "../HTML/Admin-Dashboard.html"]);
} else {
    echo json_encode(["error" => "Invalid username or password"]);
}

$stmt->close();
$conn->close();
?>