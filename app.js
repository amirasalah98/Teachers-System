const express = require('express');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const csrf = require('csurf');
const fs = require('fs/promises');
const bodyParser = require('body-parser');
const router = require('./routes/routes');

dotenv.config();

const app = express();

// Middleware
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieParser());
app.use(bodyParser.json());

const csrfProtection = csrf({ cookie: true });
app.use(csrfProtection);

// Connect to MongoDB and import data if needed
async function importDataIfNeeded() {
  const Teacher = mongoose.connection.db.collection('teachers');
  const existing = await Teacher.countDocuments();

  if (existing === 0) {
    const jsonData = await fs.readFile('teacherTable.json', 'utf-8');
    const parsedData = JSON.parse(jsonData);
    await Teacher.insertMany(parsedData);
    console.log('✅ Teacher data seeded');
  } else {
    console.log('⚠️ Teacher data already exists. Skipping seed.');
  }
}

mongoose.connect(process.env.URI)
  .then(async () => {
    console.log('✅ Connected to MongoDB via Mongoose');
    await importDataIfNeeded();
    // Mount routes AFTER DB connection and before server starts
    app.use('/', router);
    app.listen(3000, () => console.log('🚀 Server running on port 3000'));
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err);
    process.exit(1);
  });

// CSRF error handler
app.use((err, req, res, next) => {
  if (err.code === 'EBADCSRFTOKEN') {
    return res.status(403).send('Form tampered with. CSRF token invalid.');
  }
  next(err);
});

// General error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.stack);
  res.status(500).send('Something went wrong!');
});

// async function connectDB(){
//     try{
//         await client.connect()
//     const db = client.db('table');  
//     collection = db.collection('teachers'); 
//     console.log('Connected to mongoDB')
//     } catch (error){
//         console.log('Error connecting to mongoDB',error)
//     }
// }
// async function insertToDatabase(data) {
//     try{
//     if (Array.isArray(data)) {
//       await collection.insertMany(data);
//     } else {
//       await collection.insertOne(data);
//     }
//       console.log('Inserting to DB:', data); // ✅ expects JS object

//     } catch (error) {
//     console.error('Error inserting to DB:', error);
//   }
// }

// async function loadAndInsertData() {
//   try {
//     const jsonData = await fs.readFile('teacherTable.json', 'utf-8');
//     const parsedData = JSON.parse(jsonData);
//     await insertToDatabase(parsedData); // ✅ correct
//   } catch (error) {
//     console.error('Error reading or inserting data:', error);
//   }
// }

// connectDB()
// .then(async()=>{
//    await loadAndInsertData()
//     // .then(()=>{
//       app.use((req,res,next)=>{
//         req.collection=collection
//         next()
//       })
//   // })
//      const router = require('./routes/routes');
//     app.use('/', router); 
// app.listen(3000,()=>{
//     console.log('Server is running on port 3000');
// })
// })
// .catch(console.error)
// process.on('SIGINT', async () => {
//   await client.close();
//   console.log('MongoDB connection closed');
//   process.exit(0);
// });
// app.use((err, req, res, next) => {
//   console.error(err.stack);
//   res.status(500).send('Something went wrong!');
// });
