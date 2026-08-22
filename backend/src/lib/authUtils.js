import prisma from './prisma.js';

/**
 * Gets the caller's role for a specific trip.
 * Returns 'OWNER', 'EDITOR', 'VIEWER', or null if not found/not a member.
 */
export async function getCallerRole(tripId, userId) {
  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    select: { ownerId: true },
  });
  if (!trip) return null;
  if (trip.ownerId === userId) return 'OWNER';

  const member = await prisma.tripMember.findUnique({
    where: { tripId_userId: { tripId, userId } },
  });
  return member ? member.role : null;
}
