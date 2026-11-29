import express from 'express';
import {
  createLounge,
  getAllLounges,
  getLoungeById,
  getLoungeByInviteCode,
} from '../controller/loungeController.js';

const router = express.Router();

router.get('/', getAllLounges);
router.post('/', createLounge);
router.get('/invite/:code', getLoungeByInviteCode);
router.get('/:id', getLoungeById);

export default router;