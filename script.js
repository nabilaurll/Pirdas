// ================== INISIALISASI CHART ==================
const ctx = document.getElementById("monitoringChart").getContext("2d");
const chart = new Chart(ctx, {
  type: "line",
  data: {
    labels: [],
    datasets: [
      {
        label: "Suhu Udara (°C)",
        data: [],
        borderColor: "rgb(245, 87, 108)",
        backgroundColor: "rgba(245, 87, 108, 0.1)",
        tension: 0.4,
        fill: true,
      },
      {
        label: "Kelembapan (%)",
        data: [],
        borderColor: "rgb(67, 233, 123)",
        backgroundColor: "rgba(67, 233, 123, 0.1)",
        tension: 0.4,
        fill: true,
      },
      {
        label: "Suhu Kompos (°C)",
        data: [],
        borderColor: "rgb(250, 112, 154)",
        backgroundColor: "rgba(250, 112, 154, 0.1)",
        tension: 0.4,
        fill: true,
      },
      {
        label: "Gas (%)",
        data: [],
        borderColor: "rgb(79, 172, 254)",
        backgroundColor: "rgba(79, 172, 254, 0.1)",
        tension: 0.4,
        fill: true,
        yAxisID: "y1",
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: true,
    interaction: { mode: "index", intersect: false },
    plugins: { legend: { display: true, position: "top" } },
    scales: {
      y: { position: "left" },
      y1: { position: "right", grid: { drawOnChartArea: false } },
    },
  },
});

// ================== TINDAKAN PETANI (LOGIKA ASLI) ==================
function updateTindakan(suhuKompos, kelembapan, gas) {
  let tindakan = [];

  if (suhuKompos < 35)
    tindakan.push("Suhu kompos rendah → tambahkan bahan hijau dan aduk kompos");
  else if (suhuKompos > 60)
    tindakan.push("Suhu kompos tinggi → aduk kompos dan perbaiki aerasi");

  if (kelembapan < 40)
    tindakan.push("Kelembapan rendah → tambahkan bahan hijau atau sedikit air");
  else if (kelembapan > 70)
    tindakan.push(
      "Kelembapan tinggi → tambahkan bahan kering (sekam/daun kering)"
    );

  if (gas > 70) tindakan.push("Gas tinggi → aerasi buruk, aduk kompos");

  const alertBox = document.getElementById("alertMessage");
  const alertText = document.getElementById("alertText");

  // ID disesuaikan dengan HTML kamu: ledStatus & buzzerStatus
  const ledIndicator = document.getElementById("ledStatus");
  const ledBadge = document.getElementById("ledStatusText");
  const buzzerIcon = document.getElementById("buzzerIcon");
  const buzzerStatus = document.getElementById("buzzerStatus");

  if (tindakan.length === 0) {
    alertBox.style.display = "none";
    alertText.innerText = "";

    // Kondisi Normal
    ledIndicator.className = "led-indicator led-green";
    ledBadge.innerText = "Kondisi Normal";
    ledBadge.className = "status-badge badge-success";

    buzzerIcon.style.display = "none";
    buzzerStatus.innerText = "Tidak Aktif";
    buzzerStatus.className = "status-badge badge-inactive";
  } else {
    alertBox.style.display = "block";
    alertText.innerText = tindakan.join(" | ");

    // Kondisi Warning (LED MATI/MERAH)
    ledIndicator.className = "led-indicator led-red";
    ledBadge.innerText = "Tidak Aktif";
    ledBadge.className = "status-badge badge-inactive";

    // Buzzer AKTIF
    buzzerIcon.style.display = "block";
    buzzerStatus.innerText = "Aktif";
    buzzerStatus.className = "status-badge badge-danger";
  }
}

// ================== UPDATE DATA UTAMA ==================
const MAX_PERCENT = 100;

function updateData(data) {
  // Ambil waktu dari database atau waktu sekarang jika tidak ada
  const now = data.created_at
    ? data.created_at.split(" ")[1]
    : new Date().toLocaleTimeString();

  let gasPercent = parseFloat(data.gas);
  if (gasPercent > MAX_PERCENT) gasPercent = MAX_PERCENT;

  // Update Angka di Card
  document.getElementById("suhuValue").innerText = data.suhu;
  document.getElementById("gasValue").innerText = gasPercent.toFixed(2);
  document.getElementById("humidValue").innerText = data.kelembapan;
  document.getElementById("komposValue").innerText = data.suhuKompos;
  document.getElementById("lastUpdate").innerText = now;

  // Update Chart
  chart.data.labels.push(now);
  chart.data.datasets[0].data.push(data.suhu);
  chart.data.datasets[1].data.push(data.kelembapan);
  chart.data.datasets[2].data.push(data.suhuKompos);
  chart.data.datasets[3].data.push(gasPercent.toFixed(2));

  if (chart.data.labels.length > 10) {
    chart.data.labels.shift();
    chart.data.datasets.forEach((ds) => ds.data.shift());
  }

  chart.update();

  // Panggil Logika Tindakan Petani
  updateTindakan(
    parseFloat(data.suhuKompos),
    parseFloat(data.kelembapan),
    gasPercent
  );
}

// ================== FETCH DATA DARI DATABASE (DATA ASLI) ==================
function fetchSensorData() {
  fetch("api/get_latest.php")
    .then((res) => res.json())
    .then((data) => {
      // Pastikan data ada dan bukan null
      if (data && data.suhu_udara) {
        updateData({
          suhu: parseFloat(data.suhu_udara).toFixed(1),
          kelembapan: parseFloat(data.kelembapan).toFixed(1),
          suhuKompos: parseFloat(data.suhu_kompos).toFixed(1),
          gas: parseFloat(data.gas).toFixed(2),
          created_at: data.created_at, // Menggunakan waktu dari database
        });

        // Menghilangkan status "Memuat..."
        ["suhuStatus", "gasStatus", "humidStatus", "komposStatus"].forEach(
          (id) => {
            const el = document.getElementById(id);
            if (el) el.innerText = "Terkoneksi";
          }
        );
      }
    })
    .catch((err) => console.error("Koneksi API Gagal:", err));
}

// ================== INTERVAL ==================
// Hapus simulasi, langsung jalankan fetch
setInterval(fetchSensorData, 5000);
fetchSensorData(); // Jalankan pertama kali saat load
