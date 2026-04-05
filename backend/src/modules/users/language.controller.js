import * as languageService from './language.service.js';

export const getUserLanguages = async (req, res, next) => {
  try {
    const languages = await languageService.getUserLanguages(req.user.id);
    res.json(languages);
  } catch (error) {
    next(error);
  }
};

export const addLanguage = async (req, res, next) => {
  try {
    const language = await languageService.addLanguage(req.user.id, req.body);
    res.status(201).json(language);
  } catch (error) {
    next(error);
  }
};

export const updateLanguage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { proficiency_level } = req.body;
    const language = await languageService.updateLanguageProficiency(req.user.id, id, proficiency_level);
    res.json(language);
  } catch (error) {
    next(error);
  }
};

export const removeLanguage = async (req, res, next) => {
  try {
    const { id } = req.params;
    await languageService.removeLanguage(req.user.id, id);
    res.json({ message: 'Language removed successfully' });
  } catch (error) {
    next(error);
  }
};

export const getAllLanguages = async (req, res, next) => {
  try {
    const languages = await languageService.getAllLanguages();
    res.json(languages);
  } catch (error) {
    next(error);
  }
};
