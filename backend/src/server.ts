import 'dotenv/config';
import { App } from './app.js';

const PORT = Number(process.env.PORT) || 4000;

const app = new App();

app.instance.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});