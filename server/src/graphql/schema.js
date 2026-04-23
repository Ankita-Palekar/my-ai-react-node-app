const { buildSchema } = require('graphql');

const schema = buildSchema(`
  type Product {
    id: Int
    title: String
    brand: String
    price: Float
    thumbnail: String
    images: String
  }

  type AuthPayload {
    id: Int!
    email: String!
  }

  type Order {
    order_id: Int
    product_id: Int
    quantity: Int
    order_date: String
    title: String
    price: Float
    thumbnail: String
  }

  input OrderItemInput {
    productId: Int!
    quantity: Int!
  }

  type Query {
    products(search: String): [Product!]!
    orders(userId: Int!): [Order!]!
  }

  type Mutation {
    signup(email: String!, password: String!): AuthPayload!
    signin(email: String!, password: String!): AuthPayload!
    placeOrder(userId: Int!, items: [OrderItemInput!]!): Boolean!
  }
`);

module.exports = schema;
