import * as companyService from './company.service.js';
import * as companyMemberService from './companyMember.service.js';
import { syncUserWithDb } from '../users/user.service.js';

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
    const user = await syncUserWithDb(req.user);
    const company = await companyService.createCompany(req.body, user.id);
    res.status(201).json(company);
  } catch (error) {
    next(error);
  }
};

export const updateCompany = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await syncUserWithDb(req.user);
    const company = await companyService.updateCompany(id, req.body, user.id);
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
    const user = await syncUserWithDb(req.user);
    const result = await companyService.requestVerification(id, user.id);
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
    const user = await syncUserWithDb(req.user);
    const memberships = await companyMemberService.getUserMemberships(user.id);
    res.json(memberships);
  } catch (error) {
    next(error);
  }
};