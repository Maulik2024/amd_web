import { z } from 'zod';

export const checkoutSchema = z.object({
  businessName: z.string().optional(),
  customerName: z.string().min(2, 'Please enter your name'),
  mobileNumber: z
    .string()
    .regex(/^[0-9]{10}$/, 'Enter a valid 10-digit mobile number'),
  gstNumber: z.string().optional(),
  address: z.string().min(5, 'Please enter your full address'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().regex(/^[0-9]{6}$/, 'Enter a valid 6-digit pincode'),
  notes: z.string().optional(),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
