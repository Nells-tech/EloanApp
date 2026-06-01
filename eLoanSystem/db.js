const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "nells@5654",
    database: "eloan_db"
});

db.connect(err => {
    if(err){
    console.log(err);
    }
    console.log("MySQL Connected");
});

module.exports = db;