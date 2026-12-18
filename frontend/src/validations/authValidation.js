import { z } from 'zod';

export const loginFormSchema = z.object({
  email: z.string().trim().email('Please enter a valid company email address.'),
  password: z.string().min(1, 'Password is required.'),
});
