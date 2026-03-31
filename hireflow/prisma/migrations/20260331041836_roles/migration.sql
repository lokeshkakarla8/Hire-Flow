-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT,
    "role" TEXT NOT NULL DEFAULT 'USER',
    "headline" TEXT,
    "resumeText" TEXT,
    "resumeFileName" TEXT,
    "skills" TEXT,
    "resumeUpdatedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_User" ("createdAt", "email", "headline", "id", "name", "passwordHash", "resumeFileName", "resumeText", "resumeUpdatedAt", "skills", "updatedAt") SELECT "createdAt", "email", "headline", "id", "name", "passwordHash", "resumeFileName", "resumeText", "resumeUpdatedAt", "skills", "updatedAt" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
