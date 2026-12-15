const { z } = require("zod");

const pinSchema = z.object({
    pin: z.string().regex(/^\d{6}$/)
})

module.exports = pinSchema
