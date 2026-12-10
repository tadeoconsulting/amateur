-- Vigencia de un horario de entrenamiento: fecha de inicio y de fin (AAAA-MM-DD, hora de Perú). Nulas en los horarios existentes.
ALTER TABLE "TrainingSchedule" ADD COLUMN "startDate" TEXT,
ADD COLUMN "endDate" TEXT;
