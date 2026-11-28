
const API = "https://prices.openfoodfacts.org/api/v1/prices";
const HARGA_MIN = 1000;
const JUMLAH_HALAMAN = 3;
const UKURAN_HALAMAN = 100;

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
    const permintaan = [];

    for (let page = 1; page <= JUMLAH_HALAMAN; page++) {
      const url = `${API}?currency=IDR&size=${UKURAN_HALAMAN}&page=${page}`;
      permintaan.push(fetch(url).then(res => {
        if (!res.ok) throw new Error("Gagal mengambil data");
        return res.json();
      }));
    }

    const halaman = await Promise.all(permintaan);

    semua = halaman.flatMap(data => data.items || [])
      .filter(item => item.price >= HARGA_MIN);

    perbarui();

  } catch (err) {
    hasil.textContent = "Gagal memuat data: " + err.message;
  }
}

function namaProduk(item) {
  const p = item.product || {};

  if (p.product_name) return p.product_name;
  if (p.brands) return p.brands;
  return "Produk " + (item.product_code || "tanpa nama");
}

function namaToko(item) {
  return item.location?.osm_name || "Toko tidak diketahui";
}

function perbarui() {
  const kata = kolomCari.value.toLowerCase();

  let daftar = semua.filter(item =>
    (namaProduk(item) + " " + namaToko(item))
      .toLowerCase().includes(kata)
  );

  const urut = pilihUrut.value;

  if (urut === "murah") {
    daftar.sort((a, b) => a.price - b.price);
  }

  if (urut === "mahal") {
    daftar.sort((a, b) => b.price - a.price);
  }

  if (urut === "baru") {
    daftar.sort((a, b) =>
      (b.date || "").localeCompare(a.date || "")
    );
  }

  tampilkan(daftar);
}

function tampilkan(daftar) {
  if (daftar.length === 0) {
    hasil.textContent = "Produk tidak ditemukan.";
    return;
  }

  hasil.innerHTML = `
    <p class="jumlah-produk">
      Menampilkan ${daftar.length} produk
    </p>
    <div class="daftar-produk">
      ${daftar.map(item => {
        const p = item.product || {};
        const kota = item.location?.osm_address_city || "";
        const gambar = p.image_url || "";

        const coret = item.price_is_discounted &&
          item.price_without_discount
          ? `<span class="coret">${rupiah.format(item.price_without_discount)}</span>`
          : "";

        return `
          <div class="kartu">
            ${gambar
              ? `<img class="gambar-produk"
                  src="${gambar}"
                  alt="${namaProduk(item)}"
                  loading="lazy"
                  onerror="this.style.display='none'">`
              : `<div class="gambar-kosong">Foto tidak tersedia</div>`
            }

            <div class="isi-kartu">
              <h3>${namaProduk(item)}</h3>
              <p class="harga">${rupiah.format(item.price)} ${coret}</p>
              <p class="info">${namaToko(item)}${kota ? ", " + kota : ""}</p>
              <p class="info">${item.date || ""}</p>
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

kolomCari.addEventListener("input", perbarui);
pilihUrut.addEventListener("change", perbarui);

ambilData();
