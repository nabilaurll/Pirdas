<?php
include "koneksi.php";

$input = file_get_contents("php://input");
$data = json_decode($input, true);

if (isset($data['suhu_udara'])) {
    $suhuU = $data['suhu_udara'];
    $kelem = $data['kelembapan'];
    $suhuK = $data['suhu_kompos'];
    $gas   = $data['gas'];
    $stat  = $data['status'];
    $rekom = $data['rekomendasi'];

    // created_at tidak perlu di-insert karena otomatis CURRENT_TIMESTAMP
    $sql = "INSERT INTO sensor_data (suhu_udara, kelembapan, suhu_kompos, gas, status, rekomendasi) 
            VALUES ('$suhuU', '$kelem', '$suhuK', '$gas', '$stat', '$rekom')";

    if ($conn->query($sql)) {
        echo json_encode(["message" => "Berhasil"]);
    } else {
        echo json_encode(["error" => $conn->error]);
    }
}
$conn->close();
?>