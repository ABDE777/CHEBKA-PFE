import * as certificateService from './certificate.service.js';

export const getCertificates = async (req, res, next) => {
  try {
    const certificates = await certificateService.getCertificates(req.user.id);
    res.json(certificates);
  } catch (error) {
    next(error);
  }
};

export const addCertificate = async (req, res, next) => {
  try {
    const certificate = await certificateService.addCertificate(req.user.id, req.body);
    res.status(201).json(certificate);
  } catch (error) {
    next(error);
  }
};

export const deleteCertificate = async (req, res, next) => {
  try {
    const { id } = req.params;
    await certificateService.deleteCertificate(id, req.user.id);
    res.json({ message: 'Certificate deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const updateCertificate = async (req, res, next) => {
  try {
    const { id } = req.params;
    const certificate = await certificateService.updateCertificate(id, req.user.id, req.body);
    res.json(certificate);
  } catch (error) {
    next(error);
  }
};
