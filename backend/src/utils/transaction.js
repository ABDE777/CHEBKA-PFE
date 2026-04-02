const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient(); // Or use shared instance

/**
 * Executes operations inside a Prisma Transaction
 * Guarantees all-or-nothing completion
 */
const runInTransaction = async (callback) => {
    return await prisma.$transaction(async (tx) => {
        return await callback(tx);
    });
};

module.exports = { runInTransaction };
