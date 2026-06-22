# 1. Extract the zip
unzip sdet-bank.zip -d sdet-bank
cd sdet-bank

# 2. Install dependencies
npm install

# 3. Create database and push schema
npx prisma db push

# 4. Generate Prisma client
npx prisma generate

# 5. Start the app
npm run dev

<!-- After the server starts: -->

# 6. Seed test data (in a new terminal)
curl -X POST http://localhost:3000/api/seed

# 7. Open in browser
open http://localhost:3000