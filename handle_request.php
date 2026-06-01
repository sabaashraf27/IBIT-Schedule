<?php
// handle_request.php
// Admin portal calls this to approve or reject a teacher request.
// On approval of a cancel request: stores into cancelled_classes table
// so student dashboard can show the right notification.

header("Content-Type: application/json");
session_start();
require_once "../DB/config.php";

// ── Admin auth check ──────────────────────────────────────────
if (!isset($_SESSION['admin_id'])) {
    echo json_encode(["error" => "Unauthorized"]);
    exit();
}

$request_id = isset($_POST['request_id']) ? intval($_POST['request_id']) : 0;
$action     = $_POST['action'] ?? ''; // "approve" or "reject"

if (!$request_id || !in_array($action, ['approve', 'reject'])) {
    echo json_encode(["error" => "request_id and action (approve/reject) are required"]);
    exit();
}

// ── Fetch the request to check type + current status ─────────
$fetch = $conn->prepare("
    SELECT r.id, r.type, r.course, r.date, r.reason,
           r.status, r.teacher_id, r.schedule_id
    FROM requests r
    WHERE r.id = ?
");
$fetch->bind_param("i", $request_id);
$fetch->execute();
$result = $fetch->get_result();

if ($result->num_rows === 0) {
    echo json_encode(["error" => "Request not found"]);
    $fetch->close();
    $conn->close();
    exit();
}

$req = $result->fetch_assoc();
$fetch->close();

if ($req['status'] !== 'pending') {
    echo json_encode(["error" => "Request already " . $req['status']]);
    $conn->close();
    exit();
}

// ── Update request status ─────────────────────────────────────
$new_status = ($action === 'approve') ? 'approved' : 'rejected';

$upd = $conn->prepare("UPDATE requests SET status = ? WHERE id = ?");
$upd->bind_param("si", $new_status, $request_id);

if (!$upd->execute()) {
    echo json_encode(["error" => $upd->error]);
    $upd->close();
    $conn->close();
    exit();
}
$upd->close();

// ── If approved AND type is cancel_class → write to cancelled_classes ──
// This is what drives the student dashboard notification.
// Only runs if the teacher included a schedule_id when submitting.

if ($action === 'approve' && 
    in_array($req['type'], ['cancel', 'cancel_class']) && 
    $req['schedule_id']) {
    // Prevent duplicate entry for same schedule + date
    $dup = $conn->prepare("
        SELECT id FROM cancelled_classes
        WHERE schedule_id = ? AND date = ?
    ");
    $dup->bind_param("is", $req['schedule_id'], $req['date']);
    $dup->execute();
    $dup->store_result();

    if ($dup->num_rows === 0) {
        $ins = $conn->prepare("
            INSERT INTO cancelled_classes (schedule_id, teacher_id, date, reason)
            VALUES (?, ?, ?, ?)
        ");
        $ins->bind_param(
            "iiss",
            $req['schedule_id'],
            $req['teacher_id'],
            $req['date'],
            $req['reason']
        );
        if (!$ins->execute()) {
            // Status is already updated; log the insert error but don't fail
            echo json_encode([
                "success" => "Request $new_status but cancelled_classes insert failed: " . $ins->error
            ]);
            $ins->close();
            $dup->close();
            $conn->close();
            exit();
        }
        $ins->close();
    }
    $dup->close();
}

echo json_encode([
    "success"    => "Request $new_status successfully",
    "request_id" => $request_id,
    "new_status" => $new_status
]);

$conn->close();
?>
