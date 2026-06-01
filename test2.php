<?php
require_once "../DB/config.php";

$newPass = password_hash("ibit1234", PASSWORD_DEFAULT);
$email = "sabaashraf2707@gmil.com";

$stmt = $conn->prepare("UPDATE teachers SET password = ? WHERE email = ?");
$stmt->bind_param("ss", $newPass, $email);
$stmt->execute();

echo "Password reset ho gaya! Ab ibit1234 se login karo.";
?>