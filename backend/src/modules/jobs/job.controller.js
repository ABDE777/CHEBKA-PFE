import * as jobService from './job.service.js';
import * as companyMemberRepo from '../companies/companyMember.repository.js';

export const createJob = async (req, res) => {
  try {
    // req.user.id is already synced and provided by the authenticate middleware
    const requestedCompanyId = req.body.companyId || null;
    let companyId = null;

    if (requestedCompanyId) {
      const membership = await companyMemberRepo.findByUserAndCompanyId(req.user.id, requestedCompanyId);

      if (!membership) {
        return res.status(403).json({ message: 'You are not a member of the selected company' });
      }

      companyId = membership.company_id;
    } else if (!req.body.is_external) {
      const memberships = await companyMemberRepo.findByUserId(req.user.id);

      if (memberships.length === 0) {
        return res.status(403).json({
          message: 'No company membership found. Provide a valid companyId or create an external job offer.',
        });
      }

      if (memberships.length > 1) {
        return res.status(400).json({
          message: 'Multiple company memberships found. Please specify companyId explicitly.',
        });
      }

      companyId = memberships[0].company_id;
    }

    const job = await jobService.createJobOffer(req.user.id, companyId, req.body);
    res.status(201).json(job);
  } catch (error) {
    console.error('Error creating job:', error);
    res.status(500).json({ message: 'Error creating job offer' });
  }
};

export const getJobs = async (req, res) => {
  try {
    const filters = {
      skip: parseInt(req.query.skip) || 0,
      take: parseInt(req.query.take) || 10,
      search: req.query.search,
      status: req.query.status || 'published',
      employment_type: req.query.employment_type,
      experience_level: req.query.experience_level,
      company_id: req.query.company_id
    };
    
    const result = await jobService.listJobOffers(filters);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching jobs' });
  }
};

export const getJobById = async (req, res) => {
  try {
    const job = await jobService.getJobOffer(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching job details' });
  }
};

export const closeJob = async (req, res) => {
  try {
    const job = await jobService.closeJobOffer(req.params.id, req.user.id);
    res.json(job);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
