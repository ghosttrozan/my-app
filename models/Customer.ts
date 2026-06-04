import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export interface ICustomer extends Document {
  userId: Types.ObjectId;
  name: string;
  mobile: string;
  gstNumber?: string;
  address?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerSchema = new Schema<ICustomer>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true },
    mobile: { type: String, required: true },
    gstNumber: { type: String },
    address: { type: String },
  },
  { timestamps: true }
);

CustomerSchema.index({ userId: 1, name: 1 });

export const Customer: Model<ICustomer> =
  mongoose.models.Customer ?? mongoose.model<ICustomer>("Customer", CustomerSchema);
