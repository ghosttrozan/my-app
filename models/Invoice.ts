import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

const LineItemSchema = new Schema(
  {
    productId: { type: String, required: true },
    productName: { type: String, required: true },
    hsnCode: { type: String, required: true },
    gstRate: { type: Number, required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true },
    taxableAmount: { type: Number, required: true },
    cgst: { type: Number, required: true },
    sgst: { type: Number, required: true },
    lineTotal: { type: Number, required: true },
  },
  { _id: false }
);

const CustomerSnapshotSchema = new Schema(
  {
    name: { type: String, required: true },
    mobile: { type: String, required: true },
    gstNumber: { type: String },
    address: { type: String },
  },
  { _id: false }
);

const GstBreakdownSchema = new Schema(
  {
    rate: { type: Number, required: true },
    taxableAmount: { type: Number, required: true },
    cgst: { type: Number, required: true },
    sgst: { type: Number, required: true },
  },
  { _id: false }
);

export interface IInvoice extends Document {
  userId: Types.ObjectId;
  invoiceNumber: string;
  customerId: Types.ObjectId;
  customer: {
    name: string;
    mobile: string;
    gstNumber?: string;
    address?: string;
  };
  items: Array<{
    productId: string;
    productName: string;
    hsnCode: string;
    gstRate: number;
    quantity: number;
    price: number;
    taxableAmount: number;
    cgst: number;
    sgst: number;
    lineTotal: number;
  }>;
  subtotal: number;
  totalCgst: number;
  totalSgst: number;
  grandTotal: number;
  gstBreakdown: Array<{
    rate: number;
    taxableAmount: number;
    cgst: number;
    sgst: number;
  }>;
  invoiceDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const InvoiceSchema = new Schema<IInvoice>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    invoiceNumber: { type: String, required: true },
    customerId: { type: Schema.Types.ObjectId, ref: "Customer", required: true },
    customer: { type: CustomerSnapshotSchema, required: true },
    items: { type: [LineItemSchema], required: true },
    subtotal: { type: Number, required: true },
    totalCgst: { type: Number, required: true },
    totalSgst: { type: Number, required: true },
    grandTotal: { type: Number, required: true },
    gstBreakdown: { type: [GstBreakdownSchema], required: true },
    invoiceDate: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true }
);

InvoiceSchema.index({ userId: 1, invoiceNumber: 1 }, { unique: true });
InvoiceSchema.index({ userId: 1, invoiceDate: -1 });

export const Invoice: Model<IInvoice> =
  mongoose.models.Invoice ?? mongoose.model<IInvoice>("Invoice", InvoiceSchema);
