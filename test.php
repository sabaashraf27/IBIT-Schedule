<?php
require_once "../DB/config.php";

$result = $conn->query("SELECT id, name, email, password FROM teachers");
while($row = $result->fetch_assoc()) {
    echo $row['email'] . " | " . $row['password'] . "<br>";
}
?>