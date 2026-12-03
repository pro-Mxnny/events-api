require("dotenv").config({ path: require("node:path").resolve(__dirname, "../.env") });

const useDatabase = Boolean(process.env.DATABASE_URL);
const app = useDatabase ? require("./app.database") : require("./app");
const PORT = Number(process.env.PORT) || 4000;

app.listen(PORT, () => {
  const storage = useDatabase ? "PostgreSQL" : "temporary in-memory store";
  console.log("La Plaza API listening at http://localhost:" + PORT + " (" + storage + ")");
  if (!useDatabase) {
    console.warn("DATABASE_URL is not set. Changes will reset when the API restarts.");
  }
});
