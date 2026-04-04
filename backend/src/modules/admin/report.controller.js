import * as reportService from './report.service.js';

export const reportContent = async (req, res) => {
  const { target_type, target_id, reason } = req.body;
  try {
    const report = await reportService.createReport(req.user.id, {
      target_type,
      target_id,
      reason
    });
    res.status(201).json(report);
  } catch (error) {
    res.status(400).json({ message: 'Error submitting report' });
  }
};

export const listReports = async (req, res) => {
  const { status } = req.query;
  try {
    const reports = await reportService.listReports(status);
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching reports' });
  }
};

export const updateReport = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const result = await reportService.resolveReport(req.user.id, id, status);
    res.json(result);
  } catch (error) {
    res.status(400).json({ message: 'Error resolving report' });
  }
};
