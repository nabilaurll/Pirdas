<?php
$host = "localhost";
$user = "root";
$pass = "";
$db   = "iot_kompos";

$conn = new mysqli($host, $user, $pass, $db);
if ($conn->connect_error) {
  die("Koneksi gagal");
}
?>
