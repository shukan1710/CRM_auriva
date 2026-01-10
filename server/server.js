const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const activityRoutes = require('./routes/activityRoutes');




// IMPORT THE ROUTE FILE HERE (New Line 1)
const leadRoutes = require('./routes/leadRoutes'); 

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/leads', leadRoutes); 
app.use('/api/activities', activityRoutes); // <--- ADD THIS LINE
app.use('/api/auth', require('./routes/authRoutes')); // <--- NEW: Auth Routes


app.get('/', (req, res) => {
  res.send('Auriva CRM API is running...');
});

// At the bottom of server.js
const PORT = process.env.PORT || 8000; // Changed backup to 8000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


