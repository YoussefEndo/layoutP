// LayoutFlow Database Seeder
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding LayoutFlow database...\n');
  
  console.log('  Cleaning existing data...');
  // Note: User data is preserved so manually created users aren't wiped on re-seed
  await prisma.userRole.deleteMany();
  await prisma.rolePermission.deleteMany();
  // Layout data is preserved so real layouts aren't wiped on re-seed
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();
  console.log('  ✓ Existing data cleared\n');

  const permissionsData = [
    { name: 'layouts.create', resource: 'layouts', action: 'create', description: 'Create new layouts' },
    { name: 'layouts.read', resource: 'layouts', action: 'read', description: 'View layouts' },
    { name: 'layouts.update', resource: 'layouts', action: 'update', description: 'Edit layouts' },
    { name: 'layouts.delete', resource: 'layouts', action: 'delete', description: 'Delete layouts' },
    { name: 'layouts.print', resource: 'layouts', action: 'print', description: 'Toggle printing status' },
    { name: 'layouts.update.printingStatus', resource: 'layouts', action: 'update.printingStatus', description: 'Update only the printing status of a layout' },
    { name: 'layouts.update.isActive', resource: 'layouts', action: 'update.isActive', description: 'Update only the active/inactive state of a layout' },
    { name: 'layouts.update.affectByChange', resource: 'layouts', action: 'update.affectByChange', description: 'Update only the affected-by-change flag of a layout' },
    { name: 'users.create', resource: 'users', action: 'create', description: 'Create users' },
    { name: 'users.read', resource: 'users', action: 'read', description: 'View users' },
    { name: 'users.update', resource: 'users', action: 'update', description: 'Edit users' },
    { name: 'users.delete', resource: 'users', action: 'delete', description: 'Delete users' },
    { name: 'roles.create', resource: 'roles', action: 'create', description: 'Create roles' },
    { name: 'roles.read', resource: 'roles', action: 'read', description: 'View roles' },
    { name: 'roles.update', resource: 'roles', action: 'update', description: 'Edit roles' },
    { name: 'roles.delete', resource: 'roles', action: 'delete', description: 'Delete roles' },
    { name: 'import.excel', resource: 'import', action: 'excel', description: 'Import layouts from Excel' },
    { name: 'export.data', resource: 'export', action: 'data', description: 'Export layouts data' },
    { name: 'settings.read', resource: 'settings', action: 'read', description: 'View system settings' },
    { name: 'settings.update', resource: 'settings', action: 'update', description: 'Modify system settings' },
    { name: 'audit.read', resource: 'audit', action: 'read', description: 'View audit logs' },
    { name: 'audit.export', resource: 'audit', action: 'export', description: 'Export audit logs' },
  ];

  console.log('  Creating permissions...');
  const permissions = {};
  for (const pd of permissionsData) {
    permissions[pd.name] = await prisma.permission.upsert({ where: { name: pd.name }, update: {}, create: pd });
  }
  console.log(`  ✓ ${Object.keys(permissions).length} permissions created`);
  // Note: layouts.update.printingStatus and layouts.update.isActive are
  // field-level sub-permissions of layouts.update — admin keeps layouts.update
  // which grants full edit access, while autocad/technicien get only the
  // specific sub-permission they need.

  // ── Roles ──────────────────────────────────────────────────
  console.log('\n  Creating roles...');

  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: { description: 'System administrator with full access' },
    create: { name: 'admin', description: 'System administrator with full access', isSystem: true },
  });
  console.log('  ✓ Admin role');

  const technicienRole = await prisma.role.upsert({
    where: { name: 'technicien' },
    update: { description: 'Technician — manages and updates layouts on the floor' },
    create: { name: 'technicien', description: 'Technician — manages and updates layouts on the floor', isSystem: true },
  });
  console.log('  ✓ Technicien role');

  const autocadRole = await prisma.role.upsert({
    where: { name: 'autocad' },
    update: { description: 'AutoCAD operator — views and updates layout details for CAD work' },
    create: { name: 'autocad', description: 'AutoCAD operator — views and updates layout details for CAD work', isSystem: true },
  });
  console.log('  ✓ Autocad role');

  const visitorRole = await prisma.role.upsert({
    where: { name: 'visitor' },
    update: { description: 'Visitor — read-only access to view layouts' },
    create: { name: 'visitor', description: 'Visitor — read-only access to view layouts', isSystem: true },
  });
  console.log('  ✓ Visitor role');

  // ── Permission assignments ─────────────────────────────────
  console.log('\n  Assigning permissions to roles...');

  // Admin: ALL permissions
  const allPermissionIds = Object.values(permissions).map(p => p.id);
  for (const permId of allPermissionIds) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: adminRole.id, permissionId: permId } },
      update: {},
      create: { roleId: adminRole.id, permissionId: permId },
    });
  }
  console.log('  ✓ Admin: all 19 permissions');

  // Technicien: layout create/read/delete + print + update isActive only + import/export + audit read
  const technicienPerms = [
    'layouts.create', 'layouts.read', 'layouts.update.isActive', 'layouts.delete', 'layouts.print',
    'import.excel', 'export.data',
    'audit.read',
  ];
  for (const permName of technicienPerms) {
    if (permissions[permName]) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: technicienRole.id, permissionId: permissions[permName].id } },
        update: {},
        create: { roleId: technicienRole.id, permissionId: permissions[permName].id },
      });
    }
  }
  console.log('  ✓ Technicien: layout create/read/delete + print + layouts.update.isActive + import/export + audit.read');

  // Autocad: view layouts + update printing status + affectByChange + export
  const autocadPerms = [
    'layouts.read', 'layouts.update.printingStatus', 'layouts.update.affectByChange',
    'export.data',
  ];
  for (const permName of autocadPerms) {
    if (permissions[permName]) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: autocadRole.id, permissionId: permissions[permName].id } },
        update: {},
        create: { roleId: autocadRole.id, permissionId: permissions[permName].id },
      });
    }
  }
  console.log('  ✓ Autocad: layouts.read + layouts.update.printingStatus + layouts.update.affectByChange + export.data');

  // Visitor: read-only
  if (permissions['layouts.read']) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: visitorRole.id, permissionId: permissions['layouts.read'].id } },
      update: {},
      create: { roleId: visitorRole.id, permissionId: permissions['layouts.read'].id },
    });
  }
  console.log('  ✓ Visitor: layouts.read only');

  // ── Default admin user ─────────────────────────────────────
  console.log('\n  Assigning roles to users...');

  let adminUser = await prisma.user.findUnique({ where: { email: 'admin@layoutflow.com' } });
  if (!adminUser) {
    const bcrypt = require('bcryptjs');
    const hashedPwd = await bcrypt.hash('admin1234', 12);
    adminUser = await prisma.user.create({
      data: {
        email: 'admin@layoutflow.com',
        username: 'admin',
        displayName: 'Admin User',
        passwordHash: hashedPwd,
        isActive: true,
      },
    });
    console.log('  ✓ Default admin user created (admin / admin1234)');
  } else {
    console.log('  ✓ Admin user already exists');
  }

  // Assign admin role to the admin user
  const existingAssignment = await prisma.userRole.findFirst({
    where: { userId: adminUser.id, roleId: adminRole.id },
  });
  if (!existingAssignment) {
    await prisma.userRole.create({
      data: { userId: adminUser.id, roleId: adminRole.id },
    });
    console.log('  ✓ Admin role assigned to admin user');
  } else {
    console.log('  ✓ Admin user already has admin role');
  }

  console.log('\n──────────────────────────────────────');
  console.log('  ✅  Database seeded successfully!');
  console.log('');
  console.log('  Roles:');
  console.log('    admin      → all permissions (including full layouts.update)');
  console.log('    technicien → layout create/read/delete + print + layouts.update.isActive + import/export + audit');
  console.log('    autocad    → view + layouts.update.printingStatus + export');
  console.log('    visitor    → read-only');
  console.log('──────────────────────────────────────\n');
}

main().then(async () => { await prisma.$disconnect(); }).catch(async (e) => { console.error('Seed failed:', e); await prisma.$disconnect(); process.exit(1); });
