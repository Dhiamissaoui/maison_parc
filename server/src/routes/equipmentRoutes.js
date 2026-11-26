import { Router } from 'express';
import {
  createEquipment,
  deleteEquipment,
  getEquipment,
  listEquipments,
  updateEquipment,
} from '../controllers/equipmentController.js';

const router = Router();

router.route('/').get(listEquipments).post(createEquipment);
router.route('/:id').get(getEquipment).put(updateEquipment).patch(updateEquipment).delete(deleteEquipment);

export default router;
