require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const express = require('express');
const cors = require('cors');

const { createHandler } = require('graphql-http/lib/use/express');
const schema = require('./graphql/schema');
const rootValue = require('./graphql/resolvers');
const productRoutes = require('./routes/product.routes');
const authRoutes = require('./routes/auth.routes');
const orderRoutes = require('./routes/order.routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

// GraphQL endpoint
app.all('/graphql', createHandler({ schema, rootValue }));

// Simple health route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// REST routes (kept for compatibility)
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);

// Error handler (must be after routes)
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

module.exports = app;
