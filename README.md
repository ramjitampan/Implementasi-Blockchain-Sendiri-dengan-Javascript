# ⛓️ Implementasi Blockchain Sendiri dengan JavaScript

<div align="center">

![Blockchain](https://img.shields.io/badge/Blockchain-Decentralized-orange?style=for-the-badge&logo=bitcoin)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow?style=for-the-badge&logo=javascript)
![Node.js](https://img.shields.io/badge/Node.js-Runtime-green?style=for-the-badge&logo=nodedotjs)
![Express](https://img.shields.io/badge/Express.js-Framework-black?style=for-the-badge&logo=express)

</div>

---

## 📋 Informasi Tugas

| Keterangan | Detail |
|---|---|
| 🎓 **Nama** | Ramzy Junfaris H |
| 🆔 **NIM** | 23343015 |
| 🏛️ **Fakultas** | Teknik Elektronika |
| 💻 **Program Studi** | Informatika |
| 👨‍🏫 **Dosen Pengampu** | Dr. Syafrijon, S.Pd., M.Kom |
| 📚 **Mata Kuliah** | Blockchain |

---

## 📖 Deskripsi Proyek

Proyek ini merupakan implementasi **Blockchain sederhana menggunakan JavaScript** dari awal (dari nol) tanpa menggunakan library blockchain eksternal. Proyek ini membangun sistem blockchain yang terdistribusi dengan beberapa node jaringan yang saling berkomunikasi melalui REST API.

Blockchain yang dibangun mencakup konsep-konsep inti seperti:
- **Proof of Work** untuk konsensus jaringan
- **Peer-to-Peer Network** dengan multiple node
- **Transaction Broadcasting** ke seluruh jaringan
- **Mining & Block Validation** pada setiap node

---

## 🏗️ Struktur Proyek

```
TugasBlockchain_Minggu14_Ramzy Junfaris H/
├── src/
│   ├── blockchain.js       # Core logic: Block & Blockchain class
│   └── api.js              # REST API endpoints (Express.js)
├── package.json
└── README.md
```

---

## ⚙️ Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| **Node.js** | Runtime JavaScript |
| **Express.js** | Web framework untuk REST API |
| **sha256** | Hashing algoritma untuk blok |
| **uuid** | Generate ID unik untuk transaksi |
| **request-promise** | HTTP request antar node |

---

## 🚀 Cara Menjalankan

### 1. Install Dependencies
```bash
npm install
```

### 2. Jalankan Semua Node (4 Terminal Berbeda)
```bash
node src/api.js 3001 http://localhost:3001
node src/api.js 3002 http://localhost:3002
node src/api.js 3003 http://localhost:3003
node src/api.js 3004 http://localhost:3004
```

---

## 🌐 API Endpoints

| Method | Endpoint | Deskripsi |
|---|---|---|
| `GET` | `/blockchain` | Menampilkan seluruh data blockchain |
| `GET` | `/mine` | Melakukan proses mining blok baru |
| `POST` | `/transaction` | Menambahkan transaksi ke pending |
| `POST` | `/transaction/broadcast` | Broadcast transaksi ke semua node |
| `POST` | `/add-block` | Menambahkan blok baru dari node lain |
| `POST` | `/register-node` | Mendaftarkan satu node baru |
| `POST` | `/register-bulk-nodes` | Mendaftarkan banyak node sekaligus |
| `POST` | `/register-and-broadcast-node` | Register & broadcast ke seluruh jaringan |

---

## 📡 Alur Penggunaan

### Step 1 — Register Semua Node
```http
POST http://localhost:3001/register-and-broadcast-node
Content-Type: application/json

{ "nodeUrl": "http://localhost:3002" }
```
> Ulangi untuk node 3003 dan 3004

### Step 2 — Broadcast Transaksi
```http
POST http://localhost:3001/transaction/broadcast
Content-Type: application/json

{
  "amount": 12,
  "sender": "Ramzy",
  "recipient": "ApaKabar"
}
```

### Step 3 — Lakukan Mining
```http
GET http://localhost:3004/mine
```

---

## 🔍 Konsep Utama

### 🔒 Proof of Work
Algoritma yang mengharuskan komputer bekerja keras untuk menemukan **nonce** yang menghasilkan hash dengan awalan `00`. Semakin sulit syaratnya, semakin aman blockchain-nya.

```javascript
while (hash.substring(0, 2) !== '00') {
   nonce++;
   hash = this.hashBlock(prevBlockHash, currentBlockData, nonce);
}
```

### 🔗 Struktur Blok
Setiap blok berisi:
- `index` — Nomor urut blok
- `timestamp` — Waktu blok dibuat
- `transactions` — Daftar transaksi dalam blok
- `nonce` — Hasil Proof of Work
- `hash` — Hash blok saat ini
- `prevBlockHash` — Hash blok sebelumnya (rantai)

### 📤 Transaction Broadcast
Setiap transaksi baru akan di-broadcast ke **semua node** dalam jaringan agar data tetap **terdistribusi dan konsisten**.

---

## 📊 Contoh Response Mining

```json
{
  "message": "Mining & broadcasting new Block successfully!",
  "newBlock": {
    "index": 3,
    "timestamp": 1779236310064,
    "transactions": [
      {
        "amount": 12,
        "sender": "Ramzy",
        "recipient": "ApaKabar",
        "id": "361411be1de242d39d4cbe057afb1c80"
      },
      {
        "amount": 1,
        "sender": "00000",
        "recipient": "nodeAddr",
        "id": "ace6bdfb30154aa4a46a2c12e168f910"
      }
    ],
    "nonce": 471,
    "hash": "002ee3e01e48d6bde3d2f04a2a7a6a99b7fac211...",
    "prevBlockHash": "002aeb94017b63a88116a101e3d91fb1f491cd3c..."
  }
}
```

---

## 📝 Catatan

- Nilai **nonce** akan berbeda setiap kali mining karena bergantung pada isi transaksi dan timestamp
- Hash selalu diawali `00` sebagai bukti Proof of Work berhasil
- Reward mining sebesar **1 BTC** diberikan otomatis ke node yang berhasil mine dengan sender `00000`

---

<div align="center">

**Fakultas Teknik Elektronika — Program Studi Informatika**  
Dibuat oleh **Ramzy Junfaris H** | NIM 23343015  
Dosen: **Dr. Syafrijon, S.Pd., M.Kom**

</div>
