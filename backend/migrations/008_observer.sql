-- Biznesdagi «kuzatuvchi» roli: faqat ko'rish (investor, mijoz vakili)
ALTER TABLE members DROP CONSTRAINT IF EXISTS members_role_check;
ALTER TABLE members ADD CONSTRAINT members_role_check CHECK (role IN ('pm', 'pm_yordamchi', 'shogird', 'kuzatuvchi', 'egasi')); -- 010 bilan bir xil (qayta bajarilganda mavjud egalar sabab xato bermasin)
