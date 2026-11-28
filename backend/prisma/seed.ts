import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/auth-credentials';
import {
  cohortRows,
  eventsAnalytics,
  experiments,
  featureUsageAnalytics,
  funnelAnalytics,
  overviewDashboard,
  reports,
  retentionAnalytics,
  revenueAnalytics,
  segments,
  settingsPayload,
  users,
} from './seed-data';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is required to seed the database.');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  await prisma.$transaction([
    prisma.settingsRecord.deleteMany(),
    prisma.report.deleteMany(),
    prisma.recommendationState.deleteMany(),
    prisma.experimentMetric.deleteMany(),
    prisma.segmentMetric.deleteMany(),
    prisma.cohortRow.deleteMany(),
    prisma.analyticsDocument.deleteMany(),
  ]);

  const demoHash = await hashPassword(
    process.env.DEMO_PASSWORD ?? 'analytics123',
  );
  for (const user of users) {
    const data = { ...user, createdAt: new Date(user.createdAt) };
    const credentials =
      user.id === 'usr-admin' ? { passwordHash: demoHash } : {};
    await prisma.user.upsert({
      where: { id: user.id },
      create: { ...data, ...credentials },
      update: { ...data, ...credentials },
    });
  }

  await prisma.analyticsDocument.createMany({
    data: [
      { key: 'overview', payload: overviewDashboard },
      { key: 'eventsAnalytics', payload: eventsAnalytics },
      { key: 'funnelAnalytics', payload: funnelAnalytics },
      { key: 'retentionAnalytics', payload: retentionAnalytics },
      { key: 'featureUsage', payload: featureUsageAnalytics },
      { key: 'revenueAnalytics', payload: revenueAnalytics },
    ],
  });

  await prisma.cohortRow.createMany({ data: cohortRows });
  await prisma.segmentMetric.createMany({ data: segments });
  await prisma.experimentMetric.createMany({ data: experiments });
  await prisma.report.createMany({ data: reports });
  await prisma.settingsRecord.create({
    data: {
      id: 'default',
      general: settingsPayload.general,
      users: settingsPayload.users,
      roles: settingsPayload.roles,
      notificationRules: settingsPayload.notificationRules,
      kpiTargets: settingsPayload.kpiTargets,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
