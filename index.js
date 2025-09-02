const crypto = require("crypto");

class Block {
  constructor(timestamp, transactions, previousHash = "") {
    this.timestamp = timestamp;
    this.transactions = transactions;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    return crypto
      .createHash("sha256")
      .update(
        this.timestamp +
          JSON.stringify(this.transactions) +
          this.previousHash +
          this.nonce
      )
      .digest("hex");
  }

  mineBlock(difficulty) {
    while (this.hash.substring(0, difficulty) !== "0".repeat(difficulty)) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
    console.log(`✅ Block berhasil ditambang: ${this.hash}`);
  }
}

class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = 3; // coba dulu dengan 3 biar cepat
    this.pendingTransactions = []; // transaksi menunggu konfirmasi
    this.miningReward = 50; // reward untuk miner
  }

  createGenesisBlock() {
    return new Block(Date.now().toString(), "Genesis Block", "0");
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  // Tambah transaksi baru
  createTransaction(transaction) {
    this.pendingTransactions.push(transaction);
  }

  // Mining block baru + kasih reward ke miner
  minePendingTransactions(minerAddress) {
    const block = new Block(Date.now().toString(), this.pendingTransactions, this.getLatestBlock().hash);
    block.mineBlock(this.difficulty);

    console.log(`💎 Miner ${minerAddress} mendapatkan reward ${this.miningReward} koin!`);

    this.chain.push(block);

    // setelah mining, pendingTransactions direset dan kasih reward ke miner
    this.pendingTransactions = [
      { dari: "system", ke: minerAddress, jumlah: this.miningReward }
    ];
  }

  // Cek saldo address
  getBalanceOfAddress(address) {
    let balance = 0;

    for (const block of this.chain) {
      if (Array.isArray(block.transactions)) {
        for (const trans of block.transactions) {
          if (trans.dari === address) balance -= trans.jumlah;
          if (trans.ke === address) balance += trans.jumlah;
        }
      }
    }

    return balance;
  }

  isChainValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      if (currentBlock.hash !== currentBlock.calculateHash()) {
        return false;
      }

      if (currentBlock.previousHash !== previousBlock.hash) {
        return false;
      }
    }
    return true;
  }
}

// ====== Coba Jalankan ======
let myChain = new Blockchain();

// Tambah transaksi
myChain.createTransaction({ dari: "mardin", ke: "ardin", jumlah: 100 });

console.log("🚀 Mulai mining oleh 'mardinMiner'...");
myChain.minePendingTransactions("mardinMiner");

console.log("💰 Saldo mardinMiner:", myChain.getBalanceOfAddress("mardinMiner"));

console.log(JSON.stringify(myChain, null, 2))