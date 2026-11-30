import "dotenv/config"
import app from "./app.js"
import { prisma } from "./config/prisma.js"

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        //test db connection
        await prisma.$connect();
        console.log("Database connected succesfully");
        
        app.listen(PORT, () => {
            console.log(`WorkSphere running on PORT: ${PORT}`);
        });
    } catch (error) {
        console.log("Failed to server:", error);

        process.exit(1);
    }
}

startServer();