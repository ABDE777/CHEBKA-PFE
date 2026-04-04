import * as interactionService from './interaction.service.js';
import { syncUserWithDb } from '../users/user.service.js';

export const toggleLike = async (req, res) => {
  const { projectId } = req.params;
  try {
    const user = await syncUserWithDb(req.user);
    const result = await interactionService.toggleLike(user.id, projectId);
    res.json({ message: result ? 'Liked' : 'Unliked', data: result });
  } catch (error) {
    res.status(500).json({ message: 'Error toggling like' });
  }
};

export const addComment = async (req, res) => {
  const { projectId } = req.params;
  const { content } = req.body;
  try {
    const user = await syncUserWithDb(req.user);
    const comment = await interactionService.addComment(user.id, projectId, content);
    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ message: 'Error adding comment' });
  }
};
