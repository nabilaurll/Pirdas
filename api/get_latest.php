<?php
include "koneksi.php";

$q = $conn->query("SELECT * FROM sensor_data ORDER BY id DESC LIMIT 1");
$data = $q->fetch_assoc();

echo json_encode($data);
