import * as companyMemberRepository from './companyMember.repository.js';

export const getUserMemberships = async (userId) => {
  const memberships = await companyMemberRepository.findByUserId(userId);
  return memberships.map(membership => ({
    id: membership.id,
    company_id: membership.company_id,
    user_id: membership.user_id,
    role: membership.role,
    joined_at: membership.joined_at,
    company: membership.companies
  }));
};

export const isCompanyMember = async (companyId, userId) => {
  const membership = await companyMemberRepository.findByCompanyAndUser(companyId, userId);
  return !!membership;
};

export const getUserRole = async (companyId, userId) => {
  const membership = await companyMemberRepository.findByCompanyAndUser(companyId, userId);
  return membership?.role || null;
};