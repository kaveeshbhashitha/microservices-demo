# microservices-demo

Very simple microservices demo project for learning and testing.

Architecture:

Client -> Order Service -> User Service + Product Service

## Services and Ports

- User Service: `3001`
- Product Service: `3002`
- Order Service: `3003`

## Prerequisites

- Node.js 18+ (or any recent LTS)
- npm
- MongoDB Atlas access (or any MongoDB instance)

## 1) Install Dependencies

Open 3 terminals.

Terminal 1:

```bash
cd user-service
npm install
```

Terminal 2:

```bash
cd product-service
npm install
```

Terminal 3:

```bash
cd order-service
npm install
```

All services are configured to use:

`mongodb+srv://kaveesh:kaveesh@cluster0.pbctn.mongodb.net/test_ms_db`

## 2) Run Each Service

From the `microservices-demo` folder:

Terminal 1:

```bash
cd user-service
node server.js
```

Terminal 2:

```bash
cd product-service
node server.js
```

Terminal 3:

```bash
cd order-service
node server.js
```

You should see logs showing each service started and connected to MongoDB.

## 3) Small Bootstrap UI

The order service now serves a basic Bootstrap UI:

- URL: `http://localhost:3003`
- Features:
  - Check live status of all 3 services
  - Add users
  - Add products
  - Create orders
  - View created orders
  - Delete an order

## 4) Example curl Requests

### User Service

Health check:

```bash
curl http://localhost:3001/health
```

Get all users:

```bash
curl http://localhost:3001/users
```

Get user by id:

```bash
curl http://localhost:3001/users/1
```

Create user:

```bash
curl -X POST http://localhost:3001/users -H "Content-Type: application/json" -d "{\"name\":\"Bob\"}"
```

### Product Service

Health check:

```bash
curl http://localhost:3002/health
```

Get all products:

```bash
curl http://localhost:3002/products
```

Get product by id:

```bash
curl http://localhost:3002/products/1
```

Create product:

```bash
curl -X POST http://localhost:3002/products -H "Content-Type: application/json" -d "{\"name\":\"Tablet\",\"price\":700}"
```

### Order Service

Health check:

```bash
curl http://localhost:3003/health
```

Get all orders:

```bash
curl http://localhost:3003/orders
```

Create order:

```bash
curl -X POST http://localhost:3003/orders -H "Content-Type: application/json" -d "{\"userId\":1,\"productId\":1}"
```

Delete order:

```bash
curl -X DELETE http://localhost:3003/orders/1
```

Expected response:

```json
{
  "message": "Order created",
  "order": {
    "id": 1,
    "user": { "id": 1, "name": "John" },
    "product": { "id": 1, "name": "Phone", "price": 500 }
  }
}
```

If user or product does not exist:

```json
{
  "message": "User or product not found"
}
```

If user-service or product-service is down:

```json
{
  "message": "Dependent service unavailable"
}
```

## 5) Testing with Postman

1. Start all three services.
2. Create users/products if needed:
   - `POST http://localhost:3001/users`
   - `POST http://localhost:3002/products`
3. Create a new `POST` request to `http://localhost:3003/orders`.
4. In Body -> raw -> JSON:

```json
{
  "userId": 1,
  "productId": 1
}
```

5. Click Send.
6. Test delete flow with:
   - `DELETE http://localhost:3003/orders/:id`
7. Check response and terminal logs from all services.

Try invalid data too:

- `userId` that does not exist (example: `99`)
- `productId` that does not exist (example: `99`)
- Stop user-service and send request again to see 500 error
- Call `/health` on each service to verify status endpoints

## 6) Testing with JMeter

Simple JMeter test:

1. Open JMeter.
2. Create a Test Plan.
3. Add Thread Group (for example: 5 users, ramp-up 5s, loop 2).
4. Add HTTP Request sampler:
   - Method: `POST`
   - URL: `http://localhost:3003/orders`
5. Add HTTP Header Manager:
   - `Content-Type: application/json`
6. Add request body:

```json
{
  "userId": 1,
  "productId": 1
}
```

7. Add View Results Tree listener.
8. Run test and observe:
   - Response codes
   - Response body
   - Console logs in each service

## Notes

- Data is stored in MongoDB (`test_ms_db`) through each service.
- Services are intentionally small and beginner friendly.
- All services run independently on different ports.
