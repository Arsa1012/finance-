const form = document.getElementById("finance-form");
const tableBody = document.querySelector("#financeTable tbody");
const totalIncomeEl = document.getElementById("totalIncome");
const totalExpenseEl = document.getElementById("totalExpense");
const balanceEl = document.getElementById("balance");
const preview = document.getElementById("preview");
const camera = document.getElementById("camera");
const canvas = document.getElementById("canvas");
let finances = JSON.parse(localStorage.getItem("finances")) || [];
let chart;

// Kamera
let stream;
document.getElementById("openCamera").addEventListener("click", async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
    camera.srcObject = stream;
    camera.style.display = "block";
  } catch (err) {
    alert("Kamera tidak tersedia: " + err);
  }
});

document.getElementById("takePhoto").addEventListener("click", () => {
  if (!stream) return alert("Kamera belum dibuka!");
  const context = canvas.getContext("2d");
  canvas.width = camera.videoWidth;
  canvas.height = camera.videoHeight;
  context.drawImage(camera, 0, 0, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL("image/png");
  preview.src = dataUrl;
  preview.style.display = "block";
  camera.style.display = "none";
  // stop kamera
  stream.getTracks().forEach(track => track.stop());
});

// Tambah Data
form.addEventListener("submit", e => {
  e.preventDefault();
  const finance = {
    date: document.getElementById("date").value,
    income: Number(document.getElementById("income").value) || 0,
    incomeSource: document.getElementById("incomeSource").value,
    expense: Number(document.getElementById("expense").value) || 0,
    expenseType: document.getElementById("expenseType").value,
    expenseDesc: document.getElementById("expenseDesc").value,
    receipt: preview.src || null
  };
  finances.push(finance);
  localStorage.setItem("finances", JSON.stringify(finances));
  form.reset();
  preview.style.display = "none";
  render();
});

// Render Data
function render() {
  tableBody.innerHTML = "";
  let totalIncome = 0;
  let totalExpense = 0;

  finances.forEach((f, index) => {
    totalIncome += f.income;
    totalExpense += f.expense;

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${f.date}</td>
      <td>${formatRupiah(f.income)}</td>
      <td>${f.incomeSource}</td>
      <td>${formatRupiah(f.expense)}</td>
      <td>${f.expenseType}</td>
      <td>${f.expenseDesc}</td>
      <td>${f.receipt ? `<img src="${f.receipt}" width="50">` : "-"}</td>
      <td><button onclick="deleteData(${index})">❌</button></td>
    `;
    tableBody.appendChild(row);
  });

  totalIncomeEl.textContent = formatRupiah(totalIncome);
  totalExpenseEl.textContent = formatRupiah(totalExpense);
  balanceEl.textContent = formatRupiah(totalIncome - totalExpense);

  renderChart();
}

// Hapus Data
function deleteData(index) {
  finances.splice(index, 1);
  localStorage.setItem("finances", JSON.stringify(finances));
  render();
}

// Export CSV
document.getElementById("export").addEventListener("click", () => {
  let csv = "Tanggal,Pemasukan,Sumber, Pengeluaran,Jenis,Keterangan\n";
  finances.forEach(f => {
    csv += `${f.date},${f.income},${f.incomeSource},${f.expense},${f.expenseType},${f.expenseDesc}\n`;
  });
  const blob = new Blob([csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "finances.csv";
  link.click();
});

// Reset Data
document.getElementById("reset").addEventListener("click", () => {
  if (confirm("Hapus semua data?")) {
    finances = [];
    localStorage.removeItem("finances");
    render();
  }
});

// Grafik
function renderChart() {
  if (chart) chart.destroy();
  const ctx = document.getElementById("financeChart").getContext("2d");
  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: finances.map(f => f.date),
      datasets: [
        {
          label: "Pemasukan",
          data: finances.map(f => f.income),
          backgroundColor: "#10b981"
        },
        {
          label: "Pengeluaran",
          data: finances.map(f => f.expense),
          backgroundColor: "#ef4444"
        }
      ]
    }
  });
}

// Format Rupiah
function formatRupiah(num) {
  return num.toLocaleString("id-ID", { style: "currency", currency: "IDR" });
}

render();
