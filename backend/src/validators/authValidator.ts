import { z } from 'zod';

const email = z.string().trim().toLowerCase().pipe(z.email());
const password = z.string().min(8).max(72);
const phone = z.string().regex(/^0\d{10}$/, 'Use an 11-digit number');
const fullName = z.string().trim().min(3).max(80);
export const pin = z.string().regex(/^\d{4}$/, 'PIN must be 4 digits');

export const registerSchema = z.object({ fullName, email, phone, password });
export const loginSchema = z.object({ email, password: z.string().min(1).max(72) });
export const refreshSchema = z.object({ refreshToken: z.string().min(10) });
export const forgotSchema = z.object({ email });
export const resetSchema = z.object({ token: z.string().min(10), password });
export const codeSchema = z.object({ code: z.string() });
export const pinSchema = z.object({ pin });
export const changePasswordSchema = z.object({ currentPassword: z.string().max(72), newPassword: password });
export const changePinSchema = z.object({ currentPin: pin, newPin: pin });
const dateOfBirth = z.iso.date().refine((value) => new Date(value).getTime() <= Date.now(), 'Date of birth cannot be in the future');
const nin = z.string().regex(/^\d{11}$/, 'NIN must contain 11 digits');
const profileImage = z.string().max(2_800_000).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/, 'Upload a JPG, PNG or WebP image under 2 MB');
export const profileSchema = z.object({
  fullName: fullName.optional(), phone: phone.optional(), dateOfBirth: dateOfBirth.optional(),
  nin: nin.optional(), profileImage: profileImage.optional(),
});
