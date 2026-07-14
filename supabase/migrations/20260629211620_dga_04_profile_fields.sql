/*
# DGA Platform - Step 4: Additional profile fields
Adds area, supervisor and join_date to user_profiles so the "Información
Institucional" section of the Perfil page can persist for real users
(previously only full_name/position/phone were saved).
*/

ALTER TABLE user_profiles
  ADD COLUMN IF NOT EXISTS area text,
  ADD COLUMN IF NOT EXISTS supervisor text,
  ADD COLUMN IF NOT EXISTS join_date date;
