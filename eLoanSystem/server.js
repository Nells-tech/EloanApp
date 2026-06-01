const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const db = require("./db");

const app = express();

// Configure CORS properly - Allow SWAF
app.use(cors({
    origin: ['http://localhost:5000', 'http://localhost:8080', 'http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Handle preflight requests
//app.options('*', cors());

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

// Add request logging
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} from ${req.headers.origin || 'unknown'}`);
    next();
});

/* Register */
app.post("/register", (req, res) => {
    console.log("Registration request received:", req.body);
    
    const { name, email, phone, username, password } = req.body;
    
    // Validate input
    if (!name || !email || !phone || !username || !password) {
        return res.status(400).send({ message: "All fields are required" });
    }
    
    const sql = "INSERT INTO customers(name, email, phone, username, password) VALUES(?,?,?,?,?)";
    
    db.query(sql, [name, email, phone, username, password], (err, result) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).send({ message: "Registration failed: " + err.message });
        }
        console.log("Registration successful for:", username);
        res.send({ message: "Registration Successful", id: result.insertId });
    });
});

/* Login */
app.post("/user-login", (req, res) => {
    console.log("========================================");
    console.log("USER LOGIN REQUEST RECEIVED");
    console.log("Body:", req.body);
    
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
    }
    
    const sql = "SELECT * FROM customers WHERE username = ?";
    
    db.query(sql, [username], (err, result) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ message: "Database error" });
        }
        
        if (result.length === 0) {
            return res.status(401).json({ message: "Invalid credentials" });
        }
        
        const user = result[0];
        
        if (user.password === password) {
            const token = Buffer.from(`${user.id}:${Date.now()}`).toString('base64');
            const userResponse = {
                id: user.id,
                name: user.name,
                username: user.username,
                email: user.email,
                phone: user.phone,
                token: token
            };
            res.json(userResponse);
        } else {
            res.status(401).json({ message: "Invalid credentials" });
        }
    });
});

/* Apply Loan */
app.post("/apply-loan", (req, res) => {
    console.log("Loan application received:", req.body);
    
    const { customer_id, loan_type, amount, duration } = req.body;
    
    if (!customer_id || !loan_type || !amount || !duration) {
        return res.status(400).send({ message: "All fields are required" });
    }
    
    const sql = "INSERT INTO loans(customer_id, loan_type, amount, duration, status) VALUES(?,?,?,?, 'pending')";
    
    db.query(sql, [customer_id, loan_type, amount, duration], (err, result) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).send({ message: "Loan application failed" });
        }
        console.log("Loan application successful for customer:", customer_id);
        res.send({ message: "Loan Application Submitted", id: result.insertId });
    });
});

/* View Loans */
app.get("/loans/:id", (req, res) => {
    console.log("View loans request for customer:", req.params.id);
    
    const sql = "SELECT * FROM loans WHERE customer_id=? ORDER BY id DESC";
    
    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).send([]);
        }
        res.send(result);
    });
});

// Add a test endpoint
app.get("/test", (req, res) => {
    res.send({ status: "LMS Backend is running" });
});

app.listen(8080, () => {
    console.log("========================================");
    console.log("LMS Backend running on port 8080");
    console.log("Access LMS directly: http://localhost:8080");
    console.log("Access through SWAF: http://localhost:5000");
    console.log("========================================");
});