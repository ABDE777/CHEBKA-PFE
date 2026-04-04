import * as companyService from './company.service.js';
import * as companyMemberService from './companyMember.service.js';

export const getCompanies = async (req, res, next) => {
  try {
    const companies = await companyService.getAllCompanies();
    res.json(companies);
  } catch (error) {
    next(error);
  }
};

export const getCompanyById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const company = await companyService.getCompanyById(id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }
    res.json(company);
  } catch (error) {
    next(error);
  }
};

export const createCompany = async (req, res, next) => {
  try {
    const userId = req.user?.sub;
    const company = await companyService.createCompany(req.body, userId);
    res.status(201).json(company);
  } catch (error) {
    next(error);
  }
};

export const updateCompany = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user?.sub;
    const company = await companyService.updateCompany(id, req.body, userId);
    res.json(company);
  } catch (error) {
    if (error.message === 'Company not found') {
      return res.status(404).json({ message: error.message });
    }
    if (error.message === 'Not authorized to update this company') {
      return res.status(403).json({ message: error.message });
    }
    next(error);
  }
};

export const requestVerification = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user?.sub;
    const result = await companyService.requestVerification(id, userId);
    res.status(201).json(result);
  } catch (error) {
    if (error.message === 'Company not found') {
      return res.status(404).json({ message: error.message });
    }
    if (error.message === 'Not authorized') {
      return res.status(403).json({ message: error.message });
    }
    if (error.message === 'Company is already verified') {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
};

export const getMyCompanyMemberships = async (req, res, next) => {
  try {
    const userId = req.user?.sub;
    const memberships = await companyMemberService.getUserMemberships(userId);
    res.json(memberships);
  } catch (error) {
    next(error);
  }
};