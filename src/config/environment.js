require('dotenv').config();

module.exports = {
    NODE_ENV : process.env.NODE_ENV || "development",
    PORT : process.env.PORT || 3000,
    MONGO_URI : process.env.MONGO_URI || "mongodb+srv://srvbr009_db_user:VT44hl0VysoVi8S5@cluster0.ftiducn.mongodb.net/?appName=Cluster0",
    JWT_SECRET : process.env.JWT_SECRET || "JWT_SECRET",
}