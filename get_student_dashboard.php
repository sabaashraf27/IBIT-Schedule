<?php
// get_student_dashboard.php
// Student dashboard calls this file.
// Returns:
//   1. cancelled_count     — total cancelled classes for THIS batch+section (for the counter badge)
//   2. notifications       — list of cancelled classes for THIS batch+section ONLY
//   3. free_auditoriums    — list of freed auditoriums visible to ALL students

// GET params required:
//   batch_name   e.g. "F23"
//   section      e.g. "A"
//   date         e.g. "2025-05-15"  (optional — defaults to today)

header("Content-Type: application/json");
session_start();
require_once "../DB/config.php";

$batch_name = trim($_GET['batch_name'] ?? '');
$section    = trim($_GET['section']    ?? '');
$date       = trim($_GET['date']       ?? date('Y-m-d'));

if (!$batch_name || !$section) {
    echo json_encode(["error" => "batch_name and section are required"]);
    exit();
}

// ════════════════════════════════════════════════════════════════
// 1. NOTIFICATIONS — only for this batch + section
//    e.g. F23-A sees "IP class cancelled" but F23-B does NOT
// ════════════════════════════════════════════════════════════════
$notif_stmt = $conn->prepare("
    SELECT
        cc.id           AS cancellation_id,
        cc.date,
        cc.reason,
        s.course,
        s.day,
        s.start_time,
        s.end_time,
        s.auditorium,
        t.name          AS teacher_name,
        b.batch_name,
        b.section
    FROM cancelled_classes cc
    JOIN schedules  s ON cc.schedule_id = s.id
    JOIN batches    b ON s.batch_id     = b.id
    JOIN teachers   t ON s.teacher_id   = t.id
    WHERE cc.date      = ?
      AND b.batch_name = ?
      AND b.section    = ?
    ORDER BY s.start_time
");
$notif_stmt->bind_param("sss", $date, $batch_name, $section);
$notif_stmt->execute();
$notif_result = $notif_stmt->get_result();

$notifications = [];
while ($row = $notif_result->fetch_assoc()) {
    $notifications[] = $row;
}
$notif_stmt->close();

// ════════════════════════════════════════════════════════════════
// 2. CANCELLED COUNT — the number badge shown on dashboard
//    Only counts THIS batch+section's cancellations
// ════════════════════════════════════════════════════════════════
$cancelled_count = count($notifications);
// We reuse the array we already fetched — no extra query needed.

// ════════════════════════════════════════════════════════════════
// 3. FREE AUDITORIUMS — visible to ALL students regardless of batch
//    Any approved cancellation frees its auditorium for that slot
// ════════════════════════════════════════════════════════════════
$audi_stmt = $conn->prepare("
    SELECT DISTINCT
        s.auditorium,
        s.day,
        s.start_time,
        s.end_time
    FROM cancelled_classes cc
    JOIN schedules s ON cc.schedule_id = s.id
    WHERE cc.date = ?
    ORDER BY s.start_time
");
$audi_stmt->bind_param("s", $date);
$audi_stmt->execute();
$audi_result = $audi_stmt->get_result();

$free_auditoriums = [];
while ($row = $audi_result->fetch_assoc()) {
    $free_auditoriums[] = $row;
}
$audi_stmt->close();

// ════════════════════════════════════════════════════════════════
// Final response
// ════════════════════════════════════════════════════════════════
echo json_encode([
    "date"             => $date,
    "batch_name"       => $batch_name,
    "section"          => $section,
    "cancelled_count"  => $cancelled_count,   // <-- use this for the badge number
    "notifications"    => $notifications,     // <-- only this batch+section sees these
    "free_auditoriums" => $free_auditoriums,  // <-- everyone sees these
]);

$conn->close();
?>
