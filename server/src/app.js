const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
res.json({
status: 'OK',
message: 'EventSphere API is running'
});
});

module.exports = app;
