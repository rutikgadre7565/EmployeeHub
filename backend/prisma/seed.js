import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient, RoleName } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding EmployeeHub baseline data...');

  // 1. Seed Roles
  const roles = [
    { name: RoleName.ADMIN, description: 'System administrator with full access' },
    { name: RoleName.HR, description: 'HR personnel managing employees, documents, and letters' },
    { name: RoleName.EMPLOYEE, description: 'Employee with self-service access to own records' },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: { description: role.description },
      create: role,
    });
  }

  // 2. Seed Official Company Profile (Deshmukh Infra Solutions LLP)
  await prisma.companyProfile.upsert({
    where: { legalName: 'DESHMUKH INFRA SOLUTIONS LLP' },
    update: {},
    create: {
      legalName: 'DESHMUKH INFRA SOLUTIONS LLP',
      brandName: 'Deshmukh Infra Solutions LLP',
      address:
        'Ground Floor, GH No. 623, Inamdar Vasti, Pune–Solapur Road, Uruli Kanchan, Maharashtra, India',
      phonePrimary: '7709167814',
      phoneSecondary: '9764203636',
      email: 'deshmukhinfrasolutions@gmail.com',
      website: 'www.deshmukhinfrasolutions.in',
      gstin: '27AAWFD1433G1ZC',
      businessCategories: 'Solar Energy | Earth Moving | Construction | Landscaping',
    },
  });

  // 3. Seed Database-Driven Workforce Categories
  const categories = [
    { code: 'OFFICE', name: 'Office & Administration', description: 'Office, HR, accounts, and management staff' },
    { code: 'FIELD', name: 'Site & Field Operations', description: 'On-site civil, solar, and landscaping supervision & labor' },
    { code: 'MACHINERY', name: 'Heavy Machinery & Drilling', description: 'DTH, rotary piling, earth-moving equipment operators & helpers' },
  ];

  const categoryMap = {};
  for (const cat of categories) {
    const record = await prisma.workforceCategory.upsert({
      where: { code: cat.code },
      update: { name: cat.name, description: cat.description },
      create: cat,
    });
    categoryMap[cat.code] = record.id;
  }

  // 4. Seed Initial Departments
  const departments = [
    { code: 'ADMIN_HR', name: 'Administration & HR', description: 'Human resources and office administration' },
    { code: 'SOLAR', name: 'Solar Energy Projects', description: 'Solar installation and maintenance' },
    { code: 'EARTH_MOVING', name: 'Earth Moving & Excavation', description: 'Excavation and earth moving machinery operations' },
    { code: 'CONSTRUCTION', name: 'Construction & Piling', description: 'Civil construction, DTH, and rotary piling works' },
    { code: 'LANDSCAPING', name: 'Landscaping', description: 'Site landscaping and environmental works' },
  ];

  const deptMap = {};
  for (const dept of departments) {
    const record = await prisma.department.upsert({
      where: { code: dept.code },
      update: { name: dept.name, description: dept.description },
      create: dept,
    });
    deptMap[dept.code] = record.id;
  }

  // 5. Seed Sample Dynamic Designations (Office + Field + Machinery)
  const designations = [
    { code: 'HR_EXEC', title: 'HR Executive', workforceCategoryId: categoryMap.OFFICE, departmentId: deptMap.ADMIN_HR },
    { code: 'SITE_SUP', title: 'Site Supervisor', workforceCategoryId: categoryMap.FIELD, departmentId: deptMap.CONSTRUCTION },
    { code: 'SITE_ENG', title: 'Site Engineer', workforceCategoryId: categoryMap.FIELD, departmentId: deptMap.CONSTRUCTION },
    { code: 'DTH_SUP', title: 'DTH Supervisor', workforceCategoryId: categoryMap.MACHINERY, departmentId: deptMap.CONSTRUCTION },
    { code: 'DTH_HELP', title: 'DTH Helper', workforceCategoryId: categoryMap.MACHINERY, departmentId: deptMap.CONSTRUCTION },
    { code: 'RPM_SUP', title: 'Rotary Piling Machine Supervisor', workforceCategoryId: categoryMap.MACHINERY, departmentId: deptMap.CONSTRUCTION },
    { code: 'RPM_HELP', title: 'Rotary Piling Machine Helper', workforceCategoryId: categoryMap.MACHINERY, departmentId: deptMap.CONSTRUCTION },
    { code: 'MACH_OP', title: 'Machine Operator', workforceCategoryId: categoryMap.MACHINERY, departmentId: deptMap.EARTH_MOVING },
    { code: 'EQUIP_OP', title: 'Equipment Operator', workforceCategoryId: categoryMap.MACHINERY, departmentId: deptMap.EARTH_MOVING },
    { code: 'GEN_HELP', title: 'General Helper', workforceCategoryId: categoryMap.FIELD, departmentId: null },
  ];

  for (const desig of designations) {
    await prisma.designation.upsert({
      where: { code: desig.code },
      update: {},
      create: desig,
    });
  }

  // 6. Optional initial Admin account (only created if SEED_ADMIN_EMAIL & SEED_ADMIN_PASSWORD are set in .env)
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;

  if (adminEmail && adminPassword) {
    const adminRole = await prisma.role.findUnique({ where: { name: RoleName.ADMIN } });
    const passwordHash = await bcrypt.hash(adminPassword, 12);

    await prisma.user.upsert({
      where: { email: adminEmail.toLowerCase() },
      update: {},
      create: {
        email: adminEmail.toLowerCase(),
        passwordHash,
        roleId: adminRole.id,
        isActive: true,
      },
    });
    console.log(`Seeded initial ADMIN user: ${adminEmail.toLowerCase()}`);
  } else {
    console.log('SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD not set; skipped initial admin user creation.');
  }

  console.log('EmployeeHub database seed completed.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
