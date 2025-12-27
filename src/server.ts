import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import activityRouter from './routes/activity';
import { initDB } from './db/database';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(express.static('public'));

app.use('/api/activity', activityRouter);

app.get('/', (req, res) => {
    res.send('Pin Zhuan Zhuan Backend is Running!');
});

// Initialize DB before starting server
initDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error('Failed to initialize database:', err);
});
