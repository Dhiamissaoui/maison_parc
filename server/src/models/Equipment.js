import mongoose from 'mongoose';
import { CATEGORIES, STATUSES } from '../config/constants.js';

const equipmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Le nom de l'équipement est requis."],
      trim: true,
      minlength: [2, 'Le nom doit contenir au moins 2 caractères.'],
      maxlength: [80, 'Le nom ne peut pas dépasser 80 caractères.'],
    },
    inventoryCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: [24, "Le code d'inventaire ne peut pas dépasser 24 caractères."],
    },
    category: {
      type: String,
      required: [true, 'La catégorie est requise.'],
      enum: { values: CATEGORIES, message: 'Catégorie inconnue.' },
      index: true,
    },
    brand: { type: String, trim: true, default: '', maxlength: 60 },
    model: { type: String, trim: true, default: '', maxlength: 60 },
    serialNumber: { type: String, trim: true, default: '', uppercase: true, maxlength: 60 },
    status: {
      type: String,
      required: [true, "L'état est requis."],
      enum: { values: STATUSES, message: 'État inconnu.' },
      default: 'En service',
      index: true,
    },
    location: {
      type: String,
      required: [true, 'La localisation est requise.'],
      trim: true,
      maxlength: [80, 'La localisation ne peut pas dépasser 80 caractères.'],
    },
    assignedTo: { type: String, trim: true, default: '', maxlength: 80 },
    purchaseDate: { type: Date, default: null },
    price: {
      type: Number,
      min: [0, 'Le prix ne peut pas être négatif.'],
      default: 0,
    },
    notes: { type: String, trim: true, default: '', maxlength: 500 },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        return ret;
      },
    },
  }
);

equipmentSchema.index({
  name: 'text',
  inventoryCode: 'text',
  brand: 'text',
  model: 'text',
  serialNumber: 'text',
  location: 'text',
  assignedTo: 'text',
});

equipmentSchema.pre('validate', function generateInventoryCode(next) {
  if (!this.inventoryCode) {
    const prefix = this.category === 'Serveur' ? 'SRV' : 'INV';
    this.inventoryCode = `${prefix}-${Date.now().toString(36).slice(-5)}${Math.random()
      .toString(36)
      .slice(2, 4)}`.toUpperCase();
  }
  next();
});

export const Equipment = mongoose.model('Equipment', equipmentSchema);
