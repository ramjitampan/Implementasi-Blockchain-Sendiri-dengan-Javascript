const express = require('express');
const app = express();

app.use(express.json());

const { v4: uuidv4 } = require('uuid');
const nodeAddr = uuidv4().split('-').join('');

const reqPromise = require('request-promise');

const Blockchain = require('../src/blockchain');

const port = process.argv[2];
const currentNodeUrl = process.argv[3];

const bitcoin = new Blockchain();

bitcoin.networkNodes = bitcoin.networkNodes || [];
bitcoin.nodeUrl = currentNodeUrl;


// Menampilkan seluruh data blockchain
app.get('/blockchain', function (req, res) {
   res.send(bitcoin);
});


// Menambahkan transaksi baru 
app.post('/transaction', function (req, res) {
   const transaction = req.body;
   const blockIndex = bitcoin.addTransactionToPendingTransactions(transaction);

   res.json({
      message: `Transaction will be added to block with index: ${blockIndex}`
   });
});


// Broadcast transaksi ke semua node 
app.post('/transaction/broadcast', function (req, res) {
   const transaction = bitcoin.makeNewTransaction(
      req.body.amount,
      req.body.sender,
      req.body.recipient
   );

   bitcoin.addTransactionToPendingTransactions(transaction);

   const requests = [];
   bitcoin.networkNodes.forEach(networkNode => {
      const requestOptions = {
         uri: networkNode + '/transaction',
         method: 'POST',
         body: transaction,
         json: true
      };

      requests.push(reqPromise(requestOptions));
   });

   Promise.all(requests)
      .then(data => {
         res.json({
            message: 'Creating and broadcasting Transaction successfully!'
         });
      });
});


// Menambahkan blok baru dari node lain (ditambahkan sesuai modul)
app.post('/add-block', function (req, res) {
   const block = req.body.newBlock;
   const latestBlock = bitcoin.getLatestBlock();

   if (
      (latestBlock.hash === block.prevBlockHash) &&
      (block.index === latestBlock.index + 1)
   ) {
      bitcoin.chain.push(block);
      bitcoin.pendingTransactions = [];

      res.json({
         message: 'Add new Block successfully!',
         newBlock: block
      });
   } else {
      res.json({
         message: 'Cannot add new Block!',
         newBlock: block
      });
   }
});


// Melakukan proses mining + broadcast 
app.get('/mine', function (req, res) {
   const latestBlock = bitcoin.getLatestBlock();
   const prevBlockHash = latestBlock.hash;
   const currentBlockData = {
      transactions: bitcoin.pendingTransactions,
      index: latestBlock.index + 1
   };

   const nonce = bitcoin.proofOfWork(prevBlockHash, currentBlockData);
   const blockHash = bitcoin.hashBlock(prevBlockHash, currentBlockData, nonce);

   const newBlock = bitcoin.createNewBlock(nonce, prevBlockHash, blockHash);

   // Broadcast blok baru ke semua node
   const requests = [];
   bitcoin.networkNodes.forEach(networkNode => {
      const requestOptions = {
         uri: networkNode + '/add-block',
         method: 'POST',
         body: { newBlock: newBlock },
         json: true
      };

      requests.push(reqPromise(requestOptions));
   });

   Promise.all(requests)
      .then(data => {
         // Reward untuk miner
         const requestOptions = {
            uri: bitcoin.nodeUrl + '/transaction/broadcast',
            method: 'POST',
            body: {
               amount: 1,
               sender: '00000',
               recipient: nodeAddr
            },
            json: true
         };

         return reqPromise(requestOptions);
      })
      .then(data => {
         res.json({
            message: 'Mining & broadcasting new Block successfully!',
            newBlock: newBlock
         });
      });
});


// Endpoint register-node
app.post('/register-node', function (req, res) {
   const nodeUrl = req.body.nodeUrl;

   if (!nodeUrl) {
      return res.status(400).json({
         message: 'nodeUrl is required!'
      });
   }

   if (
      (bitcoin.networkNodes.indexOf(nodeUrl) === -1) &&
      (bitcoin.nodeUrl !== nodeUrl)
   ) {
      bitcoin.networkNodes.push(nodeUrl);

      res.json({
         message: 'A node registers successfully!'
      });
   } else {
      res.json({
         message: 'This node cannot register!'
      });
   }
});


// Endpoint register-bulk-nodes
app.post('/register-bulk-nodes', function (req, res) {
   const networkNodes = req.body.networkNodes;

   if (!networkNodes || !Array.isArray(networkNodes)) {
      return res.status(400).json({
         message: 'networkNodes must be an array!'
      });
   }

   networkNodes.forEach(nodeUrl => {
      if (
         (bitcoin.networkNodes.indexOf(nodeUrl) === -1) &&
         (bitcoin.nodeUrl !== nodeUrl)
      ) {
         bitcoin.networkNodes.push(nodeUrl);
      }
   });

   res.json({
      message: 'Registering bulk successfully!'
   });
});


// Endpoint register-and-broadcast-node
app.post('/register-and-broadcast-node', function (req, res) {
   const nodeUrl = req.body.nodeUrl;

   if (!nodeUrl) {
      return res.status(400).json({
         message: 'nodeUrl is required!'
      });
   }

   if (bitcoin.networkNodes.indexOf(nodeUrl) === -1) {
      bitcoin.networkNodes.push(nodeUrl);
   }

   const registerNodes = [];

   bitcoin.networkNodes.forEach(networkNode => {
      const requestOptions = {
         uri: networkNode + '/register-node',
         method: 'POST',
         body: { nodeUrl: nodeUrl },
         json: true
      };

      registerNodes.push(reqPromise(requestOptions));
   });

   Promise.all(registerNodes)
      .then(data => {
         const bulkRegisterOptions = {
            uri: nodeUrl + '/register-bulk-nodes',
            method: 'POST',
            body: {
               networkNodes: [
                  ...bitcoin.networkNodes,
                  bitcoin.nodeUrl
               ]
            },
            json: true
         };

         return reqPromise(bulkRegisterOptions);
      })
      .then(data => {
         res.json({
            message: 'A node registers with network successfully!'
         });
      })
      .catch(err => {
         res.status(500).json({
            message: 'Failed to register node to network!',
            error: err.message
         });
      });
});


// Menjalankan server
app.listen(port, function () {
   console.log(`> listening on port ${port}...`);
});