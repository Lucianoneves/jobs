-- AlterTable
ALTER TABLE "Profile" ADD COLUMN     "resumeFileName" TEXT,
ADD COLUMN     "resumeMimeType" TEXT,
ADD COLUMN     "resumePath" TEXT,
ADD COLUMN     "resumeSize" INTEGER,
ADD COLUMN     "resumeUploadedAt" TIMESTAMP(3);
