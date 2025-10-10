import express from 'express';

const router = express.Router();

router.get('/', (req, res) => {
  res.json({ message: 'Market prices will come here' });
});

export default router;
