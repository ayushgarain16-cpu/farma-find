insert into public.pharmacies (id, name, city, phone, lat, lng, mcaz_license_no, is_verified) values
  ('11111111-1111-1111-1111-111111111101', 'Sample Central Pharmacy', 'Harare', '+263 77 000 0101', -17.8292, 31.0522, 'DEMO-0101', true),
  ('11111111-1111-1111-1111-111111111102', 'Sample Avondale Pharmacy', 'Harare', '+263 77 000 0102', -17.8005, 31.0365, 'DEMO-0102', true),
  ('11111111-1111-1111-1111-111111111103', 'Sample Sakubva Pharmacy', 'Mutare', '+263 77 000 0103', -18.9707, 32.6709, 'DEMO-0103', true),
  ('11111111-1111-1111-1111-111111111104', 'Sample Hillside Pharmacy', 'Bulawayo', '+263 77 000 0104', -20.1500, 28.5833, 'DEMO-0104', true),
  ('11111111-1111-1111-1111-111111111105', 'Sample Borrowdale Pharmacy', 'Harare', '+263 77 000 0105', -17.7568, 31.0846, 'DEMO-0105', true),
  ('11111111-1111-1111-1111-111111111106', 'Sample Suburbs Pharmacy', 'Bulawayo', '+263 77 000 0106', -20.1610, 28.5980, 'DEMO-0106', true),
  ('11111111-1111-1111-1111-111111111107', 'Sample Midlands Pharmacy', 'Gweru', '+263 77 000 0107', -19.4500, 29.8167, 'DEMO-0107', true),
  ('11111111-1111-1111-1111-111111111108', 'Sample Eastlea Pharmacy', 'Harare', '+263 77 000 0108', -17.8235, 31.0770, 'DEMO-0108', true),
  ('11111111-1111-1111-1111-111111111109', 'Sample Murambi Pharmacy', 'Mutare', '+263 77 000 0109', -18.9600, 32.6810, 'DEMO-0109', true),
  ('11111111-1111-1111-1111-111111111110', 'Sample Rujeko Pharmacy', 'Masvingo', '+263 77 000 0110', -20.0744, 30.8328, 'DEMO-0110', true),
  ('11111111-1111-1111-1111-111111111111', 'Sample Mkoba Pharmacy', 'Gweru', '+263 77 000 0111', -19.4620, 29.7540, 'DEMO-0111', true),
  ('11111111-1111-1111-1111-111111111112', 'Sample Mucheke Pharmacy', 'Masvingo', '+263 77 000 0112', -20.0880, 30.8220, 'DEMO-0112', true)
on conflict (id) do nothing;

insert into public.medicines (id, generic_name, brand_names, strength, dosage_form, safety_guidance) values
  ('22222222-2222-2222-2222-222222222201', 'Paracetamol', 'Alpha Paracetamol, CP-Paracetamol, Pyroseal', '500 mg', 'Tablets', 'Store below 25 C. Follow pharmacist dosing advice.'),
  ('22222222-2222-2222-2222-222222222202', 'Paracetamol', 'Pyroseal, CP-Paracetamol', '120 mg/5 ml', 'Syrup', 'Shake well before measuring. Keep away from children.'),
  ('22222222-2222-2222-2222-222222222203', 'Amoxicillin', 'Amoxil, Moxypen', '500 mg', 'Capsules', 'Prescription-only in Zimbabwe. Confirm at counter.'),
  ('22222222-2222-2222-2222-222222222204', 'Ibuprofen', 'Brufen, Nurofen', '400 mg', 'Tablets', 'Take with food or water. Ask a pharmacist if unsure.'),
  ('22222222-2222-2222-2222-222222222205', 'Metformin', 'Glucophage, Diabetmin', '500 mg', 'Tablets', 'Prescription-only. Bring a valid prescription.'),
  ('22222222-2222-2222-2222-222222222206', 'Amlodipine', 'Norvasc, Istin', '5 mg', 'Tablets', 'Prescription-only. Bring a valid prescription.'),
  ('22222222-2222-2222-2222-222222222207', 'Salbutamol', 'Ventolin, Asthalin', '100 mcg', 'Inhaler', 'Store away from heat. Confirm inhaler technique at counter.'),
  ('22222222-2222-2222-2222-222222222208', 'Oral Rehydration Salts', 'ORS, Dioralyte', 'Sachet', 'Powder', 'Mix only with clean safe drinking water per packet instructions.'),
  ('22222222-2222-2222-2222-222222222209', 'Cetirizine', 'Zyrtec, Alerid', '10 mg', 'Tablets', 'May cause mild drowsiness in some people.'),
  ('22222222-2222-2222-2222-222222222210', 'Omeprazole', 'Losec, Omez', '20 mg', 'Capsules', 'Swallow whole. Confirm duration with a pharmacist.')
on conflict (id) do nothing;

insert into public.inventory (pharmacy_id, medicine_id, price_usd, status, updated_at) values
  ('11111111-1111-1111-1111-111111111101', '22222222-2222-2222-2222-222222222201', 1.50, 'In Stock', now() - interval '18 minutes'),
  ('11111111-1111-1111-1111-111111111102', '22222222-2222-2222-2222-222222222201', 2.00, 'Out of Stock', now() - interval '5 hours'),
  ('11111111-1111-1111-1111-111111111103', '22222222-2222-2222-2222-222222222202', 2.50, 'In Stock', now() - interval '40 minutes'),
  ('11111111-1111-1111-1111-111111111104', '22222222-2222-2222-2222-222222222203', 4.00, 'Low Stock', now() - interval '2 hours'),
  ('11111111-1111-1111-1111-111111111105', '22222222-2222-2222-2222-222222222203', 3.50, 'In Stock', now() - interval '25 minutes'),
  ('11111111-1111-1111-1111-111111111106', '22222222-2222-2222-2222-222222222204', 2.25, 'In Stock', now() - interval '1 hour'),
  ('11111111-1111-1111-1111-111111111107', '22222222-2222-2222-2222-222222222205', 3.00, 'In Stock', now() - interval '50 minutes'),
  ('11111111-1111-1111-1111-111111111108', '22222222-2222-2222-2222-222222222206', 3.75, 'In Stock', now() - interval '35 minutes'),
  ('11111111-1111-1111-1111-111111111109', '22222222-2222-2222-2222-222222222207', 5.50, 'Low Stock', now() - interval '3 hours'),
  ('11111111-1111-1111-1111-111111111110', '22222222-2222-2222-2222-222222222208', 0.75, 'In Stock', now() - interval '12 minutes'),
  ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222209', 1.80, 'In Stock', now() - interval '1 hour'),
  ('11111111-1111-1111-1111-111111111112', '22222222-2222-2222-2222-222222222210', 2.80, 'In Stock', now() - interval '45 minutes')
on conflict (pharmacy_id, medicine_id) do nothing;
