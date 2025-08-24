require("@nomicfoundation/hardhat-toolbox");
const path = require("path");

module.exports = {
  solidity: "0.8.21",
  defaultNetwork: "localhost8545",
  networks: {
    localhost8545: {
      url: "http://127.0.0.1:8545",
      chainId: 1337,
    },
    // In case your Ganache/Truffle is running on 9545 (Truffle default)
    "truffle-dev": {
      url: "http://127.0.0.1:9545",
      chainId: 1337,
    },
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
};
