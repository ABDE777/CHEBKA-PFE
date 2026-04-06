import prisma from '../../database/prisma.js';

const budgetInclude = {
  budget_transactions: {
    orderBy: {
      created_at: 'desc',
    },
  },
};

const mapBudget = (budget) => ({
  id: budget.id,
  project_id: budget.project_id,
  category: budget.category,
  allocated_amount: budget.allocated_amount,
  spent_amount: budget.spent_amount,
  currency: budget.currency,
  description: budget.description,
  created_by: budget.created_by,
  created_at: budget.created_at,
  updated_at: budget.updated_at,
  transactions: budget.budget_transactions?.map(transaction => ({
    id: transaction.id,
    budget_id: transaction.budget_id,
    amount: transaction.amount,
    type: transaction.type,
    description: transaction.description,
    receipt_url: transaction.receipt_url,
    created_by: transaction.created_by,
    created_at: transaction.created_at,
  })) || [],
});

export const createBudgetCategory = async (userId, projectId, budgetData) => {
  const {
    category,
    allocated_amount,
    currency = 'USD',
    description,
  } = budgetData;

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: projectId,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canManageBudget = ['owner', 'admin'].includes(member.permission_level);
  if (!canManageBudget) {
    throw new Error('You do not have permission to manage budget in this project');
  }

  const budget = await prisma.project_budget.create({
    data: {
      project_id: projectId,
      category,
      allocated_amount,
      currency,
      description,
      created_by: userId,
    },
    include: budgetInclude,
  });

  return mapBudget(budget);
};

export const getProjectBudget = async (projectId, userId) => {
  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: projectId,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canViewBudget = ['owner', 'admin', 'member', 'viewer'].includes(member.permission_level);
  if (!canViewBudget) {
    throw new Error('You do not have permission to view budget in this project');
  }

  const budgets = await prisma.project_budget.findMany({
    where: { project_id: projectId },
    include: budgetInclude,
    orderBy: { category: 'asc' },
  });

  return budgets.map(mapBudget);
};

export const updateBudgetCategory = async (userId, budgetId, updateData) => {
  const {
    category,
    allocated_amount,
    description,
  } = updateData;

  // Get the budget first to check permissions
  const existingBudget = await prisma.project_budget.findUnique({
    where: { id: budgetId },
    select: { project_id: true },
  });

  if (!existingBudget) {
    throw new Error('Budget category not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: existingBudget.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canManageBudget = ['owner', 'admin'].includes(member.permission_level);
  if (!canManageBudget) {
    throw new Error('You do not have permission to manage budget in this project');
  }

  const updateFields = {};
  if (category !== undefined) updateFields.category = category;
  if (allocated_amount !== undefined) updateFields.allocated_amount = allocated_amount;
  if (description !== undefined) updateFields.description = description;

  const budget = await prisma.project_budget.update({
    where: { id: budgetId },
    data: updateFields,
    include: budgetInclude,
  });

  return mapBudget(budget);
};

export const deleteBudgetCategory = async (userId, budgetId) => {
  // Get the budget first to check permissions
  const existingBudget = await prisma.project_budget.findUnique({
    where: { id: budgetId },
    select: { project_id: true },
  });

  if (!existingBudget) {
    throw new Error('Budget category not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: existingBudget.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canManageBudget = ['owner', 'admin'].includes(member.permission_level);
  if (!canManageBudget) {
    throw new Error('You do not have permission to manage budget in this project');
  }

  // Check if budget has transactions
  const transactions = await prisma.budget_transactions.findMany({
    where: { budget_id: budgetId },
    select: { id: true },
  });

  if (transactions.length > 0) {
    throw new Error('Cannot delete budget category that has transactions');
  }

  await prisma.project_budget.delete({
    where: { id: budgetId },
  });

  return { success: true };
};

export const addBudgetTransaction = async (userId, budgetId, transactionData) => {
  const {
    amount,
    type, // expense, income, adjustment
    description,
    receipt_url,
  } = transactionData;

  // Get the budget first to check permissions
  const budget = await prisma.project_budget.findUnique({
    where: { id: budgetId },
    select: { project_id: true, allocated_amount: true, spent_amount: true },
  });

  if (!budget) {
    throw new Error('Budget category not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: budget.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canManageBudget = ['owner', 'admin'].includes(member.permission_level);
  if (!canManageBudget) {
    throw new Error('You do not have permission to manage budget in this project');
  }

  // Create the transaction
  const transaction = await prisma.budget_transactions.create({
    data: {
      budget_id: budgetId,
      amount,
      type,
      description,
      receipt_url,
      created_by: userId,
    },
  });

  // Update the spent amount based on transaction type
  let spentUpdate = {};
  if (type === 'expense') {
    spentUpdate = {
      spent_amount: {
        increment: Math.abs(amount),
      },
    };
  } else if (type === 'income') {
    spentUpdate = {
      spent_amount: {
        decrement: Math.abs(amount),
      },
    };
  } else if (type === 'adjustment') {
    // Adjustments can be positive or negative
    spentUpdate = {
      spent_amount: {
        increment: amount,
      },
    };
  }

  await prisma.project_budget.update({
    where: { id: budgetId },
    data: spentUpdate,
  });

  return {
    id: transaction.id,
    budget_id: transaction.budget_id,
    amount: transaction.amount,
    type: transaction.type,
    description: transaction.description,
    receipt_url: transaction.receipt_url,
    created_by: transaction.created_by,
    created_at: transaction.created_at,
  };
};

export const updateBudgetTransaction = async (userId, transactionId, updateData) => {
  const {
    amount,
    type,
    description,
    receipt_url,
  } = updateData;

  // Get the transaction first to check permissions
  const existingTransaction = await prisma.budget_transactions.findUnique({
    where: { id: transactionId },
    include: {
      project_budget: {
        select: { project_id: true },
      },
    },
  });

  if (!existingTransaction) {
    throw new Error('Transaction not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: existingTransaction.project_budget.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canManageBudget = ['owner', 'admin'].includes(member.permission_level);
  if (!canManageBudget) {
    throw new Error('You do not have permission to manage budget in this project');
  }

  const updateFields = {};
  if (amount !== undefined) updateFields.amount = amount;
  if (type !== undefined) updateFields.type = type;
  if (description !== undefined) updateFields.description = description;
  if (receipt_url !== undefined) updateFields.receipt_url = receipt_url;

  const transaction = await prisma.budget_transactions.update({
    where: { id: transactionId },
    data: updateFields,
  });

  // Recalculate the spent amount for this budget category
  await recalculateBudgetSpentAmount(existingTransaction.budget_id);

  return {
    id: transaction.id,
    budget_id: transaction.budget_id,
    amount: transaction.amount,
    type: transaction.type,
    description: transaction.description,
    receipt_url: transaction.receipt_url,
    created_by: transaction.created_by,
    created_at: transaction.created_at,
  };
};

export const deleteBudgetTransaction = async (userId, transactionId) => {
  // Get the transaction first to check permissions
  const existingTransaction = await prisma.budget_transactions.findUnique({
    where: { id: transactionId },
    include: {
      project_budget: {
        select: { project_id: true },
      },
    },
  });

  if (!existingTransaction) {
    throw new Error('Transaction not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: existingTransaction.project_budget.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canManageBudget = ['owner', 'admin'].includes(member.permission_level);
  if (!canManageBudget) {
    throw new Error('You do not have permission to manage budget in this project');
  }

  await prisma.budget_transactions.delete({
    where: { id: transactionId },
  });

  // Recalculate the spent amount for this budget category
  await recalculateBudgetSpentAmount(existingTransaction.budget_id);

  return { success: true };
};

export const getBudgetSummary = async (projectId, userId) => {
  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: projectId,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canViewBudget = ['owner', 'admin', 'member', 'viewer'].includes(member.permission_level);
  if (!canViewBudget) {
    throw new Error('You do not have permission to view budget in this project');
  }

  const budgets = await prisma.project_budget.findMany({
    where: { project_id: projectId },
    include: budgetInclude,
  });

  const totalAllocated = budgets.reduce((sum, budget) => sum + Number(budget.allocated_amount), 0);
  const totalSpent = budgets.reduce((sum, budget) => sum + Number(budget.spent_amount), 0);
  const totalRemaining = totalAllocated - totalSpent;

  const categoryBreakdown = budgets.map(budget => ({
    category: budget.category,
    allocated_amount: Number(budget.allocated_amount),
    spent_amount: Number(budget.spent_amount),
    remaining_amount: Number(budget.allocated_amount) - Number(budget.spent_amount),
    percentage_used: Number(budget.allocated_amount) > 0 ? (Number(budget.spent_amount) / Number(budget.allocated_amount)) * 100 : 0,
    transaction_count: budget.budget_transactions?.length || 0,
  }));

  return {
    project_id: projectId,
    total_allocated: totalAllocated,
    total_spent: totalSpent,
    total_remaining: totalRemaining,
    overall_percentage_used: totalAllocated > 0 ? (totalSpent / totalAllocated) * 100 : 0,
    categories: categoryBreakdown,
    currency: budgets[0]?.currency || 'USD',
  };
};

// Helper function to recalculate spent amount for a budget category
const recalculateBudgetSpentAmount = async (budgetId) => {
  const transactions = await prisma.budget_transactions.findMany({
    where: { budget_id: budgetId },
    select: { amount: true, type: true },
  });

  let spentAmount = 0;
  for (const transaction of transactions) {
    if (transaction.type === 'expense') {
      spentAmount += Number(transaction.amount);
    } else if (transaction.type === 'income') {
      spentAmount -= Number(transaction.amount);
    } else if (transaction.type === 'adjustment') {
      spentAmount += Number(transaction.amount);
    }
  }

  await prisma.project_budget.update({
    where: { id: budgetId },
    data: { spent_amount: spentAmount },
  });
};
