-- ─── Enable UUID extension ────────────────────────────────────────
create extension if not exists "pgcrypto";

-- ─── Scholars ──────────────────────────────────────────────────────
create table if not exists scholars (
  id            text primary key default gen_random_uuid()::text,
  name          text not null,
  arabic_name   text not null default '',
  born          integer not null,
  died          integer not null,
  city          text not null default '',
  lat           double precision not null default 0,
  lng           double precision not null default 0,
  discipline    text not null default 'other',
  description   text not null default '',
  works         text[] not null default '{}',
  fact          text not null default '',
  wiki_content  text not null default '',
  created_by    text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ─── Connections ───────────────────────────────────────────────────
create table if not exists connections (
  id          text primary key default gen_random_uuid()::text,
  source_id   text not null references scholars(id) on delete cascade,
  target_id   text not null references scholars(id) on delete cascade,
  type        text not null default 'influenced',
  description text not null default '',
  created_by  text,
  created_at  timestamptz not null default now(),
  constraint no_self_loop check (source_id != target_id),
  constraint unique_pair unique (source_id, target_id, type)
);

-- ─── Wiki revisions ────────────────────────────────────────────────
create table if not exists wiki_revisions (
  id           text primary key default gen_random_uuid()::text,
  scholar_id   text not null references scholars(id) on delete cascade,
  content      text not null,
  edited_by    text not null default 'anonymous',
  edit_summary text not null default '',
  created_at   timestamptz not null default now()
);

-- ─── Indexes ───────────────────────────────────────────────────────
create index if not exists scholars_discipline_idx  on scholars(discipline);
create index if not exists scholars_born_idx        on scholars(born);
create index if not exists connections_source_idx   on connections(source_id);
create index if not exists connections_target_idx   on connections(target_id);
create index if not exists revisions_scholar_idx    on wiki_revisions(scholar_id);

-- Full-text search index
create index if not exists scholars_fts_idx on scholars
  using gin(to_tsvector('english', name || ' ' || coalesce(arabic_name,'') || ' ' || coalesce(description,'') || ' ' || coalesce(city,'')));

-- ─── RLS (Row Level Security) ──────────────────────────────────────
alter table scholars      enable row level security;
alter table connections   enable row level security;
alter table wiki_revisions enable row level security;

-- Public read
create policy "public_read_scholars"     on scholars      for select using (true);
create policy "public_read_connections"  on connections   for select using (true);
create policy "public_read_revisions"    on wiki_revisions for select using (true);

-- Community write (no auth required — add auth later as needed)
create policy "community_insert_scholars"    on scholars      for insert with check (true);
create policy "community_update_scholars"    on scholars      for update using (true);
create policy "community_insert_connections" on connections   for insert with check (true);
create policy "community_delete_connections" on connections   for delete using (true);
create policy "community_insert_revisions"   on wiki_revisions for insert with check (true);

-- ─── Seed data — 17 core scholars ──────────────────────────────────
insert into scholars (id, name, arabic_name, born, died, city, lat, lng, discipline, description, works, fact, wiki_content) values

('jabir',      'Jabir ibn Hayyan',   'جابر بن حيان',   721, 815, 'Kufa',           32.50, 44.40, 'chemistry',
 'Founding figure of experimental chemistry. Introduced controlled experimentation, described distillation and crystallisation.',
 ARRAY['Kitab al-Kimya','Book of Seventy','Kitab al-Sabiin'],
 'Over 3,000 works are attributed to him; he applied rigorous experimentation centuries before it became standard in Europe.',
 ''),

('khwarizmi',  'Al-Khwarizmi',       'الخوارزمي',       780, 850, 'Baghdad',        33.34, 44.40, 'mathematics',
 'Father of algebra. His treatise gave us the word "algebra" (al-jabr). The word "algorithm" is a Latinisation of his name.',
 ARRAY['Al-Kitab al-Mukhtasar fi Hisab al-Jabr','Zij al-Sindhind'],
 'The words "algebra" and "algorithm" both derive from his work.',
 ''),

('kindi',      'Al-Kindi',           'الكندي',           801, 873, 'Baghdad',        33.34, 44.40, 'philosophy',
 'First philosopher in the Islamic tradition. Synthesised Aristotle with Islamic thought. Pioneered cryptanalysis.',
 ARRAY['On First Philosophy','De Aspectibus','Risala fi Istikhrij al-Muamma'],
 'He was the first known cryptanalyst, discovering frequency analysis 600 years before European scholars.',
 ''),

('razi',       'Al-Razi',            'الرازي',           854, 925, 'Ray',            35.59, 51.44, 'medicine',
 'Greatest physician of the medieval period. First to clinically distinguish smallpox from measles.',
 ARRAY['Al-Hawi (23 vols.)','Kitab al-Judari wal-Hasba'],
 'His encyclopedia Al-Hawi ran to 23 volumes — the most comprehensive medical text of its time.',
 ''),

('farabi',     'Al-Farabi',          'الفارابي',         872, 950, 'Baghdad',        33.34, 44.40, 'philosophy',
 'Called "The Second Teacher" after Aristotle. Unified Platonic and Aristotelian political philosophy.',
 ARRAY['Al-Madina al-Fadila','Kitab al-Musiqa al-Kabir'],
 'He was fluent in over 70 languages and reportedly could play the oud so perfectly that listeners fell asleep at will.',
 ''),

('thabit',     'Thabit ibn Qurra',   'ثابت بن قرة',     826, 901, 'Harran',         36.86, 39.02, 'mathematics',
 'Translated and extended Greek mathematical works. Made original contributions to number theory.',
 ARRAY['Book on Amicable Numbers','On the Sector Figure'],
 'He discovered the general rule for amicable numbers nearly 900 years before Euler revisited the topic.',
 ''),

('masudi',     'Al-Masudi',          'المسعودي',         896, 956, 'Baghdad',        33.34, 44.40, 'history',
 'The Herodotus of the Arabs. Travelled across the Islamic world, India, Persia, and East Africa.',
 ARRAY['Muruj al-Dhahab (Meadows of Gold)','Kitab al-Tanbih'],
 'Among the earliest scholars to speculate about species transformation over time.',
 ''),

('haytham',    'Ibn al-Haytham',     'ابن الهيثم',       965,1040, 'Basra',          30.50, 47.82, 'science',
 'Father of optics and the scientific method. First to correctly explain vision and light reflection.',
 ARRAY['Kitab al-Manazir (Book of Optics)','Doubts Concerning Ptolemy'],
 'He is considered the first true scientist — insisting hypotheses be proven by repeatable physical experiments.',
 ''),

('biruni',     'Al-Biruni',          'البيروني',         973,1048, 'Khwarezm',       41.55, 60.62, 'science',
 'Universal genius spanning astronomy, mathematics, pharmacology. Calculated Earth''s radius with remarkable accuracy.',
 ARRAY['Kitab al-Qanun al-Masudi','Tarikh al-Hind'],
 'He calculated Earth''s circumference to within 1% of the modern value using a single mountaintop observation.',
 ''),

('ibnsina',    'Ibn Sina (Avicenna)','ابن سينا',         980,1037, 'Bukhara',        39.77, 64.42, 'medicine',
 'Prince of Physicians. His Canon of Medicine remained the standard in European universities for 600 years.',
 ARRAY['Al-Qanun fi al-Tibb (Canon of Medicine)','Kitab al-Shifa'],
 'The Canon of Medicine was a required medical textbook in European universities until the 17th century.',
 ''),

('khayyam',    'Omar Khayyam',       'عمر الخيام',      1048,1131, 'Nishapur',       36.21, 58.80, 'mathematics',
 'Solved cubic equations geometrically. Reformed the Persian calendar. Famed for the Rubaiyat quatrains.',
 ARRAY['Treatise on Algebra','Rubaiyat'],
 'His Jalali calendar (1079 CE) is more accurate than the Gregorian calendar adopted 500 years later.',
 ''),

('ghazali',    'Al-Ghazali',         'الغزالي',         1058,1111, 'Tus',            36.18, 59.66, 'theology',
 'Proof of Islam. Critiqued the philosophers sharply, yet transformed Islamic spirituality.',
 ARRAY['Ihya Ulum al-Din','Tahafut al-Falasifa'],
 'At the height of his fame he abandoned his prestigious Baghdad post and wandered for years as a Sufi dervish.',
 ''),

('idrisi',     'Al-Idrisi',          'الإدريسي',        1100,1165, 'Ceuta',          35.89, -5.32, 'geography',
 'Greatest medieval cartographer. Created the Tabula Rogeriana — the world''s most accurate map for 300 years.',
 ARRAY['Nuzhat al-Mushtaq (Tabula Rogeriana)','Uns al-Muhaj'],
 'His world map was deliberately oriented south-up — a cartographic convention common in Islamic geography.',
 ''),

('ibnrushd',   'Ibn Rushd (Averroes)','ابن رشد',        1126,1198, 'Cordoba',        37.89, -4.78, 'philosophy',
 'The Commentator on Aristotle. His commentaries shaped European scholasticism and sparked the Averroist movement.',
 ARRAY['Tahafut al-Tahafut','Commentaries on Aristotle (38 vols.)'],
 'Dante placed him in the First Circle of Hell alongside Aristotle and Socrates.',
 ''),

('nafis',      'Ibn al-Nafis',       'ابن النفيس',      1213,1288, 'Damascus',       33.51, 36.29, 'medicine',
 'First to correctly describe pulmonary blood circulation, 300 years before William Harvey.',
 ARRAY['Sharh Tashrih al-Qanun','Al-Shamil fi al-Tibbiyya'],
 'His discovery of pulmonary circulation was lost to Europe until 1924, when a manuscript was found in Berlin.',
 ''),

('ibnbattuta', 'Ibn Battuta',        'ابن بطوطة',       1304,1368, 'Tangier',        35.77, -5.80, 'geography',
 'Greatest medieval traveller. Journeyed over 75,000 miles — far surpassing Marco Polo.',
 ARRAY['Rihla (Travels)'],
 'He travelled over 75,000 miles across three continents — more than any other pre-modern explorer.',
 ''),

('ibnkhaldun', 'Ibn Khaldun',        'ابن خلدون',       1332,1406, 'Tunis',          36.82, 10.17, 'history',
 'Father of sociology. His Muqaddimah introduced a cyclical theory of civilisational rise and fall.',
 ARRAY['Muqaddimah (Prolegomena)','Kitab al-Ibar'],
 'Arnold Toynbee called the Muqaddimah "the greatest work of its kind ever created by any mind in any time or place."',
 '')

on conflict (id) do nothing;

-- ─── Seed connections ──────────────────────────────────────────────
insert into connections (source_id, target_id, type, description) values
('jabir',      'kindi',     'influenced',      'Al-Kindi built on Jabir''s chemical and alchemical framework'),
('jabir',      'razi',      'influenced',      'Razi extended Jabir''s experimental methods in medicine'),
('khwarizmi',  'kindi',     'collaborated',    'Contemporaries at the House of Wisdom, collaborated on mathematics'),
('khwarizmi',  'thabit',    'influenced',      'Thabit extended and translated al-Khwarizmi''s algebraic works'),
('kindi',      'farabi',    'influenced',      'Al-Farabi expanded al-Kindi''s philosophical project'),
('thabit',     'farabi',    'contemporary',    'Both active in Baghdad''s intellectual circle'),
('razi',       'ibnsina',   'influenced',      'Ibn Sina studied and critiqued al-Razi''s medical texts'),
('farabi',     'ibnsina',   'teacher_student', 'Ibn Sina credited al-Farabi''s commentary for unlocking Aristotle''s Metaphysics'),
('farabi',     'ghazali',   'influenced',      'Al-Ghazali engaged deeply with al-Farabi''s political philosophy'),
('ibnsina',    'ghazali',   'influenced',      'Al-Ghazali wrote Tahafut al-Falasifa partly in response to Ibn Sina'),
('ibnsina',    'ibnrushd',  'influenced',      'Ibn Rushd wrote extensive commentaries on Ibn Sina''s works'),
('ibnsina',    'nafis',     'influenced',      'Ibn al-Nafis corrected Ibn Sina''s anatomy in his commentaries'),
('haytham',    'biruni',    'contemporary',    'Corresponding contemporaries who exchanged scientific problems'),
('haytham',    'khayyam',   'influenced',      'Ibn al-Haytham''s optics influenced Khayyam''s geometric work'),
('biruni',     'khayyam',   'influenced',      'Biruni''s astronomical methods shaped Khayyam''s calendar reform'),
('khayyam',    'ghazali',   'contemporary',    'Both active in Seljuk Persia; diverged on philosophy vs theology'),
('ghazali',    'ibnrushd',  'debated',         'Tahafut al-Falasifa vs Tahafut al-Tahafut — defining philosophical debate'),
('masudi',     'idrisi',    'influenced',      'Al-Idrisi built on al-Masudi''s geographical encyclopedias'),
('masudi',     'ibnkhaldun','influenced',      'Ibn Khaldun cited al-Masudi extensively in his historical method'),
('idrisi',     'ibnbattuta','tradition',       'Ibn Battuta followed the geographic tradition al-Idrisi established'),
('ibnrushd',   'ibnkhaldun','influenced',      'Ibn Khaldun critiqued and built on Averroist philosophy'),
('ibnbattuta', 'ibnkhaldun','contemporary',    'Both North African scholars of the 14th century'),
('thabit',     'biruni',    'influenced',      'Biruni translated and extended Thabit''s astronomical tables')
on conflict do nothing;
