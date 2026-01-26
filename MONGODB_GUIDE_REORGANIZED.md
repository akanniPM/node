# MongoDB Query Guide - Basic to Advanced

---

## 0. Database vs Collection Concepts

### What is a Database?
**Database** is the top-level container that holds multiple collections. Think of it like a folder on your computer.

```javascript
// Connect to a specific database
use myAppDatabase

// This database can contain multiple collections like:
// - users
// - products
// - orders
// - posts
```

### What is a Collection?
**Collection** is like a table in SQL. It holds multiple documents (records). Think of it like a file inside a folder.

```javascript
// Collections are flexible - documents don't need the same structure
db.users.insertOne({ name: "John", age: 25 })
db.users.insertOne({ name: "Jane", email: "jane@example.com" })  // Different fields!
```

### Types of Collections

#### Regular Collection (Default)
```javascript
// Standard collection - stores unlimited documents
db.createCollection('users')

// Or implicitly created when you insert:
db.users.insertOne({ name: "John" })  // 'users' collection auto-created
```

#### Capped Collection (Fixed Size)
**When to use:** Capped collections are useful for log files or time-series data where you only need recent data.
```javascript
// Create a capped collection with max size and max documents
// size: 1000000 (1MB limit) - when full, oldest documents are automatically deleted
// max: 100 (max 100 documents) - whichever limit is hit first applies
db.createCollection('teacher', { capped: true, size: 1000000000, max: 100 })

// Once full, new inserts automatically remove oldest documents
db.teacher.insertOne({ name: "Mr. Smith", subject: "Math" })  // If 100 docs exist, oldest doc is deleted

// Capped collections maintain insertion order
db.teacher.find({}).sort({ $natural: -1 })  // Get documents in reverse insertion order
```

---

## 1. Insert (Basic CRUD)

### INSERT - Add documents to collection
**Note:** MongoDB automatically creates an `_id` field if you don't provide one.

```javascript
// Insert one document - Add a single new user
db.user.insertOne({
  name: "John Doe",
  email: "john@example.com",
  age: 28,
  fullTime: true,
  createdAt: new Date()
})

// Insert multiple documents - Add several users at once (faster than insertOne multiple times)
db.user.insertMany([
  { name: "Alice", age: 25, fullTime: true },
  { name: "Bob", age: 22, fullTime: false },
  { name: "Charlie", age: 30, fullTime: true }
])
```

### Complete User Document Example
**This shows all the fields you might want in a user document:**
```javascript
db.user.insertOne({
  _id: ObjectId(),
  name: "Jane Smith",
  email: "jane@example.com",
  age: 26,
  fullTime: true,
  salary: 75000,
  status: "active",
  hobbies: ["reading", "coding", "gaming"],
  address: {
    street: "123 Main St",
    city: "New York",
    zipCode: "10001"
  },
  createdAt: new Date(),
  updatedAt: new Date()
})
```

---

## 2. Find - Basic Queries

### FIND - Query documents

```javascript
// Find all documents - Retrieves every user in the collection
db.user.find({})

// Find with conditions - Get only active users
db.user.find({ status: "active" })

// Find with multiple conditions - Get active AND full-time users
db.user.find({ status: "active", fullTime: true })

// Find one document - Returns first match only
db.user.findOne({ name: "John" })
```

---

## 3. Comparison Operators

Use comparison operators to compare field values.

| Operator | Meaning | Example |
|----------|---------|---------|
| `$eq` | Equal to (exact match) | `{ age: { $eq: 25 } }` |
| `$ne` | Not equal to (opposite of match) | `{ status: { $ne: "inactive" } }` |
| `$gt` | Greater than (for numbers/dates) | `{ age: { $gt: 18 } }` |
| `$gte` | Greater than or equal to (for numbers/dates) | `{ age: { $gte: 18 } }` |
| `$lt` | Less than (for numbers/dates) | `{ age: { $lt: 30 } }` |
| `$lte` | Less than or equal to (for numbers/dates) | `{ age: { $lte: 22 } }` |
| `$in` | Matches any value in an array (like OR for values) | `{ status: { $in: ["active", "pending"] } }` |
| `$nin` | Does not match any value in an array (opposite of $in) | `{ status: { $nin: ["banned", "deleted"] } }` |

### Examples
**Note:** You can omit `$eq` and write `{ status: "active" }` instead - it's the same thing!
```javascript
// Equal to - Find users with exact status match
db.user.find({ status: { $eq: "active" } })

// Not equal to - Find all users except inactive ones
db.user.find({ status: { $ne: "inactive" } })

// Greater than - Find expensive products (price over $100)
db.product.find({ price: { $gt: 100 } })

// Greater than or equal to - Find adults (18+)
db.user.find({ age: { $gte: 18 } })

// Less than - Find younger users (under 30)
db.user.find({ age: { $lt: 30 } })

// Less than or equal to - Find young users (22 or younger)
db.user.find({ age: { $lte: 22 } })

// In - Find users with specific statuses (like multiple exact matches)
db.user.find({ status: { $in: ["active", "pending"] } })

// Not in - Find users excluding banned/deleted (opposite of $in)
db.user.find({ status: { $nin: ["banned", "deleted"] } })

// Complex example: Find users in age range 18-65
db.user.find({ age: { $gte: 18, $lte: 65 } })
```

---

## 4. Logical Operators

Use logical operators to combine multiple conditions in queries.

### `$and` - Match all conditions (implicit by default)
**When to use:** Use when you need ALL conditions to be true. This is the default behavior when you write multiple conditions.
```javascript
// Find users who are full-time AND age 22 or younger
db.user.find({ fullTime: true, age: { $lte: 22 } })

// Explicit $and
db.user.find({ $and: [{ fullTime: true }, { age: { $lte: 22 } }] })
```

### `$or` - Match any condition
**When to use:** Use when you want to find documents where AT LEAST ONE of multiple conditions is true. Great for finding flexible matches.

**Important:** `find()` takes a **filter object** `{}` as input and **returns an array** of documents. The `{}` is NOT the output - it's the input parameter!
```javascript
// Find users who are either full-time OR age 22 or younger
// {} = filter object (input)
// $or: [...] = operator with array of conditions
// Returns: Array of matching documents
db.user.find({ $or: [{ fullTime: true }, { age: { $lte: 22 } }] })

// Find products that are either in stock OR on sale
db.product.find({ $or: [{ inStock: true }, { onSale: true }] })

// Why does $or need an array?
// Because it checks if ANY of the conditions in the array are true
// Condition 1: fullTime: true
// Condition 2: age: { $lte: 22 }
// Return docs where EITHER condition is true
```

### `$not` - Negate a condition
**When to use:** Use when you want the opposite of a condition. Useful for exclusion queries.
```javascript
// Find users who are NOT full-time
db.user.find({ fullTime: { $not: { $eq: true } } })

// Find users who are not 25 years old
db.user.find({ age: { $not: { $eq: 25 } } })
```

### `$nor` - Match none of the conditions
**When to use:** Use when you want documents that match NONE of the conditions. Opposite of `$or`.
```javascript
// Find users who are neither full-time NOR age 22 or younger
db.user.find({ $nor: [{ fullTime: true }, { age: { $lte: 22 } }] })
```

---

## 5. Sorting, Limiting & Pagination

### SORT - Order results

```javascript
// Sort ascending (1) - Arrange from smallest to largest or A to Z
db.user.find({}).sort({ age: 1 })        // youngest first
db.user.find({}).sort({ name: 1 })       // A-Z alphabetically

// Sort descending (-1) - Arrange from largest to smallest or Z to A
db.user.find({}).sort({ age: -1 })       // oldest first
db.user.find({}).sort({ salary: -1 })    // highest salary first

// Sort by multiple fields - Sort by primary, then secondary field
db.user.find({}).sort({ status: 1, age: -1 })  // status A-Z, then within each status, age oldest first
```

### LIMIT - Restrict number of results
**When to use:** Use to avoid loading too much data. Important for performance with large collections.

```javascript
// Get only first 10 documents - Load just 10 users (useful for performance)
db.user.find({}).limit(10)

// Get first 5 active users - Limit active users to 5
db.user.find({ status: "active" }).limit(5)

// Get 10 youngest users - Combine sort and limit
db.user.find({}).sort({ age: 1 }).limit(10)
```

### SKIP - Skip documents
**When to use:** Skip is used for pagination. Skip N items to show the next page.

```javascript
// Skip first 10 documents - Get results 11-20 (page 2 if 10 items per page)
db.user.find({}).skip(10).limit(10)

// Page 2 with 10 items per page - Skip 10 items, show next 10
db.user.find({}).skip(10).limit(10)

// Page 3 with 10 items per page - Skip 20 items, show next 10 (results 21-30)
db.user.find({}).skip(20).limit(10)
```

### Complete Example
```javascript
// Get page 2 of active users (10 per page), sorted by name - Skip first 10, get next 10, sorted A-Z
db.user.find({ status: "active" })
  .sort({ name: 1 })
  .skip(10)
  .limit(10)
```

---

## 6. Update Operations

### UPDATE - Modify documents

#### `updateOne` - Update first matching document
**When to use:** When you want to change specific fields of one document. Use `$set` to change values.
```javascript
// Update a single user's email - Modify just the email field
db.user.updateOne(
  { _id: ObjectId("123abc") },
  { $set: { email: "newemail@example.com" } }
)

// Increment age by 1 - Use $inc to add/subtract from numbers
db.user.updateOne(
  { _id: ObjectId("123abc") },
  { $inc: { age: 1 } }
)
```

#### `updateMany` - Update all matching documents
**When to use:** When you need to change the same fields across multiple documents (bulk update).
```javascript
// Update all inactive users to have status "deleted" - Bulk update inactive users
db.user.updateMany(
  { status: "inactive" },
  { $set: { status: "deleted" } }
)

// Give all full-time employees a $1000 raise - Bulk increment salary
db.user.updateMany(
  { fullTime: true },
  { $inc: { salary: 1000 } }
)
```

#### Update Operators
```javascript
// $set - Change field values (most common)
{ $set: { name: "John" } }

// $inc - Add/subtract numbers from a field
{ $inc: { age: 1, score: 5 } }

// $push - Add an item to an array field
{ $push: { hobbies: "gaming" } }

// $pull - Remove an item from an array field
{ $pull: { hobbies: "gaming" } }

// $unset - Delete a field completely
{ $unset: { tempField: "" } }
```

---

## 7. Delete Operations

### DELETE - Remove documents
**Note:** Be careful with delete operations - they're permanent! Always test your filter first.

```javascript
// Delete one document that matches - Use when you want to remove a specific user
db.user.deleteOne({ _id: ObjectId("123abc") })

// Delete all documents that match - Use to remove multiple users at once (e.g., delete all inactive accounts)
db.user.deleteMany({ status: "inactive" })

// Delete all documents - WARNING: This removes everything! Only use if you're sure
db.user.deleteMany({})
```

---

## 8. Indexing (Advanced)

**What is an Index?** An index is like a bookmark in a book. Instead of reading every page (document), MongoDB can jump directly to what you're looking for, making queries much faster.

### Why Use Indexes?
- **Faster queries** - Don't scan all documents
- **Better performance** - Especially with large collections (millions of documents)
- **Trade-off** - Indexes use disk space and slow down writes slightly

### Create an Index
**Syntax:** `db.collection.createIndex({fieldName: direction})`
- `1` = ascending order (A-Z, 0-9)
- `-1` = descending order (Z-A, 9-0)

```javascript
// Create an index on the name field (ascending)
db.users.createIndex({ name: 1 })

// Create an index on salary (descending - highest first)
db.users.createIndex({ salary: -1 })

// Create a compound index on multiple fields
// First sort by status (A-Z), then by age (oldest first)
db.users.createIndex({ status: 1, age: -1 })

// Create a unique index - no duplicate values allowed
db.users.createIndex({ email: 1 }, { unique: true })

// Create a sparse index - only indexes documents that have this field
db.users.createIndex({ phone: 1 }, { sparse: true })
```

### View Existing Indexes
**What it does:** Lists all indexes on a collection (every collection has at least `_id` index by default)

```javascript
// Get all indexes on the users collection
db.users.getIndexes()

// Output example:
// [
//   { key: { _id: 1 }, name: "_id_" },
//   { key: { name: 1 }, name: "name_1" },
//   { key: { salary: -1 }, name: "salary_-1" }
// ]
```

### Delete an Index
```javascript
// Drop a specific index by name
db.users.dropIndex("name_1")

// Drop all indexes except _id (this recreates default _id index)
db.users.dropIndexes()
```

### Analyze Query Performance with Explain

**What it does:** Shows how MongoDB executes your query - whether it uses an index, how many documents were examined, etc.

```javascript
// See query execution statistics
db.users.find({ name: "larry" }).explain("executionStats")

// Output shows:
// executionStage: {
//   stage: "COLLSCAN"  // or "IXSCAN" if using index
//   docsExamined: 1000  // documents MongoDB had to look at
//   executionTimeMillis: 45
//   ...
// }
```

### COLLSCAN vs IXSCAN
```javascript
// WITHOUT INDEX - COLLSCAN (Collection Scan) - Slow! ❌
db.users.find({ name: "larry" }).explain("executionStats")
// Examines ALL 1,000,000 documents to find "larry"

// WITH INDEX - IXSCAN (Index Scan) - Fast! ✅
db.users.createIndex({ name: 1 })
db.users.find({ name: "larry" }).explain("executionStats")
// Jumps directly to "larry" using the index - much faster!
```

### Complete Indexing Example
```javascript
// Step 1: Insert test data
db.users.insertMany([
  { name: "Alice", email: "alice@example.com", age: 25 },
  { name: "Bob", email: "bob@example.com", age: 30 },
  { name: "Charlie", email: "charlie@example.com", age: 35 }
])

// Step 2: Find without index (slow with millions of docs)
db.users.find({ name: "Alice" }).explain("executionStats")
// Shows COLLSCAN - examines many documents

// Step 3: Create an index
db.users.createIndex({ name: 1 })

// Step 4: Find with index (fast!)
db.users.find({ name: "Alice" }).explain("executionStats")
// Shows IXSCAN - jumps to Alice directly

// Step 5: View all indexes
db.users.getIndexes()
```

---

## 9. Connecting DB to Frontend (React)

### Backend Setup (Node.js/Express)

#### Install dependencies
```bash
npm install express mongoose cors dotenv
```

#### `.env` file
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname
PORT=5000
```

#### `server.js` or `index.js`
```javascript
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB error:", err));

// User Schema
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  age: Number,
  fullTime: Boolean,
  status: String
});

const User = mongoose.model("User", userSchema);

// API Routes

// GET all users - Endpoint to fetch every user in database
app.get("/api/users", async (req, res) => {
  try {
    const users = await User.find({});
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET users with filters - Endpoint with custom query (full-time OR age 22 or younger)
app.get("/api/users/filter", async (req, res) => {
  try {
    const users = await User.find({
      $or: [{ fullTime: true }, { age: { $lte: 22 } }]
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET single user by ID - Fetch one user using their unique ID
app.get("/api/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create new user - Add a new user to database (receives data from React form)
app.post("/api/users", async (req, res) => {
  try {
    const newUser = new User(req.body);
    await newUser.save();
    res.status(201).json(newUser);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT update user - Modify an existing user's data
app.put("/api/users/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE user - Remove a user from the database
app.delete("/api/users/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
```

### Frontend Setup (React)

#### Install Axios
```bash
npm install axios
```

#### React Component Example
```javascript
import React, { useState, useEffect } from "react";
import axios from "axios";

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch all users when component first loads
  useEffect(() => {
    fetchUsers();
  }, []);

  // Function to get all users from backend
  const fetchUsers = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/users");
      setUsers(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching users:", error);
      setLoading(false);
    }
  };

  // Get filtered users using the filter endpoint - Shows only full-time or young users
  const fetchFilteredUsers = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/users/filter");
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching filtered users:", error);
    }
  };

  // Create new user - Send form data to backend to insert into database
  const createUser = async (userData) => {
    try {
      const response = await axios.post("http://localhost:5000/api/users", userData);
      setUsers([...users, response.data]);
    } catch (error) {
      console.error("Error creating user:", error);
    }
  };

  // Update user - Send modified user data to backend
  const updateUser = async (id, updatedData) => {
    try {
      const response = await axios.put(`http://localhost:5000/api/users/${id}`, updatedData);
      setUsers(users.map(user => user._id === id ? response.data : user));
    } catch (error) {
      console.error("Error updating user:", error);
    }
  };

  // Delete user - Send delete request to backend, then remove from React state
  const deleteUser = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/users/${id}`);
      setUsers(users.filter(user => user._id !== id));
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h1>Users</h1>
      <button onClick={fetchUsers}>All Users</button>
      <button onClick={fetchFilteredUsers}>Full-Time or Age ≤ 22</button>

      <ul>
        {users.map(user => (
          <li key={user._id}>
            {user.name} - Age: {user.age} - Full-Time: {user.fullTime ? "Yes" : "No"}
            <button onClick={() => deleteUser(user._id)}>Delete</button>
          </li>
        ))}
      </ul>

      <button onClick={() => createUser({ name: "New User", age: 25, fullTime: true })}>
        Add User
      </button>
    </div>
  );
};

export default UserList;
```

---

## Quick Reference

| Task | Query |
|------|-------|
| Connect to database | `use databaseName` |
| Create regular collection | `db.createCollection('name')` |
| Create capped collection | `db.createCollection('name', { capped: true, size: 1000000, max: 100 })` |
| Find all | `find({})` |
| Find with condition | `find({ field: value })` |
| Find with OR | `find({ $or: [{condition1}, {condition2}] })` |
| Age >= 18 | `find({ age: { $gte: 18 } })` |
| Sort ascending | `.sort({ field: 1 })` |
| Sort descending | `.sort({ field: -1 })` |
| Limit results | `.limit(10)` |
| Paginate | `.skip(10).limit(10)` |
| Insert one | `insertOne({ data })` |
| Insert many | `insertMany([{}, {}])` |
| Update one | `updateOne({ filter }, { $set: { data } })` |
| Update many | `updateMany({ filter }, { $set: { data } })` |
| Delete one | `deleteOne({ filter })` |
| Delete many | `deleteMany({ filter })` |
| Create index | `createIndex({ field: 1 })` |
| View indexes | `getIndexes()` |
| Analyze query | `find({}).explain('executionStats')` |
