
CREATE TYPE public.app_role AS ENUM ('citizen','investigator','legal_officer','admin');
CREATE TYPE public.complaint_category AS ENUM ('phishing','online_fraud','upi_fraud','credit_card_fraud','social_media_scam','identity_theft','cyber_bullying','ransomware','malware_attack','fake_job_scam','investment_scam','crypto_scam','apk_malware','other');
CREATE TYPE public.complaint_status AS ENUM ('submitted','under_review','investigation_started','evidence_verification','legal_processing','court_proceedings','closed');
CREATE TYPE public.priority_level AS ENUM ('low','medium','high','critical');

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT,
  phone TEXT,
  address TEXT,
  organisation TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE OR REPLACE FUNCTION public.is_staff(_user_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role IN ('investigator','legal_officer','admin'));
$$;

CREATE POLICY "profiles_select_own_or_staff" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE POLICY "user_roles_select_own_or_staff" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "user_roles_admin_manage" ON public.user_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, phone)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name',''), NEW.email, NEW.raw_user_meta_data->>'phone')
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, COALESCE((NEW.raw_user_meta_data->>'role')::public.app_role, 'citizen'))
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE SEQUENCE public.complaint_seq START 1001;

CREATE TABLE public.complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_number TEXT NOT NULL UNIQUE DEFAULT ('CYB-' || to_char(now(),'YYYY') || '-' || lpad(nextval('public.complaint_seq')::text, 6, '0')),
  user_id UUID NOT NULL,
  victim_name TEXT NOT NULL,
  victim_email TEXT NOT NULL,
  victim_phone TEXT NOT NULL,
  victim_address TEXT,
  category public.complaint_category NOT NULL DEFAULT 'other',
  incident_date DATE,
  description TEXT NOT NULL,
  suspect_details TEXT,
  amount_lost NUMERIC(14,2) DEFAULT 0,
  website_url TEXT,
  suspect_mobile TEXT,
  suspect_email TEXT,
  severity_score INTEGER NOT NULL DEFAULT 0,
  priority public.priority_level NOT NULL DEFAULT 'medium',
  status public.complaint_status NOT NULL DEFAULT 'submitted',
  assigned_to UUID,
  state TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.complaints TO authenticated;
GRANT ALL ON public.complaints TO service_role;
GRANT USAGE ON SEQUENCE public.complaint_seq TO authenticated, service_role;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
CREATE POLICY "complaints_insert_own" ON public.complaints FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "complaints_select" ON public.complaints FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "complaints_update_staff" ON public.complaints FOR UPDATE TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE TRIGGER complaints_updated_at BEFORE UPDATE ON public.complaints FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.can_view_complaint(_complaint_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.complaints c WHERE c.id = _complaint_id AND (c.user_id = auth.uid() OR public.is_staff(auth.uid())));
$$;
CREATE OR REPLACE FUNCTION public.owns_complaint(_complaint_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.complaints c WHERE c.id = _complaint_id AND c.user_id = auth.uid());
$$;

CREATE TABLE public.evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_type TEXT,
  file_size BIGINT,
  sha256_hash TEXT NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT false,
  verified_by UUID,
  verified_at TIMESTAMPTZ,
  custody_log JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.evidence TO authenticated;
GRANT ALL ON public.evidence TO service_role;
ALTER TABLE public.evidence ENABLE ROW LEVEL SECURITY;
CREATE POLICY "evidence_select" ON public.evidence FOR SELECT TO authenticated USING (public.can_view_complaint(complaint_id));
CREATE POLICY "evidence_insert" ON public.evidence FOR INSERT TO authenticated WITH CHECK (uploaded_by = auth.uid() AND (public.owns_complaint(complaint_id) OR public.is_staff(auth.uid())));
CREATE POLICY "evidence_update_staff" ON public.evidence FOR UPDATE TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

CREATE TABLE public.case_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  author_id UUID NOT NULL,
  note TEXT NOT NULL,
  internal BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.case_notes TO authenticated;
GRANT ALL ON public.case_notes TO service_role;
ALTER TABLE public.case_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "case_notes_select" ON public.case_notes FOR SELECT TO authenticated
  USING (public.is_staff(auth.uid()) OR (internal = false AND public.owns_complaint(complaint_id)));
CREATE POLICY "case_notes_insert_staff" ON public.case_notes FOR INSERT TO authenticated WITH CHECK (author_id = auth.uid() AND public.is_staff(auth.uid()));
CREATE POLICY "case_notes_update_own" ON public.case_notes FOR UPDATE TO authenticated USING (author_id = auth.uid()) WITH CHECK (author_id = auth.uid());

CREATE TABLE public.court_hearings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  hearing_date TIMESTAMPTZ NOT NULL,
  court_name TEXT NOT NULL,
  judge_name TEXT,
  outcome TEXT,
  notes TEXT,
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.court_hearings TO authenticated;
GRANT ALL ON public.court_hearings TO service_role;
ALTER TABLE public.court_hearings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "hearings_select" ON public.court_hearings FOR SELECT TO authenticated USING (public.can_view_complaint(complaint_id));
CREATE POLICY "hearings_staff_write" ON public.court_hearings FOR ALL TO authenticated
  USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

CREATE TABLE public.ai_analysis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id UUID REFERENCES public.complaints(id) ON DELETE CASCADE,
  analysis_type TEXT NOT NULL,
  input_summary TEXT,
  predicted_category TEXT,
  risk_score INTEGER,
  priority TEXT,
  verdict TEXT,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.ai_analysis TO authenticated;
GRANT ALL ON public.ai_analysis TO service_role;
ALTER TABLE public.ai_analysis ENABLE ROW LEVEL SECURITY;
CREATE POLICY "analysis_select" ON public.ai_analysis FOR SELECT TO authenticated
  USING (created_by = auth.uid() OR public.is_staff(auth.uid()) OR (complaint_id IS NOT NULL AND public.can_view_complaint(complaint_id)));
CREATE POLICY "analysis_insert" ON public.ai_analysis FOR INSERT TO authenticated WITH CHECK (created_by = auth.uid());

CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID,
  action TEXT NOT NULL,
  entity TEXT,
  entity_id UUID,
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.audit_logs TO authenticated;
GRANT ALL ON public.audit_logs TO service_role;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "audit_select_admin" ON public.audit_logs FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "audit_insert_any" ON public.audit_logs FOR INSERT TO authenticated WITH CHECK (actor_id = auth.uid());

CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  read BOOLEAN NOT NULL DEFAULT false,
  link TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "notifications_select_own" ON public.notifications FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "notifications_insert" ON public.notifications FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "notifications_update_own" ON public.notifications FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE TABLE public.law_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  law_name TEXT NOT NULL,
  section_number TEXT NOT NULL,
  title TEXT NOT NULL,
  offence TEXT NOT NULL,
  punishment TEXT NOT NULL,
  fine TEXT,
  jurisdiction TEXT,
  related_crimes TEXT[] NOT NULL DEFAULT '{}',
  keywords TEXT[] NOT NULL DEFAULT '{}',
  procedure_overview TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.law_sections TO anon, authenticated;
GRANT ALL ON public.law_sections TO service_role;
ALTER TABLE public.law_sections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "law_public_read" ON public.law_sections FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.cyber_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  severity public.priority_level NOT NULL DEFAULT 'medium',
  region TEXT,
  published_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.cyber_alerts TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.cyber_alerts TO authenticated;
GRANT ALL ON public.cyber_alerts TO service_role;
ALTER TABLE public.cyber_alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "alerts_public_read" ON public.cyber_alerts FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "alerts_admin_write" ON public.cyber_alerts FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE POLICY "evidence_upload_own_folder" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'evidence' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "evidence_read_own_or_staff" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'evidence' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_staff(auth.uid())));

INSERT INTO public.law_sections (law_name, section_number, title, offence, punishment, fine, jurisdiction, related_crimes, keywords, procedure_overview) VALUES
('Information Technology Act, 2000','43','Penalty for damage to computer, computer system','Unauthorised access, downloading, introducing virus, damaging or disrupting a computer system without permission of the owner.','Civil liability - compensation to the affected person.','Compensation as decided by the Adjudicating Officer','Adjudicating Officer (IT Act)','{"Unauthorised Access","Malware Attack","Data Theft"}','{"hacking","unauthorised access","virus","damage","data theft"}','Complaint filed before the Adjudicating Officer of the State IT Department; digital evidence examined and compensation adjudicated.'),
('Information Technology Act, 2000','65','Tampering with computer source documents','Knowingly concealing, destroying or altering computer source code required to be maintained by law.','Imprisonment up to 3 years','Up to Rs. 2 lakh','Judicial Magistrate First Class','{"Source Code Tampering"}','{"source code","tampering","alter","destroy"}','Investigated by the Cyber Crime Police Station; forensic examination of source repositories and logs.'),
('Information Technology Act, 2000','66','Computer related offences','Dishonestly or fraudulently doing any act referred to in Section 43, including hacking.','Imprisonment up to 3 years','Up to Rs. 5 lakh','Judicial Magistrate First Class','{"Hacking","Unauthorised Access","Ransomware"}','{"hacking","hack","ransomware","unauthorised","fraudulent access"}','FIR registered at the Cyber Crime Police Station; device seizure, forensic imaging and hash verification of evidence.'),
('Information Technology Act, 2000','66B','Dishonestly receiving stolen computer resource','Dishonestly receiving or retaining a stolen computer resource or communication device.','Imprisonment up to 3 years','Up to Rs. 1 lakh','Judicial Magistrate First Class','{"Stolen Device","Data Theft"}','{"stolen","receiving","device","resource"}','Recovery of the device, verification of ownership records and forensic linkage to the original owner.'),
('Information Technology Act, 2000','66C','Identity theft','Fraudulent or dishonest use of the electronic signature, password or any other unique identification feature of another person.','Imprisonment up to 3 years','Up to Rs. 1 lakh','Judicial Magistrate First Class','{"Identity Theft","Account Takeover","Phishing"}','{"identity theft","password","otp","stolen identity","account takeover"}','Bank and telecom records requisitioned by the investigating officer; IP and device attribution performed.'),
('Information Technology Act, 2000','66D','Cheating by personation using computer resource','Cheating by personation by means of any communication device or computer resource - covers phishing, vishing, fake job and lottery scams.','Imprisonment up to 3 years','Up to Rs. 1 lakh','Judicial Magistrate First Class','{"Phishing","Online Fraud","UPI Fraud","Fake Job Scam","Investment Scam"}','{"phishing","fake","impersonation","cheating","upi","fraud call","job scam","lottery"}','Report on the National Cybercrime Reporting Portal / 1930 helpline; money trail traced through the bank nodal officer and accounts frozen.'),
('Information Technology Act, 2000','66E','Violation of privacy','Intentionally capturing, publishing or transmitting the image of a private area of any person without consent.','Imprisonment up to 3 years','Up to Rs. 2 lakh','Judicial Magistrate First Class','{"Privacy Violation","Cyber Bullying","Sextortion"}','{"privacy","private image","sextortion","morphed"}','Takedown request to the intermediary; preservation of URLs and hashes before removal.'),
('Information Technology Act, 2000','66F','Cyber terrorism','Acts threatening the unity, integrity, security or sovereignty of India through a computer resource.','Imprisonment which may extend to imprisonment for life','As directed by the court','Sessions Court / Designated Court','{"Cyber Terrorism","Critical Infrastructure Attack"}','{"terror","critical infrastructure","national security"}','Investigated by specialised agencies; sanction and designated court procedure apply.'),
('Information Technology Act, 2000','67','Publishing obscene material in electronic form','Publishing or transmitting obscene material in electronic form.','First conviction up to 3 years; subsequent up to 5 years','Up to Rs. 5 lakh (Rs. 10 lakh on subsequent conviction)','Judicial Magistrate First Class','{"Obscene Content","Cyber Bullying"}','{"obscene","vulgar","explicit content"}','Content preserved with hash values, intermediary notified, and accused traced through account records.'),
('Information Technology Act, 2000','67A','Publishing sexually explicit material','Publishing or transmitting material containing sexually explicit act in electronic form.','First conviction up to 5 years; subsequent up to 7 years','Up to Rs. 10 lakh','Judicial Magistrate First Class','{"Sexually Explicit Content","Sextortion"}','{"sexually explicit","sextortion"}','Immediate takedown, preservation of evidence, and tracing of uploader through platform records.'),
('Information Technology Act, 2000','67B','Child sexually abusive material (CSAM)','Publishing, browsing or transmitting material depicting children in sexually explicit act.','First conviction up to 5 years; subsequent up to 7 years','Up to Rs. 10 lakh','Judicial Magistrate First Class','{"CSAM","Child Exploitation"}','{"child","csam","minor","child abuse"}','Specialised child protection procedure with mandatory reporting obligations.'),
('Information Technology Act, 2000','69','Power to intercept, monitor or decrypt information','Framework empowering government to direct interception, monitoring or decryption; non-compliance by an intermediary is an offence.','Imprisonment up to 7 years for non-compliance','As directed by the court','Competent authority / Designated Court','{"Interception","Non-compliance"}','{"interception","monitoring","decryption","surveillance"}','Written order by the competent authority under the IT (Procedure and Safeguards) Rules; review committee oversight.'),
('Information Technology Act, 2000','70','Protected system','Unauthorised access to a computer resource declared as a protected system.','Imprisonment up to 10 years','Fine as imposed by the court','Sessions Court','{"Critical Infrastructure Attack"}','{"protected system","critical infrastructure"}','Investigation with the national computer emergency response team and the concerned sectoral regulator.'),
('Information Technology Act, 2000','72','Breach of confidentiality and privacy','Disclosure of information secured while providing services under the Act without consent of the person concerned.','Imprisonment up to 2 years','Up to Rs. 1 lakh','Judicial Magistrate First Class','{"Data Breach","Privacy Violation"}','{"confidentiality","breach","disclosure","data leak"}','Examination of access logs and service provider records to establish unauthorised disclosure.'),
('Information Technology (Amendment) Act, 2008','Overview','Amendment overview','Introduced Sections 43A, 66A-66F, 67A-67C, 69A/69B and 79 - the backbone of present-day cybercrime prosecution in India.','As per the inserted sections','As per the inserted sections','As per the inserted sections','{"General"}','{"amendment","2008","overview"}','The 2008 Amendment strengthened data protection duties of body corporates and created specific computer-related offences.'),
('Bharatiya Nyaya Sanhita, 2023','318','Cheating','Cheating and dishonestly inducing delivery of property - commonly applied together with IT Act Section 66D in online fraud cases.','Imprisonment up to 7 years','Fine as imposed by the court','Judicial Magistrate / Sessions Court','{"Online Fraud","UPI Fraud","Investment Scam","Crypto Scam","Fake Job Scam"}','{"cheating","fraud","money","upi","investment","crypto"}','FIR under the BNS read with the IT Act; money trail and bank freeze through the nodal officer.'),
('Bharatiya Nyaya Sanhita, 2023','319','Cheating by personation','Cheating by pretending to be some other person or knowingly substituting one person for another.','Imprisonment up to 5 years','Fine as imposed by the court','Judicial Magistrate First Class','{"Identity Theft","Phishing","Social Media Scam"}','{"personation","impersonation","fake profile","identity"}','Platform records and customer verification details obtained to establish the impersonation.'),
('Bharatiya Nyaya Sanhita, 2023','336','Forgery','Making a false document or false electronic record with intent to cause damage or injury.','Imprisonment up to 2 years (up to 7 years for forgery of valuable security)','Fine as imposed by the court','Judicial Magistrate First Class','{"Document Forgery","Identity Theft"}','{"forgery","fake document","forged record"}','Questioned document and digital forensic examination of the electronic record.'),
('Bharatiya Nyaya Sanhita, 2023','351','Criminal intimidation','Threatening a person with injury, including threats sent through electronic means.','Imprisonment up to 2 years (up to 7 years for aggravated forms)','Fine as imposed by the court','Judicial Magistrate First Class','{"Cyber Bullying","Sextortion","Online Threats"}','{"threat","intimidation","blackmail","extortion","bullying"}','Chat and call records preserved; accused traced through subscriber details.'),
('Bharatiya Nyaya Sanhita, 2023','303','Theft','Dishonestly taking movable property, applied alongside IT Act provisions in device and data theft matters.','Imprisonment up to 3 years','Fine as imposed by the court','Judicial Magistrate First Class','{"Data Theft","Stolen Device"}','{"theft","stolen","data theft"}','Recovery proceedings and forensic linkage of the stolen resource.'),
('Indian Penal Code, 1860 (historical reference)','420','Cheating and dishonestly inducing delivery of property','Historic provision used for online fraud before the BNS came into force on 1 July 2024. Now corresponds to BNS Section 318.','Imprisonment up to 7 years','Fine as imposed by the court','Judicial Magistrate / Sessions Court','{"Online Fraud"}','{"420","ipc","cheating","historical"}','Applies to offences committed before 1 July 2024; new cases are registered under the BNS.'),
('Indian Penal Code, 1860 (historical reference)','468','Forgery for purpose of cheating','Historic provision for forgery committed for the purpose of cheating. Now corresponds to BNS Section 336(3).','Imprisonment up to 7 years','Fine as imposed by the court','Judicial Magistrate First Class','{"Document Forgery"}','{"468","ipc","forgery","historical"}','Applies to offences committed before 1 July 2024.');

INSERT INTO public.cyber_alerts (title, summary, severity, region) VALUES
('Rise in fake UPI "collect request" frauds','Fraudsters send a payment collect request disguised as a refund. Approving it debits your account instead of crediting it. Never enter your UPI PIN to receive money.','high','All India'),
('Malicious APK files circulating on messaging apps','APK files named after electricity bills, wedding invitations and banking apps are stealing one-time passwords. Never install apps from outside the official app stores.','critical','All India'),
('Fake investment groups promising daily returns','Groups promising guaranteed daily returns on stocks or crypto move victims to fake trading dashboards. Verify advisors on the official register before investing.','high','All India'),
('Phishing emails imitating income tax refunds','Emails with refund links lead to cloned portals harvesting identity and net-banking credentials. The department never asks for credentials over email.','medium','All India'),
('Digital arrest scam calls','Callers posing as police or courier agencies claim a parcel contains contraband and keep victims on a video call until payment. No agency conducts arrests over video calls.','critical','All India'),
('Fake job offers demanding registration fees','Work-from-home and overseas job offers asking for an upfront fee or task-based deposits remain the fastest-growing scam category.','medium','All India');
