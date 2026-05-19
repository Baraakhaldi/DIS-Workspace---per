import { db, usersTable } from "./index";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

const ADMIN_ACCOUNTS = [
  {
    email: "buraq@kfupm.edu.sa",
    firstName: "بُراق",
    lastName: "الخلود",
    phone: "0501234567",
    password: "Abokhloud1122@#",
    role: "super_admin" as const,
  },
  {
    email: "admin@kfupm.edu.sa",
    firstName: "المدير",
    lastName: "العام",
    phone: "0502345678",
    password: "admin123456",
    role: "admin" as const,
  },
  {
    email: "evaluator_test@kfupm.edu.sa",
    firstName: "مقيّم",
    lastName: "تجريبي",
    phone: "0503456789",
    password: "evaluator123",
    role: "evaluator" as const,
    studentId: "202012345",
  },
];

async function ensureAdmins() {
  for (const acc of ADMIN_ACCOUNTS) {
    const hashedPassword = await bcrypt.hash(acc.password, 12);
    const existing = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.email, acc.email));

    if (existing.length > 0) {
      await db
        .update(usersTable)
        .set({ role: acc.role, password: hashedPassword })
        .where(eq(usersTable.email, acc.email));
    } else {
      await db.insert(usersTable).values({
        email: acc.email,
        firstName: acc.firstName,
        lastName: acc.lastName,
        phone: acc.phone,
        password: hashedPassword,
        role: acc.role,
        studentId: (acc as { studentId?: string }).studentId ?? null,
      });
    }
  }
  console.log("[db] Admin accounts verified/restored.");
}

ensureAdmins()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error("[db] ensure-admins failed:", e);
    process.exit(1);
  });
