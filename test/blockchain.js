const Blockchain = require('../src/blockchain');

function mine(blockChain) {
   console.log('>>> Mining............');

   const latestBlock = blockChain.getLatestBlock();

   const prevBlockHash = latestBlock.hash;

   const currentBlockData = {
      transactions: blockChain.pendingTransactions,
      index: latestBlock.index + 1
   };

   const nonce = blockChain.proofOfWork(
      prevBlockHash,
      currentBlockData
   );

   const blockHash = blockChain.hashBlock(
      prevBlockHash,
      currentBlockData,
      nonce
   );

   // Reward untuk proses mining
   blockChain.makeNewTransaction(1, '00000', 'miningNode');

   console.log(
      '>>> Create new Block:\n',
      blockChain.createNewBlock(
         nonce,
         prevBlockHash,
         blockHash
      )
   );
}

const bitcoin = new Blockchain();

console.log('>>> Create new Blockchain:\n', bitcoin);

bitcoin.makeNewTransaction(120, 'IPUNG', 'ARIF');

mine(bitcoin);

bitcoin.makeNewTransaction(1120, 'IPUNG', 'WICAK');
bitcoin.makeNewTransaction(300, 'IMAM', 'AGUS');
bitcoin.makeNewTransaction(2700, 'SLAMET', 'IMAM');

mine(bitcoin);

console.log(
   '>>> Current Blockchain Data:\n',
   bitcoin
);

