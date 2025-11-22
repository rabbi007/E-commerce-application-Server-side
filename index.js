const express = require('express');             // Express-JS imported
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');    // Mongo-DB imported
const cors = require('cors');                   // CORS imported

const admin = require("firebase-admin");        // Firebase imported
const serviceAccount = require("./firebase_service_key.json");   // Firebase service Account

require("dotenv").config();     // dot-env imported
const app = express();          // express-js 
const port = 3000;              // service port

// Initialize Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

app.use(cors());                // enabled CORS
app.use(express.json());        // enabled express-json

// ******************************* Mongo-DB-Configuration-Start **********************

const uri = process.env.MONGO_URI;      // get the URI info from .env file

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});


async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();

    const db = client.db('E-commerce-data')        // mongo-bd database name
    const dbCollection = db.collection('products')         // mongo-db collection name
    // const count = await dbCollection.countDocuments();   // mongo-bd database count in total

    // GET API configured for: '/' (root)
    app.get('/', (req, res) => {
      res.json({
        message: "E-Commerce-Application-Server - Root Page",
        // count
      });
    });


    // Configured a GET route (/products) to fetch all products from MongoDB
    app.get('/products', async (req, res) => {
      console.log('Requesting a GET-query for all products');
      const cursor = dbCollection.find();    // Finding all products from MongoDB
      // const cursor = dbCollection.find().sort({price: 1}).limit(10); // applied sort & limit 
      const result = await cursor.toArray()
      res.send(result);
    });

    // Configured a GET route (/products/id) to fetch an individual product by MongoDB-ID 
    app.get('/products/:id', async (req, res) => {
      const id = req.params.id;
      const objectId = new ObjectId(id)
      console.log('Requesting a GET-query for Object-ID:', objectId);
      const result = await dbCollection.findOne({ _id: objectId }); // Finding data by mondo-db-id(_id)
      res.send(result);
    });

    // Configured a POST route (/products) to add a new product from client-side
    app.post('/products', async (req, res) => {
      const newProductData = req.body;
      console.log('Requesting a POST-query from Client-side:', newProductData)
      const result = await dbCollection.insertOne(newProductData); // inserting a new product from client-side
      res.send(result);
    })

    // Configured a DELETE request (/products) from Client-side and delete the requested data from Mongo-DB:
    app.delete('/products/:id', async (req, res) => {
      const id = req.params.id;
      const objectId = new ObjectId(id)
      console.log('Requesting a DELETE-query from Client-side:', objectId);
      const result = await dbCollection.deleteOne({ _id: objectId }); // Deleting the requested product
      res.send(result);
    })

    // Configured a GET request for Recent/latest 6 products in Mongo-DB:
    app.get("/latest", async (req, res) => {
      const result = await dbCollection
        .find()
        .sort({ date: -1 })
        .limit(6)
        .toArray();

      console.log('Requesting a GET-query from Client-side for 6 Latest Products');
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
    console.log("Finally!!! You successfully connected to MongoDB!");
  }
}

run().catch(console.dir);

// ******************************* Mongo-DB-Configuration-End **********************

app.listen(port, () => {
  console.log(`This app is listening on port: ${port}`);
});