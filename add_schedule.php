<?php
header("Content-Type: application/json");
require_once "../DB/config.php";

$teacher_id = intval($_POST['teacher_id']);
$course     = $_POST['course'];
$day        = $_POST['day'];
$start_time = $_POST['start_time'];
$end_time   = $_POST['end_time'];
$auditorium = $_POST['auditorium'];
$batch_name = $_POST['batch_name'];
$section    = $_POST['section'];

// Pehle batch_id fetch karo — agar nahi hai toh insert karo
$bcheck = $conn->prepare("SELECT id FROM batches WHERE batch_name = ? AND section = ?");
$bcheck->bind_param("ss", $batch_name, $section);
$bcheck->execute();
$bcheck->store_result();

if ($bcheck->num_rows > 0) {
    $bcheck->bind_result($batch_id);
    $bcheck->fetch();
} else {
    // Naya batch insert karo
    $bins = $conn->prepare("INSERT INTO batches (batch_name, section) VALUES (?, ?)");
    $bins->bind_param("ss", $batch_name, $section);
    $bins->execute();
    $batch_id = $conn->insert_id;
    $bins->close();
}
$bcheck->close();

// Schedule insert karo
$stmt = $conn->prepare("
    INSERT INTO schedules (teacher_id, course, day, start_time, end_time, auditorium, batch_id)
    VALUES (?, ?, ?, ?, ?, ?, ?)
");
$stmt->bind_param("isssssi", $teacher_id, $course, $day, $start_time, $end_time, $auditorium, $batch_id);

if ($stmt->execute()) {
    $new_id = $conn->insert_id;
    echo json_encode(["success" => true, "id" => $new_id, "batch_id" => $batch_id]);
} else {
    echo json_encode(["error" => $stmt->error]);
}

$stmt->close();
$conn->close();
?>