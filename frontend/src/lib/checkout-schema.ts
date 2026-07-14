import { z } from 'zod';

export const checkoutSchema = z.object({
  businessName: z.string().min(2, 'Business name is required'),
  customerName: z.string().min(2, 'Please enter your name'),
  mobileNumber: z
    .string()
    .regex(/^[0-9]{10}$/, 'Enter a valid 10-digit mobile number'),
  gstNumber: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z
    .string()
    .refine((val) => !val || /^[0-9]{6}$/.test(val), 'Enter a valid 6-digit pincode')
    .optional(),
  notes: z.string().optional(),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
