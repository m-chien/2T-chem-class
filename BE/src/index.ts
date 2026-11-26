import app from "./app";

const PORT = Number(process.env.PORT || 4000);

if (process.env.VERCEL !== "1") {
  app.listen(PORT, () => {
    console.log(`🚀 2T Chem Class BE listening on http://localhost:${PORT}`);
  });
}

export default app;
