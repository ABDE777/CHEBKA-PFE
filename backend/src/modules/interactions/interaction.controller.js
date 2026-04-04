import * as interactionService from './interaction.service.js';

export const toggleLike = async (req, res) => {
  const { projectId } = req.params;
  try {
    const result = await interactionService.toggleLike(req.user.id, projectId);
    res.json({ message: result ? 'Liked' : 'Unliked', data: result });
  } catch (error) {
    if (error.message.includes('not found')) {
      return res.status(404).json({ message: error.message });
    }
    res.status(500).json({ message: 'Error toggling like' });
  }
};

export const addComment = async (req, res) => {
  const { projectId } = req.params;
  const { content } = req.body;
  try {
    const comment = await interactionService.addComment(req.user.id, projectId, content);
    res.status(201).json(comment);
  } catch (error) {
    if (error.message && error.message.includes('not found')) {
      return res.status(404).json({ message: error.message });
    }
    res.status(500).json({ message: 'Error adding comment' });
  }
};
