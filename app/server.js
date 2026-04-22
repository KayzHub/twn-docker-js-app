var express = require('express');
var path = require('path');
var fs = require('fs');
var { MongoClient } = require('mongodb');
var app = express();

var mongoUrl =
  process.env.MONGO_URL ||
  'mongodb://admin:password@3.238.125.150:27017/?authSource=admin';
var dbName = process.env.MONGO_DB || 'user-account';
var collectionName = 'users';

app.use(express.json());


app.get('/', function (req, res) {
    res.sendFile(path.join(__dirname, "index.html"));
  });

app.get('/profile-picture', function (req, res) {
  let img = fs.readFileSync(path.join(__dirname, "images/profile-1.jpg"));
  res.writeHead(200, {'Content-Type': 'image/jpg' });
  res.end(img, 'binary');
});

function defaultProfile() {
  return {
    name: 'Anna Smith',
    email: 'anna.smith@example.com',
    interests: 'coding'
  };
}

function profileCollection(client) {
  return client.db(dbName).collection(collectionName);
}

async function start() {
  var client = new MongoClient(mongoUrl);
  await client.connect();

  app.get('/profile', async function (req, res) {
    try {
      var doc = await profileCollection(client).findOne({ _id: 'profile' });
      res.json(doc ? { name: doc.name, email: doc.email, interests: doc.interests } : defaultProfile());
    } catch (err) {
      res.status(500).json({ error: 'Failed to load profile' });
    }
  });

  app.post('/profile', async function (req, res) {
    var body = req.body || {};
    var doc = {
      _id: 'profile',
      name: body.name || '',
      email: body.email || '',
      interests: body.interests || ''
    };

    try {
      await profileCollection(client).updateOne({ _id: 'profile' }, { $set: doc }, { upsert: true });
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: 'Failed to save profile' });
    }
  });

  app.listen(3000, function () {
    console.log("app listening on port 3000!");
  });
}

start().catch(function (err) {
  console.error('Failed to start server:', err);
  process.exit(1);
});
