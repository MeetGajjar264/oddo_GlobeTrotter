import prisma from '../lib/prisma.js';

// Fields the client is allowed to update on their own profile
const ALLOWED_UPDATE_FIELDS = [
  'firstName',
  'lastName',
  'phone',
  'country',
  'city',
  'bio',
  'photoUrl',
  'language',
];

export async function getCurrentUser(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { password, ...userWithoutPassword } = user;

    return res.json({ user: userWithoutPassword });
  } catch (err) {
    console.error('Get user error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function updateCurrentUser(req, res) {
  try {
    // Only pick allowed fields from the request body
    const data = {};
    for (const field of ALLOWED_UPDATE_FIELDS) {
      if (req.body[field] !== undefined) {
        data[field] = req.body[field];
      }
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided to update' });
    }

    const user = await prisma.user.update({
      where: { id: req.userId },
      data,
    });

    const { password, ...userWithoutPassword } = user;

    return res.json({ user: userWithoutPassword });
  } catch (err) {
    console.error('Update user error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function deleteCurrentUser(req, res) {
  try {
    await prisma.user.delete({
      where: { id: req.userId },
    });

    return res.status(204).send();
  } catch (err) {
    console.error('Delete user error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getSavedCities(req, res) {
  try {
    const savedCities = await prisma.savedCity.findMany({
      where: { userId: req.userId },
      include: {
        city: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ savedCities });
  } catch (err) {
    console.error('Get saved cities error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
