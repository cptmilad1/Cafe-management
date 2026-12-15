const { z } = require("zod");

const registerSchema = z.object({
    full_name: z.string().trim().min(2).max(150),
    email: z.email().trim().toLowerCase(),
    password: z.string().min(8).max(72),
    pin: z.string().regex(/^\d{6}$/)
})
module.exports = registerSchema;