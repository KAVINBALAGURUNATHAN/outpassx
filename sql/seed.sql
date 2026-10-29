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
