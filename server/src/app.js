const express = require('express');
const cors = require('cors');

const productRoutes = require('./routes/product.routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

// Simple health route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Feature routes mounted under /api/products
app.use('/api/products', productRoutes);

// Error handler (must be after routes)
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

module.exports = app;
