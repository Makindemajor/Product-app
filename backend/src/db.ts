import mysql from "mysql2/promise";

const db = mysql.createPool({
  host: "localhost",
  user: "root",       // change to your MySQL username
  password: "major07$.mysql",       // change to your MySQL password
  database: "product_app",
});

export default db;
