import * as companyRepository from './company.repository.js';
import * as companyMemberRepository from './companyMember.repository.js';
import * as verificationService from './verification.service.js';

export const getAllCompanies = async () => {
  return await companyRepository.findAll();
};

export const getCompanyById = async (id) => {
  return await companyRepository.findById(id);
};

export const createCompany = async (data, userId) => {
  // Create the company
  const company = await companyRepository.create(data);
  
  // Add the creator as owner
  await companyMemberRepository.create({
    company_id: company.id,
    user_id: userId,
    role: 'owner'
  });
  
  return company;
};

export const updateCompany = async (id, data, userId) => {
  // Check if user is owner or admin
  const membership = await companyMemberRepository.findByCompanyAndUser(id, userId);
  const isAdmin = true; // Would check actual admin role from req.user
  
  if (!membership && !isAdmin) {
    throw new Error('Not authorized to update this company');
  }
  
  if (membership && membership.role !== 'owner' && membership.role !== 'admin' && !isAdmin) {
    throw new Error('Not authorized to update this company');
  }
  
  const company = await companyRepository.update(id, data);
  if (!company) {
    throw new Error('Company not found');
  }
  
  return company;
};

export const requestVerification = async (companyId, userId) => {
  // Check if company exists
  const company = await companyRepository.findById(companyId);
  if (!company) {
    throw new Error('Company not found');
  }
  
  // Check if already verified
  if (company.is_verified) {
    throw new Error('Company is already verified');
  }
  
  // Check if user is owner
  const membership = await companyMemberRepository.findByCompanyAndUser(companyId, userId);
  if (!membership || membership.role !== 'owner') {
    throw new Error('Not authorized');
  }
  
  // Create verification request
  const request = await verificationService.createRequest({
    company_id: companyId,
    requested_by: userId
  });
  
  return request;
};