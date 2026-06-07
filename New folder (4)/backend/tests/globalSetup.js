const { MongoMemoryServer } = require('mongodb-memory-server');

module.exports = async () => {
  if (process.env.MONGO_URI && process.env.USE_MEMORY_MONGO !== 'true') {
    return;
  }

  const mongod = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongod.getUri('foodflow_test');
  global.__MONGOD__ = mongod;
};
