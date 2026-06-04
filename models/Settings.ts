import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export interface ISettings extends Document {
  userId: Types.ObjectId;
  businessName: string;
  logo?: string;
  gstNumber?: string;
  address?: string;
  phone?: string;
  invoiceCounter: number;
  createdAt: Date;
  updatedAt: Date;
}

const SettingsSchema = new Schema<ISettings>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    businessName: { type: String, required: true },
    logo: { type: String },
    gstNumber: { type: String },
    address: { type: String },
    phone: { type: String },
    invoiceCounter: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Settings: Model<ISettings> =
  mongoose.models.Settings ?? mongoose.model<ISettings>("Settings", SettingsSchema);
