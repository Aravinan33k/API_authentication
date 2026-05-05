const express = require('express');
const bcrypt = require('bcrypt');
const  cors = require('cors');
const jwt = require('jsonwebtoken');


const app = express();

app.use(cors());
app.use(express.json());

const SECRET = "mysecretkey";

const users = [
  {
    id: 1,
    email: "2t2t@example.com",
    password: bcrypt.hashSync("123456", 10),
    role : "teamlead"

  },
  {
    id: 2,
    email: "john@example.com",
    password: bcrypt.hashSync("password123", 10),
    role : "admin"
  },
  {
    id: 3,
    email: "admin@example.com",
    password: bcrypt.hashSync("admin123", 10),
    role : "manager"
  }
];



app.post('/login', async (req, res) => {
  const { email, password } = req.body;

 const user = users.find(u => u.email === email);

  if (email !== user.email) {
    return res.status(404).send("User not found");
  }

  const isValid = bcrypt.compareSync(password, user.password);

  if (!isValid) {
    return res.status(401).send("Invalid password");
  }

  const token = jwt.sign(
    { id: user.id, email: user.email , role: user.role},
    SECRET,
    { expiresIn: "1h" }
  );

  res.json({ token });
});

app.get('/dashboard', verifyToken, (req, res) => {
  res.send("Welcome to dashboard");
});

function verifyToken(req, res, next) {
  const bearerHeader = req.headers['authorization'];

  if (!bearerHeader) return res.sendStatus(403);

  const token = bearerHeader.split(' ')[1];

  jwt.verify(token, SECRET, (err, decoded) => {
    if (err) return res.sendStatus(401);

  req.user = decoded;
    next();
  });
}

app.listen(3000, () => console.log("Server running on port 3000"));