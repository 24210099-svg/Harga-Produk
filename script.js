
const API = "https://prices.openfoodfacts.org/api/v1/prices?currency=IDR&size=100";
const HARGA_MIN = 1000;

const hasil = document.getElementById("hasil");
const kolomCari = document.getElementById("cari");
const pilihUrut = document.getElementById("urut");

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0
});

let semua = [];

async function ambilData() {
  hasil.textContent = "Sedang memuat produk...";

  try {
    const res = await fetch(API);

    if (!res.ok) {
      throw new Error("HTTP " + res.status);
    }

    const data = await res.json();

    semua = (data.items || []).filter(function (item) {
      return item.price >= HARGA_MIN;
    });
console.log("DATA PRODUK:", semua[0]);
    perbarui();

  } catch (err) {
    console.error(err);
    hasil.textContent = "Gagal memuat data: " + err.message;
  }
}

function namaProduk(item) {
  const p = item.product || {};

  if (p.product_name) return p.product_name;
  if (p.brands) return p.brands;

  return "Kode produk: " + item.product_code;
}

function namaToko(item) {
  return item.location ? item.location.osm_name || "" : "";
}

function perbarui() {
  const kata = kolomCari.value.toLowerCase();

  let daftar = semua.filter(function (item) {
    return (namaProduk(item) + " " + namaToko(item))
      .toLowerCase().includes(kata);
  });

  const urut = pilihUrut.value;

  if (urut === "murah") {
    daftar.sort((a, b) => a.price - b.price);
  }

  if (urut === "mahal") {
    daftar.sort((a, b) => b.price - a.price);
  }

  if (urut === "baru") {
    daftar.sort((a, b) => b.date.localeCompare(a.date));
  }

  tampilkan(daftar);
}

 
function tampilkan(daftar) {
  if (daftar.length === 0) {
    hasil.textContent = "Produk tidak ditemukan.";
    return;
  }

  hasil.innerHTML = daftar.map(function (item) {
    const kota = item.location
      ? item.location.osm_address_city || ""
      : "";

    const foto = item.product && item.product.image_url
      ? `<img class="gambar-produk"
              src="${item.product.image_url}"
              alt="${namaProduk(item)}"
              loading="lazy"
              onerror="this.style.display='none'">`
      : `<div class="gambar-kosong">Foto tidak tersedia</div>`;

    const coret = item.price_is_discounted && item.price_without_discount
      ? `<span class="coret">${rupiah.format(item.price_without_discount)}</span>`
      : "";

    return `
      <div class="kartu">
        ${foto}
        <div class="isi-kartu">
          <h3>${namaProduk(item)}</h3>
          <p class="harga">${rupiah.format(item.price)} ${coret}</p>
          <p class="info">${namaToko(item) || "Toko tidak diketahui"}${kota ? ", " + kota : ""}</p>
          <p class="info">${item.date || ""}</p>
        </div>
    `;
  }).join("");
}


kolomCari.addEventListener("input", perbarui);
pilihUrut.addEventListener("change", perbarui);

ambilData();
