-- Demo accounts (one per role). Emails use the reserved example.com domain, so no real mail is sent.
INSERT IGNORE INTO parents (id, name, email, phone) VALUES
  (1, 'Ramesh Kumar', 'parent@example.com', '9000000001');
INSERT IGNORE INTO advisors (id, name, email, department) VALUES
  (1, 'Dr. Priya S', 'advisor@example.com', 'AI & DS');
INSERT IGNORE INTO hods (id, name, email, department) VALUES
  (1, 'Dr. Senthil R', 'hod@example.com', 'AI & DS');
INSERT IGNORE INTO floor_incharges (id, name, email, hostel, floor) VALUES
  (1, 'Mr. Arun M', 'floor@example.com', 'Boys Hostel A', 2);
INSERT IGNORE INTO students (id, name, email, register_no, hostel, floor, parent_id, advisor_id) VALUES
  (1, 'Karthik R', 'student@example.com', '24AD0001', 'Boys Hostel A', 2, 1, 1);

-- Real accounts from the project demo video (OTP is emailed). The warden is the floor incharge.
-- The student's parent is the demo parent, so its approval OTP is shown on screen.
INSERT IGNORE INTO advisors (id, name, email, department) VALUES
  (2, 'Class Advisor', 'classadvisior5@gmail.com', 'AI & DS');
INSERT IGNORE INTO hods (id, name, email, department) VALUES
  (2, 'CIT HOD', 'cithod01@gmail.com', 'AI & DS');
INSERT IGNORE INTO floor_incharges (id, name, email, hostel, floor) VALUES
  (2, 'CIT Warden', 'citwarden62@gmail.com', 'Boys Hostel B', 1);
INSERT IGNORE INTO students (id, name, email, register_no, hostel, floor, parent_id, advisor_id) VALUES
  (2, 'Kavin Balagurunathan', 'kavinbalagurunathan.aids2024@citchennai.net', '24AD0132', 'Boys Hostel B', 1, 1, 2);
